<?php
header("Access-Control-Allow-Origin: https://epicreads.free.nf");
header("Access-Control-Allow-Methods: POST, OPTIONS"); 
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With"); 
header("Content-Type: application/json; charset=UTF-8");

define('SECURE_ACCESS', true);
include 'secure/config.php';

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    die(json_encode(["success" => false, "message" => "Database connection failed: " . $conn->connect_error]));
}

// Retrieve and validate data
$data = json_decode(file_get_contents("php://input"), true);
if (
    empty($data['user_id']) || empty($data['first_name']) || empty($data['last_name']) ||
    empty($data['state']) || empty($data['city']) || empty($data['address']) || empty($data['phone_number'])
) {
    echo json_encode(["success" => false, "message" => "Missing required fields."]);
    exit();
}

$user_id = $data['user_id'];
$first_name = $data['first_name'];
$last_name = $data['last_name'];
$state = $data['state'];
$city = $data['city'];
$address = $data['address'];
$phone_number = $data['phone_number'];

// Validate phone number
if (!is_numeric($phone_number) || strlen((string)$phone_number) > 11) {
    echo json_encode(["success" => false, "message" => "Invalid phone number."]);
    exit();
}

// Insert into database using MySQLi
$query = "INSERT INTO locations (user_id, first_name, last_name, state, city, address, phone_number) 
          VALUES (?, ?, ?, ?, ?, ?, ?)";
$stmt = $conn->prepare($query);
$stmt->bind_param("issssss", $user_id, $first_name, $last_name, $state, $city, $address, $phone_number);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "New location added successfully."]);
} else {
    echo json_encode(["success" => false, "message" => "Failed to add location."]);
}

$stmt->close();
$conn->close();
?>
