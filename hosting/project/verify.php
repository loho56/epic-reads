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

$token = $_GET['token'];

if (empty($token)) {
    echo json_encode(["success" => false, "message" => "Invalid verification token."]);
    exit();
}

$query = "SELECT * FROM users WHERE verification_token = ?";
$stmt = $conn->prepare($query);
$stmt->bind_param("s", $token);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows == 1) {
    $user = $result->fetch_assoc();
    if ($user['is_verified'] == 1) {
        echo json_encode(["success" => true, "message" => "Your account is already verified."]);
    } else {
        $updateQuery = "UPDATE users SET is_verified = 1 WHERE verification_token = ?";
        $updateStmt = $conn->prepare($updateQuery);
        $updateStmt->bind_param("s", $token);
        
        if ($updateStmt->execute()) {
            echo json_encode(["success" => true, "message" => "Your account has been verified successfully."]);
        } else {
            echo json_encode(["success" => false, "message" => "Error verifying your account."]);
        }
        $updateStmt->close();
    }
} else {
    echo json_encode(["success" => false, "message" => "Invalid or expired verification token."]);
}

$stmt->close();
$conn->close();
?>
