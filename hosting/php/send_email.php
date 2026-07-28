<?php
header("Access-Control-Allow-Origin: https://epicreads.free.nf");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS"); 
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With"); 
header("Content-Type: application/json; charset=UTF-8");

define('SECURE_ACCESS', true);
include 'secure/config.php';

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    die(json_encode(["status" => "error", "message" => "Database connection failed: " . $conn->connect_error]));
}

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'vendor/autoload.php';

// Retrieve JSON input
$data = json_decode(file_get_contents("php://input"), true);

// Validate required fields
$required_fields = ['user_id', 'command_number', 'total_price', 'products', 'status', 'payment_method', 'location_id', 'order_date', 'delivery_method'];

foreach ($required_fields as $field) {
    if (empty($data[$field])) {
        echo json_encode(["status" => "error", "message" => "Missing required field: $field"]);
        exit();
    }
}

$user_id = $data['user_id'];
$command_number = $data['command_number'];
$total_price = $data['total_price'];
$products = $data['products'];
$status = $data['status'];
$payment_method = $data['payment_method'];
$location_id = $data['location_id'];
$order_date = $data['order_date'];
$delivery_method = $data['delivery_method'];

// Securely fetch user details
$stmt = $conn->prepare("SELECT user_name, email FROM users WHERE user_id = ?");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$user_query = $stmt->get_result();
$user = $user_query->fetch_assoc();
$stmt->close();

if (!$user) {
    echo json_encode(["status" => "error", "message" => "User not found."]);
    exit();
}

$user_name = htmlspecialchars($user['user_name']);
$user_email = htmlspecialchars($user['email']);

// Securely fetch location details
$stmt = $conn->prepare("SELECT first_name, last_name, address, city, state, phone_number FROM locations WHERE location_id = ?");
$stmt->bind_param("i", $location_id);
$stmt->execute();
$location_query = $stmt->get_result();
$location = $location_query->fetch_assoc();
$stmt->close();

if (!$location) {
    echo json_encode(["status" => "error", "message" => "Location not found."]);
    exit();
}

$location_details = "
    <strong>{$location['first_name']} {$location['last_name']}</strong><br>
    {$location['address']}<br>
    {$location['city']}, {$location['state']}<br>
    <strong>Phone:</strong> {$location['phone_number']}
";

// Parse products safely
$product_details = "";
$total = 0;
$productList = explode(',', $products);

foreach ($productList as $product) {
    $parts = explode(':', $product);
    if (count($parts) !== 3) continue;

    list($type, $id, $quantity) = $parts;
    $id = (int)$id;
    $quantity = (int)$quantity;

    if ($type === 'book') {
        $stmt = $conn->prepare("SELECT title, price FROM books WHERE book_id = ?");
    } elseif ($type === 'collection') {
        $stmt = $conn->prepare("SELECT collection_name AS title, price FROM collection WHERE collection_id = ?");
    } else {
        continue;
    }

    $stmt->bind_param("i", $id);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows > 0) {
        $row = $result->fetch_assoc();
        $name = htmlspecialchars($row['title']);
        $price = (float)$row['price'];
        $total += $price * $quantity;

        $product_details .= "
            <tr>
                <td style='border: 1px solid #ddd; padding: 8px;'>$name</td>
                <td style='border: 1px solid #ddd; padding: 8px;'>$quantity</td>
                <td style='border: 1px solid #ddd; padding: 8px;'>" . ($price * $quantity) . " dt</td>
            </tr>
        ";
    }

    $stmt->close();
}

// Email configuration
$mail = new PHPMailer(true);

try {
    $mail->isSMTP();
    $mail->Host = 'smtp.gmail.com';
    $mail->SMTPAuth = true;
    $mail->Username = 'epicreads32@gmail.com';
    $mail->Password = 'fqol mxbj syom xdjb';
    $mail->SMTPSecure = 'tls';
    $mail->Port = 587;

    $mail->setFrom('your-email@gmail.com', 'EpicReads');
    $mail->addAddress($user_email);
    $mail->Subject = "Order Confirmation - EpicReads";
    $mail->isHTML(true);

    $order_details = "
        <div style='font-family: Arial, sans-serif; max-width: 600px; padding: 20px; background-color: #f9f9f9; border: 1px solid #ddd;'>
            <div style='background-color: #6a0dad; color: #ffffff; padding: 15px; text-align: center; font-size: 20px;'>
                Thank you for your order
            </div>
            <p>Hi $user_name,</p>
            <h3>Order #$command_number ($order_date)</h3>
            <table style='width: 100%; border-collapse: collapse; margin-top: 10px;'>$product_details</table>
            <p><strong>Payment method:</strong> $payment_method</p>
            <h3>Billing & Shipping Address</h3>
            <div style='border: 1px solid #ddd; padding: 10px; background-color: #eeeeee;'>$location_details</div>
        </div>
    ";

    $mail->Body = $order_details;
    $mail->send();
    echo json_encode(["status" => "success"]);
} catch (Exception $e) {
    echo json_encode(["status" => "error", "message" => $mail->ErrorInfo]);
}
?>
