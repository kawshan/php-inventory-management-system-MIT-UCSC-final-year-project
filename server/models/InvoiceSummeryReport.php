<?php
require_once "../config/database.php";

class InvoiceSummeryReport {

    private $connection;

    public function __construct($connection) {
        $this->connection = $connection;
    }

    public function getAllInvoiceSummeryReport($fromDate, $toDate) {

        $sql = "SELECT
            invh.invoice_header_created_date AS date,
            invh.invoice_header_code AS code,
            invh.invoice_header_discount_percentage AS discount_percentage,
            invh.location_master_id AS location_id,
            lm.location_master_name AS location_name,
            invh.invoice_header_payed_amount AS payed_amount,
            invh.invoice_header_balance_amount AS balance_amount,
            im.item_master_short_name AS item_name,
            invd.invoice_header_has_item_quantity AS quantity,
            invd.invoice_header_has_item_price AS price,
            invd.invoice_header_has_item_discount_amount AS discount_amount,
            invd.invoice_header_has_item_value AS value

        FROM invoice_header AS invh

        INNER JOIN invoice_header_has_item AS invd
            ON invh.invoice_header_id = invd.invoice_header_invoice_header_id

        INNER JOIN location_master AS lm
            ON invh.location_master_id = lm.id

        INNER JOIN item_master AS im
            ON invd.item_master_id = im.id

        WHERE
            invh.invoice_status_invoice_status_id = 1
            AND invh.invoice_header_created_date BETWEEN :from_date AND :to_date

        ORDER BY
            invh.invoice_header_created_date ASC,
            invh.invoice_header_id DESC";


        $statement = $this->connection->prepare($sql);

        $statement->execute([
            ":from_date" => $fromDate,
            ":to_date" => $toDate,
        ]);

        return $statement->fetchAll(PDO::FETCH_ASSOC);

    }
}