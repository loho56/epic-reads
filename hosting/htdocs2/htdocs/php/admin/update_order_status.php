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
    die(json_encode(["success" => false, "message" => "Connection failed: " . $conn->connect_error]));
}

$data = json_decode(file_get_contents("php://input"), true);
$order_id = $data['order_id'] ?? null;
$status = $data['status'] ?? null;

if (!$order_id || !$status) {
    echo json_encode(["success" => false, "message" => "Invalid data provided."]);
    exit();
}

// Retrieve the order details
$order_query = "SELECT products, status FROM orders WHERE order_id = ?";
$order_stmt = $conn->prepare($order_query);
if (!$order_stmt) {
    echo json_encode(["success" => false, "message" => "Prepare failed: " . $conn->error]);
    exit();
}
$order_stmt->bind_param("i", $order_id);
$order_stmt->execute();
$order_result = $order_stmt->get_result();
$order = $order_result->fetch_assoc();
$order_stmt->close();

if (!$order) {
    echo json_encode(["success" => false, "message" => "Order not found."]);
    exit();
}

$current_status = $order['status'];
$products = $order['products'];

// Function to update book copies
function updateBookCopies($conn, $book_id, $quantity, $operation) {
    $update_query = "UPDATE books SET copies = copies " . ($operation == 'subtract' ? '-' : '+') . " ? WHERE book_id = ?";
    $update_stmt = $conn->prepare($update_query);
    if (!$update_stmt) {
        return false;
    }
    $update_stmt->bind_param("ii", $quantity, $book_id);
    $result = $update_stmt->execute();
    $update_stmt->close();
    return $result;
}

// Function to process products in an order
function processProducts($conn, $products, $operation) {
    $product_list = explode(',', $products);
    foreach ($product_list as $product) {
        list($type, $id, $quantity) = explode(':', $product);

        if ($type == 'collection') {
            // Retrieve book IDs in the collection
            $collection_query = "SELECT book_id FROM collection_books WHERE collection_id = ?";
            $collection_stmt = $conn->prepare($collection_query);
            if (!$collection_stmt) {
                return false;
            }
            $collection_stmt->bind_param("i", $id);
            $collection_stmt->execute();
            $collection_result = $collection_stmt->get_result();

            while ($row = $collection_result->fetch_assoc()) {
                if (!updateBookCopies($conn, $row['book_id'], $quantity, $operation)) {
                    return false;
                }
            }
            $collection_stmt->close();
        } else if ($type == 'book') {
            if (!updateBookCopies($conn, $id, $quantity, $operation)) {
                return false;
            }
        }
    }
    return true;
}

// Check if the status is being changed from 'confirming'
if ($current_status == 'confirming' && $status != 'confirming') {
    $book_ids = [];
    $product_list = explode(',', $products);

    // Check if any book's copies will be less than zero
    $insufficient_books = [];
    foreach ($product_list as $product) {
        list($type, $id, $quantity) = explode(':', $product);

        if ($type == 'collection') {
            // Retrieve book IDs in the collection
            $collection_query = "SELECT book_id FROM collection_books WHERE collection_id = ?";
            $collection_stmt = $conn->prepare($collection_query);
            if (!$collection_stmt) {
                echo json_encode(["success" => false, "message" => "Prepare failed: " . $conn->error]);
                exit();
            }
            $collection_stmt->bind_param("i", $id);
            $collection_stmt->execute();
            $collection_result = $collection_stmt->get_result();

            while ($row = $collection_result->fetch_assoc()) {
                $book_query = "SELECT copies, title FROM books WHERE book_id = ?";
                $book_stmt = $conn->prepare($book_query);
                if (!$book_stmt) {
                    echo json_encode(["success" => false, "message" => "Prepare failed: " . $conn->error]);
                    exit();
                }
                $book_stmt->bind_param("i", $row['book_id']);
                $book_stmt->execute();
                $book_result = $book_stmt->get_result();
                $book_data = $book_result->fetch_assoc();
                $book_stmt->close();

                if ($book_data['copies'] - $quantity < 0) {
                    $insufficient_books[] = $book_data['title'];
                }
            }
            $collection_stmt->close();
        } else if ($type == 'book') {
            $book_query = "SELECT copies, title FROM books WHERE book_id = ?";
            $book_stmt = $conn->prepare($book_query);
            if (!$book_stmt) {
                echo json_encode(["success" => false, "message" => "Prepare failed: " . $conn->error]);
                exit();
            }
            $book_stmt->bind_param("i", $id);
            $book_stmt->execute();
            $book_result = $book_stmt->get_result();
            $book_data = $book_result->fetch_assoc();
            $book_stmt->close();

            if ($book_data['copies'] - $quantity < 0) {
                $insufficient_books[] = $book_data['title'];
            }
        }
    }

    if (!empty($insufficient_books)) {
        // Automatically change status to 'canceled'
        $status = 'canceled';
        $message = "Order canceled due to insufficient copies for the following books: " . implode(', ', $insufficient_books);

        // Update the order status to 'canceled'
        $update_query = "UPDATE orders SET status = ? WHERE order_id = ?";
        $update_stmt = $conn->prepare($update_query);
        if (!$update_stmt) {
            echo json_encode(["success" => false, "message" => "Prepare failed: " . $conn->error]);
            exit();
        }
        $update_stmt->bind_param("si", $status, $order_id);

        if ($update_stmt->execute()) {
            echo json_encode(["success" => false, "message" => $message, "status" => "canceled"]);
        } else {
            echo json_encode(["success" => false, "message" => "Failed to update order status: " . $update_stmt->error]);
        }
        $update_stmt->close();
        exit();
    } else {
        // Reduce the number of copies for each book
        if (!processProducts($conn, $products, 'subtract')) {
            echo json_encode(["success" => false, "message" => "Failed to update book copies."]);
            exit();
        }
    }
}

// If the order is canceled (except due to insufficient copies), restore the copies
if ($current_status != 'confirming' && $status == 'canceled') {
    if (!processProducts($conn, $products, 'add')) {
        echo json_encode(["success" => false, "message" => "Failed to restore book copies."]);
        exit();
    }
}

// Update the order status to the requested status
$update_query = "UPDATE orders SET status = ? WHERE order_id = ?";
$update_stmt = $conn->prepare($update_query);
if (!$update_stmt) {
    echo json_encode(["success" => false, "message" => "Prepare failed: " . $conn->error]);
    exit();
}
$update_stmt->bind_param("si", $status, $order_id);

if ($update_stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Order status updated successfully.", "status" => $status]);
} else {
    echo json_encode(["success" => false, "message" => "Failed to update order status: " . $update_stmt->error]);
}

$update_stmt->close();
$conn->close();
?>