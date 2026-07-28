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

$user = $data['user'];
$previousEmail = $data['previousEmail'];
$changeEmail = $data['changeEmail'];
$changePassword = $data['changePassword'];
$currentPassword = $data['currentPassword'];
$newPassword = $data['newPassword'];
$confirmNewPassword = $data['confirmNewPassword'];

// Fetch the current user data
$query = "SELECT user_name, password FROM users WHERE email = ?";
$stmt = $conn->prepare($query);
$stmt->bind_param("s", $previousEmail);
$stmt->execute();
$result = $stmt->get_result();
$currentData = $result->fetch_assoc();
$stmt->close();

if (!$currentData) {
    echo json_encode(["success" => false, "message" => "User not found."]);
    $conn->close();
    exit();
}

// Update user_name if it has changed
if ($user['user_name'] !== $currentData['user_name']) {
    $query = "UPDATE users SET user_name = ? WHERE email = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param("ss", $user['user_name'], $previousEmail);
    if ($stmt->execute()) {
        echo json_encode(["success" => true, "message" => "Username updated successfully."]);
    } else {
        echo json_encode(["success" => false, "message" => "Failed to update username."]);
    }
    $stmt->close();
}

// Check and update email if requested
if ($changeEmail) {
    $query = "SELECT email FROM users WHERE email = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param("s", $user['email']);
    $stmt->execute();
    $result = $stmt->get_result();
    $emailExists = $result->fetch_assoc();
    $stmt->close();

    if ($emailExists) {
        echo json_encode(["success" => false, "message" => "Email already exists."]);
        $conn->close();
        exit();
    }

    $query = "UPDATE users SET email = ? WHERE email = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param("ss", $user['email'], $previousEmail);
    $stmt->execute();
    $stmt->close();
}

// Check and update password if requested
if ($changePassword) {
    // Verify current password
    if (!password_verify($currentPassword, $currentData['password'])) {
        echo json_encode(["success" => false, "message" => "Current password is incorrect."]);
        $conn->close();
        exit();
    }

    // Ensure new password matches confirmation
    if ($newPassword !== $confirmNewPassword) {
        echo json_encode(["success" => false, "message" => "New passwords do not match."]);
        $conn->close();
        exit();
    }

    // Encrypt the new password
    $encryptedPassword = password_hash($newPassword, PASSWORD_DEFAULT);

    // Update password in the database
    $query = "UPDATE users SET password = ? WHERE email = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param("ss", $encryptedPassword, $previousEmail);
    if ($stmt->execute()) {
        echo json_encode(["success" => true, "message" => "Password updated successfully."]);
    } else {
        echo json_encode(["success" => false, "message" => "Failed to update password."]);
    }
    $stmt->close();
}

$conn->close();
?>
