window.addEventListener('load', function () {

    refreshAssignToPeopleMasterForm();
    refreshAssignToPeopleMasterTable();

});


// master form refresh function
const refreshAssignToPeopleMasterForm = async () => {

    assignMaster = new Object();
    oldAssignMaster = null;
    assignMaster.asset = new Array();

    textDate.value = "";
    selectStatus.value = "";

    textDate.style.border = "1px solid #ced4da";
    selectStatus.style.border = "1px solid #ced4da";

    await refreshInnerForm();

}


// master table refresh function
const refreshAssignToPeopleMasterTable = async () => {

    let assignListResponse = await getAllAssetAssignmentService();

    let assignList = assignListResponse.data ?? assignListResponse;

    console.log("Asset Assignments", assignList);

    const tableBody = document.getElementById("assignToPeopleMasterTableTbody");

    tableBody.innerHTML = "";

    assignList.forEach((item, index) => {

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
                `<span>${innerItem.asset_name} &nbsp;&nbsp;</span>`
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
            refillAssignToPeopleMaster(item);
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
            deleteAssignToPeopleMaster(item);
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
            printAssignToPeopleMaster(item);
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


    new DataTable('#assignToPeopleMasterTable', {
        layout: {
            topStart: {
                buttons: ['copyHtml5', 'excelHtml5', 'csvHtml5', 'pdfHtml5']
            }
        }
    });

}


// master validation function
const checkErrorsAssignToPeopleMaster = () => {

    let errors = "";

    if (assignMaster.date == null || assignMaster.date == "") {

        errors += "Date Cannot Be Empty \n";

        textDate.classList.add("is-invalid");
        textDate.style.border = "1px solid red";

    }

    if (assignMaster.status == null || assignMaster.status === "") {

        errors += "Status Cannot Be Empty \n";

        selectStatus.classList.add("is-invalid");
        selectStatus.style.border = "1px solid red";

    }

    if (assignMaster.asset.length == 0) {

        errors += "At Least One Asset Must Be Added \n";

    }

    return errors;

}


// save master function
const saveAssignToPeopleMaster = async () => {

    let errors = checkErrorsAssignToPeopleMaster();

    if (errors == "") {

        const userConfirm = confirm(`Are You Sure To Add Following Details

Date is ${assignMaster.date}

Status is ${assignMaster.status}

Number of Assets is ${assignMaster.asset.length}
`);

        if (userConfirm) {

            try {

                const serverResponse = await saveAssetAssignmentMasterService(assignMaster);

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
const refillAssignToPeopleMaster = (obj) => {

    assignMaster = JSON.parse(JSON.stringify(obj));

    oldAssignMaster = JSON.parse(JSON.stringify(obj));

    textDate.value = assignMaster.date;

    selectStatus.value = assignMaster.status;

    refreshInnerTable();

}


// check master updates
const checkUpdateAssignToPeopleMaster = () => {

    let updates = "";

    if (oldAssignMaster.date != assignMaster.date) {

        updates += "Date Is Changed \n";

    }

    if (oldAssignMaster.status != assignMaster.status) {

        updates += "Status Is Changed \n";

    }


    // checking assets
    if (assignMaster.asset.length !== oldAssignMaster.asset.length) {

        updates += "Assets Are Changed \n";

    } else {

        for (let element of assignMaster.asset) {

            let extIndex = oldAssignMaster.asset
                .map(item => item.asset_master_id)
                .indexOf(element.asset_master_id);

            if (extIndex === -1) {

                updates += "Assets Are Changed \n";

                break;

            } else {

                const oldAsset = oldAssignMaster.asset[extIndex];

                if (
                    oldAsset.from_location != element.from_location ||
                    oldAsset.to_location != element.to_location ||
                    oldAsset.department_master_id != element.department_master_id ||
                    oldAsset.employee_id != element.employee_id ||
                    oldAsset.description != element.description
                ) {

                    updates += "Asset Assignment Details Are Changed \n";

                    break;

                }

            }

        }

    }

    return updates;

}


// update master function
const updateAssignToPeopleMaster = async () => {

    const updates = checkUpdateAssignToPeopleMaster();

    if (updates != "") {

        const userConfirm = confirm(`Are You Sure to Update Following Details

${updates}`);

        if (userConfirm) {

            try {

                const serverResponse = await updateAssetAssignmentMasterService(
                    assignMaster.id,
                    assignMaster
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
const deleteAssignToPeopleMaster = async (obj) => {

    const userConfirm = confirm(`Are You Sure to Delete Assignment Details

Date is ${obj.date}

Assignment Code is ${obj.code}

Status is ${obj.status}
`);

    if (userConfirm) {

        try {

            const serverResponse = await deleteAssetAssignmentMasterService(obj.id,obj);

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
const printAssignToPeopleMaster = (obj) => {
    // 1. Format helpers
    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        const d = new Date(dateStr);
        if (isNaN(d)) return dateStr;
        return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' });
    };

    const formatLocationFlow = (fromLoc, toLoc) => {
        const hasFrom = fromLoc !== null && fromLoc !== undefined && String(fromLoc).trim() !== '';
        const hasTo = toLoc !== null && toLoc !== undefined && String(toLoc).trim() !== '';
        if (!hasFrom && !hasTo) return '-';
        return `${hasFrom ? fromLoc : '-'} → ${hasTo ? toLoc : '-'}`;
    };

    // 2. Build Table Rows
    const assets = obj.asset || [];

    const tableRows = assets.map((item, index) => {
        const assetName = item.asset_name ? item.asset_name.trim() : '-';
        const employeeName = item.employee_name ? item.employee_name.trim() : '-';
        const departmentName = item.department_name ? item.department_name.trim() : '-';
        const locationFlow = formatLocationFlow(item.from_location, item.to_location);
        const description = item.description || '-';

        return `
            <tr class="border-b border-gray-800 break-inside-avoid">
                <td class="border-r border-gray-800 px-2.5 py-2 text-center">${index + 1}</td>
                <td class="border-r border-gray-800 px-2.5 py-2 font-medium">${assetName}</td>
                <td class="border-r border-gray-800 px-2.5 py-2 text-gray-800">${employeeName}</td>
                <td class="border-r border-gray-800 px-2.5 py-2 text-gray-800">${departmentName}</td>
                <td class="border-r border-gray-800 px-2.5 py-2 text-gray-700">${locationFlow}</td>
                <td class="px-2.5 py-2 text-gray-700">${description}</td>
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
            <title>Asset Assignment - ${obj.code || ''}</title>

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
                        <h1 class="text-xl font-bold tracking-wide uppercase text-gray-900">Asset Assignment</h1>
                    </div>

                    <!-- Notes & Assignment Info Row -->
                    <div class="flex justify-between items-start gap-6 mb-6">

                        <!-- Notes / Remarks Box (empty when not provided) -->
                        <div class="w-1/2">
                            <p class="text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1.5">Notes / Remarks</p>
                            <div class="border border-gray-800 rounded-md p-3 min-h-[76px] leading-relaxed bg-gray-50/40">
                                <p class="text-gray-800">${obj.remarks || ''}</p>
                            </div>
                        </div>

                        <!-- Assignment Details Table -->
                        <div class="w-5/12 mt-5">
                            <table class="w-full border-collapse border border-gray-800 text-xs">
                                <tbody>
                                    <tr class="border-b border-gray-800">
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800 w-2/5">Assign No</td>
                                        <td class="px-3 py-1.5 font-bold">${obj.code || '-'}</td>
                                    </tr>
                                    <tr class="border-b border-gray-800">
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800">Assign Date</td>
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
                                <th class="border-r border-gray-800 px-2.5 py-2.5 text-center w-10">#</th>
                                <th class="border-r border-gray-800 px-2.5 py-2.5 text-left w-[22%]">Asset Name</th>
                                <th class="border-r border-gray-800 px-2.5 py-2.5 text-left w-[18%]">Employee</th>
                                <th class="border-r border-gray-800 px-2.5 py-2.5 text-left w-[18%]">Department</th>
                                <th class="border-r border-gray-800 px-2.5 py-2.5 text-left w-[16%]">From → To</th>
                                <th class="px-2.5 py-2.5 text-left">Description</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${tableRows || `
                                <tr>
                                    <td colspan="6" class="px-3 py-6 text-center text-gray-500">No assigned assets found.</td>
                                </tr>
                            `}
                        </tbody>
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

    assignAsset = new Object();

    oldAssignAsset = null;

    selectItem.style.border = "1px solid #ced4da";

    selectFromLocation.style.border = "1px solid #ced4da";

    selectToLocation.style.border = "1px solid #ced4da";

    selectDepartment.style.border = "1px solid #ced4da";

    selectItem.value = "";

    selectFromLocation.value = "";

    selectToLocation.value = "";

    selectDepartment.value = "";


    // get all assets
    assetList = await getAllAsseMasterService();

    generateDataList(dataListItem, assetList.data, "name");


    // get all locations
    const locationList = await getAllLocationService();

    generateSelectDropDown(
        selectFromLocation,
        locationList,
        "locations",
        "location_master_name"
    );

    generateSelectDropDown(
        selectToLocation,
        locationList,
        "locations",
        "location_master_name"
    );


    // get all departments
    const departmentList = await getAllDepartmentService();

    generateSelectDropDown(
        selectDepartment,
        departmentList,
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

            assignAsset.asset_master_id = selectedItem.id;

            assignAsset.asset_name = selectedItem.name;

            textItem.style.border = "1px solid green";

        } else {

            assignAsset.asset_master_id = null;

            assignAsset.asset_name = null;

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

    assignMaster.asset.forEach((item, index) => {

        const row = document.createElement("tr");

        // index cell
        const idCell = document.createElement("td");

        idCell.textContent = index + 1;

        idCell.classList.add("py-2");

        // asset name cell
        const nameCell = document.createElement("td");

        nameCell.textContent = item.asset_name;

        // from location cell
        const fromLocationCell = document.createElement("td");

        fromLocationCell.textContent = item.from_location_name || item.from_location;

        // to location cell
        const toLocationCell = document.createElement("td");

        toLocationCell.textContent = item.to_location_name || item.to_location;

        // department cell
        const departmentCell = document.createElement("td");

        departmentCell.textContent = item.department_name || item.department_master_id;

        // employee cell
        const employeeCell = document.createElement("td");

        employeeCell.textContent = item.employee_name || item.employee_id;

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

        row.appendChild(fromLocationCell);

        row.appendChild(toLocationCell);

        row.appendChild(departmentCell);

        // row.appendChild(employeeCell);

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

        let extIndex = assignMaster.asset
            .map(item => item.asset_master_id)
            .indexOf(obj.asset_master_id);

        if (extIndex !== -1) {

            assignMaster.asset.splice(extIndex, 1);

            alert("Delete Success");

            await refreshInnerTable();

        }

    }

}


// check inner form errors
const checkInnerFormErrors = () => {

    let errors = "";

    if (assignAsset.asset_master_id == null) {

        errors += "Asset Cannot Be Empty \n";

        selectItem.style.border = "1px solid red";

    }

    if (assignAsset.from_location == null || assignAsset.from_location == "") {

        errors += "From Location Cannot Be Empty \n";

        selectFromLocation.style.border = "1px solid red";

    }

    if (assignAsset.to_location == null || assignAsset.to_location == "") {

        errors += "To Location Cannot Be Empty \n";

        selectToLocation.style.border = "1px solid red";

    }

    if (
        assignAsset.from_location != null &&
        assignAsset.to_location != null &&
        assignAsset.from_location == assignAsset.to_location
    ) {

        errors += "From Location and To Location Cannot Be Same \n";

        selectToLocation.style.border = "1px solid red";

    }

    return errors;

}


// add inner row
const buttonInnerAdd = async () => {
// //table ekata user ta show karanna one nisa mewa danne. actual db eke mewa save venne na....
//
// // get selected dropdown values
//     assignAsset.from_location = selectFromLocation.value;
//
//     assignAsset.to_location = selectToLocation.value;
//
//     assignAsset.department_master_id =
//         selectDepartment.value == "" ? null : selectDepartment.value;
//
// // employee and description are not currently available in HTML
//     assignAsset.employee_id = null;
//
//     assignAsset.description = null;





    let errors = checkInnerFormErrors();

    if (errors == "") {

        const userConfirm = confirm("Are You Sure to Add This Asset?");

        if (userConfirm) {

            await assignToPeopleMasterDuplicateCheck();

        }

    } else {

        alert(`You Have Following Errors \n ${errors}`);

    }

}


// check duplicate assets
const assignToPeopleMasterDuplicateCheck = async () => {

    const extIndex = assignMaster.asset
        .map(item => item.asset_master_id)
        .indexOf(assignAsset.asset_master_id);

    if (extIndex === -1) {

        console.log(assignAsset);
        assignMaster.asset.push(assignAsset);

        await refreshInnerTable();

        await refreshInnerForm();
        alert("save success");
    } else {

        alert("This Asset Already Exists");

    }

}