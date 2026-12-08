<?php

require_once "../../config/database.php";

class AllRawMaterialReport {

    private $connection;

    public function __construct($connection) {
        $this->connection = $connection;
    }

    public function getAllRawMaterialReport() {

        $fromDate = date('Y-01-01');
        $toDate = date('Y-12-31');

        $sql = "SELECT
            rm.name,

            COALESCE(grn.total_grn_qty, 0)
            - COALESCE(issue.total_issue_qty, 0) AS available_stock

        FROM raw_material_master rm

        LEFT JOIN (

            SELECT
                gd.raw_material_master_id,
                SUM(gd.quantity) AS total_grn_qty

            FROM grn_header_has_raw_material_master gd

            INNER JOIN grn_header gh
                ON gh.id = gd.grn_header_id

            WHERE gh.status = 1
              AND gh.date BETWEEN :fromDate AND :toDate

            GROUP BY gd.raw_material_master_id

        ) grn ON grn.raw_material_master_id = rm.id

        LEFT JOIN (

            SELECT
                ind.raw_material_master_id,
                SUM(ind.quantity) AS total_issue_qty

            FROM issue_note_header_has_raw_material_master ind

            INNER JOIN issue_note_header inh
                ON inh.id = ind.issue_note_header_id

            WHERE inh.status = 1
              AND inh.date BETWEEN :fromDate AND :toDate

            GROUP BY ind.raw_material_master_id

        ) issue ON issue.raw_material_master_id = rm.id

        ORDER BY rm.name ASC";

        $statement = $this->connection->prepare($sql);

        $statement->execute([
            ':fromDate' => $fromDate,
            ':toDate' => $toDate
        ]);

        return $statement->fetchAll(PDO::FETCH_ASSOC);
    }
}
