<?php
// Incluir el archivo de conexión a la BD
require_once '../config/database.php';

// Interceptar peticiones previas (Preflight) de React CORS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Leer el JSON puro (raw) que llega desde React
$raw_data = file_get_contents("php://input");
$data = json_decode($raw_data, true);

// Prevenir errores si los datos no llegan
if (!$data) {
    http_response_code(400); // 400 Bad Request
    echo json_encode(["success" => false, "message" => "Datos no recibidos."]);
    exit;
}

// Extraer las variables mapeando lo que React envió (name, email, password, roles)
$name = trim($data['name'] ?? '');
$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';
$roles_array = $data['roles'] ?? []; // Por ejemplo: ['player', 'coach']

// Pequeña validación de seguridad extra en el backend
if (empty($name) || empty($email) || empty($password) || empty($roles_array)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Todos los campos son obligatorios."]);
    exit;
}

// --- NUEVA VALIDACIÓN DE CONTRASEÑA (RNF02.1.1 y RNF02.1.2) ---

// 1. Validar longitud: Mínimo 8 y máximo 20 caracteres (RNF02.1.1)
$longitud_password = strlen($password);
if ($longitud_password < 8 || $longitud_password > 20) {
    http_response_code(400);
    echo json_encode([
        "success" => false, 
        "message" => "La contraseña debe tener entre 8 y 20 caracteres."
    ]);
    exit;
}

// 2. Validar complejidad: Al menos una mayúscula y un carácter especial (RNF02.1.2)
// Explicación del regex:
// (?=.*[A-Z]) asegura que haya al menos una mayúscula
// (?=.*[\W_]) asegura al menos un carácter especial (cualquier cosa que no sea letra o número, incluyendo guiones bajos)
if (!preg_match('/^(?=.*[A-Z])(?=.*[\W_]).+$/', $password)) {
    http_response_code(400);
    echo json_encode([
        "success" => false, 
        "message" => "La contraseña debe contener al menos una letra mayúscula y un carácter especial."
    ]);
    exit;
}

// ---------------------------------------------------------------

try {
    // 1. Comprobar si el email ya existe en la tabla `user`
    $stmt_check = $pdo->prepare("SELECT user_id FROM user WHERE email = ? LIMIT 1");
    $stmt_check->execute([$email]);
    
    if ($stmt_check->rowCount() > 0) {
        http_response_code(409); // 409 Conflict
        echo json_encode(["success" => false, "message" => "El correo electrónico ya está registrado."]);
        exit;
    }

    // Como son varias inserciones (tabla user y tabla user_role), usamos Transacciones
    $pdo->beginTransaction();

    // 2. Encriptar la contraseña (Muy importante por seguridad)
    $password_hash = password_hash($password, PASSWORD_BCRYPT);
    
    // 3. Insertar al nuevo usuario en la tabla `user`
    $stmt_user = $pdo->prepare("INSERT INTO user (name, email, password_hash) VALUES (?, ?, ?)");
    $stmt_user->execute([$name, $email, $password_hash]);
    
    // Recuperar el ID (número) autogenerado que le ha tocado a este usuario
    $new_user_id = $pdo->lastInsertId();

    // 4. Insertar los roles del usuario en la tabla puente `user_role`
    $stmt_role = $pdo->prepare("INSERT INTO user_role (user_id, role_id) VALUES (?, ?)");
    
    foreach ($roles_array as $role_string) {
        // Mappear el string de React ('player', 'coach') al ID de MySQL (1, 2)
        $role_id = 0;
        if ($role_string === 'player') $role_id = 1;
        if ($role_string === 'coach') $role_id = 2;
        
        if ($role_id !== 0) {
            $stmt_role->execute([$new_user_id, $role_id]);
        }
    }

    // 5. Confirmar y guardar todos los cambios en bloque (Commit)
    $pdo->commit();

    // 6. Respuesta de éxito para React
    http_response_code(201); // 201 Created
    echo json_encode([
        "success" => true,
        "message" => "Usuario registrado exitosamente.",
        "user_id" => $new_user_id
    ]);

} catch (\PDOException $e) {
    // En caso de que algo explote (BD caída, sintaxis mal), revertimos todo (Rollback)
    $pdo->rollBack();
    http_response_code(500); // 500 Internal Server Error
    echo json_encode(["success" => false, "message" => "Error del servidor: " . $e->getMessage()]);
}
?>