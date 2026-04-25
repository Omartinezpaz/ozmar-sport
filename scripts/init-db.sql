-- ============================================================
-- OZMAR-SPORT-DEPORTES: Esquema Completo
-- ============================================================

-- EXTENSIONES
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- 1. GEOGRAFÍA Y FEDERACIONES
CREATE TABLE IF NOT EXISTS countries (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(3) UNIQUE NOT NULL,
    code2 VARCHAR(2),
    flag_url VARCHAR(500),
    continent VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS federations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    short_name VARCHAR(20),
    logo_url VARCHAR(500),
    country_id INTEGER REFERENCES countries(id),
    type VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW()
);

-- 2. COMPETICIONES
CREATE TABLE IF NOT EXISTS competitions (
    id SERIAL PRIMARY KEY,
    external_id VARCHAR(100) UNIQUE,
    name VARCHAR(200) NOT NULL,
    short_name VARCHAR(50),
    slug VARCHAR(200) UNIQUE,
    logo_url VARCHAR(500),
    country_id INTEGER REFERENCES countries(id),
    federation_id INTEGER REFERENCES federations(id),
    type VARCHAR(50),
    level INTEGER,
    is_active BOOLEAN DEFAULT TRUE,
    is_featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS competition_seasons (
    id SERIAL PRIMARY KEY,
    competition_id INTEGER NOT NULL REFERENCES competitions(id),
    external_id VARCHAR(100),
    name VARCHAR(100),
    year INTEGER,
    start_date DATE,
    end_date DATE,
    is_current BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS competition_groups (
    id SERIAL PRIMARY KEY,
    season_id INTEGER NOT NULL REFERENCES competition_seasons(id),
    name VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW()
);

-- 3. EQUIPOS Y JUGADORES
CREATE TABLE IF NOT EXISTS teams (
    id SERIAL PRIMARY KEY,
    external_id VARCHAR(100) UNIQUE,
    name VARCHAR(200) NOT NULL,
    short_name VARCHAR(50),
    slug VARCHAR(200) UNIQUE,
    logo_url VARCHAR(500),
    country_id INTEGER REFERENCES countries(id),
    stadium VARCHAR(200),
    stadium_capacity INTEGER,
    founded_year INTEGER,
    elo_rating FLOAT DEFAULT 1500.0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS players (
    id SERIAL PRIMARY KEY,
    external_id VARCHAR(100) UNIQUE,
    name VARCHAR(200) NOT NULL,
    nationality INTEGER REFERENCES countries(id),
    date_of_birth DATE,
    position VARCHAR(50),
    photo_url VARCHAR(500),
    current_team_id INTEGER REFERENCES teams(id),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS team_squads (
    id SERIAL PRIMARY KEY,
    team_id INTEGER NOT NULL REFERENCES teams(id),
    player_id INTEGER NOT NULL REFERENCES players(id),
    season_id INTEGER REFERENCES competition_seasons(id),
    jersey_number INTEGER,
    is_captain BOOLEAN DEFAULT FALSE,
    joined_at DATE,
    left_at DATE,
    UNIQUE(team_id, player_id, season_id)
);

-- 4. PARTIDOS Y EVENTOS
CREATE TABLE IF NOT EXISTS matches (
    id SERIAL PRIMARY KEY,
    external_id VARCHAR(100) UNIQUE,
    competition_id INTEGER NOT NULL REFERENCES competitions(id),
    season_id INTEGER REFERENCES competition_seasons(id),
    group_id INTEGER REFERENCES competition_groups(id),
    home_team_id INTEGER NOT NULL REFERENCES teams(id),
    away_team_id INTEGER NOT NULL REFERENCES teams(id),
    scheduled_at TIMESTAMP NOT NULL,
    status VARCHAR(30) DEFAULT 'scheduled',
    minute INTEGER,
    score_home INTEGER,
    score_away INTEGER,
    score_ht_home INTEGER,
    score_ht_away INTEGER,
    venue VARCHAR(200),
    referee VARCHAR(200),
    round VARCHAR(100),
    leg INTEGER,
    aggregate_home INTEGER,
    aggregate_away INTEGER,
    slug VARCHAR(300) UNIQUE,
    raw_data JSONB,
    last_synced_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS match_events (
    id SERIAL PRIMARY KEY,
    external_id VARCHAR(100),
    match_id INTEGER NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    team_id INTEGER REFERENCES teams(id),
    player_id INTEGER REFERENCES players(id),
    assist_player_id INTEGER REFERENCES players(id),
    type VARCHAR(50),
    minute INTEGER,
    extra_time INTEGER,
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS match_statistics (
    id SERIAL PRIMARY KEY,
    match_id INTEGER NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    team_id INTEGER NOT NULL REFERENCES teams(id),
    possession FLOAT,
    passes_total INTEGER,
    passes_accurate INTEGER,
    pass_accuracy FLOAT,
    shots_total INTEGER,
    shots_on_target INTEGER,
    shots_off_target INTEGER,
    shots_blocked INTEGER,
    corners INTEGER,
    offsides INTEGER,
    fouls INTEGER,
    yellow_cards INTEGER,
    red_cards INTEGER,
    xg FLOAT,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(match_id, team_id)
);

CREATE TABLE IF NOT EXISTS match_lineups (
    id SERIAL PRIMARY KEY,
    match_id INTEGER NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    team_id INTEGER NOT NULL REFERENCES teams(id),
    player_id INTEGER NOT NULL REFERENCES players(id),
    formation VARCHAR(20),
    position VARCHAR(50),
    is_starter BOOLEAN DEFAULT TRUE,
    jersey_number INTEGER,
    rating FLOAT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 5. CLASIFICACIONES Y HEAD-TO-HEAD
CREATE TABLE IF NOT EXISTS standings (
    id SERIAL PRIMARY KEY,
    season_id INTEGER NOT NULL REFERENCES competition_seasons(id),
    group_id INTEGER REFERENCES competition_groups(id),
    team_id INTEGER NOT NULL REFERENCES teams(id),
    position INTEGER,
    played INTEGER DEFAULT 0,
    won INTEGER DEFAULT 0,
    drawn INTEGER DEFAULT 0,
    lost INTEGER DEFAULT 0,
    goals_for INTEGER DEFAULT 0,
    goals_against INTEGER DEFAULT 0,
    goal_difference INTEGER GENERATED ALWAYS AS (goals_for - goals_against) STORED,
    points INTEGER DEFAULT 0,
    form VARCHAR(20),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(season_id, team_id, group_id)
);

CREATE TABLE IF NOT EXISTS head_to_head (
    id SERIAL PRIMARY KEY,
    team_a_id INTEGER NOT NULL REFERENCES teams(id),
    team_b_id INTEGER NOT NULL REFERENCES teams(id),
    total_matches INTEGER DEFAULT 0,
    team_a_wins INTEGER DEFAULT 0,
    team_b_wins INTEGER DEFAULT 0,
    draws INTEGER DEFAULT 0,
    team_a_goals INTEGER DEFAULT 0,
    team_b_goals INTEGER DEFAULT 0,
    last_match_id INTEGER REFERENCES matches(id),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(team_a_id, team_b_id)
);

-- 6. PREDICCIONES IA
CREATE TABLE IF NOT EXISTS predictions (
    id SERIAL PRIMARY KEY,
    match_id INTEGER NOT NULL REFERENCES matches(id),
    model_version VARCHAR(50),
    home_win_prob FLOAT,
    draw_prob FLOAT,
    away_win_prob FLOAT,
    predicted_home_goals FLOAT,
    predicted_away_goals FLOAT,
    predicted_score_home INTEGER,
    predicted_away_score INTEGER,
    confidence_score FLOAT,
    ai_analysis TEXT,
    is_featured BOOLEAN DEFAULT FALSE,
    generated_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(match_id, model_version)
);

CREATE TABLE IF NOT EXISTS prediction_features (
    id SERIAL PRIMARY KEY,
    prediction_id INTEGER REFERENCES predictions(id),
    match_id INTEGER NOT NULL REFERENCES matches(id),
    feature_data JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 7. USUARIOS, SUSCRIPCIONES Y MONETIZACIÓN
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    avatar_url VARCHAR(500),
    country_id INTEGER REFERENCES countries(id),
    timezone VARCHAR(50) DEFAULT 'America/Bogota',
    language VARCHAR(10) DEFAULT 'es',
    favorite_team_id INTEGER REFERENCES teams(id),
    role VARCHAR(20) DEFAULT 'user',
    is_active BOOLEAN DEFAULT TRUE,
    is_verified BOOLEAN DEFAULT FALSE,
    last_login_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS subscription_plans (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    display_name VARCHAR(100),
    price_monthly DECIMAL(10,2),
    price_yearly DECIMAL(10,2),
    features JSONB,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS subscriptions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    plan_id INTEGER NOT NULL REFERENCES subscription_plans(id),
    status VARCHAR(30),
    current_period_end TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 8. TELEGRAM
CREATE TABLE IF NOT EXISTS telegram_users (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    telegram_id BIGINT UNIQUE NOT NULL,
    chat_id BIGINT,
    notify_predictions BOOLEAN DEFAULT TRUE,
    is_active BOOLEAN DEFAULT TRUE,
    joined_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS telegram_messages_log (
    id SERIAL PRIMARY KEY,
    telegram_user_id INTEGER REFERENCES telegram_users(id),
    direction VARCHAR(10),
    content TEXT,
    sent_at TIMESTAMP DEFAULT NOW()
);

-- 9. QUINIELAS
CREATE TABLE IF NOT EXISTS quinielas (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE,
    user_id INTEGER NOT NULL REFERENCES users(id),
    name VARCHAR(200) NOT NULL,
    share_code VARCHAR(20) UNIQUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS quiniela_picks (
    id SERIAL PRIMARY KEY,
    quiniela_id INTEGER NOT NULL REFERENCES quinielas(id) ON DELETE CASCADE,
    match_id INTEGER NOT NULL REFERENCES matches(id),
    predicted_home INTEGER,
    predicted_away INTEGER,
    points_earned INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(quiniela_id, match_id)
);

-- 10. ADMIN Y LOGS
CREATE TABLE IF NOT EXISTS admin_settings (
    id SERIAL PRIMARY KEY,
    key VARCHAR(100) UNIQUE NOT NULL,
    value TEXT,
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ad_slots (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS api_sync_log (
    id SERIAL PRIMARY KEY,
    endpoint VARCHAR(200),
    status VARCHAR(20),
    records_fetched INTEGER DEFAULT 0,
    error_message TEXT,
    synced_at TIMESTAMP DEFAULT NOW()
);
