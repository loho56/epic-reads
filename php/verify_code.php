<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

header("Access-Control-Allow-Origin: https://epicreads.free.nf");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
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
if (!$data) {
    echo json_encode(["status" => "error", "message" => "Invalid input"]);
    exit();
}

$email = $data['email'];
$code = $data['code'];

// Check if code matches using prepared statement
$stmt = $conn->prepare("SELECT * FROM users WHERE email = ? AND reset_code = ?");
$stmt->bind_param("ss", $email, $code);  // "ss" means two string parameters
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows == 0) {
    echo json_encode(["status" => "error", "message" => "Invalid code"]);
    exit();
}

// If code is valid, return success and do not send the password in the email.
echo json_encode(["status" => "success", "message" => "Code verified. Please reset your password."]);
$stmt->close();
$conn->close();
?>
