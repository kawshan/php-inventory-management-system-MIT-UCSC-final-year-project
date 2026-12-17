<?php

require_once "../config/database.php";
require_once "../models/GetRemainingRawMaterialQuantity.php";

header("Content-Type: application/json");

$database = new Database();
$connection = $database->connect();

$getRemainingRawMaterialQuantity = new GetRemainingRawMaterialQuantity($connection);

class GetRemainingRawMaterialQuantityController {

    private $getRemainingRawMaterialQuantity;

    public function __construct($getRemainingRawMaterialQuantity) {
        $this->getRemainingRawMaterialQuantity = $getRemainingRawMaterialQuantity;
    }

    public function getRemainingRawMaterialQuantity() {

        try {

            $purchaseOrderCode = $_GET['purchaseOrderCode'] ?? "";
            $rawMaterialName = $_GET['rawMaterialName'] ?? "";

            if (empty($purchaseOrderCode)) {

                http_response_code(400);

                echo json_encode([
                    "success" => false,
                    "message" => "Purchase order code is required"
                ]);

                return;
            }

            if (empty($rawMaterialName)) {

                http_response_code(400);

                echo json_encode([
                    "success" => false,
                    "message" => "Raw material name is required"
                ]);

                return;
            }

            $result = $this->getRemainingRawMaterialQuantity->getRemainingRawMaterialQuantity(
                $purchaseOrderCode,
                $rawMaterialName
            );

            http_response_code(200);

            echo json_encode([
                "remaining_quantity" => $result
            ]);

        } catch (Throwable $exception) {

            http_response_code(500);

            echo json_encode([
                "success" => false,
                "message" => $exception->getMessage()
            ]);
        }
    }
}

$controller = new GetRemainingRawMaterialQuantityController($getRemainingRawMaterialQuantity);

$method = $_GET['method'] ?? "";

switch ($method) {

    case "getRemainingQuantity":

        $controller->getRemainingRawMaterialQuantity();

        break;

    default:

        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Method not allowed"
        ]);

        break;
}