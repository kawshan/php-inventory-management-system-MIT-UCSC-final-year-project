async function getIssueNoteReportService(fromDate, toDate) {

    let baseURL = "../../server/controller/IssueNoteSummeryReportController.php";

    const response = await fetch(
        `${baseURL}?method=getReport&fromDate=${encodeURIComponent(fromDate)}&toDate=${encodeURIComponent(toDate)}`
    );

    if (!response.ok) {
        throw new Error("Failed to get report");
    }

    return await response.json();
}