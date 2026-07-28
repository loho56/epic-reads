<?php
header("Access-Control-Allow-Origin: https://epicreads.free.nf");
header("Access-Control-Allow-Methods: POST, OPTIONS"); // Allowing POST and OPTIONS methods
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
try {
    $conn = new PDO("mysql:host=$host;dbname=$db_name", $username, $password);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Database connection failed: " . $e->getMessage()]);
    exit();
}

// Retrieve data from the POST request
$data = json_decode(file_get_contents("php://input"), true);

if (
    !isset($data['user_id']) || 
    !isset($data['first_name']) || 
    !isset($data['last_name']) || 
    !isset($data['state']) || 
    !isset($data['city']) || 
    !isset($data['address']) || 
    !isset($data['phone_number'])
) {
    echo json_encode(["success" => false, "message" => "Missing required fields."]);
    exit();
}

// Extract the data
$user_id = $data['user_id'];
$first_name = $data['first_name'];
$last_name = $data['last_name'];
$state = $data['state'];
$city = $data['city'];
$address = $data['address'];
$phone_number = $data['phone_number'];

// Validate phone number
if (!is_numeric($phone_number) || strlen((string)$phone_number) > 11) {
    echo json_encode(["success" => false, "message" => "Invalid phone number."]);
    exit();
}

// Insert the new location into the database (location_id is auto-incremented)
try {
    $query = "INSERT INTO locations (user_id, first_name, last_name, state, city, address, phone_number) 
              VALUES (:user_id, :first_name, :last_name, :state, :city, :address, :phone_number)";
    $stmt = $conn->prepare($query);
    $stmt->bindParam(':user_id', $user_id);
    $stmt->bindParam(':first_name', $first_name);
    $stmt->bindParam(':last_name', $last_name);
    $stmt->bindParam(':state', $state);
    $stmt->bindParam(':city', $city);
    $stmt->bindParam(':address', $address);
    $stmt->bindParam(':phone_number', $phone_number);

    if ($stmt->execute()) {
        echo json_encode(["success" => true, "message" => "New location added successfully."]);
    } else {
        echo json_encode(["success" => false, "message" => "Failed to add location."]);
    }
} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
}
?>
