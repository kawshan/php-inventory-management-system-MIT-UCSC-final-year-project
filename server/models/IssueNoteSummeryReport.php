<?php
require_once "../config/database.php";

class IssueNoteSummeryReport {

    private $connection;

    public function __construct($connection) {
        $this->connection = $connection;
    }

    public function getAllIssueNoteSummeryReport($fromDate, $toDate) {

        $sql = "SELECT
            inh.date,
            inh.code AS issue_note_code,
            job.code AS job_code,
            rm.name AS raw_material_name,
            ind.quantity,
            ind.description

        FROM issue_note_header AS inh

        INNER JOIN issue_note_header_has_raw_material_master AS ind
            ON inh.id = ind.issue_note_header_id

        INNER JOIN raw_material_master AS rm
            ON ind.raw_material_master_id = rm.id

        INNER JOIN job_master AS job
            ON inh.job_master_id = job.id

        WHERE
            inh.status = 1
            AND inh.date BETWEEN :from_date AND :to_date

        ORDER BY
            inh.date DESC,
            inh.id DESC";

        $statement = $this->connection->prepare($sql);

        $statement->execute([
            ":from_date" => $fromDate,
            ":to_date" => $toDate,
        ]);

        return $statement->fetchAll(PDO::FETCH_ASSOC);
    }
}