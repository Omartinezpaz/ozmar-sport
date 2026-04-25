-- backend/db/migrations/007_ml_features.sql

-- Histórico de partidos con resultados reales para entrenamiento ML
CREATE TABLE IF NOT EXISTS ml_match_history (
    match_id INTEGER PRIMARY KEY, -- Cambiado a INTEGER para compatibilidad
    home_team_id INTEGER NOT NULL,
    away_team_id INTEGER NOT NULL,
    match_date TIMESTAMPTZ NOT NULL,
    home_score INT,
    away_score INT,
    home_xg DECIMAL(5,2),
    away_xg DECIMAL(5,2),
    weather_condition VARCHAR(50),
    is_derby BOOLEAN DEFAULT FALSE,
    home_odds DECIMAL(6,3),
    away_odds DECIMAL(6,3),
    draw_odds DECIMAL(6,3),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Features pre-calculadas para entrenamiento
CREATE TABLE IF NOT EXISTS ml_training_features (
    feature_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    match_id INTEGER REFERENCES ml_match_history(match_id),
    poisson_home_win DECIMAL(5,4),
    poisson_draw DECIMAL(5,4),
    poisson_away_win DECIMAL(5,4),
    momentum_home_last5 DECIMAL(4,3),
    momentum_away_last5 DECIMAL(4,3),
    h2h_advantage DECIMAL(4,3),
    injury_impact_home DECIMAL(3,2),
    injury_impact_away DECIMAL(3,2),
    weather_rain_factor DECIMAL(3,2),
    days_rest_home INT,
    days_rest_away INT,
    target_outcome INT, -- 0=Away, 1=Draw, 2=Home
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Registro de versiones de modelos entrenados
CREATE TABLE IF NOT EXISTS ml_model_versions (
    version_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    model_name VARCHAR(100) NOT NULL,
    version_tag VARCHAR(50) NOT NULL,
    metrics_json JSONB,
    feature_importance JSONB,
    model_path VARCHAR(255),
    is_production BOOLEAN DEFAULT FALSE,
    trained_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para optimizar el entrenamiento
CREATE INDEX IF NOT EXISTS idx_ml_history_date ON ml_match_history(match_date);
CREATE INDEX IF NOT EXISTS idx_ml_features_match ON ml_training_features(match_id);
