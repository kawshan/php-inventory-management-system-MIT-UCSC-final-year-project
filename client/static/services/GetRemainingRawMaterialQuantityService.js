async function getRemainingRawMaterialQuantityService(purchaseOrderCode, rawMaterialName) {

    let baseURL = "../../server/controller/GetRemainingRawMaterialQuantityController.php";

    const response = await fetch(
        `${baseURL}?method=getRemainingQuantity&purchaseOrderCode=${encodeURIComponent(purchaseOrderCode)}&rawMaterialName=${encodeURIComponent(rawMaterialName)}`
    );

    if (!response.ok) {
        throw new Error("Failed to get remaining raw material quantity");
    }

    return await response.json();
}