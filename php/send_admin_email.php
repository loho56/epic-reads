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
    die(json_encode(["status" => "error", "message" => "Connection failed: " . $conn->connect_error]));
}

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'vendor/autoload.php';

$data = json_decode(file_get_contents("php://input"), true);

$command_number = $data['command_number'];
$total_price = $data['total_price'];
$products = $data['products'];
$payment_method = $data['payment_method'];
$order_date = $data['order_date'];
$delivery_method = $data['delivery_method'];
$location_id = $data['location_id'];
$user_id = $data['user_id'];

// Fetch user details
$stmt = $conn->prepare("SELECT user_name FROM users WHERE user_id = ?");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$user_result = $stmt->get_result();
$user = $user_result->fetch_assoc();
$stmt->close();
if (!$user) {
    echo json_encode(["status" => "error", "message" => "User not found."]);
    exit();
}
$user_name = $user['user_name'];

// Fetch location details
$stmt = $conn->prepare("SELECT * FROM locations WHERE location_id = ?");
$stmt->bind_param("i", $location_id);
$stmt->execute();
$location_result = $stmt->get_result();
$location = $location_result->fetch_assoc();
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

// Parse products
$product_details = "";
$total = 0;

$productList = explode(',', $products);
foreach ($productList as $product) {
    list($type, $id, $quantity) = explode(':', $product);

    if ($type === 'book') {
        $query = "SELECT title, price FROM books WHERE book_id = ?";
    } elseif ($type === 'collection') {
        $query = "SELECT collection_name AS title, price FROM collection WHERE collection_id = ?";
    }

    $stmt = $conn->prepare($query);
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $result = $stmt->get_result();
    if ($result && $result->num_rows > 0) {
        $row = $result->fetch_assoc();
        $name = $row['title'];
        $price = $row['price'];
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

// Build the admin email content
$order_details = "
    <div style='font-family: Arial, sans-serif; max-width: 600px; padding: 20px; background-color: #f9f9f9; border: 1px solid #ddd;'>
        <div style='background-color: #6a0dad; color: #ffffff; padding: 15px; text-align: center; font-size: 20px;'>
            New Order Notification
        </div>
        <p>Hello Admin,</p>
        <p>A new order has been placed by <strong>$user_name</strong>.</p>
        <h3>Order #$command_number ($order_date)</h3>
        <table style='width: 100%; border-collapse: collapse; margin-top: 10px;'>
            <tr style='background-color: #eeeeee;'>
                <th style='border: 1px solid #ddd; padding: 8px; text-align: left;'>Product</th>
                <th style='border: 1px solid #ddd; padding: 8px; text-align: left;'>Quantity</th>
                <th style='border: 1px solid #ddd; padding: 8px; text-align: left;'>Price</th>
            </tr>
            $product_details
            <tr>
                <td colspan='2' style='border: 1px solid #ddd; padding: 8px; text-align: left;'><strong>Delivery Method:</strong></td>
                <td style='border: 1px solid #ddd; padding: 8px;'>$delivery_method</td>
            </tr>
            <tr style='background-color: #eeeeee;'>
                <td colspan='2' style='border: 1px solid #ddd; padding: 8px; text-align: left;'><strong>Total:</strong></td>
                <td style='border: 1px solid #ddd; padding: 8px;'><strong>$total dt</strong></td>
            </tr>
        </table>
        <p><strong>Payment method:</strong> $payment_method</p>
        <h3>Billing & Shipping Address</h3>
        <div style='border: 1px solid #ddd; padding: 10px; background-color: #eeeeee;'>
            $location_details
        </div>
        <p>Please review this order in the admin panel.</p>
    </div>
";

// Fetch admin emails
$admin_query = $conn->query("SELECT user_name, email FROM users WHERE role IN ('admin', 'sub_admin')");
$admin_emails = [];

while ($admin = $admin_query->fetch_assoc()) {
    $admin_emails[] = [
        'name' => $admin['user_name'],
        'email' => $admin['email']
    ];
}

// If no admin emails found, exit
if (empty($admin_emails)) {
    echo json_encode(["status" => "error", "message" => "No admin emails found."]);
    exit;
}

// Send emails to all admins
$mail = new PHPMailer(true);

try {
    $mail->isSMTP();
    $mail->Host = 'smtp.gmail.com';
    $mail->SMTPAuth = true;
    $mail->Username = 'epicreads32@gmail.com'; // Ensure this is a valid sender address
    $mail->Password = 'fqol mxbj syom xdjb'; // Ensure the password is correct
    $mail->SMTPSecure = 'tls';
    $mail->Port = 587;

    $mail->setFrom('your-email@gmail.com', 'EpicReads');
    $mail->Subject = "New Order Notification - EpicReads";
    $mail->isHTML(true);
    $mail->Body = $order_details;

    foreach ($admin_emails as $admin) {
        $mail->addAddress($admin['email'], $admin['name']);
    }

    $mail->send();
    echo json_encode(["status" => "success"]);
} catch (Exception $e) {
    echo json_encode(["status" => "error", "message" => $mail->ErrorInfo]);
}
?>
