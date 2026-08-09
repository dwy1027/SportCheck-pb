<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type");

require_once "../config/database.php";
require_once "helpers/calculate_helper.php";


if (!isset($_GET["user_id"])) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Falta el parámetro: user_id"
    ]);
    exit;
}

$user_id = intval($_GET["user_id"]);

try {
    // Recalcular ACWR y IGR al consultar el estado
    calculate_and_save_acwr_igr($user_id, $pdo);

    $stmt = $pdo->prepare(
        "SELECT status, acwr, wellness, injury_risk, updated_at
         FROM playerstatus
         WHERE user_id = :user_id"
    );
    $stmt->execute([":user_id" => $user_id]);
    $row = $stmt->fetch();

    // Contar registros de wellness (siempre, independientemente de playerstatus)
    $days_elapsed = 0;
    $sql_wellness = "SELECT COUNT(*) as wellness_count FROM wellness WHERE user_id = :user_id";
    $stmt_wellness = $pdo->prepare($sql_wellness);
    $stmt_wellness->execute([":user_id" => $user_id]);
    $res_wellness = $stmt_wellness->fetch();
    if ($res_wellness) {
        $days_elapsed = (int)$res_wellness['wellness_count'];
    }

    if ($row) {
        // Calcular risk_level a partir de injury_risk (IGR)
        $igr = $row["injury_risk"];
        $risk_level = null;
        if ($igr !== null) {
            $igr_val = floatval($igr);
            if ($igr_val <= 0.5)
                $risk_level = "Green";
            elseif ($igr_val <= 0.75)
                $risk_level = "Yellow";
            else
                $risk_level = "Red";
        }

        echo json_encode([
            "success"      => true,
            "status"       => $row["status"],
            "acwr"         => $row["acwr"],
            "wellness"     => $row["wellness"],
            "injury_risk"  => $igr,
            "risk_level"   => $risk_level,
            "days_elapsed" => $days_elapsed,
            "updated_at"   => $row["updated_at"]
        ]);
    } else {
        // No hay fila en playerstatus aún, pero sí devolvemos days_elapsed
        echo json_encode([
            "success"      => false,
            "days_elapsed" => $days_elapsed,
            "message"      => "No existe estado para este usuario"
        ]);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Error de base de datos: " . $e->getMessage()
    ]);
}
?>