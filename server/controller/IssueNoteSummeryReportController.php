<?php

require_once "../config/database.php";
require_once "../models/IssueNoteSummeryReport.php";

header("Content-Type: application/json");

$database = new Database();
$connection = $database->connect();

$issueNoteSummeryReport = new IssueNoteSummeryReport($connection);

class IssueNoteSummeryReportController {

    private $issueNoteSummeryReport;

    public function __construct($issueNoteSummeryReport) {
        $this->issueNoteSummeryReport = $issueNoteSummeryReport;
    }

    public function getReport($fromDate, $toDate) {

        try {

            $resultList = $this->issueNoteSummeryReport->getAllIssueNoteSummeryReport($fromDate, $toDate);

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

$controller = new IssueNoteSummeryReportController($issueNoteSummeryReport);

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