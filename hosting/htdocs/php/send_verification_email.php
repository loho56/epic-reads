<?php
header("Access-Control-Allow-Origin: https://epicreads.free.nf");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

define('SECURE_ACCESS', true);
include 'secure/config.php';

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'vendor/autoload.php';

function sendVerificationEmail($conn, $user_id, $verification_url) {
    $stmt = $conn->prepare("SELECT email FROM users WHERE user_id = ?");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($row = $result->fetch_assoc()) {
        $user_email = $row['email'];

        $mail = new PHPMailer(true);
        try {
            $mail->isSMTP();
            $mail->Host = 'smtp.gmail.com';
            $mail->SMTPAuth = true;

            // Hardcoded email credentials (keep as per your request)
            $mail->Username = 'epicreads32@gmail.com';
            $mail->Password = 'fqol mxbj syom xdjb';
            $mail->SMTPSecure = 'tls';
            $mail->Port = 587;

            $mail->setFrom('your-email@gmail.com', 'EpicReads');
            $mail->addAddress($user_email);
            $mail->Subject = "Email Verification";
            $mail->isHTML(true);
            $mail->Body = "Please click the following link to verify your email: <a href='$verification_url'>Verify Email</a>";

            $mail->send();
            return true;
        } catch (Exception $e) {
            return false;
        }
    }
    return false;
}
?>
