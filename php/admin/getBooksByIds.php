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

$collection_id = isset($_GET['collection_id']) ? (int)$_GET['collection_id'] : 0;

if ($collection_id <= 0) {
    echo json_encode(["success" => false, "message" => "Invalid collection ID."]);
    exit();
}

// Fetch book IDs from the collection_books table
$query = "SELECT book_id FROM collection_books WHERE collection_id = $collection_id";
$result = $conn->query($query);

if ($result && $result->num_rows > 0) {
    $book_ids = [];
    while ($row = $result->fetch_assoc()) {
        $book_ids[] = $row['book_id'];
    }

    // Fetch book details from the books table
    $books_query = "SELECT * FROM books WHERE book_id IN (" . implode(",", $book_ids) . ")";
    $books_result = $conn->query($books_query);

    $books = [];
    if ($books_result && $books_result->num_rows > 0) {
        while ($book = $books_result->fetch_assoc()) {
            $books[] = $book;
        }

        echo json_encode(["success" => true, "data" => $books]);
    } else {
        echo json_encode(["success" => false, "message" => "No books found for the given collection."]);
    }
} else {
    echo json_encode(["success" => false, "message" => "Collection not found or no books in the collection."]);
}

$conn->close();
?>