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

$products = $data['products']; // Array of book_id and quantity

$bookDetails = [];
foreach ($products as $product) {
    $book_id = $product['bookId'];
    $query = "SELECT title, price FROM books WHERE book_id = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param("i", $book_id);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows > 0) {
        $book = $result->fetch_assoc();
        $book['quantity'] = $product['quantity'];
        $bookDetails[] = $book;
    }
    $stmt->close();
}

if (count($bookDetails) > 0) {
    echo json_encode(["success" => true, "books" => $bookDetails]);
} else {
    echo json_encode(["success" => false, "message" => "No books found."]);
}

$conn->close();
?>
