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

// Check if email exists
$result = $mysqli->query("SELECT user_id FROM users WHERE email = '$email'");
if ($result->num_rows == 0) {
    echo json_encode(["status" => "error", "message" => "Email not found"]);
    exit();
}

$verification_code = rand(100000, 999999); // Generate random 6-digit code
$mysqli->query("UPDATE users SET reset_code = '$verification_code' WHERE email = '$email'");

$mail = new PHPMailer(true);
try {
    $mail->isSMTP();
    $mail->Host = 'smtp.gmail.com';
    $mail->SMTPAuth = true;
    $mail->Username = 'loh9736@gmail.com';
    $mail->Password = 'ipxa brxd qwur pkie';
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
    echo json_encode(["status" => "error", "message" => $mail->ErrorInfo]);
}
?>
