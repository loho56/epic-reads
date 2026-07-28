<?php
header("Access-Control-Allow-Origin: https://epicreads.free.nf"); // Allow specific origin
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE"); // Allow necessary HTTP methods
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With"); // Allow specific headers
header("Content-Type: application/json; charset=UTF-8");

// Handle preflight request (OPTIONS method)
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

define('SECURE_ACCESS', true);
include 'secure/config.php';

// Database connection
$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    die(json_encode(['success' => false, 'message' => 'Connection failed: ' . $conn->connect_error]));
}

// Get JSON data
$data = json_decode(file_get_contents("php://input"), true);

if (isset($data['book_id'], $data['title'], $data['author'], $data['genre'], $data['serie'], $data['image_url'], $data['pages'], $data['copies'], $data['price'])) {
    $stmt = $conn->prepare(
        "UPDATE books SET title = ?, author = ?, genre = ?, serie = ?, image_url = ?, pages = ?, copies = ?, price = ? WHERE book_id = ?"
    );
    $stmt->bind_param(
        "sssssiidi",
        $data['title'],
        $data['author'],
        $data['genre'],
        $data['serie'],
        $data['image_url'],
        $data['pages'],
        $data['copies'],
        $data['price'],
        $data['book_id']
    );

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Book updated successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to update book']);
    }

    $stmt->close();
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid input data']);
}

$conn->close();
?>