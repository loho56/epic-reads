<?php
header("Content-Type: application/json");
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

if (isset($data['collection_name'], $data['image_url'], $data['products'], $data['price'])) {
    $collection_name = $conn->real_escape_string($data['collection_name']);
    $image_url = $conn->real_escape_string($data['image_url']);
    $price = (float) $data['price'];
    $products = $data['products']; // This is a string like "1,2,3,5"

    // Convert the products string into an array of book IDs
    $book_ids = explode(",", $products);

    // Insert the collection into the `collection` table
    $query = "INSERT INTO collection (collection_name, image_url, price) VALUES ('$collection_name', '$image_url', $price)";

    if ($conn->query($query)) {
        $collection_id = $conn->insert_id; // Get the ID of the newly inserted collection

        // Insert book IDs into the `collection_books` table
        $success = true;
        foreach ($book_ids as $book_id) {
            $book_id = (int) trim($book_id); // Ensure the book ID is an integer and remove any whitespace
            if ($book_id > 0) { // Validate the book ID
                $insert_query = "INSERT INTO collection_books (collection_id, book_id) VALUES ($collection_id, $book_id)";
                if (!$conn->query($insert_query)) {
                    $success = false;
                    break; // Stop if any insertion fails
                }
            }
        }

        if ($success) {
            echo json_encode(["success" => true, "message" => "Collection and associated books added successfully."]);
        } else {
            // Rollback the collection insertion if book insertion fails
            $conn->query("DELETE FROM collection WHERE collection_id = $collection_id");
            echo json_encode(["success" => false, "message" => "Failed to add books to the collection."]);
        }
    } else {
        echo json_encode(["success" => false, "message" => "Failed to add collection."]);
    }
} else {
    echo json_encode(["success" => false, "message" => "Invalid input."]);
}

$conn->close();
?>