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

if (isset($data['collection_id'], $data['collection_name'], $data['image_url'], $data['products'], $data['price'])) {
    $collection_id = (int) $data['collection_id'];
    $collection_name = $conn->real_escape_string($data['collection_name']);
    $image_url = $conn->real_escape_string($data['image_url']);
    $products = $conn->real_escape_string($data['products']);
    $price = (float) $data['price'];

    $query = "
        UPDATE collection 
        SET 
            collection_name = '$collection_name', 
            image_url = '$image_url',
            products = '$products', 
            price = $price 
        WHERE 
            collection_id = $collection_id
    ";

    if ($conn->query($query)) {
        echo json_encode(["success" => true, "message" => "Collection updated successfully."]);
    } else {
        echo json_encode(["success" => false, "message" => "Failed to update collection."]);
    }
}
 else {
    echo json_encode(["success" => false, "message" => "Invalid input."]);
}

$conn->close();
?>
