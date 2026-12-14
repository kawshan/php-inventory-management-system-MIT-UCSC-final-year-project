window.addEventListener('load', async function(){

    refreshForm();


})


function refreshForm(){

    assetMaintenanceSummery = new Object();

    textFromDate.style.border="1px solid #ced4da";
    textToDate.style.border="1px solid #ced4da";

    textFromDate.value = "";
    textToDate.value = "";
}




async function refreshReportTable(fromDate,toDate){

    const resultList = await getAssetMaintenanceReportService(fromDate,toDate);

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
        codeCell.textContent = item.code === runningCode ? "" : item.code;

        runningCode = item.code;


        const assetNameCell = document.createElement("td");
        assetNameCell.textContent = item.name;


        const serialNumberCell = document.createElement("td");
        serialNumberCell.textContent = item.serial_number;


        const rateCell = document.createElement("td");
        rateCell.textContent = item.rate;


        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = item.description;


        row.appendChild(idCell);
        row.appendChild(dateCell);
        row.appendChild(codeCell);
        row.appendChild(assetNameCell);
        row.appendChild(serialNumberCell);
        row.appendChild(rateCell);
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