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
$products = $data['products'] ?? [];

if (empty($products)) {
    echo json_encode(["success" => false, "message" => "No products provided."]);
    exit();
}

$productIds = [];
foreach ($products as $product) {
    $productIds[] = $product['bookId'];
}

$placeholders = implode(',', array_fill(0, count($productIds), '?'));
$query = "SELECT book_id, title, price FROM books WHERE book_id IN ($placeholders)";
$stmt = $conn->prepare($query);
$stmt->bind_param(str_repeat('i', count($productIds)), ...$productIds);

$stmt->execute();
$result = $stmt->get_result();

$books = [];
while ($row = $result->fetch_assoc()) {
    $books[] = $row;
}

echo json_encode(["success" => true, "books" => $books]);

$stmt->close();
$conn->close();
?>
