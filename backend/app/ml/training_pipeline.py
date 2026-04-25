# backend/app/ml/training_pipeline.py
"""
Pipeline de entrenamiento para el Motor Híbrido XGBoost + Poisson.
Ingesta datos históricos desde PostgreSQL, genera features y entrena el modelo.
"""

import os
import json
import logging
import pickle
from datetime import datetime, timedelta
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import pandas as pd
import numpy as np
import xgboost as xgb
from psycopg2 import pool
from psycopg2.extras import RealDictCursor
from sklearn.model_selection import TimeSeriesSplit
from sklearn.metrics import log_loss, brier_score_loss, roc_auc_score

from app.config import settings
from app.ml.poisson_engine import calculate_dixon_coles_probs
from app.ml.feature_engineering import (
    calculate_momentum,
    calculate_h2h_stats,
    calculate_injury_impact,
    calculate_weather_factor
)

logger = logging.getLogger(__name__)


class HybridTrainingPipeline:
    """Pipeline completo para entrenar y validar el modelo híbrido."""
    
    def __init__(self, db_pool: pool.SimpleConnectionPool):
        self.db_pool = db_pool
        self.model: Optional[xgb.Booster] = None
        self.feature_names: List[str] = []
        
    def fetch_historical_matches(self, lookback_days: int = 365) -> pd.DataFrame:
        """Extrae partidos históricos con datos enriquecidos desde PostgreSQL."""
        query = f"""
            SELECT 
                mh.*,
                ht.name as home_team,
                at.name as away_team
            FROM ml_match_history mh
            JOIN teams ht ON mh.home_team_id = ht.id
            JOIN teams at ON mh.away_team_id = at.id
            WHERE mh.match_date >= NOW() - INTERVAL '{lookback_days} days'
                AND mh.home_score IS NOT NULL
            ORDER BY mh.match_date ASC
        """
        
        conn = self.db_pool.getconn()
        try:
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                cur.execute(query)
                data = cur.fetchall()
                return pd.DataFrame(data)
        except Exception as e:
            logger.error(f"Error fetching data: {e}")
            return pd.DataFrame()
        finally:
            self.db_pool.putconn(conn)
    
    def generate_features(self, matches_df: pd.DataFrame) -> pd.DataFrame:
        """Genera el dataset de features para entrenamiento."""
        features_list = []
        
        for _, match in matches_df.iterrows():
            # 1. Probabilidades base Dixon-Coles
            poisson_probs = calculate_dixon_coles_probs(
                home_goals_avg=1.5, # Fallback simplificado
                away_goals_avg=1.2,
                home_conceded_avg=0.9,
                away_conceded_avg=1.3
            )
            
            # 2. Features contextuales
            feature_row = {
                # Features estadísticas
                'poisson_home_win': poisson_probs['home_win'],
                'poisson_draw': poisson_probs['draw'],
                'poisson_away_win': poisson_probs['away_win'],
                
                # Momentum y forma
                'momentum_home': calculate_momentum(match.get('home_form_last5', ''), decay=0.95),
                'momentum_away': calculate_momentum(match.get('away_form_last5', ''), decay=0.95),
                
                # Head-to-Head
                'h2h_advantage': calculate_h2h_stats(match['home_team_id'], match['away_team_id']),
                
                # Lesiones e impacto
                'injury_impact_home': calculate_injury_impact(match.get('home_injuries', 0)),
                'injury_impact_away': calculate_injury_impact(match.get('away_injuries', 0)),
                
                # Factores externos
                'weather_rain_factor': calculate_weather_factor(match.get('weather_condition')),
                'is_derby': int(match.get('is_derby', False)),
                'days_rest_home': 3,
                'days_rest_away': 4,
                
                # Odds implícitas (valor de mercado)
                'implied_prob_home': 1 / match['home_odds'] if match.get('home_odds') else 0,
                'implied_prob_away': 1 / match['away_odds'] if match.get('away_odds') else 0,
                
                # Target: 0=Away win, 1=Draw, 2=Home win
                'target': 2 if match['home_score'] > match['away_score'] 
                         else 0 if match['away_score'] > match['home_score'] 
                         else 1
            }
            features_list.append(feature_row)
        
        return pd.DataFrame(features_list)
    
    def train_model(self, X: pd.DataFrame, y: pd.Series) -> xgb.Booster:
        """Entrena el modelo XGBoost con validación temporal."""
        params = {
            'objective': 'multi:softprob',
            'num_class': 3,
            'max_depth': int(settings.XGB_MAX_DEPTH),
            'learning_rate': float(settings.XGB_LEARNING_RATE),
            'subsample': float(settings.XGB_SUBSAMPLE),
            'colsample_bytree': float(settings.XGB_COLSAMPLE_BYTREE),
            'eval_metric': 'mlogloss',
            'seed': 42,
            'n_jobs': -1
        }
        
        tscv = TimeSeriesSplit(n_splits=3) # Reducido para dataset pequeño
        best_score = float('inf')
        best_model = None
        
        for train_idx, val_idx in tscv.split(X):
            X_train, X_val = X.iloc[train_idx], X.iloc[val_idx]
            y_train, y_val = y.iloc[train_idx], y.iloc[val_idx]
            
            dtrain = xgb.DMatrix(X_train, label=y_train, feature_names=X.columns.tolist())
            dval = xgb.DMatrix(X_val, label=y_val, feature_names=X.columns.tolist())
            
            model = xgb.train(
                params,
                dtrain,
                num_boost_round=int(settings.XGB_N_ESTIMATORS),
                evals=[(dval, 'val')],
                early_stopping_rounds=10,
                verbose_eval=False
            )
            
            val_preds = model.predict(dval)
            val_loss = log_loss(y_val, val_preds, labels=[0, 1, 2])
            
            if val_loss < best_score:
                best_score = val_loss
                best_model = model
        
        logger.info(f"Mejor log_loss en validación: {best_score:.4f}")
        return best_model
    
    def evaluate_model(self, model: xgb.Booster, X_test: pd.DataFrame, 
                      y_test: pd.Series) -> Dict[str, float]:
        """Evalúa el modelo con métricas de negocio relevantes."""
        dtest = xgb.DMatrix(X_test, label=y_test, feature_names=X_test.columns.tolist())
        preds_proba = model.predict(dtest)
        preds_class = np.argmax(preds_proba, axis=1)
        
        metrics = {
            'log_loss': log_loss(y_test, preds_proba, labels=[0, 1, 2]),
            'brier_score': brier_score_loss(
                y_test == 2, preds_proba[:, 2]
            ),
            'accuracy': (preds_class == y_test).mean(),
            'value_bet_hit_rate': self._calculate_value_hit_rate(
                y_test, preds_proba, X_test
            )
        }
        return metrics
    
    def _calculate_value_hit_rate(self, y_true: pd.Series, 
                                preds_proba: np.ndarray,
                                features: pd.DataFrame,
                                threshold: float = 0.05) -> float:
        """Calcula % de aciertos en apuestas con valor esperado positivo."""
        implied_home = features['implied_prob_home'].values
        model_home = preds_proba[:, 2]
        
        value_bets = (model_home - implied_home) > threshold
        if value_bets.sum() == 0:
            return 0.0
        
        home_wins = (y_true == 2).values
        hit_rate = (value_bets & home_wins).sum() / value_bets.sum()
        return float(hit_rate)
    
    def save_model(self, model: xgb.Booster, version_tag: str, 
                  metrics: Dict, feature_importance: Dict) -> str:
        """Guarda el modelo y registra metadatos en PostgreSQL."""
        model_dir = Path(settings.ML_MODEL_STORAGE_PATH)
        model_dir.mkdir(parents=True, exist_ok=True)
        
        model_path = model_dir / f"ozmar_hybrid_v{version_tag}.json"
        model.save_model(str(model_path))
        
        metadata = {
            'feature_names': self.feature_names,
            'training_date': datetime.now().isoformat(),
            'metrics': metrics,
            'feature_importance': feature_importance
        }
        with open(model_dir / f"metadata_v{version_tag}.json", 'w') as f:
            json.dump(metadata, f, indent=2)
        
        self._register_model_version(version_tag, metrics, feature_importance, str(model_path))
        
        logger.info(f"✅ Modelo guardado: {model_path}")
        return str(model_path)
    
    def _register_model_version(self, version_tag: str, metrics: Dict,
                             feature_importance: Dict, model_path: str):
        """Registra la nueva versión del modelo en PostgreSQL."""
        query = """
            INSERT INTO ml_model_versions 
            (model_name, version_tag, metrics_json, feature_importance, model_path, is_production)
            VALUES (%s, %s, %s, %s, %s, FALSE)
        """
        conn = self.db_pool.getconn()
        try:
            with conn.cursor() as cur:
                cur.execute(query, (
                    'hybrid_xgboost_v3',
                    version_tag,
                    json.dumps(metrics),
                    json.dumps(feature_importance),
                    model_path
                ))
                conn.commit()
        finally:
            self.db_pool.putconn(conn)
    
    def run_full_pipeline(self, version_tag: str) -> Dict:
        """Ejecuta el pipeline completo: extracción → features → entrenamiento → guardado."""
        logger.info(f"🚀 Iniciando pipeline de entrenamiento v{version_tag}")
        
        matches = self.fetch_historical_matches(lookback_days=int(settings.ML_TRAINING_DATA_DAYS))
        if matches.empty:
            return {'status': 'error', 'message': 'No matches found for training'}
            
        X = self.generate_features(matches)
        y = X.pop('target')
        self.feature_names = X.columns.tolist()
        
        split_idx = int(len(X) * (1 - float(settings.ML_VALIDATION_SPLIT)))
        X_train, X_test = X.iloc[:split_idx], X.iloc[split_idx:]
        y_train, y_test = y.iloc[:split_idx], y.iloc[split_idx:]
        
        self.model = self.train_model(X_train, y_train)
        metrics = self.evaluate_model(self.model, X_test, y_test)
        importance = self.model.get_score(importance_type='gain')
        model_path = self.save_model(self.model, version_tag, metrics, importance)
        
        return {
            'status': 'success',
            'version': version_tag,
            'model_path': model_path,
            'metrics': metrics,
            'n_samples': len(matches),
            'n_features': len(self.feature_names)
        }


if __name__ == "__main__":
    from app.core.database import get_db_pool
    
    logging.basicConfig(level=logging.INFO)
    db_pool = get_db_pool()
    pipeline = HybridTrainingPipeline(db_pool)
    version = datetime.now().strftime("%Y.%m.%d-001")
    result = pipeline.run_full_pipeline(version_tag=version)
    print(json.dumps(result, indent=2, default=str))
