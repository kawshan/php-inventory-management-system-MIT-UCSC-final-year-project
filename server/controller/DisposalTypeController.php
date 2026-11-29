<?php

require_once "../config/database.php";
require_once "../models/DisposalType.php";

$database = new Database();
$connection= $database->connect();
$disposalType = new DisposalType($connection);

class DisposalTypeController {
        private $disposalType;
      public function __construct($disposalType) {
        $this->disposalType = $disposalType;
    }


    public function getAllDisposalTypes() {
          $results = $this->disposalType->getAllDisposalTypes();
          header('Content-Type: application/json');
          if ($results) {
              echo json_encode([
                  "success" => true,
                  "data" => $results
              ]);
          }else{
              echo json_encode([
                  "success" => false,
                  "message" => "No items found."
              ]);
          }
    }
}
$controller = new DisposalTypeController($disposalType);
$method = $_GET["method"] ?? "";

switch ($method) {
    case "findAll":
        if ($_SERVER["REQUEST_METHOD"]=="GET"){
            $controller->getAllDisposalTypes();
        }
        break;



    default:
        http_response_code(404);
        echo json_encode([
            "success" => false,
            "message" => "Endpoint not found."
        ]);
        break;
}










