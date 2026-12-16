async function getAvailableItemQuantityService(locationMasterId, itemMasterShortName) {

    let baseURL = "../../server/controller/GetAvailableItemQuantityController.php";

    const response = await fetch(
        `${baseURL}?method=getAvailableQuantity&locationMasterId=${encodeURIComponent(locationMasterId)}&itemMasterShortName=${encodeURIComponent(itemMasterShortName)}`
    );

    if (!response.ok) {
        throw new Error("Failed to get available item quantity");
    }

    return await response.json();
}