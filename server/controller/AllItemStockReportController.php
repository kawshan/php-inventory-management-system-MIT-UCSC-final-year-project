<?php

require_once "../config/database.php";
require_once "../models/AllItemStockReport.php";

header("Content-Type: application/json");

$database = new Database();
$connection = $database->connect();

$allItemStockReport = new AllItemStockReport($connection);

class AllItemStockReportController {

    private $allItemStockReport;

    public function __construct($allItemStockReport) {
        $this->allItemStockReport = $allItemStockReport;
    }

    public function getAllItemStockReport() {

        try {

            $locationMasterId = $_GET['locationMasterId'] ?? "";

            if (!is_numeric($locationMasterId) || (int)$locationMasterId <= 0) {

                http_response_code(400);

                echo json_encode([
                    "success" => false,
                    "message" => "Invalid branch selected"
                ]);

                return;
            }

            $resultList = $this->allItemStockReport->getAllItemStockReport((int)$locationMasterId);

            http_response_code(200);

            echo json_encode($resultList);

        } catch (Throwable $exception) {

            http_response_code(500);

            echo json_encode([
                "success" => false,
                "message" => $exception->getMessage()
            ]);
        }
    }
}

$controller = new AllItemStockReportController($allItemStockReport);

$method = $_GET['method'] ?? "";

switch ($method) {

    case "getReport":

        $controller->getAllItemStockReport();

        break;

    default:

        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Method not allowed"
        ]);

        break;
}