<?php
require_once "alerts_helper.php";

function calculate_and_save_acwr_igr($user_id, $pdo) {
    try {
        // Obtener la fecha de la primera sesión y las sumas de cargas (últimos 7 y 28 días)
        $sql = "SELECT 
                    MIN(ts.date) as first_session_date,
                    SUM(CASE WHEN DATEDIFF(CURRENT_DATE(), ts.date) < 7 THEN ps.workload ELSE 0 END) as sum_acute,
                    SUM(CASE WHEN DATEDIFF(CURRENT_DATE(), ts.date) < 28 THEN ps.workload ELSE 0 END) as sum_chronic
                FROM playersession ps
                JOIN trainingsession ts ON ps.session_id = ts.session_id
                WHERE ps.user_id = :user_id";
                
        $stmt = $pdo->prepare($sql);
        $stmt->execute([":user_id" => $user_id]);
        $result = $stmt->fetch();

        if (!$result || !$result['first_session_date']) {
            return [
                "success" => true,
                "message" => "No hay datos de sesiones para este jugador.",
                "acwr" => null
            ];
        }

        $first_session_date = $result['first_session_date'];
        $sum_acute = $result['sum_acute'] ? floatval($result['sum_acute']) : 0;
        $sum_chronic = $result['sum_chronic'] ? floatval($result['sum_chronic']) : 0;

        //Calcular días transcurridos desde la primera sesión
        $datetime1 = new DateTime($first_session_date);
        $datetime2 = new DateTime(); // Fecha actual
        //Ignorar horas para la diferencia de días
        $datetime1->setTime(0, 0, 0);
        $datetime2->setTime(0, 0, 0);
        
        $interval = $datetime1->diff($datetime2);
        $days_elapsed = $interval->days + 1; // Incluyendo el primer día

        if ($days_elapsed < 28) {
            $message = "Período de aprendizaje - Día {$days_elapsed}/28";
            
            return [
                "success" => true,
                "message" => $message,
                "acwr" => null,
                "learning_period" => true,
                "days_elapsed" => $days_elapsed
            ];
        }

        // Calcular ACWR: (carga media últimos 7 días) / (carga media últimos 28 días)
        $acute_avg = $sum_acute / 7;
        $chronic_avg = $sum_chronic / 28;

        $acwr = 0;
        if ($chronic_avg > 0) {
            $acwr = round($acute_avg / $chronic_avg, 2);
        }

        // Guardar o actualizar en playerstatus
        $igr = null;
        if ($acwr < 0.8) {
            $acwr_norm = 0.1;
        } elseif ($acwr <= 1.3) {
            $acwr_norm = 0.3;
        } elseif ($acwr <= 1.5) {
            $acwr_norm = 0.6;
        } else {
            $acwr_norm = 1;
        }
        
        // Buscar wellness de HOY
        $wellness_sql = "SELECT sleep_quality, fatigue, muscle_soreness, mood 
                         FROM wellness 
                         WHERE user_id = :user_id AND date = CURRENT_DATE()
                         ORDER BY date DESC LIMIT 1";
        $wellness_stmt = $pdo->prepare($wellness_sql);
        $wellness_stmt->execute([":user_id" => $user_id]);
        $wellness_data = $wellness_stmt->fetch();

        if ($wellness_data) {
            $dolor_norm = $wellness_data['muscle_soreness'] / 10;
            $fatiga_norm = $wellness_data['fatigue'] / 10;
            $sueno_norm = (10 - $wellness_data['sleep_quality']) / 10;
            $animo_norm = (10 - $wellness_data['mood']) / 10;

            $igr = (0.5 * $acwr_norm) + 
                   (0.25 * $dolor_norm) + 
                   (0.15 * $fatiga_norm) + 
                   (0.05 * $sueno_norm) + 
                   (0.05 * $animo_norm);
        } else {
            // Si no hay wellness hoy, IGR = ACWR_norm
            $igr = $acwr_norm;
        }
        
        $igr = round($igr, 2);

        $update_sql = "INSERT INTO playerstatus (user_id, acwr, injury_risk, updated_at) 
                       VALUES (:user_id, :acwr, :injury_risk, CURRENT_TIMESTAMP) 
                       ON DUPLICATE KEY UPDATE 
                       acwr = VALUES(acwr), 
                       injury_risk = VALUES(injury_risk),
                       updated_at = VALUES(updated_at)";
                       
        $update_stmt = $pdo->prepare($update_sql);
        $update_stmt->execute([
            ":user_id" => $user_id,
            ":acwr" => $acwr,
            ":injury_risk" => $igr
        ]);

        // Trigger IGR alerts check
        check_igr_alerts($user_id, $igr, $pdo);

        // Calcular risk_level para la respuesta
        $risk_level = null;
        if ($igr !== null) {
            if ($igr <= 0.5) $risk_level = "Green";
            elseif ($igr <= 0.75) $risk_level = "Yellow";
            else $risk_level = "Red";
        }

        return [
            "success" => true,
            "message" => "ACWR e IGR calculados y guardados correctamente.",
            "acwr" => $acwr,
            "igr" => $igr,
            "risk_level" => $risk_level,
            "learning_period" => false
        ];

    } catch (PDOException $e) {
        return [
            "success" => false,
            "message" => "Error de base de datos: " . $e->getMessage()
        ];
    }
}
