<?php
require_once '../config/database.php';

// Cabeceras CORS resueltas en database.php (pero las interceptamos preflight por si acaso)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Inicializar variables esperadas de $_POST 
$user_id = $_POST['user_id'] ?? null;
$nombre = $_POST['nombre'] ?? '';
$email = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';
// Roles enviados como JSON string desde el frontend, ej: '["player","coach"]'
$rolesJson = $_POST['roles'] ?? '[]';
$newRoles = json_decode($rolesJson, true) ?: [];

if (!$user_id) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "El ID de usuario (user_id) es obligatorio"]);
    exit;
}

// Mapa de nombre de rol → id_role (según la tabla `role` de la BD)
$roleNameToId = [
    'player' => 1,
    'coach'  => 2,
    'admin'  => 3,
];

try {
    // ── 1. Actualizar datos básicos del usuario ──
    $sql = "UPDATE user SET name = ?, email = ?";
    $params = [$nombre, $email];
    
    // Si la contraseña existe, la procesamos
    if (!empty($password)) {
        $hashedPassword = password_hash($password, PASSWORD_BCRYPT);
        $sql .= ", password_hash = ?";
        $params[] = $hashedPassword;
    }
    
    // Tratamiento de foto de perfil
    if (isset($_FILES['foto']) && $_FILES['foto']['error'] === UPLOAD_ERR_OK) {
        $targetDir = "../uploads/profiles/";
        
        if (!is_dir($targetDir)) {
            mkdir($targetDir, 0777, true);
        }
        
        // Generamos un nombre protegido usando timestamp
        $fileName = time() . "_" . basename($_FILES["foto"]["name"]);
        $targetFilePath = $targetDir . $fileName;
        
        // Ejecutamos el traslado físico del disco
        if (move_uploaded_file($_FILES["foto"]["tmp_name"], $targetFilePath)) {
            $sql .= ", profile_image = ?";
            $params[] = $fileName;
        }
    }
    
    // Finalizamos la consulta inyectando el blindaje del target
    $sql .= " WHERE user_id = ?";
    $params[] = $user_id;

    $stmt = $pdo->prepare($sql);
    $resultado = $stmt->execute($params);

    // ── 2. Actualizar roles en user_role ──
    // Solo actualizamos si el frontend envió roles (array no vacío)
    if (!empty($newRoles)) {
        // Borrar todos los roles actuales del usuario
        $stmtDel = $pdo->prepare("DELETE FROM user_role WHERE user_id = ?");
        $stmtDel->execute([$user_id]);

        // Insertar los nuevos roles
        $stmtIns = $pdo->prepare("INSERT INTO user_role (user_id, role_id) VALUES (?, ?)");
        foreach ($newRoles as $roleName) {
            $roleId = $roleNameToId[$roleName] ?? null;
            if ($roleId !== null) {
                $stmtIns->execute([$user_id, $roleId]);
            }
        }
    }
    
    if ($resultado) {
        $response = ["success" => true, "status" => "success", "message" => "Perfil actualizado en BD correctamente"];
        if (isset($fileName)) {
            $response["profile_image"] = $fileName;
        }
        echo json_encode($response);
    } else {
        http_response_code(500);
        echo json_encode(["success" => false, "status" => "error", "message" => "No se guardó"]);
    }

} catch (\PDOException $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "status" => "error", "message" => "Error DB fatal: " . $e->getMessage()]);
}
?>