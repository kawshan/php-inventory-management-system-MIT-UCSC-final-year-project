window.addEventListener('load', async function(){


    await refreshReportTable();

})


async function refreshReportTable(){
    const resultList = await getRawMaterialReportService();
    console.log(resultList);

    const tableBody = document.getElementById("reportTableTbody");
    tableBody.innerHTML = ""

    resultList.forEach((item, index) => {

        const row = document.createElement("tr");

        const idCell = document.createElement("td");
        idCell.textContent = index + 1;

        const nameCell = document.createElement("td");
        nameCell.textContent = item.name;

        const quantityCell = document.createElement("td");
        quantityCell.textContent = item.available_stock;




        row.appendChild(idCell);
        row.appendChild(nameCell);
        row.appendChild(quantityCell);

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