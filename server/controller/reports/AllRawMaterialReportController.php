<?php

require_once "../../config/database.php";
require_once "../../models/reports/AllRawMaterialReport.php";

header("Content-Type: application/json");

$database = new Database();
$connection = $database->connect();

$allRawMaterialReport = new AllRawMaterialReport($connection);

class AllRawMaterialReportController {

    private $allRawMaterialReport;

    public function __construct($allRawMaterialReport) {
        $this->allRawMaterialReport = $allRawMaterialReport;
    }

    public function getAllRawMaterialReport() {

        try {

            $resultList = $this->allRawMaterialReport->getAllRawMaterialReport();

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

$controller = new AllRawMaterialReportController($allRawMaterialReport);

$method = $_GET['method'] ?? "";

switch ($method) {

    case "getReport":

        $controller->getAllRawMaterialReport();

        break;

    default:

        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Method not allowed"
        ]);

        break;
}
