<?php
require_once "../config/database.php";

class GetRemainingRawMaterialQuantity {

    private $connection;

    public function __construct($connection) {
        $this->connection = $connection;
    }

    public function getRemainingRawMaterialQuantity($purchaseOrderCode, $rawMaterialName) {

        $sql = "SELECT

            COALESCE(po_items.total_ordered_quantity, 0)
            - COALESCE(grn.total_received_quantity, 0) AS remaining_quantity

        FROM our_purchase_order opo

        INNER JOIN (

            SELECT
                our_purchase_order_id,
                raw_material_master_id,
                SUM(quantity) AS total_ordered_quantity

            FROM our_purchase_order_has_raw_material_master

            GROUP BY our_purchase_order_id, raw_material_master_id

        ) po_items ON po_items.our_purchase_order_id = opo.id

        INNER JOIN raw_material_master rmm
            ON rmm.id = po_items.raw_material_master_id

        LEFT JOIN (

            SELECT
                gh.our_purchase_order_id,
                grm.raw_material_master_id,
                SUM(grm.quantity) AS total_received_quantity

            FROM grn_header_has_raw_material_master grm

            INNER JOIN grn_header gh
                ON gh.id = grm.grn_header_id

            WHERE gh.status = 1

            GROUP BY
                gh.our_purchase_order_id,
                grm.raw_material_master_id

        ) grn
            ON grn.our_purchase_order_id = opo.id
            AND grn.raw_material_master_id = rmm.id

        WHERE opo.code = :purchaseOrderCode
          AND opo.status = 1
          AND rmm.name = :rawMaterialName

        LIMIT 1";

        $statement = $this->connection->prepare($sql);

        $statement->execute([

            ':purchaseOrderCode' => $purchaseOrderCode,

            ':rawMaterialName' => $rawMaterialName

        ]);

        $result = $statement->fetchColumn();

        return $result !== false ? (float)$result : 0;
    }
}