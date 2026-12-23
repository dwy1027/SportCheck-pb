<?php
require_once '../config/database.php';
require_once 'helpers/auth.php';

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$auth = require_auth($pdo);
$user_id = (int) $auth['user_id'];

$nombre = $_POST['nombre'] ?? '';
$email = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';
$rolesJson = $_POST['roles'] ?? '[]';
$newRoles = json_decode($rolesJson, true) ?: [];

$roleNameToId = [
    'player' => 1,
    'coach'  => 2,
];

$allowedRoles = [];
foreach ($newRoles as $roleName) {
    if (isset($roleNameToId[$roleName])) {
        $allowedRoles[] = $roleName;
    }
}

try {
    $sql = "UPDATE user SET name = ?, email = ?";
    $params = [$nombre, $email];

    if (!empty($password)) {
        $hashedPassword = password_hash($password, PASSWORD_BCRYPT);
        $sql .= ", password_hash = ?";
        $params[] = $hashedPassword;
    }

    if (isset($_FILES['foto']) && $_FILES['foto']['error'] === UPLOAD_ERR_OK) {
        $tmpPath = $_FILES['foto']['tmp_name'];
        $size = (int) $_FILES['foto']['size'];
        if ($size <= 0 || $size > 2 * 1024 * 1024) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "La imagen debe pesar como máximo 2 MB"]);
            exit;
        }

        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($tmpPath);
        $allowedMimes = [
            'image/jpeg' => 'jpg',
            'image/png'  => 'png',
            'image/webp' => 'webp',
            'image/gif'  => 'gif',
        ];
        if (!isset($allowedMimes[$mime])) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Solo se permiten imágenes JPEG, PNG, WEBP o GIF"]);
            exit;
        }

        $targetDir = "../uploads/profiles/";
        if (!is_dir($targetDir)) {
            mkdir($targetDir, 0755, true);
        }

        $fileName = bin2hex(random_bytes(16)) . '.' . $allowedMimes[$mime];
        $targetFilePath = $targetDir . $fileName;

        if (move_uploaded_file($tmpPath, $targetFilePath)) {
            $sql .= ", profile_image = ?";
            $params[] = $fileName;
        }
    }

    $sql .= " WHERE user_id = ?";
    $params[] = $user_id;

    $stmt = $pdo->prepare($sql);
    $resultado = $stmt->execute($params);

    if (!empty($allowedRoles)) {
        $stmtDel = $pdo->prepare("DELETE FROM user_role WHERE user_id = ?");
        $stmtDel->execute([$user_id]);

        $stmtIns = $pdo->prepare("INSERT INTO user_role (user_id, role_id) VALUES (?, ?)");
        foreach ($allowedRoles as $roleName) {
            $stmtIns->execute([$user_id, $roleNameToId[$roleName]]);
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
    echo json_encode(["success" => false, "status" => "error", "message" => "Error al actualizar el perfil"]);
}
