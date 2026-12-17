window.addEventListener('load', function () {

    refreshIssueNoteMasterForm();
    refreshIssueNoteTableForm();

});


// master form refresh function
const refreshIssueNoteMasterForm = async () => {

    issueNoteMaster = new Object();
    oldIssueNoteMaster = null;
    issueNoteMaster.rawMaterials = new Array();

    textDate.value = "";
    selectStatus.value = "";

    textDate.style.border = "1px solid #ced4da";
    selectStatus.style.border = "1px solid #ced4da";

    await refreshInnerForm();

}


// master table refresh function
const refreshIssueNoteTableForm = async () => {

    let issueNoteList = await getAllIssueNoteService();

    console.log("Issue Notes", issueNoteList);

    const tableBody = document.getElementById("issueNoteMasterTableTbody");

    tableBody.innerHTML = "";

    issueNoteList.forEach((item, index) => {

        const row = document.createElement("tr");

        // index cell
        const idCell = document.createElement("td");
        idCell.textContent = index + 1;

        // date cell
        const dateCell = document.createElement("td");
        dateCell.textContent = item.date;

        // issue note code cell
        const codeCell = document.createElement("td");
        codeCell.textContent = item.code;

        // raw material cell
        const rawMaterialCell = document.createElement("td");

        rawMaterialCell.innerHTML = item.rawMaterials
            .map(innerItem =>
                `<span>${innerItem.raw_material_name} &nbsp;&nbsp;</span>`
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
            refillIssueNoteMaster(item);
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
            deleteIssueNoteMaster(item);
        };




        // delete button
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
            printIssueNoteMaster(item);
        };





        // append cells to row
        row.appendChild(idCell);
        row.appendChild(dateCell);
        row.appendChild(codeCell);
        row.appendChild(rawMaterialCell);
        row.appendChild(statusCell);
        row.appendChild(actionCell);

        actionCell.appendChild(refillButton);
        actionCell.appendChild(deleteButton);
        actionCell.appendChild(printButton);

        tableBody.appendChild(row);

    });


    new DataTable('#issueNoteMasterTable', {
        layout: {
            topStart: {
                buttons: ['copyHtml5', 'excelHtml5', 'csvHtml5', 'pdfHtml5']
            }
        }
    });

}


// master validation function
const checkErrorsIssueNoteMaster = () => {

    let errors = "";

    if (issueNoteMaster.date == null || issueNoteMaster.date == "") {

        errors += "Date Cannot Be Empty \n";

        textDate.classList.add("is-invalid");
        textDate.style.border = "1px solid red";

    }

    if (issueNoteMaster.status == null || issueNoteMaster.status == "") {

        errors += "Status Cannot Be Empty \n";

        selectStatus.classList.add("is-invalid");
        selectStatus.style.border = "1px solid red";

    }


    if (issueNoteMaster.job_master_id == null || issueNoteMaster.job_master_id == "") {

        errors += "Job Cannot Be Empty \n";

        textJob.classList.add("is-invalid");
        textJob.style.border = "1px solid red";

    }

    return errors;

}


// save master function
const saveIssueNoteMaster = async () => {

    let errors = checkErrorsIssueNoteMaster();

    if (errors == "") {

        const userConfirm = confirm(`Are You Sure To Add Following Details

Date is ${issueNoteMaster.date}

Status is ${issueNoteMaster.status}

Number of Raw Materials is ${issueNoteMaster.rawMaterials.length}
`);

        if (userConfirm) {

            try {

                const serverResponse = await saveIssueNoteMasterService(issueNoteMaster);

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
const refillIssueNoteMaster = (obj) => {

    issueNoteMaster = JSON.parse(JSON.stringify(obj));

    oldIssueNoteMaster = JSON.parse(JSON.stringify(obj));

    textDate.value = issueNoteMaster.date;

    selectStatus.value = issueNoteMaster.status;

    textJob.value = issueNoteMaster.job_code

    refreshInnerTable();

}


// check master updates
const checkUpdateIssueNoteMaster = () => {

    let updates = "";

    if (oldIssueNoteMaster.date != issueNoteMaster.date) {

        updates += "Date Is Changed \n";

    }

    if (oldIssueNoteMaster.status != issueNoteMaster.status) {

        updates += "Status Is Changed \n";

    }

    if (oldIssueNoteMaster.job_master_id != issueNoteMaster.job_master_id) {

        updates += "Job Is Changed \n";

    }


    // checking raw materials
    if (issueNoteMaster.rawMaterials.length !== oldIssueNoteMaster.rawMaterials.length) {

        updates += "Raw Materials Are Changed \n";

    } else {

        for (let element of issueNoteMaster.rawMaterials) {

            let extIndex = oldIssueNoteMaster.rawMaterials
                .map(item => item.raw_material_master_id)
                .indexOf(element.raw_material_master_id);

            if (extIndex === -1) {

                updates += "Raw Materials Are Changed \n";

            } else {

                const oldRawMaterial = oldIssueNoteMaster.rawMaterials[extIndex];

                if (
                    oldRawMaterial.quantity != element.quantity ||
                    oldRawMaterial.description != element.description
                ) {

                    updates += "Raw Materials Are Changed \n";

                    break;

                }

            }

        }

    }

    return updates;

}


// update master function
const updateIssueNoteMaster = async () => {

    const updates = checkUpdateIssueNoteMaster();

    if (updates != "") {

        const userConfirm = confirm(`Are You Sure to Update Following Details

${updates}`);

        if (userConfirm) {

            try {

                const serverResponse = await updateIssueNoteMasterService(
                    issueNoteMaster.id,
                    issueNoteMaster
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
const deleteIssueNoteMaster = async (obj) => {

    const userConfirm = confirm(`Are You Sure to Delete Issue Note Details

Date is ${obj.date}

Issue Note Code is ${obj.code}

Status is ${obj.status}
`);

    if (userConfirm) {

        try {

            const serverResponse = await deleteIssueNoteMasterService(obj.id, issueNoteMaster);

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
const printIssueNoteMaster = (obj) => {
    // 1. Format helpers
    const formatQty = (val) => {
        const num = parseFloat(val) || 0;
        return num.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 3 });
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        const d = new Date(dateStr);
        if (isNaN(d)) return dateStr;
        return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' });
    };

    // 2. Build Table Rows & Calculate Total Quantity
    let totalQty = 0;
    const rawMaterials = obj.rawMaterials || [];

    const tableRows = rawMaterials.map((item, index) => {
        const qty = parseFloat(item.quantity) || 0;
        totalQty += qty;

        const name = item.raw_material_name ? item.raw_material_name.trim() : '-';
        const description = item.description || '-';

        return `
            <tr class="border-b border-gray-800 break-inside-avoid">
                <td class="border-r border-gray-800 px-3 py-2 text-center">${index + 1}</td>
                <td class="border-r border-gray-800 px-3 py-2 font-medium">${name}</td>
                <td class="border-r border-gray-800 px-3 py-2 text-gray-700">${description}</td>
                <td class="px-3 py-2 text-right font-semibold tabular-nums">${formatQty(qty)}</td>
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
            <title>Issue Note - ${obj.code || ''}</title>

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
                        <h1 class="text-xl font-bold tracking-wide uppercase text-gray-900">Material Issue Note</h1>
                    </div>

                    <!-- Notes & Issue Note Info Row -->
                    <div class="flex justify-between items-start gap-6 mb-6">

                        <!-- Notes / Remarks Box (empty when not provided) -->
                        <div class="w-1/2">
                            <p class="text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1.5">Notes / Remarks</p>
                            <div class="border border-gray-800 rounded-md p-3 min-h-[84px] leading-relaxed bg-gray-50/40">
                                <p class="text-gray-800">${obj.remarks || ''}</p>
                            </div>
                        </div>

                        <!-- Issue Note Details Table -->
                        <div class="w-5/12 mt-5">
                            <table class="w-full border-collapse border border-gray-800 text-xs">
                                <tbody>
                                    <tr class="border-b border-gray-800">
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800 w-2/5">Issue Note No</td>
                                        <td class="px-3 py-1.5 font-bold">${obj.code || '-'}</td>
                                    </tr>
                                    <tr class="border-b border-gray-800">
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800">Issue Date</td>
                                        <td class="px-3 py-1.5 font-semibold">${formatDate(obj.date)}</td>
                                    </tr>
                                    <tr class="border-b border-gray-800">
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800">Job No</td>
                                        <td class="px-3 py-1.5 font-semibold">${obj.job_code || '-'}</td>
                                    </tr>
                                    <tr>
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800">Date / Time</td>
                                        <td class="px-3 py-1.5">${timestamp}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Main Raw Materials Table -->
                    <table class="w-full border-collapse border border-gray-800 text-xs mb-6">
                        <thead>
                            <tr class="bg-gray-100 border-b border-gray-800 text-gray-900">
                                <th class="border-r border-gray-800 px-3 py-2.5 text-center w-12">#</th>
                                <th class="border-r border-gray-800 px-3 py-2.5 text-left w-[30%]">Raw Material Name</th>
                                <th class="border-r border-gray-800 px-3 py-2.5 text-left">Description</th>
                                <th class="px-3 py-2.5 text-right w-28">Quantity</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${tableRows || `
                                <tr>
                                    <td colspan="4" class="px-3 py-6 text-center text-gray-500">No raw materials found.</td>
                                </tr>
                            `}
                        </tbody>
                        <tfoot>
                            <tr class="bg-gray-100 border-t-2 border-gray-800 font-bold break-inside-avoid">
                                <td colspan="3" class="border-r border-gray-800 px-3 py-2 text-right uppercase tracking-wider">Total</td>
                                <td class="px-3 py-2 text-right tabular-nums text-sm">${formatQty(totalQty)}</td>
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

    issueNoteRawMaterial = new Object();

    oldIssueNoteRawMaterial = null;

    selectItem.style.border = "1px solid #ced4da";

    textQuantity.style.border = "1px solid #ced4da";

    textDescription.style.border = "1px solid #ced4da";

    selectItem.value = "";

    textQuantity.value = "";

    textDescription.value = "";


    rawMaterialsList = await getAllRawMaterialService();

    generateDataList(dataListItem, rawMaterialsList.data, "name");


    const textItem = document.getElementById("selectItem");

    textItem.addEventListener("change", () => {

        const selectedValue = textItem.value;

        const selectedItem = rawMaterialsList.data.find(item =>
            item.name.trim() === selectedValue.trim()
        );

        if (selectedItem) {

            issueNoteRawMaterial.raw_material_master_id =
                selectedItem.raw_material_id;

            issueNoteRawMaterial.raw_material_name =
                selectedItem.name;

            textItem.style.border = "1px solid green";

        } else {

            issueNoteRawMaterial.raw_material_master_id = null;

            issueNoteRawMaterial.raw_material_name = null;

            textItem.style.border = "1px solid red";

        }

    });


    await refreshInnerTable();

}


// refresh inner table
const refreshInnerTable = async () => {

    const tableBody = document.getElementById("innerTableTbody");

    tableBody.innerHTML = "";

    issueNoteMaster.rawMaterials.forEach((item, index) => {

        const row = document.createElement("tr");

        // index cell
        const idCell = document.createElement("td");

        idCell.textContent = index + 1;

        idCell.classList.add("py-2");

        // raw material name cell
        const nameCell = document.createElement("td");

        nameCell.textContent = item.raw_material_name || item.name;

        // quantity cell
        const quantityCell = document.createElement("td");

        quantityCell.textContent = item.quantity;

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

        row.appendChild(quantityCell);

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

        let extIndex = issueNoteMaster.rawMaterials
            .map(item => item.raw_material_master_id)
            .indexOf(obj.raw_material_master_id);

        if (extIndex !== -1) {

            issueNoteMaster.rawMaterials.splice(extIndex, 1);

            alert("Delete Success");

            await refreshInnerTable();

        }

    }

}


// check inner form errors
const checkInnerFormErrors = () => {

    let errors = "";

    if (issueNoteRawMaterial.raw_material_master_id == null) {

        errors += "Raw Material Cannot Be Empty \n";

        selectItem.style.border = "1px solid red";

    }

    if (
        issueNoteRawMaterial.quantity == null ||
        issueNoteRawMaterial.quantity == ""
    ) {

        errors += "Quantity Cannot Be Empty \n";

        textQuantity.style.border = "1px solid red";

    }

    return errors;

}


// add inner row
const buttonInnerAdd = async () => {

    let errors = checkInnerFormErrors();

    if (errors == "") {

        const userConfirm = confirm("Are You Sure to Add This Raw Material?");

        if (userConfirm) {

            await issueNoteMasterDuplicateCheck();

        }

    } else {

        alert(`You Have Following Errors \n ${errors}`);

    }

}


// check duplicate raw materials
const issueNoteMasterDuplicateCheck = async () => {

    const extIndex = issueNoteMaster.rawMaterials
        .map(item => item.raw_material_master_id)
        .indexOf(issueNoteRawMaterial.raw_material_master_id);

    if (extIndex === -1) {

        issueNoteMaster.rawMaterials.push(issueNoteRawMaterial);

        await refreshInnerTable();

        await refreshInnerForm();

    } else {

        alert("This Raw Material Already Exists");

    }

}




// helping functions start from here
const getIdFromJobCode = async () => {
    const jobField = document.getElementById("textJob");
    const val = jobField.value;

    const serverResponse = await getJobIdByCodeService(val);

    if (serverResponse) {
        issueNoteMaster.job_master_id = serverResponse;
        jobField.classList.remove("is-invalid");
        jobField.classList.add("is-valid");
        console.log(serverResponse);
    } else {
        issueNoteMaster.job_master_id = null;
        jobField.classList.remove("is-valid");
        jobField.classList.add("is-invalid");
        console.log(serverResponse);
    }
};





























