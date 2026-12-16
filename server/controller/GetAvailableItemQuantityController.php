<?php

require_once "../config/database.php";
require_once "../models/GetAvailableItemQuantity.php";

header("Content-Type: application/json");

$database = new Database();
$connection = $database->connect();

$getAvailableItemQuantity = new GetAvailableItemQuantity($connection);

class GetAvailableItemQuantityController {

    private $getAvailableItemQuantity;

    public function __construct($getAvailableItemQuantity) {
        $this->getAvailableItemQuantity = $getAvailableItemQuantity;
    }

    public function getAvailableItemQuantity() {

        try {

            $locationMasterId = $_GET['locationMasterId'] ?? "";
            $itemMasterShortName = $_GET['itemMasterShortName'] ?? "";

            if (!is_numeric($locationMasterId) || (int)$locationMasterId <= 0) {

                http_response_code(400);

                echo json_encode([
                    "success" => false,
                    "message" => "Invalid branch selected"
                ]);

                return;
            }

            if (empty($itemMasterShortName)) {

                http_response_code(400);

                echo json_encode([
                    "success" => false,
                    "message" => "Item short name is required"
                ]);

                return;
            }

            $result = $this->getAvailableItemQuantity->getAvailableItemQuantity(
                (int)$locationMasterId,
                $itemMasterShortName
            );

            http_response_code(200);

            if ($result) {
                echo json_encode($result);
            } else {
                echo json_encode([
                    "available_quantity" => 0
                ]);
            }

        } catch (Throwable $exception) {

            http_response_code(500);

            echo json_encode([
                "success" => false,
                "message" => $exception->getMessage()
            ]);
        }
    }
}

$controller = new GetAvailableItemQuantityController($getAvailableItemQuantity);

$method = $_GET['method'] ?? "";

switch ($method) {

    case "getAvailableQuantity":

        $controller->getAvailableItemQuantity();

        break;

    default:

        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Method not allowed"
        ]);

        break;
}