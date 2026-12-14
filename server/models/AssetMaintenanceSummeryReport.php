<?php
require_once "../config/database.php";

class AssetMaintenanceSummeryReport {

    private $connection;


    public function __construct($connection) {
        $this->connection = $connection;
    }

    public function getAllAssetMaintenanceSummeryReport($fromDate, $toDate) {
        $sql = "SELECT
    asm.date,
    asm.code,
    am.name,
    am.serial_number,
    amd.rate,
    amd.description

FROM asset_maintenance AS asm

INNER JOIN asset_maintenance_has_asset_master AS amd
    ON asm.id = amd.asset_maintenance_id

INNER JOIN asset_master AS am
    ON amd.asset_master_id = am.id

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