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

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

$data = json_decode(file_get_contents("php://input"), true);

if (isset($data['title'], $data['author'], $data['genre'], $data['serie'], $data['description'], $data['image_url'], $data['pages'], $data['copies'], $data['price'])) {
    $stmt = $conn->prepare("INSERT INTO books (title, author, genre, serie, description, image_url, pages, copies, price) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
    $stmt->bind_param(
        "ssssssiid",
        $data['title'],
        $data['author'],
        $data['genre'],
        $data['serie'],
        $data['description'],
        $data['image_url'],
        $data['pages'],
        $data['copies'],
        $data['price']
    );

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Book added successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to add book']);
    }

    $stmt->close();
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid input data']);
}

$conn->close();
?>