window.addEventListener('load',()=>{

    refreshProductionMasterForm()


    refreshProductionMasterTable();


})

const refreshProductionMasterForm = async ()=>{

    productionMaster =new Object();
    oldProductionMaster =null
    productionMaster.items = new Array();

    textDate.style.border="2px solid #ced4da";
    selectStatus.style.border="2px solid #ced4da";

    textDate.value = "";
    selectStatus.value = "";

    await refreshProductionInnerForm();

}



const refreshProductionMasterTable = async ()=>{

    let productionList = await getAllProductionService();
    console.log("productions",productionList);

    const tableBody = document.getElementById("invoiceMasterTableTbody");
    tableBody.innerHTML="";


    productionList.forEach((item,index)=>{
        const row = document.createElement("tr")

        const idCell = document.createElement("td");
        idCell.textContent = index+1;


        const createdDate = document.createElement("td")
        createdDate.textContent=item.production_master_date;

        const ProductionStatus = document.createElement("td");
        ProductionStatus.innerHTML = `<p class="text-center">${item.production_master_status == 1 ? "Active" : "Inactive"}</p>`;

        const itemNames = document.createElement("td");

        itemNames.innerHTML = item.item_masters
            .map(innerItem => `<span class="text-center">${innerItem.item_master_name} &nbsp &nbsp </span>`)
            .join("");


        const actionCell = document.createElement("td");
        actionCell.classList.add("flex", "justify-center", "items-center", "gap-2");

        const refillButton = document.createElement("button");
        refillButton.textContent = "Refill"
        refillButton.classList.add("rounded","bg-emerald-800","px-3", "py-2", "text-neutral-50", "hover:bg-black");
        refillButton.onclick = () => {
            refillProductionMaster(item)
        }


        const printButton = document.createElement("button");
        printButton.textContent = "print"
        printButton.classList.add("rounded","bg-emerald-800","px-3", "py-2", "text-neutral-50", "hover:bg-black");
        printButton.onclick = () => {
            printProductionMaster(item)
        }


        const deleteButton = document.createElement("button");
        deleteButton.textContent = "delete"
        deleteButton.classList.add("rounded","bg-emerald-800","px-3", "py-2", "text-neutral-50", "hover:bg-black");
        deleteButton.onclick = () => {
            deleteProductionMaster(item)
        }



        row.appendChild(idCell);
        row.appendChild(createdDate);
        row.appendChild(itemNames);
        row.appendChild(ProductionStatus);


        row.appendChild(actionCell);
        actionCell.appendChild(refillButton);
        actionCell.appendChild(deleteButton);
        actionCell.appendChild(printButton);


        tableBody.appendChild(row);

    });


    new DataTable('#productionMasterTable', {
        layout: {
            topStart: {
                buttons: ['copyHtml5', 'excelHtml5', 'csvHtml5', 'pdfHtml5']
            }
        }
    });





}


const checkErrorsProductionMaster = ()=>{
    let errors = ""

    if (productionMaster.production_master_date == null){
        errors+="Date Cannot Be Empty \n"
        textDate.classList.add("is-invalid");
        textDate.style.border="1px solid red";
    }

    if (productionMaster.production_master_status == null){
        errors+="Status Cannot Be Empty \n"
        selectStatus.classList.add("is-invalid");
        selectStatus.style.border="1px solid red";
    }

    return errors;
}


const saveProductionMaster = async ()=>{
    let errors = checkErrorsProductionMaster();
    if (errors==""){
        const userConfirm = confirm(`Are You Sure To Add Following Details
Date is ${productionMaster.production_master_date} 
Status is ${productionMaster.production_master_status}         
        `);
        if (userConfirm){
            const serverResponse = await saveProductionMasterService(productionMaster);
            if (serverResponse.success){
                alert(`Save Successful`);
                setTimeout(()=>{
                    window.location.reload();
                },500)
            }else {
                alert(`Something Went Wrong \n ${errors}`)
            }
        }else {
            alert(`User Cancelled the Operation`)
        }
    }else {
        alert(`You Have Following Errors \n ${errors}`)
    }
}


const refillProductionMaster = (obj)=>{
    productionMaster = JSON.parse(JSON.stringify(obj));
    oldProductionMaster = JSON.parse(JSON.stringify(obj));

    textDate.value = productionMaster.production_master_date;
    selectStatus.value = productionMaster.production_master_status;

    refreshProductionInnerTable();

}


const checkUpdateProductionMaster = ()=>{

    let updates = "";

    if (oldProductionMaster.production_master_date != productionMaster.production_master_date){
        updates+="Date Is Changed \n"
    }

    if (oldProductionMaster.production_master_status != productionMaster.production_master_status){
        updates+="Status Is Changed \n"
    }

    if (productionMaster.items.length !== oldProductionMaster.items.length){
        updates+="Items are Changed \n"
    }else{


        for (let element of productionMaster.items){
            let extIndex = oldProductionMaster.items.map(item=>item.item_master_id).indexOf(element.item_master_id);
            // -1 is a special value returned by JavaScript's .indexOf() when the item cannot be found.
            if (extIndex === -1){
                updates+="Items are Changed \n"
            }
            const oldItem = oldProductionMaster.items[extIndex];
            if (
                oldItem.production_master_has_item_quantity !== element.production_master_has_item_quantity ||
                oldItem.production_master_has_item_description !== element.production_master_has_item_description ||
                oldItem.production_master_has_item_item_name !== element.production_master_has_item_item_name
            ){
                updates+=`Items are Changed \n`
                break
            }
        }
    }
    return updates;
}


const updateProductionMaster = async ()=>{
    const updates = checkUpdateProductionMaster();
    if (updates!=""){
        const userConfirm = confirm(`Are You Sure to Update following Details \n ${updates}`);
        if (userConfirm){
            const serverResponse = await updateProductionMasterService(productionMaster.production_master_id,productionMaster);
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



const deleteProductionMaster = async (obj)=>{
    const userConfirm = confirm(`Are You Sure to delete Production details
Date is ${obj.production_master_date} 
Status is ${obj.production_master_status}   
    `);

    if (userConfirm){
        const serverResponse = await deleteProductionMasterService(obj.production_master_id);
        if (serverResponse.success){
            alert(`Delete Successful`);
            setTimeout(()=>{
                window.location.reload();
            })
        }
    }
}


const printProductionMaster = (obj) => {
    // 1. Helpers
    const formatCurrency = (val) => {
        const num = parseFloat(val);
        if (isNaN(num)) return '-';
        return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const formatQty = (val) => {
        const num = parseFloat(val) || 0;
        return num.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        const d = new Date(dateStr);
        if (isNaN(d)) return dateStr;
        return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' });
    };

    // 2. Map item_masters by item_master_id for fast lookup
    const masterMap = new Map();
    (obj.item_masters || []).forEach((master) => {
        if (master.item_master_id != null) {
            masterMap.set(String(master.item_master_id), master);
        }
    });

    // 3. Build Table Rows & Totals
    let totalQty = 0;
    let totalCostValue = 0;
    const items = obj.items || [];

    const tableRows = items.map((item, index) => {
        const master = masterMap.get(String(item.item_master_id)) || {};
        const qty = parseFloat(item.production_master_has_item_quantity) || 0;
        const cost = parseFloat(master.item_master_cost);
        const lineCost = !isNaN(cost) ? qty * cost : 0;

        totalQty += qty;
        if (!isNaN(cost)) {
            totalCostValue += lineCost;
        }

        const itemName = item.production_master_has_item_item_name || master.item_master_name || '-';
        const itemCode = master.item_master_code || '-';
        const description = item.production_master_has_item_description || master.item_master_description || '-';
        const pages = master.item_master_no_of_pages ? `${master.item_master_no_of_pages} pgs` : '-';
        const packBox = (master.item_master_books_in_pack || master.item_master_books_in_box)
            ? `Pack: ${master.item_master_books_in_pack || '-'} / Box: ${master.item_master_books_in_box || '-'}`
            : '-';

        return `
            <tr class="border-b border-gray-800 break-inside-avoid">
                <td class="border-r border-gray-800 px-2.5 py-2 text-center">${index + 1}</td>
                <td class="border-r border-gray-800 px-2.5 py-2">${itemCode}</td>
                <td class="border-r border-gray-800 px-2.5 py-2 font-medium">${itemName}</td>
                <td class="border-r border-gray-800 px-2.5 py-2 text-gray-700">${pages}</td>
                <td class="border-r border-gray-800 px-2.5 py-2 text-gray-700">${packBox}</td>
                <td class="border-r border-gray-800 px-2.5 py-2 text-gray-700">${description}</td>
                <td class="border-r border-gray-800 px-2.5 py-2 text-right font-semibold tabular-nums">${formatQty(qty)}</td>
                <td class="border-r border-gray-800 px-2.5 py-2 text-right tabular-nums">${formatCurrency(cost)}</td>
                <td class="px-2.5 py-2 text-right font-medium tabular-nums">${!isNaN(cost) ? formatCurrency(lineCost) : '-'}</td>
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
            <title>Production Order - ${obj.production_master_code || ''}</title>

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
                        <h1 class="text-xl font-bold tracking-wide uppercase text-gray-900">Production Order</h1>
                    </div>

                    <!-- Production Details & Meta Box -->
                    <div class="flex justify-between items-start gap-6 mb-6">
                        <!-- Left Box (empty unless provided) -->
                        <div class="w-1/2">
                            <p class="text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1.5">Notes / Remarks</p>
                            <div class="border border-gray-800 rounded-md p-3 min-h-[76px] leading-relaxed bg-gray-50/40">
                                <p class="text-gray-800">${obj.production_master_remarks || obj.remarks || ''}</p>
                            </div>
                        </div>

                        <!-- Right Summary Table -->
                        <div class="w-5/12 mt-5">
                            <table class="w-full border-collapse border border-gray-800 text-xs">
                                <tbody>
                                    <tr class="border-b border-gray-800">
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800 w-2/5">Production No</td>
                                        <td class="px-3 py-1.5 font-bold">${obj.production_master_code || '-'}</td>
                                    </tr>
                                    <tr class="border-b border-gray-800">
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800">Production Date</td>
                                        <td class="px-3 py-1.5 font-semibold">${formatDate(obj.production_master_date)}</td>
                                    </tr>
                                    <tr>
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800">Created At</td>
                                        <td class="px-3 py-1.5">${obj.production_master_added_date_time || '-'}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Main Production Items Table -->
                    <table class="w-full border-collapse border border-gray-800 text-xs mb-6">
                        <thead>
                            <tr class="bg-gray-100 border-b border-gray-800 text-gray-900">
                                <th class="border-r border-gray-800 px-2.5 py-2.5 text-center w-9">#</th>
                                <th class="border-r border-gray-800 px-2.5 py-2.5 text-left w-16">Code</th>
                                <th class="border-r border-gray-800 px-2.5 py-2.5 text-left w-[20%]">Item Name</th>
                                <th class="border-r border-gray-800 px-2.5 py-2.5 text-left w-16">Pages</th>
                                <th class="border-r border-gray-800 px-2.5 py-2.5 text-left w-[20%]">Pack / Box</th>
                                <th class="border-r border-gray-800 px-2.5 py-2.5 text-left">Description</th>
                                <th class="border-r border-gray-800 px-2.5 py-2.5 text-right w-20">Qty</th>
                                <th class="border-r border-gray-800 px-2.5 py-2.5 text-right w-20">Unit Cost</th>
                                <th class="px-2.5 py-2.5 text-right w-24">Total Cost</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${tableRows || `
                                <tr>
                                    <td colspan="9" class="px-3 py-6 text-center text-gray-500">No production items found.</td>
                                </tr>
                            `}
                        </tbody>
                        <tfoot>
                            <tr class="bg-gray-100 border-t-2 border-gray-800 font-bold break-inside-avoid">
                                <td colspan="6" class="border-r border-gray-800 px-2.5 py-2 text-right uppercase tracking-wider">Total</td>
                                <td class="border-r border-gray-800 px-2.5 py-2 text-right tabular-nums">${formatQty(totalQty)}</td>
                                <td class="border-r border-gray-800 px-2.5 py-2 text-right">-</td>
                                <td class="px-2.5 py-2 text-right tabular-nums text-sm">${formatCurrency(totalCostValue)}</td>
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
const refreshProductionInnerForm = async ()=>{

    productionItem = new Object();
    oldProductionItem = null;

    selectItem.style.border="2px solid #ced4da";
    textQuantity.style.border="2px solid #ced4da";
    textDescription.style.border="2px solid #ced4da";

    textQuantity.value="";
    textDescription.value="";
    selectItem.value="";


    itemsList = await getAllItems();
    generateDataList(dataListItem,itemsList.data,"item_master_short_name");

    const textItem = document.getElementById("selectItem");

    textItem.addEventListener("change", () => {

        const selectedValue = textItem.value;

        const selectedItem = itemsList.data.find(item =>
            item.item_master_short_name === selectedValue
        );

        if (selectedItem) {
            productionItem.item_master_id = selectedItem.id;
            productionItem.production_master_has_item_item_name = selectedItem.item_master_short_name
            textItem.style.border="1px solid green";
        } else {
            productionItem.item_master_id = null;
            textItem.style.border="1px solid red";
        }

    });






    await refreshProductionInnerTable();
}





const refreshProductionInnerTable = async ()=>{

    const tableBody = document.getElementById("innerTableTbody");
    tableBody.innerHTML = ""

    productionMaster.items.forEach((item, index) => {


        const row = document.createElement("tr")

        const idCell = document.createElement("td");
        idCell.textContent = index + 1;
        idCell.classList.add("py-2");

        const nameCell = document.createElement("td");
        nameCell.textContent = item.production_master_has_item_item_name;

        const quantityCell = document.createElement("td");
        quantityCell.textContent = item.production_master_has_item_quantity;

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = item.production_master_has_item_description;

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
        let extIndex = productionMaster.items.map(item=>item.item_master_id).indexOf(obj.item_master_id);
        if (extIndex!==-1){
            productionMaster.items.splice(extIndex,1);
            alert(`Delete Success`);
            await refreshProductionInnerForm();
        }
    }
}


const checkInnerFormErrors = ()=>{
    let errors=""

    if (productionItem.item_master_id == null){
        errors+="Item Cannot be Empty \n"
        selectItem.style.border="1px solid red";
    }

    if (productionItem.production_master_has_item_quantity == null){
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
            productionMaster.items.push(productionItem);
            await refreshProductionInnerTable();
            await refreshProductionInnerForm();
        }
    }else {
        alert(`You Have Following Errors \n ${errors}`)
    }
}


















