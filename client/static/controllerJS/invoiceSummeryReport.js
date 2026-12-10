window.addEventListener('load', async function(){

    refreshForm();

})


function refreshForm(){

    invoiceSummery = new Object();

    textFromDate.style.border="1px solid #ced4da";
    textToDate.style.border="1px solid #ced4da";

    textFromDate.value = "";
    textToDate.value = "";

}



async function refreshReportTable(fromDate,toDate){

    const resultList = await getInvoiceReportService(fromDate,toDate);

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


        const discountPercentageCell = document.createElement("td");
        discountPercentageCell.textContent = item.discount_percentage;


        // const locationIdCell = document.createElement("td");
        // locationIdCell.textContent = item.location_id;


        const locationNameCell = document.createElement("td");
        locationNameCell.textContent = item.location_name;


        const payedAmountCell = document.createElement("td");
        payedAmountCell.textContent = item.payed_amount;


        const balanceAmountCell = document.createElement("td");
        balanceAmountCell.textContent = item.balance_amount;


        const itemNameCell = document.createElement("td");
        itemNameCell.textContent = item.item_name;


        const quantityCell = document.createElement("td");
        quantityCell.textContent = item.quantity;


        const priceCell = document.createElement("td");
        priceCell.textContent = item.price;


        const discountAmountCell = document.createElement("td");
        discountAmountCell.textContent = item.discount_amount;


        const valueCell = document.createElement("td");
        valueCell.textContent = item.value;


        row.appendChild(idCell);
        row.appendChild(dateCell);
        row.appendChild(codeCell);
        row.appendChild(discountPercentageCell);
        // row.appendChild(locationIdCell);
        row.appendChild(locationNameCell);
        row.appendChild(payedAmountCell);
        row.appendChild(balanceAmountCell);
        row.appendChild(itemNameCell);
        row.appendChild(quantityCell);
        row.appendChild(priceCell);
        row.appendChild(discountAmountCell);
        row.appendChild(valueCell);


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