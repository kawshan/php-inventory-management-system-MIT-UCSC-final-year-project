window.addEventListener('load', async function(){

    refreshForm();

})


function refreshForm(){

    stockTransferSummery = new Object();

    textFromDate.style.border="1px solid #ced4da";
    textToDate.style.border="1px solid #ced4da";

    textFromDate.value = "";
    textToDate.value = "";

}




async function refreshReportTable(fromDate,toDate){

    const resultList = await getStockTransferReportService(fromDate,toDate);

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

        const itemNameCell = document.createElement("td");
        itemNameCell.textContent = item.item_name;

        const fromLocationCell = document.createElement("td");
        fromLocationCell.textContent = item.from_location;

        const toLocationCell = document.createElement("td");
        toLocationCell.textContent = item.to_location;

        const quantityCell = document.createElement("td");
        quantityCell.textContent = item.quantity;

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = item.description;

        row.appendChild(idCell);
        row.appendChild(dateCell);
        row.appendChild(codeCell);
        row.appendChild(itemNameCell);
        row.appendChild(fromLocationCell);
        row.appendChild(toLocationCell);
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