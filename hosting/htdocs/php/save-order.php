<?php
header("Access-Control-Allow-Origin: https://epicreads.free.nf");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS"); // Allowing POST and OPTIONS methods
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With"); // Allowing specific headers
header("Content-Type: application/json; charset=UTF-8");

define('SECURE_ACCESS', true);

include 'secure/config.php';

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0); // Stop further execution of the script for OPTIONS request
}

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

$data = json_decode(file_get_contents("php://input"), true);

error_log(print_r($data, true));

$user_id = $data['user_id'] ?? null;
$command_number = $data['command_number'] ?? null;
$total_price = $data['total_price'] ?? null;
$products = $data['products'] ?? null;
$status = $data['status'] ?? 'confirming';
$payment_method = $data['payment_method'] ?? null;
$dilevery_location = $data['location_id'] ?? null;
$order_date = $data['order_date'] ?? null;
$delivery_method = $data['delivery_method'] ?? null; // Add this line

if (!$user_id || !$command_number || !$total_price || !$products || !$payment_method || !$dilevery_location || !$order_date || !$delivery_method) {
    echo json_encode(["success" => false, "message" => "Invalid input data."]);
    exit();
}

$query = "INSERT INTO orders (user_id, command_number, total_price, products, status, payment_method, dilevery_location_id, order_date, delivery_method) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";

$stmt = $conn->prepare($query);

if (!$stmt) {
    echo json_encode(["success" => false, "message" => "SQL prepare error: " . $conn->error]);
    exit();
}

$stmt->bind_param("iisssssss", $user_id, $command_number, $total_price, $products, $status, $payment_method, $dilevery_location, $order_date, $delivery_method);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Order saved successfully."]);
} else {
    echo json_encode(["success" => false, "message" => "Failed to save order: " . $stmt->error]);
}

$stmt->close();
$conn->close();
?>