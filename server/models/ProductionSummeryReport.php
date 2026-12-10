<?php
require_once "../config/database.php";

class ProductionSummeryReport {

    private $connection;

    public function __construct($connection) {
        $this->connection = $connection;
    }

    public function getAllProductionSummeryReport($fromDate, $toDate) {

        $sql = "SELECT
            pro.production_master_date AS date,
            pro.production_master_code AS code,
            im.item_master_short_name AS item_name,
            pmd.production_master_has_item_quantity AS quantity,
            pmd.production_master_has_item_description AS description

        FROM production_master AS pro

        INNER JOIN production_master_has_item_master AS pmd
            ON pro.id = pmd.production_master_id

        INNER JOIN item_master AS im
            ON pmd.item_master_id = im.id

        WHERE
            pro.production_master_status = 1
            AND pro.production_master_date BETWEEN :from_date AND :to_date

        ORDER BY
            pro.production_master_date DESC,
            pro.id desc";

        $statement = $this->connection->prepare($sql);

        $statement->execute([
            ":from_date" => $fromDate,
            ":to_date" => $toDate,
        ]);

        return $statement->fetchAll(PDO::FETCH_ASSOC);
    }
}