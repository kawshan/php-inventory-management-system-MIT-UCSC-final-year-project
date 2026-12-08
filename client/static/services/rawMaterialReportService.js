 async function getRawMaterialReportService() {

     let baseURL ="../../server/controller/reports/AllRawMaterialReportController.php";
     const response = await fetch(
        `${baseURL}?method=getReport`
    );

    if (!response.ok) {
        throw new Error("Failed to get report");
    }

    return await response.json();
}