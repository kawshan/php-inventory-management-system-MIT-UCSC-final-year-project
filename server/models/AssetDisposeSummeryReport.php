<?php
require_once "../config/database.php";

class AssetDisposeSummeryReport {

    private $connection;


    public function __construct($connection) {
        $this->connection = $connection;
    }

    public function getAllAssetDisposeSummeryReport($fromDate, $toDate) {

        $sql = "SELECT
    adm.date,
    adm.code,
    am.name,
    am.serial_number,
    dt.name AS disposal_type_name,
    details.disposal_value,
    details.description

FROM asset_dispose_master AS adm

INNER JOIN asset_dispose_master_has_asset_master AS details
    ON adm.id = details.asset_dispose_master_id

INNER JOIN asset_master AS am
    ON details.asset_master_id = am.id

INNER JOIN disposal_type AS dt
    ON details.disposal_type_id = dt.id

WHERE
    adm.status = 1
    AND adm.date BETWEEN :from_date AND :to_date

ORDER BY
    adm.date ASC,
    adm.id DESC";


        $statement = $this->connection->prepare($sql);
        $statement->execute([
            ":from_date" => $fromDate,
            ":to_date" => $toDate,
        ]);

        return $statement->fetchAll(PDO::FETCH_ASSOC);


    }
}