<?php
require_once '../config/database.php';

// Interceptar peticiones previas (Preflight) de React CORS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$raw_data = file_get_contents("php://input");
$data = json_decode($raw_data, true);

if (!$data) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Datos no recibidos."]);
    exit;
}

$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';

if (empty($email) || empty($password)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Correo y contraseña requeridos."]);
    exit;
}

try {
    // 1. Buscar el usuario mediante el email introducido
    $stmt = $pdo->prepare("SELECT user_id, name, password_hash, profile_image FROM user WHERE email = ? LIMIT 1");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    // 2. Comprobar si existe el usuario Y SI la contraseña matchea con el hash guardado
    if ($user && password_verify($password, $user['password_hash'])) {
        
        // 3. Generar un Token API seguro de 64 caracteres
        $api_token = bin2hex(random_bytes(32));
        
        // Pasarlo a la base de datos (Opcional, pero muy común para sesiones)
        $update_token = $pdo->prepare("UPDATE user SET api_token = ? WHERE user_id = ?");
        $update_token->execute([$api_token, $user['user_id']]);

        // 4. Buscar también qué roles tiene este usuario para dárselos a React
        $stmt_roles = $pdo->prepare("
            SELECT r.name 
            FROM role r
            JOIN user_role ur ON r.id_role = ur.role_id
            WHERE ur.user_id = ?
        ");
        $stmt_roles->execute([$user['user_id']]);
        /* 
          PDO::FETCH_COLUMN devuelve un Array simple: ["player", "coach"]
          en lugar de [{"name":"player"}, {"name":"coach"}]
        */
        $rolesDb = $stmt_roles->fetchAll(PDO::FETCH_COLUMN);
        $_SESSION['user_id'] = $user['user_id'];

        // 5. Comprobar si ha hecho el wellness hoy (solo si es player)
        $has_completed_wellness = false;
        if (in_array('player', $rolesDb)) {
            $stmt_wellness = $pdo->prepare("SELECT 1 FROM wellness WHERE user_id = ? AND date = CURDATE() LIMIT 1");
            $stmt_wellness->execute([$user['user_id']]);
            if ($stmt_wellness->fetchColumn()) {
                $has_completed_wellness = true;
            }
        }

        http_response_code(200);
        echo json_encode([
            "success" => true,
            "message" => "Login correcto.",
            "token" => $api_token,
            "user" => [
                "id" => $user['user_id'],
                "name" => $user['name'],
                "email" => $email,
                "roles" => $rolesDb,
                "profile_image" => $user['profile_image'] ?? null,
                "has_completed_wellness" => $has_completed_wellness
            ]
        ]);
        
    } else {
        // Credenciales inválidas. (Por seguridad, siempre el mismo error sin dar pistas)
        http_response_code(401); // 401 Unauthorized
        echo json_encode(["success" => false, "message" => "Correo electrónico o contraseña incorrectos."]);
    }
} catch (\PDOException $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Error del servidor: " . $e->getMessage()]);
}
?>
