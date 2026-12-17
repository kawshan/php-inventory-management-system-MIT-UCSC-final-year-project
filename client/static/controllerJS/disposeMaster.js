window.addEventListener('load', function () {

    refreshDisposeMasterForm();
    refreshDisposeMasterTable();

});


// master form refresh function
const refreshDisposeMasterForm = async () => {

    disposeMaster = new Object();

    oldDisposeMaster = null;

    disposeMaster.asset = new Array();

    textDate.value = "";

    selectStatus.value = "";

    textDate.style.border = "1px solid #ced4da";

    selectStatus.style.border = "1px solid #ced4da";

    await refreshInnerForm();

}


// master table refresh function
const refreshDisposeMasterTable = async () => {

    let disposeListResponse = await getAllDisposeService();

    let disposeList = disposeListResponse.data ?? disposeListResponse;

    console.log("Asset Dispose", disposeList);

    const tableBody = document.getElementById("disposeMasterTableTbody");

    // destroy existing datatable
    if (DataTable.isDataTable('#disposeMasterTable')) {

        new DataTable('#disposeMasterTable').destroy();

    }

    tableBody.innerHTML = "";

    disposeList.forEach((item, index) => {

        const row = document.createElement("tr");

        // index cell
        const idCell = document.createElement("td");

        idCell.textContent = index + 1;

        // date cell
        const dateCell = document.createElement("td");

        dateCell.textContent = item.date;

        // code cell
        const codeCell = document.createElement("td");

        codeCell.textContent = item.code;

        // asset cell
        const assetCell = document.createElement("td");

        assetCell.innerHTML = item.asset
            .map(innerItem =>
                `<span>${innerItem.asset_master_name} &nbsp;&nbsp;</span>`
            )
            .join("");

        // status cell
        const statusCell = document.createElement("td");

        statusCell.innerHTML =
            `<p class="text-center">${item.status == 1 ? "Active" : "Inactive"}</p>`;

        // action cell
        const actionCell = document.createElement("td");

        actionCell.classList.add(
            "flex",
            "justify-center",
            "items-center",
            "gap-2"
        );

        // refill button
        const refillButton = document.createElement("button");

        refillButton.textContent = "Refill";

        refillButton.classList.add(
            "rounded",
            "bg-emerald-800",
            "px-3",
            "py-2",
            "text-neutral-50",
            "hover:bg-black"
        );

        refillButton.onclick = () => {

            refillDisposeMaster(item);

        };

        // delete button
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.classList.add(
            "rounded",
            "bg-emerald-800",
            "px-3",
            "py-2",
            "text-neutral-50",
            "hover:bg-black"
        );

        deleteButton.onclick = () => {

            deleteDisposeMaster(item);

        };


        const printButton = document.createElement("button");

        printButton.textContent = "Print";

        printButton.classList.add(
            "rounded",
            "bg-emerald-800",
            "px-3",
            "py-2",
            "text-neutral-50",
            "hover:bg-black"
        );

        printButton.onclick = () => {

            printDisposeMaster(item);

        };




        // append cells to row
        row.appendChild(idCell);

        row.appendChild(dateCell);

        row.appendChild(codeCell);

        row.appendChild(assetCell);

        row.appendChild(statusCell);

        row.appendChild(actionCell);

        actionCell.appendChild(refillButton);

        actionCell.appendChild(deleteButton);
        actionCell.appendChild(printButton);

        tableBody.appendChild(row);

    });


    new DataTable('#disposeMasterTable', {
        layout: {
            topStart: {
                buttons: ['copyHtml5', 'excelHtml5', 'csvHtml5', 'pdfHtml5']
            }
        }
    });

}


// master validation function
const checkErrorsDisposeMaster = () => {

    let errors = "";

    if (disposeMaster.date == null || disposeMaster.date == "") {

        errors += "Date Cannot Be Empty \n";

        textDate.classList.add("is-invalid");

        textDate.style.border = "1px solid red";

    }

    if (disposeMaster.status == null || disposeMaster.status === "") {

        errors += "Status Cannot Be Empty \n";

        selectStatus.classList.add("is-invalid");

        selectStatus.style.border = "1px solid red";

    }

    if (disposeMaster.asset.length == 0) {

        errors += "At Least One Asset Must Be Added \n";

    }

    return errors;

}


// save master function
const saveDisposeMaster = async () => {

    let errors = checkErrorsDisposeMaster();

    if (errors == "") {

        const userConfirm = confirm(`Are You Sure To Add Following Details

Date is ${disposeMaster.date}

Status is ${disposeMaster.status}

Number of Assets is ${disposeMaster.asset.length}
`);

        if (userConfirm) {

            try {

                const serverResponse = await saveDisposeMasterService(disposeMaster);

                if (serverResponse.success) {

                    alert("Save Successful");

                    setTimeout(() => {

                        window.location.reload();

                    }, 500);

                } else {

                    alert("Something Went Wrong");

                }

            } catch (error) {

                console.error(error);

                alert(error.message);

            }

        } else {

            alert("User Cancelled the Operation");

        }

    } else {

        alert(`You Have Following Errors \n ${errors}`);

    }

}


// refill master function
const refillDisposeMaster = (obj) => {

    disposeMaster = JSON.parse(JSON.stringify(obj));

    oldDisposeMaster = JSON.parse(JSON.stringify(obj));

    textDate.value = disposeMaster.date;

    selectStatus.value = disposeMaster.status;

    refreshInnerTable();

}


// check master updates
const checkUpdateDisposeMaster = () => {

    let updates = "";

    if (oldDisposeMaster.date != disposeMaster.date) {

        updates += "Date Is Changed \n";

    }

    if (oldDisposeMaster.status != disposeMaster.status) {

        updates += "Status Is Changed \n";

    }


    // checking assets
    if (disposeMaster.asset.length !== oldDisposeMaster.asset.length) {

        updates += "Assets Are Changed \n";

    } else {

        for (let element of disposeMaster.asset) {

            let extIndex = oldDisposeMaster.asset
                .map(item => item.asset_master_id)
                .indexOf(element.asset_master_id);

            if (extIndex === -1) {

                updates += "Assets Are Changed \n";

                break;

            } else {

                const oldAsset = oldDisposeMaster.asset[extIndex];

                if (
                    oldAsset.disposal_type_id != element.disposal_type_id ||
                    oldAsset.disposal_value != element.disposal_value ||
                    oldAsset.description != element.description
                ) {

                    updates += "Asset Disposal Details Are Changed \n";

                    break;

                }

            }

        }

    }

    return updates;

}


// update master function
const updateDisposeMaster = async () => {

    const updates = checkUpdateDisposeMaster();

    if (updates != "") {

        const userConfirm = confirm(`Are You Sure to Update Following Details

${updates}`);

        if (userConfirm) {

            try {

                const serverResponse = await updateDisposeMasterService(
                    disposeMaster.id,
                    disposeMaster
                );

                if (serverResponse.success) {

                    alert("Update Successful");

                    setTimeout(() => {

                        window.location.reload();

                    }, 500);

                } else {

                    alert("Something Went Wrong");

                }

            } catch (error) {

                console.error(error);

                alert(error.message);

            }

        } else {

            alert("User Cancelled the Operation");

        }

    } else {

        alert("Nothing to Update");

    }

}


// delete master function
const deleteDisposeMaster = async (obj) => {

    const userConfirm = confirm(`Are You Sure to Delete Dispose Details

Date is ${obj.date}

Dispose Code is ${obj.code}

Status is ${obj.status}
`);

    if (userConfirm) {

        try {

            const serverResponse = await deleteDisposeMasterService(obj.id,obj);

            if (serverResponse.success) {

                alert("Delete Successful");

                setTimeout(() => {

                    window.location.reload();

                }, 500);

            } else {

                alert("Something Went Wrong");

            }

        } catch (error) {

            console.error(error);

            alert(error.message);

        }

    }

}


// print function
const printDisposeMaster = (inputObj) => {
    const obj = Array.isArray(inputObj) ? (inputObj[0] || {}) : (inputObj || {});

    // 1. Format helpers
    const formatCurrency = (val) => {
        if (val === null || val === undefined || val === '') return '-';
        const num = parseFloat(val);
        if (isNaN(num)) return '-';
        return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        const d = new Date(dateStr);
        if (isNaN(d)) return dateStr;
        return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' });
    };

    // 2. Build Table Rows & Calculate Total Disposal Value
    let totalDisposalValue = 0;
    const assets = obj.asset || [];

    const tableRows = assets.map((item, index) => {
        const val = parseFloat(item.disposal_value);
        if (!isNaN(val)) {
            totalDisposalValue += val;
        }

        const assetName = item.asset_master_name ? item.asset_master_name.trim() : '-';
        const disposalType = item.disposal_name ? item.disposal_name.trim() : '-';
        const description = item.description && item.description.trim() !== '' ? item.description.trim() : '-';

        return `
            <tr class="border-b border-gray-800 break-inside-avoid">
                <td class="border-r border-gray-800 px-3 py-2 text-center">${index + 1}</td>
                <td class="border-r border-gray-800 px-3 py-2 font-medium">${assetName}</td>
                <td class="border-r border-gray-800 px-3 py-2 capitalize text-gray-800">${disposalType}</td>
                <td class="border-r border-gray-800 px-3 py-2 text-gray-700">${description}</td>
                <td class="px-3 py-2 text-right font-semibold tabular-nums">${formatCurrency(val)}</td>
            </tr>
        `;
    }).join('');

    const timestamp = obj.added_date_time || obj.modify_date_time || '-';

    // 3. Open New Window & Write HTML
    const newWindow = window.open('', '_blank');
    newWindow.document.write(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>Asset Disposal - ${obj.code || ''}</title>

            <!-- Tailwind v4 linking code -->
            <script src="../static/tailwind/browser@4.js"></script>

            <style>
                /* A4 Page Setup */
                @page {
                    size: A4 portrait;
                    margin: 12mm;
                }

                body {
                    font-family: Arial, Helvetica, sans-serif;
                    color: #111827;
                    background: white;
                    margin: 0;
                    padding: 0;
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                }

                /* Repeat table header on every printed page */
                thead {
                    display: table-header-group;
                }
                tr {
                    break-inside: avoid;
                    page-break-inside: avoid;
                }

                /* Push signature block to the end of the final page */
                .page-wrapper {
                    display: flex;
                    flex-direction: column;
                    min-height: 100vh;
                }

                @media print {
                    .page-wrapper {
                        min-height: calc(297mm - 24mm);
                    }
                    .no-print {
                        display: none !important;
                    }
                }
            </style>
        </head>
        <body class="p-4 sm:p-0 text-xs">

            <div class="page-wrapper max-w-[210mm] mx-auto bg-white">

                <!-- TOP CONTENT -->
                <div>
                    <!-- Title -->
                    <div class="text-center mb-6">
                        <h1 class="text-xl font-bold tracking-wide uppercase text-gray-900">Asset Disposal</h1>
                    </div>

                    <!-- Notes & Disposal Info Row -->
                    <div class="flex justify-between items-start gap-6 mb-6">

                        <!-- Notes / Remarks Box (empty when not provided) -->
                        <div class="w-1/2">
                            <p class="text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1.5">Notes / Remarks</p>
                            <div class="border border-gray-800 rounded-md p-3 min-h-[76px] leading-relaxed bg-gray-50/40">
                                <p class="text-gray-800">${obj.remarks || ''}</p>
                            </div>
                        </div>

                        <!-- Disposal Details Table -->
                        <div class="w-5/12 mt-5">
                            <table class="w-full border-collapse border border-gray-800 text-xs">
                                <tbody>
                                    <tr class="border-b border-gray-800">
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800 w-2/5">Disposal No</td>
                                        <td class="px-3 py-1.5 font-bold">${obj.code || '-'}</td>
                                    </tr>
                                    <tr class="border-b border-gray-800">
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800">Disposal Date</td>
                                        <td class="px-3 py-1.5 font-semibold">${formatDate(obj.date)}</td>
                                    </tr>
                                    <tr>
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800">Date / Time</td>
                                        <td class="px-3 py-1.5">${timestamp}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Main Assets Table -->
                    <table class="w-full border-collapse border border-gray-800 text-xs mb-6">
                        <thead>
                            <tr class="bg-gray-100 border-b border-gray-800 text-gray-900">
                                <th class="border-r border-gray-800 px-3 py-2.5 text-center w-10">#</th>
                                <th class="border-r border-gray-800 px-3 py-2.5 text-left w-[24%]">Asset Name</th>
                                <th class="border-r border-gray-800 px-3 py-2.5 text-left w-[18%]">Disposal Type</th>
                                <th class="border-r border-gray-800 px-3 py-2.5 text-left">Description</th>
                                <th class="px-3 py-2.5 text-right w-28">Disposal Value</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${tableRows || `
                                <tr>
                                    <td colspan="5" class="px-3 py-6 text-center text-gray-500">No disposed assets found.</td>
                                </tr>
                            `}
                        </tbody>
                        <tfoot>
                            <tr class="bg-gray-100 border-t-2 border-gray-800 font-bold break-inside-avoid">
                                <td colspan="4" class="border-r border-gray-800 px-3 py-2 text-right uppercase tracking-wider">Total</td>
                                <td class="px-3 py-2 text-right tabular-nums text-sm">${formatCurrency(totalDisposalValue)}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                <!-- SIGNATURE SECTION (Always pushed to the very bottom of the last page) -->
                <div class="mt-auto pt-16 pb-4 break-inside-avoid">
                    <div class="grid grid-cols-3 gap-10 text-center">
                        <div>
                            <div class="border-t border-dotted border-gray-800 w-3/4 mx-auto mb-2"></div>
                            <p class="font-semibold text-gray-800">Prepared by</p>
                        </div>
                        <div>
                            <div class="border-t border-dotted border-gray-800 w-3/4 mx-auto mb-2"></div>
                            <p class="font-semibold text-gray-800">Checked by</p>
                        </div>
                        <div>
                            <div class="border-t border-dotted border-gray-800 w-3/4 mx-auto mb-2"></div>
                            <p class="font-semibold text-gray-800">Approved by</p>
                        </div>
                    </div>
                </div>

            </div>

            <!-- Auto print after Tailwind browser script renders styles -->
            <script>
                window.addEventListener('load', () => {
                    setTimeout(() => {
                        window.print();
                    }, 300);
                });
            </script>
        </body>
        </html>
    `);
    newWindow.document.close();
};


// inner functions start from here


// refresh inner form
const refreshInnerForm = async () => {

    disposeAsset = new Object();

    oldDisposeAsset = null;

    selectItem.style.border = "1px solid #ced4da";

    selectDisposal.style.border = "1px solid #ced4da";

    textDisposalValue.style.border = "1px solid #ced4da";

    textDescription.style.border = "1px solid #ced4da";

    selectItem.value = "";

    selectDisposal.value = "";

    textDisposalValue.value = "";

    textDescription.value = "";


    // get all assets
    assetList = await getAllAsseMasterService();

    generateDataList(dataListItem, assetList.data, "name");


    // get all disposal types
    const disposalTypeList = await getAllDisposalTypeService();

    generateSelectDropDown(
        selectDisposal,
        disposalTypeList,
        "data",
        "name"
    );


    // asset selection
    const textItem = document.getElementById("selectItem");

    textItem.onchange = () => {

        const selectedValue = textItem.value;

        const selectedItem = assetList.data.find(item =>
            item.name.trim() === selectedValue.trim()
        );

        if (selectedItem) {

            disposeAsset.asset_master_id = selectedItem.id;

            disposeAsset.asset_name = selectedItem.name;

            textItem.style.border = "1px solid green";

        } else {

            disposeAsset.asset_master_id = null;

            disposeAsset.asset_name = null;

            textItem.style.border = "1px solid red";

        }

    };


    await refreshInnerTable();

}


// refresh inner table
const refreshInnerTable = async () => {

    if (DataTable.isDataTable('#innerItemTable')) {

        new DataTable('#innerItemTable').destroy();

    }

    const tableBody = document.getElementById("innerTableTbody");

    tableBody.innerHTML = "";

    disposeMaster.asset.forEach((item, index) => {

        const row = document.createElement("tr");

        // index cell
        const idCell = document.createElement("td");

        idCell.textContent = index + 1;

        idCell.classList.add("py-2");

        // asset name cell
        const nameCell = document.createElement("td");

        nameCell.textContent = item.asset_name || item.asset_master_name;

        // disposal type cell
        const disposalCell = document.createElement("td");

        disposalCell.textContent =
            item.disposal_name || item.disposal_type_id;

        // disposal value cell
        const valueCell = document.createElement("td");

        valueCell.textContent = item.disposal_value;

        // description cell
        const descriptionCell = document.createElement("td");

        descriptionCell.textContent = item.description;

        // action cell
        const actionCell = document.createElement("td");

        actionCell.classList.add(
            "flex",
            "justify-center",
            "items-center",
            "gap-2"
        );

        // delete button
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.classList.add(
            "bg-emerald-600",
            "text-white",
            "px-3",
            "py-2",
            "rounded"
        );

        deleteButton.onclick = () => {

            deleteInnerRow(item);

        };


        // append cells
        row.appendChild(idCell);

        row.appendChild(nameCell);

        row.appendChild(disposalCell);

        row.appendChild(valueCell);

        row.appendChild(descriptionCell);

        row.appendChild(actionCell);

        actionCell.appendChild(deleteButton);

        tableBody.appendChild(row);

    });


    new DataTable('#innerItemTable');

}


// delete inner row
const deleteInnerRow = async (obj) => {

    const userConfirm = confirm("Are You Sure to Delete");

    if (userConfirm) {

        let extIndex = disposeMaster.asset
            .map(item => item.asset_master_id)
            .indexOf(obj.asset_master_id);

        if (extIndex !== -1) {

            disposeMaster.asset.splice(extIndex, 1);

            alert("Delete Success");

            await refreshInnerTable();

        }

    }

}


// check inner form errors
const checkInnerFormErrors = () => {

    let errors = "";

    if (disposeAsset.asset_master_id == null) {

        errors += "Asset Cannot Be Empty \n";

        selectItem.style.border = "1px solid red";

    }

    if (disposeAsset.disposal_type_id == null || disposeAsset.disposal_type_id == "") {

        errors += "Disposal Type Cannot Be Empty \n";

        selectDisposal.style.border = "1px solid red";

    }

    if (disposeAsset.disposal_value == null || disposeAsset.disposal_value === "") {

        errors += "Disposal Value Cannot Be Empty \n";

        textDisposalValue.style.border = "1px solid red";

    }

    return errors;

}


// add inner row
const buttonInnerAdd = async () => {

    // get selected dropdown values
    disposeAsset.disposal_type_id = selectDisposal.value;

    // get text field values
    disposeAsset.disposal_value = textDisposalValue.value;

    disposeAsset.description = textDescription.value;


    let errors = checkInnerFormErrors();

    if (errors == "") {

        const userConfirm = confirm("Are You Sure to Add This Asset?");

        if (userConfirm) {

            await disposeMasterDuplicateCheck();

        }

    } else {

        alert(`You Have Following Errors \n ${errors}`);

    }

}


// check duplicate assets
const disposeMasterDuplicateCheck = async () => {

    const extIndex = disposeMaster.asset
        .map(item => item.asset_master_id)
        .indexOf(disposeAsset.asset_master_id);

    if (extIndex === -1) {

        console.log(disposeAsset);

        disposeMaster.asset.push(disposeAsset);

        await refreshInnerTable();

        await refreshInnerForm();

        alert("Save Success");

    } else {

        alert("This Asset Already Exists");

    }

}