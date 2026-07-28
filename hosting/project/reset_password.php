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

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'vendor/autoload.php';



$data = json_decode(file_get_contents("php://input"), true);
$email = $data['email'];
$new_password = password_hash($data['new_password'], PASSWORD_DEFAULT);

// Update the password in the database
$result = $mysqli->query("UPDATE users SET password = '$new_password', reset_code = NULL WHERE email = '$email'");

if ($result) {
    echo json_encode(["status" => "success", "message" => "Password has been reset successfully."]);
} else {
    echo json_encode(["status" => "error", "message" => "Error resetting password."]);
}
?>
