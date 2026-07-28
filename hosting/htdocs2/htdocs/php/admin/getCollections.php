<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Access-Control-Allow-Origin: https://epicreads.free.nf");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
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

// Fetch collections and their associated books
$query = "
    SELECT c.collection_id, c.collection_name, c.image_url, c.price, 
           b.book_id, b.title, b.author, b.genre, b.serie, b.image_url AS book_image_url, 
           b.pages, b.copies, b.price AS book_price
    FROM collection c
    LEFT JOIN collection_books cb ON c.collection_id = cb.collection_id
    LEFT JOIN books b ON cb.book_id = b.book_id
";
$result = $conn->query($query);

$collections = [];
if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $collection_id = $row['collection_id'];

        // If the collection is not yet in the $collections array, add it
        if (!isset($collections[$collection_id])) {
            $collections[$collection_id] = [
                'collection_id' => $row['collection_id'],
                'collection_name' => $row['collection_name'],
                'image_url' => $row['image_url'],
                'price' => $row['price'],
                'books' => []
            ];
        }

        // Add the book to the collection's books array if it exists
        if ($row['book_id']) {
            $collections[$collection_id]['books'][] = [
                'book_id' => $row['book_id'],
                'title' => $row['title'],
                'author' => $row['author'],
                'genre' => $row['genre'],
                'serie' => $row['serie'],
                'image_url' => $row['book_image_url'],
                'pages' => $row['pages'],
                'copies' => $row['copies'],
                'price' => $row['book_price']
            ];
        }
    }
}

// Convert the associative array to a simple array
$collections = array_values($collections);

echo json_encode(["success" => true, "data" => $collections]);
$conn->close();
?>