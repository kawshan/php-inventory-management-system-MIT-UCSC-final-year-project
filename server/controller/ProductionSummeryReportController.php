<?php

require_once "../config/database.php";
require_once "../models/ProductionSummeryReport.php";

header("Content-Type: application/json");

$database = new Database();
$connection = $database->connect();

$productionSummeryReport = new ProductionSummeryReport($connection);

class ProductionSummeryReportController {

    private $productionSummeryReport;

    public function __construct($productionSummeryReport) {
        $this->productionSummeryReport = $productionSummeryReport;
    }

    public function getReport($fromDate, $toDate) {

        try {

            $resultList = $this->productionSummeryReport->getAllProductionSummeryReport($fromDate, $toDate);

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

$controller = new ProductionSummeryReportController($productionSummeryReport);

$method = $_GET['method'] ?? "";

switch ($method) {

    case "getReport":

        $controller->getReport($_GET['fromDate'], $_GET['toDate']);

        break;

    default:

        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Method not allowed"
        ]);

        break;
}