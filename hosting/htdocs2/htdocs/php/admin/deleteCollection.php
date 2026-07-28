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

// Get the raw POST data
$input = file_get_contents('php://input');
$data = json_decode($input, true);

// Check if the required data is present
if (isset($data['id']) && isset($data['action']) && $data['action'] === 'delete') {
    $collection_id = (int) $data['id'];

    $query = "DELETE FROM collection WHERE collection_id = $collection_id";

    if ($conn->query($query)) {
        echo json_encode(["success" => true, "message" => "Collection deleted successfully."]);
    } else {
        echo json_encode(["success" => false, "message" => "Failed to delete collection."]);
    }
} else {
    echo json_encode(["success" => false, "message" => "Invalid request data."]);
}

$conn->close();
?>