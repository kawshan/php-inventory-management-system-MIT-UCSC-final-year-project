window.addEventListener("load", () => {

    refreshStockAdjustmentForm();


    refreshStockAdjustmentTable();


});

const refreshStockAdjustmentForm = async () => {

    stockAdjustment = new Object();
    oldStockAdjustment = null;
    stockAdjustment.items = new Array();

    textDate.style.border = "1px solid #ced$da";
    selectBranchName.style.border = "1px solid #ced$da";
    selectStatus.style.border = "1px solid #ced$da";


    textDate.value = ""
    selectBranchName.value = ""
    selectStatus.value = ""


    branchersList = await getAllLocationService();
    generateSelectDropDown(selectBranchName, branchersList, 'locations', 'location_master_name');

    await refreshStockAdjustmentInnerForm();

}


const refreshStockAdjustmentTable = async () => {

    let adjustmentList = await getAllStockAdjustmentService();
    console.log("Adjustments", adjustmentList);

    const tableBody = document.getElementById("stockAdjustmentMasterTableTbody");
    tableBody.innerHTML = "";


    adjustmentList.forEach((item, index) => {
        const row = document.createElement("tr")

        const idCell = document.createElement("td");
        idCell.textContent = index + 1;


        const createdDate = document.createElement("td")
        createdDate.textContent = item.stock_adjustment_master_date;

        const branchName = document.createElement("td")
        branchName.textContent = item.location_master.location_master_name;
        branchName.classList.add("text-center")

        const stockAdjustmentStatus = document.createElement("td");
        stockAdjustmentStatus.innerHTML = `<p class="text-center">${item.stock_adjustment_status == 1 ? "Active" : "Inactive"}</p>`;

        const itemNames = document.createElement("td");

        itemNames.innerHTML = item.item_master
            .map(innerItem => `<span class="text-center">${innerItem.item_master_short_name} &nbsp &nbsp </span>`)
            .join("");


        const actionCell = document.createElement("td");
        actionCell.classList.add("flex", "justify-center", "items-center", "gap-2");

        const refillButton = document.createElement("button");
        refillButton.textContent = "Refill"
        refillButton.classList.add("rounded", "bg-emerald-800", "px-3", "py-2", "text-neutral-50", "hover:bg-black");
        refillButton.onclick = () => {
            refillStockAdjustmentMaster(item)
        }


        const printButton = document.createElement("button");
        printButton.textContent = "print"
        printButton.classList.add("rounded", "bg-emerald-800", "px-3", "py-2", "text-neutral-50", "hover:bg-black");
        printButton.onclick = () => {
            printStockAdjustmentMaster(item)
        }


        const deleteButton = document.createElement("button");
        deleteButton.textContent = "delete"
        deleteButton.classList.add("rounded", "bg-emerald-800", "px-3", "py-2", "text-neutral-50", "hover:bg-black");
        deleteButton.onclick = () => {
            deleteStockAdjustmentMaster(item)
        }


        row.appendChild(idCell);
        row.appendChild(createdDate);
        row.appendChild(branchName);
        row.appendChild(itemNames);
        row.appendChild(stockAdjustmentStatus);


        row.appendChild(actionCell);
        actionCell.appendChild(refillButton);
        actionCell.appendChild(deleteButton);
        actionCell.appendChild(printButton);


        tableBody.appendChild(row);

    });


    new DataTable('#stockAdjustmentMasterTable', {
        layout: {
            topStart: {
                buttons: ['copyHtml5', 'excelHtml5', 'csvHtml5', 'pdfHtml5']
            }
        }
    });


}



const checkErrorsStockAdjustmentMaster = () => {
    let errors = "";

    if (stockAdjustment.stock_adjustment_master_date == null) {
        errors += "Date Cannot Be Empty \n"
        textDate.classList.add("is-invalid");
        textDate.style.border = "1px solid red";
    }


    if (stockAdjustment.stock_adjustment_master_status == null) {
        errors += "Status Cannot Be Empty \n"
        selectStatus.classList.add("is-invalid");
        selectStatus.style.border = "1px solid red";
    }

    if (stockAdjustment.location_master_id == null) {
        errors += "Status Cannot Be Empty \n"
        selectBranchName.classList.add("is-invalid");
        selectBranchName.style.border = "1px solid red";
    }

    return errors;
}


const saveStockAdjustmentMaster = async () => {
    let errors = checkErrorsStockAdjustmentMaster();
    if (errors == "") {
        const userConfirm = confirm(`Are You Sure To Add Following Details
Date is ${stockAdjustment.stock_adjustment_master_date} 
Location is ${stockAdjustment.location_master_id} 
Status is ${stockAdjustment.stock_adjustment_master_status}`);


        if (userConfirm) {
            const serverResponse = await saveStockAdjustmentMasterService(stockAdjustment);
            if (serverResponse.success) {
                alert(`Save Successful`);
                setTimeout(() => {
                    window.location.reload();
                }, 500)
            } else {
                alert(`Something Went Wrong \n ${errors}`)
            }
        } else {
            alert(`User Cancelled the Operation`)
        }
    } else {
        alert(`You Have Following Errors \n ${errors}`)
    }


}




const refillStockAdjustmentMaster = (obj) => {

    stockAdjustment = JSON.parse(JSON.stringify(obj))
    oldStockAdjustment = JSON.parse(JSON.stringify(obj))


    textDate.value = stockAdjustment.stock_adjustment_master_date
    selectBranchName.value = stockAdjustment.location_master_id
    selectStatus.value = stockAdjustment.stock_adjustment_master_status

    refreshStockAdjustmentInnerTable();
}




const checkUpdateStockAdjustmentMaster = ()=>{
    let updates = "";

    if (oldStockAdjustment.stock_adjustment_master_date != stockAdjustment.stock_adjustment_master_date){
        updates+=`Date is Changed \n`
    }

    if (oldStockAdjustment.location_master_id != stockAdjustment.location_master_id){
        updates+=`Location is Changed \n`
    }

    if (oldStockAdjustment.stock_adjustment_master_status != stockAdjustment.stock_adjustment_master_status){
        updates+=`Status is Changed \n`
    }


    if (stockAdjustment.items.length !== oldStockAdjustment.items.length){
        updates+=`Items are changed \n`
    }else {

        for (let element of stockAdjustment.items){
            let extIndex = oldStockAdjustment.items.map(item=>item.item_master_id).indexOf(element.item_master_id);
            if (extIndex === -1){
                updates+=`Items Are Changed \n`
            }
            const oldItem = oldStockAdjustment.items[extIndex];
            if (
                oldItem.stock_adjustment_master_has_item_master_quantity !== element.stock_adjustment_master_has_item_master_quantity ||
                oldItem.stock_adjustment_master_has_item_master_description !== element.stock_adjustment_master_has_item_master_description
            ){
            updates+=`Items are Changed \n`
                break;
            }
        }
    }
    return updates;
}


const updateStockAdjustmentMaster = async ()=>{
    const updates = checkUpdateStockAdjustmentMaster();
    if (updates!=""){
        const userConfirm = confirm(`Are You Sure to Update following Details \n ${updates}`);
        if (userConfirm){
            const serverResponse = await updateStockAdjustmentMasterService(stockAdjustment.stock_adjustment_id,stockAdjustment);
            if (serverResponse.success){
                alert(`Update Successful`);
                setTimeout(()=>{
                    window.location.reload();
                },500);
            }else {
                alert(`Something Went Wrong `)
            }
        }else {
            alert(`Something Went Wrong`)
        }
    }else {
        alert(`Nothing to Update \n`)
    }
}




const deleteStockAdjustmentMaster = async (obj) => {
    const userConfirm = confirm(`Are You Sure to delete Adjustment details
Date is ${obj.stock_adjustment_master_date} 
Location is ${obj.location_master_id} 
Status is ${obj.stock_adjustment_master_status}   
    `);

    if (userConfirm){
        const serverResponse = await deleteStockAdjustmentMasterService(obj.stock_adjustment_id);
        if (serverResponse.success){
            alert(`Delete Successful`);
            setTimeout(()=>{
                window.location.reload();
            })
        }
    }
}





const printStockAdjustmentMaster = (obj) => {
    // 1. Format helpers
    const formatCurrency = (val) => {
        if (val === null || val === undefined || val === '') return '-';
        const num = parseFloat(val);
        if (isNaN(num)) return '-';
        return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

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

    // 2. Map item_master array by item_master_id as fallback for item name
    const masterMap = new Map();
    (obj.item_master || []).forEach((m) => {
        if (m.item_master_id != null) {
            masterMap.set(String(m.item_master_id), m);
        }
    });

    // 3. Location info
    const locObj = obj.location_master || {};
    const locationName = locObj.location_master_name || obj.location_master_id || '';

    // 4. Build Table Rows & Calculate Total Quantity
    let totalQty = 0;
    const items = obj.items || [];

    const tableRows = items.map((item, index) => {
        const master = masterMap.get(String(item.item_master_id)) || {};
        const qty = parseFloat(item.stock_adjustment_master_has_item_master_quantity) || 0;
        totalQty += qty;

        const itemName = (item.item_master_short_name || master.item_master_short_name || '').trim() || '-';
        const description = item.stock_adjustment_master_has_item_master_description || '-';
        const rate = item.stock_adjustment_master_has_item_master_rate;

        return `
            <tr class="border-b border-gray-800 break-inside-avoid">
                <td class="border-r border-gray-800 px-3 py-2 text-center">${index + 1}</td>
                <td class="border-r border-gray-800 px-3 py-2 font-medium">${itemName}</td>
                <td class="border-r border-gray-800 px-3 py-2 text-gray-700">${description}</td>
                <td class="border-r border-gray-800 px-3 py-2 text-right font-semibold tabular-nums">${formatQty(qty)}</td>
                <td class="px-3 py-2 text-right tabular-nums">${formatCurrency(rate)}</td>
            </tr>
        `;
    }).join('');

    // 5. Open New Window & Write HTML
    const newWindow = window.open('', '_blank');
    newWindow.document.write(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>Stock Adjustment - ${obj.stock_adjustment_master_code || ''}</title>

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
                        <h1 class="text-xl font-bold tracking-wide uppercase text-gray-900">Stock Adjustment</h1>
                    </div>

                    <!-- Location & Adjustment Info Row -->
                    <div class="flex justify-between items-start gap-6 mb-6">

                        <!-- Location Box -->
                        <div class="w-1/2">
                            <p class="text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1.5">Location</p>
                            <div class="border border-gray-800 rounded-md p-3 min-h-[76px] leading-relaxed bg-gray-50/40">
                                <p class="font-bold text-sm text-gray-900">${locationName}</p>
                            </div>
                        </div>

                        <!-- Adjustment Details Table -->
                        <div class="w-5/12 mt-5">
                            <table class="w-full border-collapse border border-gray-800 text-xs">
                                <tbody>
                                    <tr class="border-b border-gray-800">
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800 w-2/5">Adjustment No</td>
                                        <td class="px-3 py-1.5 font-bold">${obj.stock_adjustment_master_code || '-'}</td>
                                    </tr>
                                    <tr class="border-b border-gray-800">
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800">Adjustment Date</td>
                                        <td class="px-3 py-1.5 font-semibold">${formatDate(obj.stock_adjustment_master_date)}</td>
                                    </tr>
                                    <tr>
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800">Created At</td>
                                        <td class="px-3 py-1.5">${obj.stock_adjustment_master_added_datetime || '-'}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Main Items Table -->
                    <table class="w-full border-collapse border border-gray-800 text-xs mb-6">
                        <thead>
                            <tr class="bg-gray-100 border-b border-gray-800 text-gray-900">
                                <th class="border-r border-gray-800 px-3 py-2.5 text-center w-12">#</th>
                                <th class="border-r border-gray-800 px-3 py-2.5 text-left w-[26%]">Item Name</th>
                                <th class="border-r border-gray-800 px-3 py-2.5 text-left">Description</th>
                                <th class="border-r border-gray-800 px-3 py-2.5 text-right w-28">Quantity</th>
                                <th class="px-3 py-2.5 text-right w-24">Rate</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${tableRows || `
                                <tr>
                                    <td colspan="5" class="px-3 py-6 text-center text-gray-500">No adjustment items found.</td>
                                </tr>
                            `}
                        </tbody>
                        <tfoot>
                            <tr class="bg-gray-100 border-t-2 border-gray-800 font-bold break-inside-avoid">
                                <td colspan="3" class="border-r border-gray-800 px-3 py-2 text-right uppercase tracking-wider">Total</td>
                                <td class="border-r border-gray-800 px-3 py-2 text-right tabular-nums text-sm">${formatQty(totalQty)}</td>
                                <td class="px-3 py-2 text-right">-</td>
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






// inner item functions are starts from here
const refreshStockAdjustmentInnerForm = async ()=>{
    stockAdjustmentItem = new Object();
    oldStockAdjustmentItem = null;

    selectItem.style.border="2px solid #ced4da";
    textQuantity.style.border="2px solid #ced4da";
    textDescription.style.border="2px solid #ced4da";

    selectItem.value="";
    textQuantity.value="";
    textDescription.value="";


    itemsList = await getAllItems();
    generateDataList(dataListItem,itemsList.data,"item_master_short_name");

    const textItem = document.getElementById("selectItem");

    textItem.addEventListener("change", () => {

        const selectedValue = textItem.value;

        const selectedItem = itemsList.data.find(item =>
            item.item_master_short_name === selectedValue
        );

        if (selectedItem) {
            stockAdjustmentItem.item_master_id = selectedItem.id;
            stockAdjustmentItem.item_master_short_name = selectedItem.item_master_short_name;
            textItem.style.border="1px solid green";
        } else {
            stockAdjustmentItem.item_master_id = null;
            textItem.style.border="1px solid red";
        }

    });

    refreshStockAdjustmentInnerTable();
}








const refreshStockAdjustmentInnerTable =  ()=>{


    const tableBody = document.getElementById("innerTableTbody");
    tableBody.innerHTML = ""

    stockAdjustment.items.forEach((item, index) => {


        const row = document.createElement("tr")

        const idCell = document.createElement("td");
        idCell.textContent = index + 1;
        idCell.classList.add("py-2");

        const nameCell = document.createElement("td");
        nameCell.textContent = item.item_master_short_name;

        const quantityCell = document.createElement("td");
        quantityCell.textContent = item.stock_adjustment_master_has_item_master_quantity;

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = item.stock_adjustment_master_has_item_master_description;

        const actionCell = document.createElement("td");
        actionCell.classList.add("flex", "justify-center", "items-center", "gap-2");


        const deleteButton = document.createElement("button");
        deleteButton.textContent = "delete"
        deleteButton.classList.add("bg-emerald-600", "text-white", "px-3", "py-2", "rounded");
        deleteButton.onclick = () => {
            deleteInnerRow(item)
        }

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


const deleteInnerRow = async (obj) =>{
    const userConfirm = confirm(`Are You Sure to Delete`);
    if (userConfirm){
        let extIndex = stockAdjustment.items.map(item=>item.item_master_id).indexOf(obj.item_master_id);
        if (extIndex!==-1){
            stockAdjustment.items.splice(extIndex,1);
            alert(`Delete Success`);
            await refreshStockAdjustmentInnerForm();
        }
    }
}


const checkInnerFormErrors = ()=>{
    let errors=""

    if (stockAdjustmentItem.item_master_id == null){
        errors+="Item Cannot be Empty \n"
        selectItem.style.border="1px solid red";
    }

    if (stockAdjustmentItem.stock_adjustment_master_has_item_master_quantity == null){
        errors+=`Quantity Cannot Be Empty \n`
        textQuantity.style.border="1px solid red";
    }

    return errors;
}





const buttonInnerAdd = async ()=>{
    let errors = checkInnerFormErrors();
    if (errors==""){
        const userConfirm = confirm(`Are You Sure to add`)
        if (userConfirm){
            stockAdjustment.items.push(stockAdjustmentItem);
            refreshStockAdjustmentInnerTable();
            await refreshStockAdjustmentInnerForm();
        }
    }else {
        alert(`You Have Following Errors \n ${errors}`)
    }
}

