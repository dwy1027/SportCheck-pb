<?php

function create_alert_if_not_exists($pdo, $user_id, $type, $message) {
    // Comprobar si ya existe una alerta del mismo tipo sin resolver para este usuario
    $stmt = $pdo->prepare("SELECT alert_id FROM alert WHERE user_id = ? AND type = ? AND (resolved = 0 OR resolved_coach = 0) LIMIT 1");
    $stmt->execute([$user_id, $type]);
    if (!$stmt->fetch()) {
        $insertStmt = $pdo->prepare("INSERT INTO alert (user_id, type, message, created_at, resolved) VALUES (?, ?, ?, NOW(), 0)");
        $insertStmt->execute([$user_id, $type, $message]);
    }
}

function check_wellness_alerts($user_id, $pdo) {
    // Obtener el registro de wellness más reciente de hoy
    $stmt = $pdo->prepare("SELECT * FROM wellness WHERE user_id = ? ORDER BY date DESC LIMIT 1");
    $stmt->execute([$user_id]);
    $latest = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$latest) return;

    // RF10.1: dolor muscular > 7
    if ($latest['muscle_soreness'] > 7) {
        create_alert_if_not_exists($pdo, $user_id, 'muscle_soreness', "El jugador ha reportado dolor muscular elevado (" . $latest['muscle_soreness'] . ").");
    } else {
        // ¿Resolver automáticamente si la condición ya no aplica? Opcional, pero es buena práctica.
        // Los requisitos no indican resolución automática, dejaremos que los entrenadores lo resuelvan.
    }

    // RF10.2: fatiga > 8 durante 3 días consecutivos
    $stmtFatigue = $pdo->prepare("SELECT fatigue FROM wellness WHERE user_id = ? ORDER BY date DESC LIMIT 3");
    $stmtFatigue->execute([$user_id]);
    $fatigueHistory = $stmtFatigue->fetchAll(PDO::FETCH_COLUMN);

    if (count($fatigueHistory) >= 3) {
        $consecutiveFatigue = true;
        foreach ($fatigueHistory as $f) {
            if ($f <= 8) {
                $consecutiveFatigue = false;
                break;
            }
        }
        if ($consecutiveFatigue) {
            create_alert_if_not_exists($pdo, $user_id, 'consecutive_fatigue', "El jugador ha reportado fatiga > 8 durante 3 días consecutivos.");
        }
    }

    // RF10.3: calidad del sueño < 4 durante 7 días
    $stmtSleep = $pdo->prepare("SELECT sleep_quality FROM wellness WHERE user_id = ? ORDER BY date DESC LIMIT 7");
    $stmtSleep->execute([$user_id]);
    $sleepHistory = $stmtSleep->fetchAll(PDO::FETCH_COLUMN);

    if (count($sleepHistory) >= 7) {
        $consecutiveSleep = true;
        foreach ($sleepHistory as $s) {
            if ($s >= 4) {
                $consecutiveSleep = false;
                break;
            }
        }
        if ($consecutiveSleep) {
            create_alert_if_not_exists($pdo, $user_id, 'poor_sleep', "El jugador ha reportado mala calidad de sueño (< 4) durante 7 días.");
        }
    }
}

function check_igr_alerts($user_id, $igr, $pdo) {
    // RF10.7: Comprobar si el jugador está lesionado. Si lo está, no generar alertas ACWR/IGR.
    $stmtStatus = $pdo->prepare("SELECT status FROM playerstatus WHERE user_id = ? LIMIT 1");
    $stmtStatus->execute([$user_id]);
    $playerStatus = $stmtStatus->fetchColumn();

    if ($playerStatus === 'injured') {
        return; // No generar alerta
    }

    // Determinar nivel de riesgo (coincide con la lógica de calculate_helper.php)
    // RF10.4: IGR zona amarilla
    if ($igr > 0.5 && $igr <= 0.75) {
        create_alert_if_not_exists($pdo, $user_id, 'igr_yellow', "El IGR del jugador ha entrado en Zona Amarilla (" . $igr . ").");
    } 
    // RF10.5: IGR zona roja
    elseif ($igr > 0.75) {
        create_alert_if_not_exists($pdo, $user_id, 'igr_red', "El IGR del jugador ha entrado en Zona Roja (" . $igr . "). Riesgo elevado.");
    }
}
