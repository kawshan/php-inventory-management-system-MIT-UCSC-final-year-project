async function getItemStockReportService(locationMasterId) {

    let baseURL = "../../server/controller/AllItemStockReportController.php";

    const response = await fetch(
        `${baseURL}?method=getReport&locationMasterId=${encodeURIComponent(locationMasterId)}`
    );

    if (!response.ok) {
        throw new Error("Failed to get item stock report");
    }

    return await response.json();
}