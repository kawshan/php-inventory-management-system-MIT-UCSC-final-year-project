<?php
require_once "../config/database.php";

class DisposalType {

    private $connection;

    public function __construct($connection) {
        $this->connection = $connection;
    }

    public function getAllDisposalTypes() {
        $sql = "SELECT * FROM disposal_type";
        $statement = $this->connection->prepare($sql);
        $statement->execute();
        return $statement->fetchAll(PDO::FETCH_ASSOC);
    }


}
