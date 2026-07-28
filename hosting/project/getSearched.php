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

$query = isset($_GET['query']) ? $conn->real_escape_string($_GET['query']) : '';
$criteria = isset($_GET['criteria']) ? $conn->real_escape_string($_GET['criteria']) : 'title';

$sql = "SELECT * FROM books WHERE $criteria LIKE '%$query%'";
$result = $conn->query($sql);

$books = array();
if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $books[] = $row;
    }
}

echo json_encode($books);

$conn->close();
?>
