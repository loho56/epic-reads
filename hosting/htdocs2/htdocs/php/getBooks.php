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

$book_id = isset($_GET['book_id']) ? intval($_GET['book_id']) : 0;

if ($book_id <= 0) {
    echo json_encode(["error" => "Invalid book_id"]);
    exit();
}

$sql = "SELECT * FROM books WHERE book_id = $book_id";
$result = $conn->query($sql);

if ($result->num_rows > 0) {
    $book = $result->fetch_assoc();
    
    $series = $book['serie'] ?? 'none';
    $otherBooksInSeries = [];
    if ($series != 'none') {
        $otherBooksInSeriesSql = "SELECT * FROM books WHERE serie = '$series' AND book_id != $book_id";
        $otherBooksInSeriesResult = $conn->query($otherBooksInSeriesSql);
        while ($row = $otherBooksInSeriesResult->fetch_assoc()) {
            $otherBooksInSeries[] = $row;
        }
    }

    $genre = $book['genre'];
    $otherBooksInGenre = [];
    $otherBooksInGenreSql = "SELECT * FROM books WHERE genre = '$genre' AND book_id != $book_id LIMIT 4";
    $otherBooksInGenreResult = $conn->query($otherBooksInGenreSql);
    while ($row = $otherBooksInGenreResult->fetch_assoc()) {
        $otherBooksInGenre[] = $row;
    }

    echo json_encode([
        'book' => $book,
        'other_books_in_series' => $otherBooksInSeries,
        'other_books_in_genre' => $otherBooksInGenre
    ]);
} else {
    echo json_encode(["error" => "Book not found"]);
}

$conn->close();
?>
