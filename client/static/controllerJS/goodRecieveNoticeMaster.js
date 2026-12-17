window.addEventListener('load', function () {

    refreshGrnMasterForm();
    refreshGrnMasterTable();

});


// master form refresh function
const refreshGrnMasterForm = async () => {

    grnMaster = new Object();
    oldGrnMaster = null;
    grnMaster.rawMaterials = new Array();

    textDate.value = "";
    textOurPurchaseOrder.value = "";
    selectSupplier.value = "";
    selectStatus.value = "";

    textDate.style.border = "1px solid #ced4da";
    textOurPurchaseOrder.style.border = "1px solid #ced4da";
    selectSupplier.style.border = "1px solid #ced4da";
    selectStatus.style.border = "1px solid #ced4da";

    // refresh supplier dropdown
    const supplierList = await getAllSupplierService();


    generateSelectDropDown(selectSupplier,supplierList,"data","name")

    await refreshInnerForm();

}


// master table refresh function
const refreshGrnMasterTable = async () => {

    let grnList = await getAllGRNService();

    console.log("GRN List", grnList);

    const tableBody = document.getElementById("grnMasterTableTbody");

    tableBody.innerHTML = "";

    grnList.forEach((item, index) => {

        const row = document.createElement("tr");

        // index cell
        const idCell = document.createElement("td");
        idCell.textContent = index + 1;

        // date cell
        const dateCell = document.createElement("td");
        dateCell.textContent = item.date;

        // purchase order cell
        const purchaseOrderCell = document.createElement("td");
        purchaseOrderCell.textContent = item.code;

        // raw material cell
        const rawMaterialCell = document.createElement("td");

        rawMaterialCell.innerHTML = item.rawMaterials
            .map(innerItem => `<span>${innerItem.rms_name} &nbsp;&nbsp;</span>`)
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
            "text-amber-200",
            "hover:bg-black"
        );

        refillButton.onclick = () => {
            refillGrnMaster(item);
        };

        // delete button
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.classList.add(
            "rounded",
            "bg-emerald-800",
            "px-3",
            "py-2",
            "text-red-200",
            "hover:bg-black"
        );

        deleteButton.onclick = () => {
            deleteGrnMaster(item);
        };



        // delete button
        const printButton = document.createElement("button");

        printButton.textContent = "Print";

        printButton.classList.add(
            "rounded",
            "bg-emerald-800",
            "px-3",
            "py-2",
            "text-blue-200",
            "hover:bg-black"
        );

        printButton.onclick = () => {
            printGrnMaster(item);
        };

        // append cells to row
        row.appendChild(idCell);
        row.appendChild(dateCell);
        row.appendChild(purchaseOrderCell);
        row.appendChild(rawMaterialCell);
        row.appendChild(statusCell);
        row.appendChild(actionCell);

        actionCell.appendChild(refillButton);
        actionCell.appendChild(deleteButton);
        actionCell.appendChild(printButton);

        tableBody.appendChild(row);

    });


    new DataTable('#GRNMasterTable', {
        layout: {
            topStart: {
                buttons: ['copyHtml5', 'excelHtml5', 'csvHtml5', 'pdfHtml5']
            }
        }
    });

}


// master validation function
const checkErrorsGrnMaster = () => {

    let errors = "";

    if (grnMaster.date == null || grnMaster.date == "") {

        errors += "Date Cannot Be Empty \n";

        textDate.classList.add("is-invalid");
        textDate.style.border = "1px solid red";

    }

    // if (grnMaster.supplier_id == null || grnMaster.supplier_id == "") {
    //
    //     errors += "Supplier Cannot Be Empty \n";
    //
    //     selectSupplier.classList.add("is-invalid");
    //     selectSupplier.style.border = "1px solid red";
    //
    // }

    if (grnMaster.status == null || grnMaster.status == "") {

        errors += "Status Cannot Be Empty \n";

        selectStatus.classList.add("is-invalid");
        selectStatus.style.border = "1px solid red";

    }

    return errors;

}


// save master function
const saveGrnMaster = async () => {

    let errors = checkErrorsGrnMaster();

    if (errors == "") {

        const userConfirm = confirm(`Are You Sure To Add Following Details

Date is ${grnMaster.date}

Purchase Order ID is ${grnMaster.our_purchase_order_id}

Supplier ID is ${grnMaster.supplier_id}

Status is ${grnMaster.status}

Number of Raw Materials is ${grnMaster.rawMaterials.length}
`);

        if (userConfirm) {

            const serverResponse = await saveGRNMasterService(grnMaster);

            if (serverResponse.success) {

                alert("Save Successful");

                setTimeout(() => {
                    window.location.reload();
                }, 500);

            } else {

                alert("Something Went Wrong");

            }

        } else {

            alert("User Cancelled the Operation");

        }

    } else {

        alert(`You Have Following Errors \n ${errors}`);

    }

}


// refill master function
const refillGrnMaster = async (obj) => {

    grnMaster = JSON.parse(JSON.stringify(obj));

    oldGrnMaster = JSON.parse(JSON.stringify(obj));

    textDate.value = grnMaster.date;

    textOurPurchaseOrder.value = grnMaster.our_purchase_order_id;

    selectSupplier.value = grnMaster.supplier_id;

    selectStatus.value = grnMaster.status;

    await refreshInnerTable();

    await getCodeFromPurchaseOrderID();

}


// check master updates
const checkUpdateGrnMaster = () => {

    let updates = "";

    if (oldGrnMaster.date != grnMaster.date) {

        updates += "Date Is Changed \n";

    }

    if (oldGrnMaster.our_purchase_order_id != grnMaster.our_purchase_order_id) {

        updates += "Purchase Order Is Changed \n";

    }

    if (oldGrnMaster.supplier_id != grnMaster.supplier_id) {

        updates += "Supplier Is Changed \n";

    }

    if (oldGrnMaster.status != grnMaster.status) {

        updates += "Status Is Changed \n";

    }


    // checking raw materials
    if (grnMaster.rawMaterials.length !== oldGrnMaster.rawMaterials.length) {

        updates += "Raw Materials Are Changed \n";

    } else {

        for (let element of grnMaster.rawMaterials) {

            let extIndex = oldGrnMaster.rawMaterials
                .map(item => item.raw_material_master_id)
                .indexOf(element.raw_material_master_id);

            if (extIndex === -1) {

                updates += "Raw Materials Are Changed \n";

                break;

            } else {

                const oldRawMaterial = oldGrnMaster.rawMaterials[extIndex];

                if (
                    oldRawMaterial.quantity != element.quantity ||
                    oldRawMaterial.rate != element.rate ||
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
const updateGrnMaster = async () => {

    const updates = checkUpdateGrnMaster();

    if (updates != "") {

        const userConfirm = confirm(`Are You Sure to Update Following Details

${updates}`);

        if (userConfirm) {

            const serverResponse = await updateGRNMasterService(
                grnMaster.id,
                grnMaster
            );

            if (serverResponse.success) {

                alert("Update Successful");

                setTimeout(() => {
                    window.location.reload();
                }, 500);

            } else {

                alert("Something Went Wrong");

            }

        } else {

            alert("User Cancelled the Operation");

        }

    } else {

        alert("Nothing to Update");

    }

}


// delete master function
const deleteGrnMaster = async (obj) => {

    const userConfirm = confirm(`Are You Sure to Delete GRN Details

Date is ${obj.date}

Purchase Order ID is ${obj.our_purchase_order_id}

Supplier ID is ${obj.supplier_id}

Status is ${obj.status}
`);

    if (userConfirm) {

        const serverResponse = await deleteGRNMasterService(obj.id);

        if (serverResponse.success) {

            alert("Delete Successful");

            setTimeout(() => {
                window.location.reload();
            }, 500);

        }

    }

}


// print function
const printGrnMaster = (obj) => {
    // 1. Format helpers
    const formatCurrency = (val) => {
        const num = parseFloat(val) || 0;
        return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const formatQty = (val) => {
        const num = parseFloat(val) || 0;
        return num.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        const d = new Date(dateStr);
        if (isNaN(d)) return dateStr;
        return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' });
    };

    // 2. Supplier & PO reference info
    const sup = obj.supplier_details || {};
    const supplierName = sup.supplier_name || '';
    const supplierAddress = sup.address || '';
    const supplierPhone = sup.telephone || '';
    const supplierContact = sup.contact_person || '';

    const poRef = (obj.our_purchase_order && obj.our_purchase_order.our_purchase_order_code) || '-';

    // 3. Build Table Rows & Calculate Grand Total
    let grandTotal = 0;
    const rawMaterials = obj.rawMaterials || [];

    const tableRows = rawMaterials.map((item, index) => {
        const qty = parseFloat(item.quantity) || 0;
        const rate = parseFloat(item.rate) || 0;
        const value = qty * rate;
        grandTotal += value;

        const name = item.rms_name ? item.rms_name.trim() : '-';
        const description = item.description || '-';

        return `
            <tr class="border-b border-gray-800 break-inside-avoid">
                <td class="border-r border-gray-800 px-3 py-2 text-center">${index + 1}</td>
                <td class="border-r border-gray-800 px-3 py-2 font-medium">${name}</td>
                <td class="border-r border-gray-800 px-3 py-2 text-gray-700">${description}</td>
                <td class="border-r border-gray-800 px-3 py-2 text-right tabular-nums">${formatQty(qty)}</td>
                <td class="border-r border-gray-800 px-3 py-2 text-right tabular-nums">${formatCurrency(rate)}</td>
                <td class="px-3 py-2 text-right font-medium tabular-nums">${formatCurrency(value)}</td>
            </tr>
        `;
    }).join('');

    // 4. Open New Window & Write HTML
    const newWindow = window.open('', '_blank');
    newWindow.document.write(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>GRN - ${obj.code || ''}</title>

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
                        <h1 class="text-xl font-bold tracking-wide uppercase text-gray-900">Goods Received Note</h1>
                    </div>

                    <!-- Supplier & GRN Info Row -->
                    <div class="flex justify-between items-start gap-6 mb-6">

                        <!-- Supplier Box (stays empty when fields are null) -->
                        <div class="w-1/2">
                            <p class="text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1.5">Supplier</p>
                            <div class="border border-gray-800 rounded-md p-3 min-h-[84px] leading-relaxed bg-gray-50/40">
                                <p class="font-bold text-sm text-gray-900">${supplierName}</p>
                                <p class="text-gray-700">${supplierAddress}</p>
                                <p class="text-gray-700">${supplierPhone}</p>
                                <p class="text-gray-700">${supplierContact}</p>
                            </div>
                        </div>

                        <!-- GRN Details Table -->
                        <div class="w-5/12 mt-5">
                            <table class="w-full border-collapse border border-gray-800 text-xs">
                                <tbody>
                                    <tr class="border-b border-gray-800">
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800 w-2/5">GRN No</td>
                                        <td class="px-3 py-1.5 font-bold">${obj.code || '-'}</td>
                                    </tr>
                                    <tr class="border-b border-gray-800">
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800">GRN Date</td>
                                        <td class="px-3 py-1.5 font-semibold">${formatDate(obj.date)}</td>
                                    </tr>
                                    <tr class="border-b border-gray-800">
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800">PO No</td>
                                        <td class="px-3 py-1.5">${poRef}</td>
                                    </tr>
                                    <tr>
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800">Created At</td>
                                        <td class="px-3 py-1.5">${obj.added_date_time || '-'}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Main Raw Materials Table -->
                    <table class="w-full border-collapse border border-gray-800 text-xs mb-6">
                        <thead>
                            <tr class="bg-gray-100 border-b border-gray-800 text-gray-900">
                                <th class="border-r border-gray-800 px-3 py-2.5 text-center w-10">#</th>
                                <th class="border-r border-gray-800 px-3 py-2.5 text-left w-[28%]">Raw Material Name</th>
                                <th class="border-r border-gray-800 px-3 py-2.5 text-left w-[28%]">Description</th>
                                <th class="border-r border-gray-800 px-3 py-2.5 text-right w-24">Qty</th>
                                <th class="border-r border-gray-800 px-3 py-2.5 text-right w-24">Rate</th>
                                <th class="px-3 py-2.5 text-right w-28">Value</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${tableRows || `
                                <tr>
                                    <td colspan="6" class="px-3 py-6 text-center text-gray-500">No raw materials found.</td>
                                </tr>
                            `}
                        </tbody>
                        <tfoot>
                            <tr class="bg-gray-100 border-t-2 border-gray-800 font-bold break-inside-avoid">
                                <td colspan="5" class="border-r border-gray-800 px-3 py-2 text-right uppercase tracking-wider">Total</td>
                                <td class="px-3 py-2 text-right tabular-nums text-sm">${formatCurrency(grandTotal)}</td>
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

    grnRawMaterial = new Object();

    oldGrnRawMaterial = null;

    selectItem.style.border = "1px solid #ced4da";
    textQuantity.style.border = "1px solid #ced4da";
    textRate.style.border = "1px solid #ced4da";
    textDescription.style.border = "1px solid #ced4da";

    selectItem.value = "";
    textQuantity.value = "";
    textRate.value = "";
    textDescription.value = "";

    document.getElementById("labelAvailableQuantity").innerText = "0";

    rawMaterialsList = await getAllRawMaterialService();

    generateDataList(
        dataListItem,
        rawMaterialsList.data,
        "name"
    );

    // raw material selection
    selectItem.onchange = async () => {

        const selectedValue = selectItem.value;

        const selectedItem = rawMaterialsList.data.find(item =>
            item.name.trim() === selectedValue.trim()
        );

        if (selectedItem) {

            grnRawMaterial.raw_material_master_id =
                selectedItem.raw_material_id;

            grnRawMaterial.name = selectedItem.name;

            selectItem.style.border = "1px solid green";

            await checkQuantity();

        } else {

            grnRawMaterial.raw_material_master_id = null;
            grnRawMaterial.name = null;
            grnRawMaterial.quantity = null;

            selectItem.style.border = "1px solid red";

            document.getElementById("labelAvailableQuantity").innerText = "0";
        }

    };

    await refreshInnerTable();

}


// refresh inner table
const refreshInnerTable = async () => {

    const tableBody = document.getElementById("innerTableTbody");

    tableBody.innerHTML = "";

    grnMaster.rawMaterials.forEach((item, index) => {

        const row = document.createElement("tr");

        // index cell
        const idCell = document.createElement("td");

        idCell.textContent = index + 1;

        idCell.classList.add("py-2");

        // raw material name cell
        const nameCell = document.createElement("td");

        nameCell.textContent = item.name;

        // quantity cell
        const quantityCell = document.createElement("td");

        quantityCell.textContent = item.quantity;

        // rate cell
        const rateCell = document.createElement("td");

        rateCell.textContent = item.rate;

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

        row.appendChild(rateCell);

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

        let extIndex = grnMaster.rawMaterials
            .map(item => item.raw_material_master_id)
            .indexOf(obj.raw_material_master_id);

        if (extIndex !== -1) {

            grnMaster.rawMaterials.splice(extIndex, 1);

            alert("Delete Success");

            await refreshInnerTable();

        }

    }

}


// check inner form errors
const checkInnerFormErrors = () => {

    let errors = "";

    if (grnRawMaterial.raw_material_master_id == null) {

        errors += "Raw Material Cannot Be Empty \n";

        selectItem.style.border = "1px solid red";

    }

    if (grnRawMaterial.quantity == null || grnRawMaterial.quantity == "") {

        errors += "Quantity Cannot Be Empty \n";

        textQuantity.style.border = "1px solid red";

    }

    if (grnRawMaterial.rate == null || grnRawMaterial.rate == "") {

        errors += "Rate Cannot Be Empty \n";

        textRate.style.border = "1px solid red";

    }

    return errors;

}


// add inner row
const buttonInnerAdd = async () => {

    let errors = checkInnerFormErrors();

    if (errors == "") {

        const userConfirm = confirm("Are You Sure to Add This Raw Material?");

        if (userConfirm) {

            await grnMasterDuplicateCheck();

        }

    } else {

        alert(`You Have Following Errors \n ${errors}`);

    }

}


// check duplicate raw materials
const grnMasterDuplicateCheck = async () => {

    const extIndex = grnMaster.rawMaterials
        .map(item => item.raw_material_master_id)
        .indexOf(grnRawMaterial.raw_material_master_id);

    if (extIndex === -1) {

        grnMaster.rawMaterials.push(grnRawMaterial);

        await refreshInnerTable();

        await refreshInnerForm();

    } else {

        alert("This Raw Material Already Exists");

    }

}



const getIdFromOurPurchaseOrderCode = async () => {

    const ourPoField = document.getElementById("textOurPurchaseOrder");

    const val = ourPoField.value.trim();

    const availableLabel = document.getElementById("labelAvailableQuantity");

    if (val === "") {

        grnMaster.our_purchase_order_id = null;

        availableLabel.innerText = "0";

        ourPoField.classList.remove("is-valid");
        ourPoField.classList.add("is-invalid");

        return;
    }

    const serverResponse = await getAllPurchaseOrderIdByCodeService(val);

    if (serverResponse) {

        grnMaster.our_purchase_order_id = serverResponse;

        ourPoField.classList.remove("is-invalid");
        ourPoField.classList.add("is-valid");

        if (grnRawMaterial.raw_material_master_id != null) {
            await checkQuantity();
        }

    } else {

        grnMaster.our_purchase_order_id = null;

        availableLabel.innerText = "0";

        ourPoField.classList.remove("is-valid");
        ourPoField.classList.add("is-invalid");

    }

};


const getCodeFromPurchaseOrderID = async () => {

        let ourPoField = document.getElementById("textOurPurchaseOrder");
        let val = ourPoField.value;
    if (val!=""){
        let idHolder = ourPoField.value; //id eka hold karan inna variable eka

        const serverResponse = await getCodeFromIdService(val);

        if (serverResponse) {
            // value eka change venwa kiyala pennanna thama meka damme. mokada user wada karanna one code ekath ekka.. id ekath ekka neme
            setTimeout(()=>{
                ourPoField.value = serverResponse;
                grnMaster.our_purchase_order_id = idHolder;
                ourPoField.classList.remove("is-invalid");
                ourPoField.classList.add("is-valid");
                console.log(serverResponse)
            },500)
        } else {
            grnMaster.our_purchase_order_id = null;

            ourPoField.classList.remove("is-valid");
            ourPoField.classList.add("is-invalid");
            console.log(serverResponse)
        }
    }else {
    //     our purchase order ekak naththam mukuth karanne na
    }
};




async function checkQuantity() {

    const purchaseOrderCode =
        document.getElementById("textOurPurchaseOrder").value.trim();

    const rawMaterialName =
        document.getElementById("selectItem").value.trim();

    const availableLabel =
        document.getElementById("labelAvailableQuantity");

    availableLabel.innerText = "0";

    if (
        purchaseOrderCode === "" ||
        grnMaster.our_purchase_order_id == null ||
        rawMaterialName === "" ||
        grnRawMaterial.raw_material_master_id == null
    ) {
        return;
    }

    try {

        const remainingQuantity =
            await getRemainingRawMaterialQuantityService(
                purchaseOrderCode,
                rawMaterialName
            );

        console.log(remainingQuantity);

        availableLabel.innerText = remainingQuantity.remaining_quantity;

        // Validate quantity again if user has already entered one
        if (textQuantity.value !== "") {
            validateQuantity(textQuantity);
        }

    } catch (error) {

        console.error("Error checking remaining quantity:", error);

        availableLabel.innerText = "0";

    }

}


function validateQuantity(fieldId) {

    const typedQuantity = Number(fieldId.value);

    const remainingQuantity = Number(
        document.getElementById("labelAvailableQuantity").innerText
    );

    if (
        fieldId.value === "" ||
        typedQuantity <= 0 ||
        typedQuantity > remainingQuantity
    ) {

        console.log("not validated");

        grnRawMaterial.quantity = null;

        fieldId.style.border = "1px solid red";

    } else {

        console.log("validated");

        grnRawMaterial.quantity = typedQuantity;

        fieldId.style.border = "1px solid green";

    }

}





