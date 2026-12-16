<?php
require_once "../config/database.php";

class AllItemStockReport {

    private $connection;

    public function __construct($connection) {
        $this->connection = $connection;
    }

    public function getAllItemStockReport($locationMasterId) {

        $fromDate = date('Y-01-01');
        $toDate = date('Y-12-31');

        $sql = "SELECT
            im.item_master_short_name,

            COALESCE(production.total_production_qty, 0)
            + COALESCE(transfer_in.total_transfer_in_qty, 0)
            - COALESCE(transfer_out.total_transfer_out_qty, 0)
            + COALESCE(adjustment.total_adjustment_qty, 0)
            - COALESCE(invoice.total_invoice_qty, 0) AS available_stock

        FROM item_master im

        LEFT JOIN (

            SELECT
                pih.item_master_id,
                SUM(pih.production_master_has_item_quantity) AS total_production_qty

            FROM production_master_has_item_master pih

            INNER JOIN production_master pm
                ON pm.id = pih.production_master_id

            WHERE pm.production_master_status = 1
              AND pm.location_master_id = :productionLocationId
              AND pm.production_master_date BETWEEN :productionFromDate AND :productionToDate

            GROUP BY pih.item_master_id

        ) production ON production.item_master_id = im.id

        LEFT JOIN (

            SELECT
                stih.item_master_id,
                SUM(stih.stock_transfer_master_has_item_master_quantity) AS total_transfer_in_qty

            FROM stock_transfer_master_has_item_master stih

            INNER JOIN stock_transfer_master stm
                ON stm.id = stih.stock_transfer_master_id

            WHERE stm.stock_transfer_master_status = 1
              AND stih.to_location = :transferInLocationId
              AND stm.stock_transfer_master_date BETWEEN :transferInFromDate AND :transferInToDate

            GROUP BY stih.item_master_id

        ) transfer_in ON transfer_in.item_master_id = im.id

        LEFT JOIN (

            SELECT
                stih.item_master_id,
                SUM(stih.stock_transfer_master_has_item_master_quantity) AS total_transfer_out_qty

            FROM stock_transfer_master_has_item_master stih

            INNER JOIN stock_transfer_master stm
                ON stm.id = stih.stock_transfer_master_id

            WHERE stm.stock_transfer_master_status = 1
              AND stih.from_location = :transferOutLocationId
              AND stm.stock_transfer_master_date BETWEEN :transferOutFromDate AND :transferOutToDate

            GROUP BY stih.item_master_id

        ) transfer_out ON transfer_out.item_master_id = im.id

        LEFT JOIN (

            SELECT
                sah.item_master_id,
                SUM(sah.stock_adjustment_master_has_item_master_quantity) AS total_adjustment_qty

            FROM stock_adjustment_master_has_item_master sah

            INNER JOIN stock_adjustment_master sam
                ON sam.id = sah.stock_adjustment_master_id

            WHERE sam.stock_adjustment_master_status = 1
              AND sam.location_master_id = :adjustmentLocationId
              AND sam.stock_adjustment_master_date BETWEEN :adjustmentFromDate AND :adjustmentToDate

            GROUP BY sah.item_master_id

        ) adjustment ON adjustment.item_master_id = im.id

        LEFT JOIN (

            SELECT
                ihi.item_master_id,
                SUM(ihi.invoice_header_has_item_quantity) AS total_invoice_qty

            FROM invoice_header_has_item ihi

            INNER JOIN invoice_header ih
                ON ih.invoice_header_id = ihi.invoice_header_invoice_header_id

            WHERE ih.invoice_status_invoice_status_id = 1
              AND ih.location_master_id = :invoiceLocationId
              AND ih.invoice_header_created_date BETWEEN :invoiceFromDate AND :invoiceToDate

            GROUP BY ihi.item_master_id

        ) invoice ON invoice.item_master_id = im.id

        ORDER BY im.item_master_short_name ASC";

        $statement = $this->connection->prepare($sql);

        $statement->execute([

                ':productionLocationId' => $locationMasterId,
                ':productionFromDate' => $fromDate,
                ':productionToDate' => $toDate,

                ':transferInLocationId' => $locationMasterId,
                ':transferInFromDate' => $fromDate,
                ':transferInToDate' => $toDate,

                ':transferOutLocationId' => $locationMasterId,
                ':transferOutFromDate' => $fromDate,
                ':transferOutToDate' => $toDate,

                ':adjustmentLocationId' => $locationMasterId,
                ':adjustmentFromDate' => $fromDate,
                ':adjustmentToDate' => $toDate,

                ':invoiceLocationId' => $locationMasterId,
                ':invoiceFromDate' => $fromDate,
                ':invoiceToDate' => $toDate

        ]);

        return $statement->fetchAll(PDO::FETCH_ASSOC);
    }
}