<?php
require_once "../config/database.php";

class GRNSummeryReport {

    private $connection;

    public function __construct($connection) {
        $this->connection = $connection;
    }

    public function getAllGRNSummeryReport($fromDate, $toDate) {

        $sql = "SELECT
            gh.date,
            gh.code,
            opo.code AS purchase_order_code,
            rm.name AS raw_material_name,
            ghd.quantity,
            ghd.rate,
            ghd.description

        FROM grn_header AS gh

        INNER JOIN grn_header_has_raw_material_master AS ghd
            ON gh.id = ghd.grn_header_id

        LEFT JOIN our_purchase_order AS opo
            ON gh.our_purchase_order_id = opo.id

        INNER JOIN raw_material_master AS rm
            ON ghd.raw_material_master_id = rm.id

        WHERE
            gh.status = 1
            AND gh.date BETWEEN :from_date AND :to_date

        ORDER BY
            gh.date DESC";

        $statement = $this->connection->prepare($sql);

        $statement->execute([
            ":from_date" => $fromDate,
            ":to_date" => $toDate,
        ]);

        return $statement->fetchAll(PDO::FETCH_ASSOC);
    }
}