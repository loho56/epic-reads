<?php
header("Access-Control-Allow-Origin: https://epicreads.free.nf");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS"); // Allowing POST and OPTIONS methods
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With"); // Allowing specific headers
header("Content-Type: application/json; charset=UTF-8");

define('SECURE_ACCESS', true);

include 'secure/config.php';

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0); // Stop further execution for OPTIONS request
}

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    die(json_encode(["success" => false, "message" => "Connection failed: " . $conn->connect_error]));
}

// Get the raw POST data
$input = file_get_contents('php://input');
$data = json_decode($input, true);

// Check if the required data is present
if (isset($data['user_name']) && isset($data['action']) && $data['action'] === 'delete') {
    $user_name = $conn->real_escape_string($data['user_name']); // Sanitize input

    // Use prepared statements to prevent SQL injection
    $query = "DELETE FROM users WHERE user_name = ? AND role != 'admin'"; // Prevent deleting admin users
    $stmt = $conn->prepare($query);
    $stmt->bind_param("s", $user_name);

    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            echo json_encode(["success" => true, "message" => "User deleted successfully."]);
        } else {
            echo json_encode(["success" => false, "message" => "User not found or cannot delete admin."]);
        }
    } else {
        echo json_encode(["success" => false, "message" => "Failed to delete user."]);
    }

    $stmt->close();
} else {
    echo json_encode(["success" => false, "message" => "Invalid request data. 'user_name' and 'action' are required."]);
}

$conn->close();
?>