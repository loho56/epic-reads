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

$sql = "SELECT * FROM books";
$result = $conn->query($sql);

$products = array();
$genres = array();
$authors = array();
$seriesList = array();

if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $products[] = $row;
        $genres[] = $row['genre'];
        $authors[] = $row['author'];
        $seriesList[] = $row['serie'];
    }
}

$response = array(
    "products" => $products,
    "genres" => array_values(array_unique($genres)),
    "authors" => array_values(array_unique($authors)),
    "series" => array_values(array_unique($seriesList))
);

echo json_encode($response);


$conn->close();
?>
