window.addEventListener('load', async function(){

    refreshForm();

})


function refreshForm(){

    issueNoteSummery = new Object();

    textFromDate.style.border="1px solid #ced4da";
    textToDate.style.border="1px solid #ced4da";

    textFromDate.value = "";
    textToDate.value = "";

}




async function refreshReportTable(fromDate,toDate){

    const resultList = await getIssueNoteReportService(fromDate,toDate);

    console.log(resultList);

    const tableBody = document.getElementById("reportTableTbody");

    tableBody.innerHTML = "";

    let runningCode = "";
    let runningDate = "";

    resultList.forEach((item, index) => {

        const row = document.createElement("tr");

        const idCell = document.createElement("td");
        idCell.textContent = index + 1;

        const dateCell = document.createElement("td");
        dateCell.textContent = item.date === runningDate ? "" : item.date;
        runningDate = item.date;

        const codeCell = document.createElement("td");
        codeCell.textContent = item.issue_note_code === runningCode ? "" : item.issue_note_code;
        runningCode = item.issue_note_code;

        const jobCodeCell = document.createElement("td");
        jobCodeCell.textContent = item.job_code;

        const rawMaterialCell = document.createElement("td");
        rawMaterialCell.textContent = item.raw_material_name;

        const quantityCell = document.createElement("td");
        quantityCell.textContent = item.quantity;

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = item.description;

        row.appendChild(idCell);
        row.appendChild(dateCell);
        row.appendChild(codeCell);
        row.appendChild(jobCodeCell);
        row.appendChild(rawMaterialCell);
        row.appendChild(quantityCell);
        row.appendChild(descriptionCell);

        tableBody.appendChild(row);

    });


    new DataTable('#reportTable', {
        layout: {
            topStart: {
                buttons: ['copyHtml5', 'excelHtml5', 'csvHtml5', 'pdfHtml5']
            }
        }
    });

}




async function loadDataToTable(){

    await refreshReportTable(textFromDate.value,textToDate.value);

}