<?php
require_once "../config/database.php";

class StockTransferSummeryReport {

    private $connection;

    public function __construct($connection) {
        $this->connection = $connection;
    }

    public function getAllStockTransferSummeryReport($fromDate, $toDate) {

        $sql = "SELECT
            stm.stock_transfer_master_date AS date,
            stm.stock_transfer_master_code AS code,
            im.item_master_short_name AS item_name,
            fromLoc.location_master_name AS from_location,
            toLoc.location_master_name AS to_location,
            std.stock_transfer_master_has_item_master_quantity AS quantity,
            std.stock_transfer_master_has_item_master_description AS description

        FROM stock_transfer_master AS stm

        INNER JOIN stock_transfer_master_has_item_master AS std
            ON stm.id = std.stock_transfer_master_id

        INNER JOIN item_master AS im
            ON std.item_master_id = im.id

        INNER JOIN location_master AS fromLoc
            ON std.from_location = fromLoc.id

        INNER JOIN location_master AS toLoc
            ON std.to_location = toLoc.id

        WHERE
            stm.stock_transfer_master_status = 1
            AND stm.stock_transfer_master_date BETWEEN :from_date AND :to_date

        ORDER BY
            stm.stock_transfer_master_date DESC,
            stm.id DESC";

        $statement = $this->connection->prepare($sql);

        $statement->execute([
            ":from_date" => $fromDate,
            ":to_date" => $toDate,
        ]);

        return $statement->fetchAll(PDO::FETCH_ASSOC);
    }
}