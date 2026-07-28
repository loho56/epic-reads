<?php
header("Access-Control-Allow-Origin: https://epicreads.free.nf");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE"); // Allow necessary HTTP methods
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

$data = json_decode(file_get_contents("php://input"), true);

if (isset($data['collection_id'], $data['collection_name'], $data['image_url'], $data['products'], $data['price'])) {
    $collection_id = (int) $data['collection_id'];
    $collection_name = $conn->real_escape_string($data['collection_name']);
    $image_url = $conn->real_escape_string($data['image_url']);
    $price = (float) $data['price'];
    $products = $data['products']; // This should be a string like "1,2,3,5"

    // Convert the products string into an array of book IDs
    $book_ids = explode(",", $products);

    // Update the collection in the `collection` table
    $query = "
        UPDATE collection 
        SET 
            collection_name = '$collection_name', 
            image_url = '$image_url',
            price = $price 
        WHERE 
            collection_id = $collection_id
    ";

    if ($conn->query($query)) {
        // Delete existing book IDs associated with the collection
        $delete_query = "DELETE FROM collection_books WHERE collection_id = $collection_id";
        if ($conn->query($delete_query)) {
            // Insert new book IDs into the `collection_books` table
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
                echo json_encode(["success" => true, "message" => "Collection and associated books updated successfully."]);
            } else {
                echo json_encode(["success" => false, "message" => "Failed to update books in the collection."]);
            }
        } else {
            echo json_encode(["success" => false, "message" => "Failed to delete existing books from the collection."]);
        }
    } else {
        echo json_encode(["success" => false, "message" => "Failed to update collection."]);
    }
} else {
    echo json_encode(["success" => false, "message" => "Invalid input."]);
}

$conn->close();
?>