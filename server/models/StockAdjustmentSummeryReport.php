<?php
require_once "../config/database.php";

class StockAdjustmentSummeryReport {

    private $connection;


    public function __construct($connection) {
        $this->connection = $connection;
    }

    public function getAllStockAdjustmentSummeryReport($fromDate, $toDate) {
        $sql = "SELECT
    sam.stock_adjustment_master_date AS date,
    sam.stock_adjustment_master_code AS code,
    lm.location_master_name AS location_name,
    im.item_master_short_name AS item_name,
    sad.stock_adjustment_master_has_item_master_quantity AS quantity,
    sad.stock_adjustment_master_has_item_master_rate AS rate,
    sad.stock_adjustment_master_has_item_master_description AS description

FROM stock_adjustment_master AS sam

INNER JOIN stock_adjustment_master_has_item_master AS sad
    ON sam.id = sad.stock_adjustment_master_id

INNER JOIN location_master AS lm
    ON sam.location_master_id = lm.id

INNER JOIN item_master AS im
    ON sad.item_master_id = im.id

WHERE
    sam.stock_adjustment_master_status = 1
    AND sam.stock_adjustment_master_date BETWEEN :from_date AND :to_date

ORDER BY
    sam.stock_adjustment_master_date ASC,
    sam.id DESC";


        $statement = $this->connection->prepare($sql);
        $statement->execute([
            ":from_date" => $fromDate,
            ":to_date" => $toDate,
        ]);
        return $statement->fetchAll(PDO::FETCH_ASSOC);


    }
}