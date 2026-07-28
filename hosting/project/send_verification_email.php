<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json");

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'vendor/autoload.php';

// Function to send email verification
function sendVerificationEmail($email, $verification_url, $user_id) {
    // Connect to database to fetch the user's email if needed
    $mysqli = new mysqli("localhost", "root", "", "projet");
    if ($mysqli->connect_error) {
        die("Connection failed: " . $mysqli->connect_error);
    }

    // Fetch the user's email from the database using user_id
    $result = $mysqli->query("SELECT email FROM users WHERE user_id = $user_id");
    $user = $result->fetch_assoc();
    $user_email = $user['email']; // Make sure this fetches the correct email

    // Set up PHPMailer to send an email
    $mail = new PHPMailer(true);
    try {
        // Set up PHPMailer to send an email
        $mail->isSMTP();
        $mail->Host = 'smtp.gmail.com';  // Your SMTP provider
        $mail->SMTPAuth = true;
        $mail->Username = 'loh9736@gmail.com'; // Your email here
        $mail->Password = 'ipxa brxd qwur pkie'; // Your email password here
        $mail->SMTPSecure = 'tls';
        $mail->Port = 587;

        // Set email headers and body
        $mail->setFrom('your-email@gmail.com', 'EpicReads');
        $mail->addAddress($user_email);
        $mail->Subject = "Email Verification";
        $mail->isHTML(true);
        $mail->Body = "Please click the following link to verify your email: <a href='$verification_url'>Verify Email</a>";

        // Send the email
        $mail->send();
        return true;
    } catch (Exception $e) {
        return false;
    }
}
?>
