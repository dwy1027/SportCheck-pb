-- ============================================
-- SportCheck - Schema Base de Datos
-- Versión: 1.0 (Actualizado según contrato)
-- Fecha: 2025-03-17
-- ============================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- Eliminar tablas si existen
DROP TABLE IF EXISTS alerts;
DROP TABLE IF EXISTS igr_logs;
DROP TABLE IF EXISTS workload_logs;
DROP TABLE IF EXISTS training_sessions;
DROP TABLE IF EXISTS wellness_logs;
DROP TABLE IF EXISTS injury_recommendations;
DROP TABLE IF EXISTS team_players;
DROP TABLE IF EXISTS teams;
DROP TABLE IF EXISTS sessions;
DROP TABLE IF EXISTS users;

-- ============================================
-- 1. USERS - Usuarios del sistema
-- ============================================
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL COMMENT 'Email único para login',
    password_hash VARCHAR(255) NOT NULL COMMENT 'Contraseña BCrypt',
    name VARCHAR(100) NOT NULL COMMENT 'Nombre completo',
    role ENUM('player', 'coach') NOT NULL COMMENT 'Rol: jugador o entrenador',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Usuarios (jugadores y entrenadores)';

-- ============================================
-- 2. SESSIONS - Sesiones PHP (opcional)
-- ============================================
CREATE TABLE sessions (
    id VARCHAR(128) PRIMARY KEY COMMENT 'Session ID de PHP',
    user_id INT NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Gestión de sesiones';

-- ============================================
-- 3. TEAMS - Equipos deportivos
-- ============================================
CREATE TABLE teams (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    access_code VARCHAR(20) UNIQUE NOT NULL COMMENT 'Código único (ej: JUV-8K2M)',
    coach_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (coach_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_access_code (access_code),
    INDEX idx_coach (coach_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Equipos creados por entrenadores';

-- ============================================
-- 4. TEAM_PLAYERS - Relación N:M equipos-jugadores
-- ============================================
CREATE TABLE team_players (
    team_id INT NOT NULL,
    player_id INT NOT NULL,
    status ENUM('active', 'injured', 'inactive') DEFAULT 'active',
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    PRIMARY KEY (team_id, player_id),
    FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
    FOREIGN KEY (player_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_player (player_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Jugadores en equipos';

-- ============================================
-- 5. WELLNESS_LOGS - Registro diario wellness
-- ============================================
CREATE TABLE wellness_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    player_id INT NOT NULL,
    date DATE NOT NULL,
    sleep_quality INT NOT NULL COMMENT '1-10',
    fatigue INT NOT NULL COMMENT '1-10',
    muscle_soreness INT NOT NULL COMMENT '1-10',
    mood INT NOT NULL COMMENT '1-10',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE KEY unique_player_date (player_id, date),
    FOREIGN KEY (player_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_player_date (player_id, date DESC),
    
    CHECK (sleep_quality BETWEEN 1 AND 10),
    CHECK (fatigue BETWEEN 1 AND 10),
    CHECK (muscle_soreness BETWEEN 1 AND 10),
    CHECK (mood BETWEEN 1 AND 10)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Wellness diario';

-- ============================================
-- 6. TRAINING_SESSIONS - Sesiones entrenamiento
-- ============================================
CREATE TABLE training_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    team_id INT NULL COMMENT 'NULL si individual',
    date DATE NOT NULL,
    duration_minutes INT NOT NULL,
    estimated_rpe INT NULL COMMENT '1-10, NULL si individual',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
    INDEX idx_team_date (team_id, date DESC),
    INDEX idx_date (date DESC),
    
    CHECK (duration_minutes > 0 AND duration_minutes <= 300),
    CHECK (estimated_rpe IS NULL OR (estimated_rpe BETWEEN 1 AND 10))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Sesiones entrenamiento';

-- ============================================
-- 7. WORKLOAD_LOGS - Carga entrenamiento individual
-- ============================================
CREATE TABLE workload_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    player_id INT NOT NULL,
    session_id INT NULL,
    date DATE NOT NULL,
    rpe INT NOT NULL COMMENT '1-10',
    duration_minutes INT NOT NULL,
    workload INT NOT NULL COMMENT 'RPE × duración',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (player_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (session_id) REFERENCES training_sessions(id) ON DELETE SET NULL,
    INDEX idx_player_date (player_id, date DESC),
    INDEX idx_session (session_id),
    
    CHECK (rpe BETWEEN 1 AND 10),
    CHECK (duration_minutes > 0 AND duration_minutes <= 300),
    CHECK (workload > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Carga individual';

-- ============================================
-- 8. INJURY_RECOMMENDATIONS - Recomendaciones preventivas
-- ============================================
CREATE TABLE injury_recommendations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    muscle_group VARCHAR(50) NOT NULL,
    recommendation_text TEXT NOT NULL,
    video_url VARCHAR(255) NULL,
    severity_min INT DEFAULT 5 COMMENT '1-10',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_muscle_group (muscle_group),
    
    CHECK (severity_min BETWEEN 1 AND 10)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Base conocimiento preventiva';

-- ============================================
-- 9. IGR_LOGS - Historial IGR
-- ============================================
CREATE TABLE igr_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    player_id INT NOT NULL,
    date DATE NOT NULL,
    acwr DECIMAL(4,2) NULL,
    acwr_norm DECIMAL(3,2) NULL,
    dolor_norm DECIMAL(3,2) NOT NULL,
    fatiga_norm DECIMAL(3,2) NOT NULL,
    sueno_norm DECIMAL(3,2) NOT NULL,
    animo_norm DECIMAL(3,2) NOT NULL,
    igr DECIMAL(3,2) NOT NULL,
    risk_level ENUM('green', 'yellow', 'red') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE KEY unique_player_date (player_id, date),
    FOREIGN KEY (player_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_player_date (player_id, date DESC),
    INDEX idx_risk_level (risk_level),
    
    CHECK (acwr IS NULL OR acwr >= 0),
    CHECK (acwr_norm IS NULL OR (acwr_norm BETWEEN 0 AND 1)),
    CHECK (dolor_norm BETWEEN 0 AND 1),
    CHECK (fatiga_norm BETWEEN 0 AND 1),
    CHECK (sueno_norm BETWEEN 0 AND 1),
    CHECK (animo_norm BETWEEN 0 AND 1),
    CHECK (igr BETWEEN 0 AND 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Historial IGR';

-- ============================================
-- 10. ALERTS - Alertas automáticas
-- ============================================
CREATE TABLE alerts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    player_id INT NOT NULL,
    coach_id INT NOT NULL,
    alert_type ENUM('high_pain', 'high_fatigue', 'poor_sleep', 'igr_yellow', 'igr_red', 'return_from_injury') NOT NULL,
    description TEXT NOT NULL,
    severity ENUM('low', 'medium', 'high', 'critical') NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    
    FOREIGN KEY (player_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (coach_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_coach_active (coach_id, is_active),
    INDEX idx_player_active (player_id, is_active),
    INDEX idx_alert_type (alert_type),
    INDEX idx_created_at (created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Alertas automáticas';

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================
-- FIN DEL SCHEMA
-- ============================================