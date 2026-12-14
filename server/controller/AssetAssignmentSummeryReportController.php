<?php

require_once "../config/database.php";
require_once "../models/AssetAssignmentSummeryReport.php";

header("Content-Type: application/json");

$database = new Database();
$connection = $database->connect();

$assetAssignmentSummeryReport = new AssetAssignmentSummeryReport($connection);

class AssetAssignmentSummeryReportController {

    private $assetAssignmentSummeryReport;

    public function __construct($assetAssignmentSummeryReport) {
        $this->assetAssignmentSummeryReport = $assetAssignmentSummeryReport;
    }

    public function getReport($fromDate, $toDate) {

        try {

            $resultList = $this->assetAssignmentSummeryReport->getAllAssetAssignmentSummeryReport($fromDate, $toDate);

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

$controller = new AssetAssignmentSummeryReportController($assetAssignmentSummeryReport);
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