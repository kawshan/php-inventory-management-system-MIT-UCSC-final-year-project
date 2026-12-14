<?php
require_once "../config/database.php";

class AssetAssignmentSummeryReport {

    private $connection;


    public function __construct($connection) {
        $this->connection = $connection;
    }

    public function getAllAssetAssignmentSummeryReport($fromDate, $toDate) {
        $sql = "SELECT
    asm.date,
    asm.code,
    am.name,
    am.serial_number,
    lm.location_master_name AS from_location,
    lm2.location_master_name AS to_location

FROM assert_assignment AS asm

INNER JOIN assert_assignment_has_asset_master AS asd
    ON asm.id = asd.assert_assignment_id

INNER JOIN asset_master AS am
    ON asd.asset_master_id = am.id

INNER JOIN location_master AS lm
    ON asd.from_location = lm.id

INNER JOIN location_master AS lm2
    ON asd.to_location = lm2.id

WHERE
    asm.status = 1
    AND asm.date BETWEEN :from_date AND :to_date

ORDER BY
    asm.date ASC,
    asm.id DESC";


        $statement = $this->connection->prepare($sql);
        $statement->execute([
            ":from_date" => $fromDate,
            ":to_date" => $toDate,
        ]);
        return $statement->fetchAll(PDO::FETCH_ASSOC);


    }
}