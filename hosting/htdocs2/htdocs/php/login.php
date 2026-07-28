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

$email = $data['email'];
$password = $data['password'];

$query = "SELECT * FROM users WHERE email = ?";
$stmt = $conn->prepare($query);
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $user = $result->fetch_assoc();

    // Use password_verify() to compare plain text password with the hashed password in the database
    if (password_verify($password, $user['password'])) {
        if ($user['is_verified'] == 0) {
            echo json_encode([
                "success" => false,
                "message" => "Please verify your email before logging in."
            ]);
        } else {
            echo json_encode([
                "success" => true,
                "user_id" => $user['user_id'], // Replace 'user_id' with your actual user ID column name
                "role" => $user['role'], // Add the 'role' to the response
                "message" => "Login successful."
            ]);
        }
    } else {
        echo json_encode([
            "success" => false,
            "message" => "Password is incorrect."
        ]);
    }
} else {
    echo json_encode([
        "success" => false,
        "message" => "Email is incorrect."
    ]);
}

$stmt->close();
$conn->close();
?>
