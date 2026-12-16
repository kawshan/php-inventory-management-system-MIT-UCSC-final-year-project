window.addEventListener('load', async function() {

    await refreshItemStockReportMasterForm();

});


async function refreshItemStockReportMasterForm() {

    try {

        const selectBranchName = document.getElementById("selectBranchName");

        selectBranchName.innerHTML = "";

        branchersList = await getAllLocationService();

        generateSelectDropDown(
            selectBranchName,
            branchersList,
            'locations',
            'location_master_name'
        );

    } catch (error) {

        console.error(error);

        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Failed to load branches'
        });

    }

}


async function refreshReportTable() {

    try {

        const selectBranchName = document.getElementById("selectBranchName");

        const locationMasterId = selectBranchName.value;

        if (!locationMasterId) {

            Swal.fire({
                icon: 'warning',
                title: 'Warning',
                text: 'Please select a branch'
            });

            return;
        }

        const resultList = await getItemStockReportService(locationMasterId);

        console.log(resultList);

        const tableBody = document.getElementById("reportTableTbody");

        tableBody.innerHTML = "";

        resultList.forEach((item, index) => {

            const row = document.createElement("tr");

            const idCell = document.createElement("td");
            idCell.textContent = index + 1;

            const nameCell = document.createElement("td");
            nameCell.textContent = item.item_master_short_name;

            const quantityCell = document.createElement("td");
            quantityCell.textContent = item.available_stock;

            row.appendChild(idCell);
            row.appendChild(nameCell);
            row.appendChild(quantityCell);

            tableBody.appendChild(row);

        });


        // Initialize DataTable

        if (DataTable.isDataTable('#reportTable')) {

            new DataTable('#reportTable').destroy();

        }

        new DataTable('#reportTable', {

            layout: {

                topStart: {

                    buttons: ['copyHtml5', 'excelHtml5', 'csvHtml5', 'pdfHtml5']

                }

            }

        });

    } catch (error) {

        console.error(error);

        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Failed to generate item stock report'
        });

    }

}