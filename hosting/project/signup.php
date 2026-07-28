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

// Validate required fields
if (!isset($data['username'], $data['email'], $data['password'], $data['role'])) {
    echo json_encode(["success" => false, "message" => "Invalid input."]);
    exit();
}

$username = htmlspecialchars($data['username'], ENT_QUOTES, 'UTF-8');
$email = htmlspecialchars($data['email'], ENT_QUOTES, 'UTF-8');
$password = $data['password'];
$role = $data['role'];

// Check if username or email already exists
$query = "SELECT * FROM users WHERE user_name = ? OR email = ?";
$stmt = $conn->prepare($query);
$stmt->bind_param("ss", $username, $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $row = $result->fetch_assoc();
    if ($row['user_name'] === $username) {
        echo json_encode(["success" => false, "message" => "Username is already in use."]);
    } elseif ($row['email'] === $email) {
        echo json_encode(["success" => false, "message" => "Email is already registered."]);
    }
} else {
    $verification_token = bin2hex(random_bytes(16));

    $hashedPassword = password_hash($password, PASSWORD_BCRYPT);
    
    $insertQuery = "INSERT INTO users (user_name, email, password, role, verification_token) VALUES (?, ?, ?, ?, ?)";
    $insertStmt = $conn->prepare($insertQuery);
    $insertStmt->bind_param("sssss", $username, $email, $hashedPassword, $role, $verification_token);

    if ($insertStmt->execute()) {
        $user_id = $conn->insert_id;
        $verification_url = "http://localhost/project/verify.php?token=$verification_token";

        require 'send_verification_email.php';

        $emailResponse = sendVerificationEmail($email, $verification_url, $user_id);


        if ($emailResponse) {
            echo json_encode(["success" => true, "message" => "Signup successful, please check your email to verify your account.", 'user_id' => $user_id]);
        } else {
            echo json_encode(["success" => false, "message" => "Error occurred while sending the verification email."]);
        }

    } else {
        echo json_encode(["success" => false, "message" => "Error occurred while creating the account."]);
    }

    $insertStmt->close();
}

$stmt->close();
$conn->close();
exit();
?>
