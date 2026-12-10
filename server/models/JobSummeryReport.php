<?php
require_once "../config/database.php";

class JobSummeryReport {

    private $connection;

    public function __construct($connection) {
        $this->connection = $connection;
    }

    public function getAllJobSummeryReport($fromDate, $toDate) {

        $sql = "SELECT
            jm.date,
            jm.code,
            im.item_master_short_name AS item_name,
            jmd.quantity,
            jmd.description

        FROM job_master AS jm

        INNER JOIN job_master_has_item_master AS jmd
            ON jm.id = jmd.job_master_id

        INNER JOIN item_master AS im
            ON jmd.item_master_id = im.id

        WHERE
            jm.status = 1
            AND jm.date BETWEEN :from_date AND :to_date

        ORDER BY
            jm.date DESC,
            jm.id DESC";

        $statement = $this->connection->prepare($sql);

        $statement->execute([
            ":from_date" => $fromDate,
            ":to_date" => $toDate,
        ]);

        return $statement->fetchAll(PDO::FETCH_ASSOC);
    }
}