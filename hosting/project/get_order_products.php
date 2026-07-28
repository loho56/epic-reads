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

if (!$data) {
    echo json_encode(["success" => false, "message" => "Invalid JSON input"]);
    exit();
}

$products = isset($data['products']) ? $data['products'] : [];

$books = [];
$collections = [];

foreach ($products as $product) {
    if ($product['type'] === 'book') {
        $books[] = $product['id'];
    } else if ($product['type'] === 'collection') {
        $collections[] = $product['id'];
    }
}

$book_details = [];
if (!empty($books)) {
    $book_ids = implode(',', $books);
    $query = "SELECT book_id, title, price FROM books WHERE book_id IN ($book_ids)";
    $result = $conn->query($query);
    while ($row = $result->fetch_assoc()) {
        $book_details[] = $row;
    }
}

$collection_details = [];
if (!empty($collections)) {
    $collection_ids = implode(',', $collections);
    $query = "SELECT collection_id, collection_name, price FROM collection WHERE collection_id IN ($collection_ids)";
    $result = $conn->query($query);
    while ($row = $result->fetch_assoc()) {
        $collection_details[] = $row;
    }
}

echo json_encode([
    "success" => true,
    "products" => array_merge($book_details, $collection_details)
]);

$conn->close();
?>
