<?php
// Configuración de cabeceras para permitir CORS (Comunicación con React en el puerto 3000)
$origin = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '*';
header("Access-Control-Allow-Origin: $origin");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

// Variables de entorno para XAMPP local
$host = "localhost";
$db_name = "sportcheck_db";
$username = "root";  // Usuario por defecto en XAMPP
$password = "";      // Contraseña por defecto vacía en XAMPP
$charset = "utf8mb4";

// Opción de configuración para PDO (Caché de consultas, manejo de errores como Excepciones)
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

$dsn = "mysql:host=$host;dbname=$db_name;charset=$charset";

try {
    // Instanciar la conexión a la base de datos
    $pdo = new PDO($dsn, $username, $password, $options);
} catch (\PDOException $e) {
    // Si falla, detenemos la ejecución y mandamos el error al cliente (React)
    http_response_code(500);
    echo json_encode([
        "success" => false, 
        "message" => "Error de conexión a la Base de Datos: " . $e->getMessage()
    ]);
    exit;
}
?>