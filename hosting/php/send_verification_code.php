<?php
header("Access-Control-Allow-Origin: https://epicreads.free.nf");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

define('SECURE_ACCESS', true);

include 'secure/config.php'; // Ensure this file contains secure DB credentials (e.g., environment variables)

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0); // Stop further execution of the script for OPTIONS request
}

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    die(json_encode(["status" => "error", "message" => "Connection failed: " . $conn->connect_error]));
}

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'vendor/autoload.php';

$data = json_decode(file_get_contents("php://input"), true);
$email = $data['email'];

// Validate email format
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(["status" => "error", "message" => "Invalid email format"]);
    exit();
}

// Check if email exists in the database securely using prepared statements
$stmt = $conn->prepare("SELECT user_id FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows == 0) {
    echo json_encode(["status" => "error", "message" => "Email not found"]);
    $stmt->close();
    exit();
}

// Generate a random 6-digit verification code
$verification_code = rand(100000, 999999);

// Update the reset code in the database using a prepared statement
$stmt = $conn->prepare("UPDATE users SET reset_code = ? WHERE email = ?");
$stmt->bind_param("is", $verification_code, $email);
$stmt->execute();
$stmt->close();

// Prepare and send the email securely
$mail = new PHPMailer(true);
try {
    $mail->isSMTP();
    $mail->Host = 'smtp.gmail.com';
    $mail->SMTPAuth = true;
    
    // Use environment variables or a config file for email credentials (do NOT hardcode)
    $mail->Username = 'epicreads32@gmail.com';
    $mail->Password = 'fqol mxbj syom xdjb';
    $mail->SMTPSecure = 'tls';
    $mail->Port = 587;

    $mail->setFrom('your-email@gmail.com', 'EpicReads');
    $mail->addAddress($email);
    $mail->Subject = "Password Reset Code";
    $mail->isHTML(true);
    $mail->Body = "<p>Your verification code is: <strong>$verification_code</strong></p>";

    $mail->send();
    echo json_encode(["status" => "success"]);
} catch (Exception $e) {
    echo json_encode(["status" => "error", "message" => "Mailer Error: " . $mail->ErrorInfo]);
}
?>
