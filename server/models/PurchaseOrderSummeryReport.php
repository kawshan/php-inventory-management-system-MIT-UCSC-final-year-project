<?php
require_once "../config/database.php";

class PurchaseOrderSummeryReport {

    private $connection;


    public function __construct($connection) {
        $this->connection = $connection;
    }

    public function getAllPurchaseOrderSummeryReport($fromDate, $toDate) {
        $sql = "SELECT
    po.date,
    po.code,
    po.reference_quotation,
    rm.name AS raw_material_name,
    pom.quantity,
    pom.rate,
    pom.description

FROM our_purchase_order po

INNER JOIN our_purchase_order_has_raw_material_master pom
    ON po.id = pom.our_purchase_order_id

INNER JOIN raw_material_master rm
    ON pom.raw_material_master_id = rm.id

WHERE
    po.status = 1
    AND po.date BETWEEN :from_date AND :to_date

ORDER BY
    po.date ASC,
    po.id ASC";


        $statement = $this->connection->prepare($sql);
        $statement->execute([
            ":from_date" => $fromDate,
            ":to_date" => $toDate,
        ]);
        return $statement->fetchAll(PDO::FETCH_ASSOC);


}
}