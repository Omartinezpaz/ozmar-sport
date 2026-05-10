# backend/app/ml/training_pipeline.py
"""
Pipeline de entrenamiento para el Motor Híbrido XGBoost + Poisson.
Ingesta datos históricos desde PostgreSQL, genera features y entrena el modelo.
"""
from __future__ import annotations

import json
import logging
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Optional, Any

import numpy as np
import pandas as pd
import xgboost as xgb
from psycopg2 import pool
from psycopg2.extras import RealDictCursor
from sklearn.metrics import brier_score_loss, log_loss
from sklearn.model_selection import TimeSeriesSplit

from app.config import settings
from app.core.database import get_db_connection
from app.ml.feature_engineering import (
    calculate_h2h_stats,
    calculate_injury_impact,
    calculate_momentum,
    calculate_weather_factor,
)
from app.ml.poisson_engine import calculate_dixon_coles_probs

logger = logging.getLogger(__name__)

# ─── Constantes ───────────────────────────────────────────────────────────────

_DEFAULT_LOOKBACK = 365
_TARGET_AWAY = 0
_TARGET_DRAW = 1
_TARGET_HOME = 2

# ─── Pipeline ─────────────────────────────────────────────────────────────────

class HybridTrainingPipeline:
    """Pipeline completo para entrenar y validar el modelo híbrido."""
    
    def __init__(self, db_pool: pool.SimpleConnectionPool):
        self.db_pool = db_pool
        self.model: Optional[xgb.Booster] = None
        self.feature_names: List[str] = []
        
    def _xgb_params(self) -> dict[str, Any]:
        """Centraliza los hiperparámetros del modelo."""
        return {
            'objective':        'multi:softprob',
            'num_class':        3,
            'max_depth':        int(settings.XGB_MAX_DEPTH),
            'learning_rate':    float(settings.XGB_LEARNING_RATE),
            'subsample':        float(settings.XGB_SUBSAMPLE),
            'colsample_bytree': float(settings.XGB_COLSAMPLE_BYTREE),
            'n_jobs':           2,  # Limitado para evitar saturación del CPU en entornos compartidos
            'random_state':     42
        }

    def fetch_historical_matches(self, lookback_days: int = _DEFAULT_LOOKBACK) -> pd.DataFrame:
        """Extrae partidos históricos con datos enriquecidos desde PostgreSQL."""
        query = """
            SELECT 
                mh.*,
                ht.name as home_team,
                at.name as away_team
            FROM ml_match_history mh
            JOIN teams ht ON mh.home_team_id = ht.id
            JOIN teams at ON mh.away_team_id = at.id
            WHERE mh.match_date >= NOW() - INTERVAL %s
                AND mh.home_score IS NOT NULL
            ORDER BY mh.match_date ASC
        """
        interval = f'{lookback_days} days'
        
        with get_db_connection(self.db_pool) as conn:
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                cur.execute(query, (interval,))
                data = cur.fetchall()
                return pd.DataFrame(data)
    
    def generate_features(self, matches_df: pd.DataFrame) -> pd.DataFrame:
        """Genera el dataset de features para entrenamiento."""
        logger.info(f"Generando features para {len(matches_df)} partidos...")
        features_list = []
        
        for i, (idx, match) in enumerate(matches_df.iterrows()):
            # 1. Probabilidades base Dixon-Coles
            poisson = calculate_dixon_coles_probs(
                home_goals_avg=float(match.get('home_avg_gf') or 1.3),
                away_goals_avg=float(match.get('away_avg_gf') or 1.1),
                home_conceded_avg=float(match.get('home_avg_ga') or 1.1),
                away_conceded_avg=float(match.get('away_avg_ga') or 1.4)
            )
            
            # 2. Features contextuales
            feature_row = {
                # Features estadísticas (Poisson)
                'poisson_home_win': poisson.home_win_prob,
                'poisson_draw':     poisson.draw_prob,
                'poisson_away_win': poisson.away_win_prob,
                
                # Momentum y forma
                'momentum_home': calculate_momentum(match.get('home_form') or ''),
                'momentum_away': calculate_momentum(match.get('away_form') or ''),
                
                # Head-to-Head y Ventaja
                'h2h_advantage': calculate_h2h_stats(match['home_team_id'], match['away_team_id']),
                
                # Impacto de bajas y lesiones
                'injury_impact_home': calculate_injury_impact(match.get('home_injuries')),
                'injury_impact_away': calculate_injury_impact(match.get('away_injuries')),
                
                # Factores externos y descanso
                'weather_rain_factor': calculate_weather_factor(match.get('weather_condition')),
                'is_derby':            int(match.get('is_derby', False)),
                'days_rest_home':      float(match.get('days_rest_home') or 3.0),
                'days_rest_away':      float(match.get('days_rest_away') or 3.0),
                
                # Valor de mercado (odds implícitas)
                'implied_prob_home': 1.0 / float(match['home_odds']) if match.get('home_odds') else 0.5,
                'implied_prob_away': 1.0 / float(match['away_odds']) if match.get('away_odds') else 0.3,
                
                # Target: 0=Away win, 1=Draw, 2=Home win
                'target': _TARGET_HOME if match['home_score'] > match['away_score'] 
                         else _TARGET_AWAY if match['away_score'] > match['home_score'] 
                         else _TARGET_DRAW
            }
            features_list.append(feature_row)

            # Limpieza periódica
            if (i + 1) % 100 == 0:
                import gc
                gc.collect()
        
        return pd.DataFrame(features_list)
    
    def train_model(self, X: pd.DataFrame, y: pd.Series) -> xgb.Booster:
        """Entrena el modelo XGBoost con validación temporal (TimeSeriesSplit)."""
        params = self._xgb_params()
        tscv = TimeSeriesSplit(n_splits=3)
        
        best_score = float('inf')
        best_model = None
        
        for train_idx, val_idx in tscv.split(X):
            X_train, X_val = X.iloc[train_idx], X.iloc[val_idx]
            y_train, y_val = y.iloc[train_idx], y.iloc[val_idx]
            
            dtrain = xgb.DMatrix(X_train, label=y_train, feature_names=X.columns.tolist())
            dval   = xgb.DMatrix(X_val,   label=y_val,   feature_names=X.columns.tolist())
            
            model = xgb.train(
                params,
                dtrain,
                num_boost_round=int(settings.XGB_N_ESTIMATORS),
                evals=[(dval, 'validation')],
                early_stopping_rounds=15,
                verbose_eval=False
            )
            
            val_preds = model.predict(dval)
            val_loss  = log_loss(y_val, val_preds, labels=[0, 1, 2])
            
            if val_loss < best_score:
                best_score = val_loss
                best_model = model
        
        logger.info(f"Modelo entrenado. Mejor log_loss: {best_score:.4f}")
        return best_model
    
    def evaluate_model(self, model: xgb.Booster, X_test: pd.DataFrame, 
                      y_test: pd.Series) -> Dict[str, float]:
        """Evalúa el modelo con métricas de performance y de negocio."""
        dtest = xgb.DMatrix(X_test, label=y_test, feature_names=X_test.columns.tolist())
        preds_proba = model.predict(dtest)
        preds_class = np.argmax(preds_proba, axis=1)
        
        return {
            'log_loss':           float(log_loss(y_test, preds_proba, labels=[0, 1, 2])),
            'brier_score_home':   float(brier_score_loss(y_test == _TARGET_HOME, preds_proba[:, 2])),
            'accuracy':           float((preds_class == y_test).mean()),
            'value_hit_rate':     self._calculate_value_hit_rate(y_test, preds_proba, X_test)
        }
    
    def _calculate_value_hit_rate(self, y_true: pd.Series, 
                                preds_proba: np.ndarray,
                                features: pd.DataFrame,
                                threshold: float = 0.05) -> float:
        """Calcula el porcentaje de aciertos en apuestas detectadas con 'valor'."""
        implied_home = features['implied_prob_home'].to_numpy()
        model_home   = preds_proba[:, 2]
        
        value_bets = (model_home - implied_home) > threshold
        if not any(value_bets):
            return 0.0
        
        home_wins = (y_true == _TARGET_HOME).to_numpy()
        return float((value_bets & home_wins).sum() / value_bets.sum())
    
    def save_model(self, model: xgb.Booster, version_tag: str, 
                  metrics: Dict, feature_importance: Dict) -> str:
        """Persiste el modelo en disco y registra la versión en la DB."""
        model_dir = Path(settings.ML_MODEL_STORAGE_PATH)
        model_dir.mkdir(parents=True, exist_ok=True)
        
        filename   = f"hybrid_v{version_tag}.json"
        model_path = model_dir / filename
        model.save_model(str(model_path))
        
        # Guardar metadatos locales para redundancia
        metadata = {
            'version':     version_tag,
            'features':    self.feature_names,
            'metrics':     metrics,
            'importance':  feature_importance,
            'timestamp':   datetime.now().isoformat()
        }
        with open(model_dir / f"meta_v{version_tag}.json", 'w') as f:
            json.dump(metadata, f, indent=2)
        
        self._register_model_version(version_tag, metrics, feature_importance, str(model_path))
        return str(model_path)
    
    def _register_model_version(self, version_tag: str, metrics: Dict,
                             feature_importance: Dict, model_path: str):
        """Inserta el registro de la versión en la tabla ml_model_versions."""
        query = """
            INSERT INTO ml_model_versions 
            (model_name, version_tag, metrics_json, feature_importance, model_path)
            VALUES (%s, %s, %s, %s, %s)
        """
        with get_db_connection(self.db_pool) as conn:
            with conn.cursor() as cur:
                cur.execute(query, (
                    'hybrid_ensemble_v3',
                    version_tag,
                    json.dumps(metrics),
                    json.dumps(feature_importance),
                    model_path
                ))
                conn.commit()

    def run_full_pipeline(self, version_tag: str) -> Dict:
        """Ejecución end-to-end del entrenamiento."""
        logger.info(f"Iniciando Pipeline v{version_tag}")
        
        # 1. Extracción
        matches = self.fetch_historical_matches(lookback_days=int(settings.ML_TRAINING_DATA_DAYS))
        if len(matches) < 50:
            return {'status': 'error', 'message': f'Insuficientes datos: {len(matches)} partidos'}
            
        # 2. Features
        X = self.generate_features(matches)
        y = X.pop('target')
        self.feature_names = X.columns.tolist()
        
        # 3. Split cronológico
        split_idx = int(len(X) * (1 - float(settings.ML_VALIDATION_SPLIT)))
        X_train, X_test = X.iloc[:split_idx], X.iloc[split_idx:]
        y_train, y_test = y.iloc[:split_idx], y.iloc[split_idx:]
        
        # 4. Train & Eval
        self.model = self.train_model(X_train, y_train)
        metrics    = self.evaluate_model(self.model, X_test, y_test)
        importance = self.model.get_score(importance_type='gain')
        
        # 5. Save
        model_path = self.save_model(self.model, version_tag, metrics, importance)
        
        return {
            'status':     'success',
            'version':    version_tag,
            'path':       model_path,
            'metrics':    metrics,
            'samples':    len(matches)
        }

if __name__ == "__main__":
    from app.core.database import get_db_pool
    
    logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
    
    db_pool = get_db_pool()
    pipeline = HybridTrainingPipeline(db_pool)
    
    tag = datetime.now().strftime("%Y.%m.%d-%H%M")
    result = pipeline.run_full_pipeline(version_tag=tag)
    print(json.dumps(result, indent=2))
