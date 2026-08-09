<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../config/database.php";

$data = json_decode(file_get_contents("php://input"), true);
$user_id = isset($_GET['user_id']) ? intval($_GET['user_id']) : (isset($data['user_id']) ? intval($data['user_id']) : 0);
$current_team_id = isset($_GET['team_id']) ? intval($_GET['team_id']) : (isset($data['team_id']) ? intval($data['team_id']) : 0);

if ($user_id <= 0) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "user_id no válido"]);
    exit;
}

try {
    // 1. Fetch Wellness History
    $wellness_sql = "SELECT date, sleep_quality, fatigue, muscle_soreness, mood 
                     FROM wellness 
                     WHERE user_id = :user_id 
                     ORDER BY date ASC";
    $wellness_stmt = $pdo->prepare($wellness_sql);
    $wellness_stmt->execute([":user_id" => $user_id]);
    $wellness_history = $wellness_stmt->fetchAll(PDO::FETCH_ASSOC);

    // 2. Fetch Sessions History (with workload)
    $sessions_sql = "SELECT ts.date, ts.session_type, ts.team_id, ts.duration_minutes, ps.workload, ps.perceived_rpe, 
                            t.name as team_name
                     FROM playersession ps
                     JOIN trainingsession ts ON ps.session_id = ts.session_id
                     LEFT JOIN team t ON ts.team_id = t.team_id
                     WHERE ps.user_id = :user_id
                     ORDER BY ts.date ASC, ts.session_id ASC";
    $sessions_stmt = $pdo->prepare($sessions_sql);
    $sessions_stmt->execute([":user_id" => $user_id]);
    $raw_sessions = $sessions_stmt->fetchAll(PDO::FETCH_ASSOC);

    // Process sessions and apply privacy rule
    $sessions_history = [];
    $daily_workload = []; // For ACWR calculation

    foreach ($raw_sessions as $session) {
        // Privacy rule: if session belongs to another team, hide team name
        $is_other_team = ($session['team_id'] !== null && $current_team_id !== 0 && $session['team_id'] != $current_team_id);
        
        $session_data = [
            'date' => $session['date'],
            'session_type' => $session['session_type'],
            'workload' => $session['workload'],
            'perceived_rpe' => $session['perceived_rpe'],
            'duration_minutes' => $session['duration_minutes'],
            'team_name' => $is_other_team ? 'Otro Equipo' : ($session['team_name'] ?? 'Individual')
        ];
        $sessions_history[] = $session_data;

        // Group workload by date for ACWR
        $date = $session['date'];
        if (!isset($daily_workload[$date])) {
            $daily_workload[$date] = 0;
        }
        $daily_workload[$date] += $session['workload'];
    }

    // 3. Compute ACWR History
    $acwr_history = [];
    if (!empty($daily_workload)) {
        $dates = array_keys($daily_workload);
        sort($dates);
        $first_date = new DateTime($dates[0]);
        $last_date = new DateTime(end($dates));
        $last_date->modify('+1 day'); // include the last day

        $interval = new DateInterval('P1D');
        $daterange = new DatePeriod($first_date, $interval, $last_date);

        $workloads = [];
        foreach ($daterange as $date) {
            $date_str = $date->format("Y-m-d");
            $workloads[$date_str] = isset($daily_workload[$date_str]) ? $daily_workload[$date_str] : 0;
        }

        // We need to map wellness by date for easy lookup
        $wellness_by_date = [];
        foreach ($wellness_history as $w) {
            $wellness_by_date[$w['date']] = $w;
        }

        // Now calculate rolling 7-day and 28-day averages
        $sorted_dates = array_keys($workloads);
        foreach ($sorted_dates as $i => $current_date) {
            $acute_sum = 0;
            $chronic_sum = 0;

            // Go back up to 28 days
            for ($j = 0; $j < 28; $j++) {
                $past_date_idx = $i - $j;
                if ($past_date_idx >= 0) {
                    $past_date = $sorted_dates[$past_date_idx];
                    $val = $workloads[$past_date];
                    if ($j < 7) {
                        $acute_sum += $val;
                    }
                    $chronic_sum += $val;
                }
            }

            $acute_avg = $acute_sum / 7;
            $chronic_avg = $chronic_sum / 28;
            $acwr = 0;
            if ($chronic_avg > 0) {
                $acwr = round($acute_avg / $chronic_avg, 2);
            }

            // Compute IGR for this day
            $igr = null;
            if ($i >= 27) { // After learning period
                $acwr_norm = min(abs($acwr - 1) / 0.7, 1);
                if (isset($wellness_by_date[$current_date])) {
                    $w_data = $wellness_by_date[$current_date];
                    $dolor_norm = $w_data['muscle_soreness'] / 10;
                    $fatiga_norm = $w_data['fatigue'] / 10;
                    $sueno_norm = (10 - $w_data['sleep_quality']) / 10;
                    $animo_norm = (10 - $w_data['mood']) / 10;
            
                    $igr = (0.5 * $acwr_norm) + 
                           (0.25 * $dolor_norm) + 
                           (0.15 * $fatiga_norm) + 
                           (0.05 * $sueno_norm) + 
                           (0.05 * $animo_norm);
                } else {
                    $igr = $acwr_norm;
                }
                $igr = round($igr, 2);
            }

            // Only output ACWR for days where a session happened or at least one per week
            // Let's output it for all days to have a continuous trend line, or just for session days
            // The requirement says "evolución del ACWR con línea de tendencia". Continuous is better.
            if ($i >= 27) { // After learning period
                $acwr_history[] = [
                    'date' => $current_date,
                    'acwr' => $acwr,
                    'igr' => $igr,
                    'acute_load' => round($acute_avg, 2),
                    'chronic_load' => round($chronic_avg, 2)
                ];
            } else {
                // Still in learning period, ACWR is not fully valid but we can still send null or partial
                $acwr_history[] = [
                    'date' => $current_date,
                    'acwr' => null,
                    'igr' => null,
                    'learning_period' => true,
                    'acute_load' => round($acute_avg, 2),
                    'chronic_load' => round($chronic_avg, 2)
                ];
            }
        }
    }

    // 4. Fetch Pain Reports History
    $pain_sql = "SELECT pr.pain_report_id, pr.body_zone_id, bz.name AS body_zone_name, pr.pain_level, pr.created_at
                 FROM painreport pr
                 JOIN bodyzone bz ON bz.body_zone_id = pr.body_zone_id
                 WHERE pr.user_id = :user_id
                 ORDER BY pr.created_at DESC";
    $pain_stmt = $pdo->prepare($pain_sql);
    $pain_stmt->execute([":user_id" => $user_id]);
    $pain_history = $pain_stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "success" => true,
        "wellness" => $wellness_history,
        "sessions" => $sessions_history,
        "acwr" => $acwr_history,
        "pain_reports" => $pain_history
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Error de base de datos: " . $e->getMessage()
    ]);
}
