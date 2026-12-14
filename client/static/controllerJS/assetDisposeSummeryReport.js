window.addEventListener('load', async function(){

    refreshForm();


})

function refreshForm(){

    assetDisposeSummery = new Object();

    textFromDate.style.border="1px solid #ced4da";
    textToDate.style.border="1px solid #ced4da";

    textFromDate.value = "";
    textToDate.value = "";
}




async function refreshReportTable(fromDate,toDate){

    const resultList = await getAssetDisposeReportService(fromDate,toDate);
    console.log(resultList);

    const tableBody = document.getElementById("reportTableTbody");
    tableBody.innerHTML = ""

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
        codeCell.textContent = item.code === runningCode ? "" : item.code;
        runningCode = item.code;

        const assetNameCell = document.createElement("td");
        assetNameCell.textContent = item.name;

        const serialNumberCell = document.createElement("td");
        serialNumberCell.textContent = item.serial_number;

        const disposalTypeCell = document.createElement("td");
        disposalTypeCell.textContent = item.disposal_type_name;

        const disposalValueCell = document.createElement("td");
        disposalValueCell.textContent = item.disposal_value;

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = item.description;


        row.appendChild(idCell);
        row.appendChild(dateCell);
        row.appendChild(codeCell);
        row.appendChild(assetNameCell);
        row.appendChild(serialNumberCell);
        row.appendChild(disposalTypeCell);
        row.appendChild(disposalValueCell);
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