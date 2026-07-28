<?php
header("Access-Control-Allow-Origin: https://epicreads.free.nf");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: text/html; charset=UTF-8"); // Set content type to HTML

define('SECURE_ACCESS', true);

include 'secure/config.php';

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

$token = $_GET['token'];

if (empty($token)) {
    die("<script>alert('Invalid verification token.'); window.location.href = 'https://epicreads.free.nf/login';</script>");
}

$query = "SELECT * FROM users WHERE verification_token = ?";
$stmt = $conn->prepare($query);
$stmt->bind_param("s", $token);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows == 1) {
    $user = $result->fetch_assoc();
    if ($user['is_verified'] == 1) {
        echo "<script>alert('Your account is already verified.'); window.location.href = 'https://epicreads.free.nf/login';</script>";
    } else {
        $updateQuery = "UPDATE users SET is_verified = 1 WHERE verification_token = ?";
        $updateStmt = $conn->prepare($updateQuery);
        $updateStmt->bind_param("s", $token);
        
        if ($updateStmt->execute()) {
            echo "<script>alert('Your account has been verified successfully.'); window.location.href = 'https://epicreads.free.nf/login';</script>";
        } else {
            echo "<script>alert('Error verifying your account.'); window.location.href = 'https://epicreads.free.nf/login';</script>";
        }
        $updateStmt->close();
    }
} else {
    echo "<script>alert('Invalid or expired verification token.'); window.location.href = 'https://epicreads.free.nf/login';</script>";
}

$stmt->close();
$conn->close();
?>
