window.addEventListener('load', () => {

    refreshInvoiceMasterForm();
    refreshInvoiceMasterTable();

//     inner refreshes

    refreshInvoiceInnerTable();
});


const refreshInvoiceMasterForm = async () => {

    runningInvoiceValue = 0;

    invoiceHeaderMaster = new Object();
    oldInvoiceHeaderMaster = null
    invoiceHeaderMaster.items = new Array();

    selectBranchName.style.border = "1px solid #ced4da";
    textDiscountPercentage.style.border = "1px solid #ced4da";
    textDate.style.border = "1px solid #ced4da";
    textPoNumber.style.border = "1px solid #ced4da";
    textDispatchNumber.style.border = "1px solid #ced4da";
    textInvoiceValue.style.border = "1px solid #ced4da";
    textPayedAmount.style.border = "1px solid #ced4da";
    textBalanceAmount.style.border = "1px solid #ced4da";
    selectStatus.style.border = "1px solid #ced4da";


    textDiscountPercentage.value = "";
    textDate.value = "";
    textPoNumber.value = "";
    textDispatchNumber.value = "";
    textInvoiceValue.value = "";
    textPayedAmount.value = "";
    textBalanceAmount.value = "";

    branchersList = await getAllLocationService();
    generateSelectDropDown(selectBranchName, branchersList, 'locations', 'location_master_name');

    statuesList = await getAllInvoiceStatuesService();
    generateSelectDropDown(selectStatus, statuesList, 'status', 'name');


    //need to implement payment type dynamic
    paymentTypeList = await getAllPaymentTypeService();
    generateSelectDropDown(selectPaymentType, paymentTypeList, 'paymentTypes', 'payment_type_name')



    await refreshInvoiceInnerForm();
}


const refreshInvoiceMasterTable = async ()=>{
let invoiceList = await getAllInvoiceService();
    console.log("invoices",invoiceList);

    const tableBody = document.getElementById("invoiceMasterTableTbody");
    tableBody.innerHTML="";


    invoiceList.forEach((item,index)=>{
        const row = document.createElement("tr")

        const idCell = document.createElement("td");
        idCell.textContent = index+1;

        const createdDate = document.createElement("td")
        createdDate.textContent=item.invoice_header_created_date;

        const invoiceStatus = document.createElement("td");
        invoiceStatus.textContent = item.invoice_status_invoice_status_id == 1 ? "Active" : "Inactive";

        const locationName = document.createElement("td");
        locationName.textContent=item.locations.name;

        const paymentType = document.createElement("td");
        paymentType.textContent=item.payment_type.name;

        const itemNames = document.createElement("td");

        itemNames.innerHTML = item.items
            .map(innerItem => `<span>${innerItem.item_master_name} &nbsp &nbsp </span>`)
            .join("");


        const invoiceValue = document.createElement("td");
        invoiceValue.textContent=item.invoice_header_invoice_amount;

        const payedValue = document.createElement("td");
        payedValue.textContent=item.invoice_header_payed_amount;

        const balanceValue = document.createElement("td");
        balanceValue.textContent=item.invoice_header_balance_amount

        const actionCell = document.createElement("td");
        actionCell.classList.add("flex", "justify-center", "items-center", "gap-2");

        const refillButton = document.createElement("button");
        refillButton.textContent = "Refill"
        refillButton.classList.add("rounded","bg-emerald-800","px-3", "py-2", "text-neutral-50", "hover:bg-black");
        refillButton.onclick = () => {
            refillInvoiceMaster(item)
        }


        const printButton = document.createElement("button");
        printButton.textContent = "print"
        printButton.classList.add("rounded","bg-emerald-800","px-3", "py-2", "text-neutral-50", "hover:bg-black");
        printButton.onclick = () => {
            printInvoiceMaster(item)
        }


        const deleteButton = document.createElement("button");
        deleteButton.textContent = "delete"
        deleteButton.classList.add("rounded","bg-emerald-800","px-3", "py-2", "text-neutral-50", "hover:bg-black");
        deleteButton.onclick = () => {
            deleteInvoiceMaster(item)
        }



        row.appendChild(idCell);
        row.appendChild(createdDate);
        row.appendChild(locationName);
        row.appendChild(paymentType);
        row.appendChild(itemNames);
        row.appendChild(invoiceValue);
        row.appendChild(payedValue);
        row.appendChild(balanceValue);
        row.appendChild(invoiceStatus);

        row.appendChild(actionCell);
        actionCell.appendChild(refillButton);
        actionCell.appendChild(deleteButton);
        actionCell.appendChild(printButton);


        tableBody.appendChild(row);

            });


    new DataTable('#invoiceMasterTable', {
        layout: {
            topStart: {
                buttons: ['copyHtml5', 'excelHtml5', 'csvHtml5', 'pdfHtml5']
            }
        }
    });


}


const checkErrors = ()=>{
    let errors = ""

    if (invoiceHeaderMaster.invoice_status_invoice_status_id == null){
        errors+="Status Cannot Be Empty \n";
        selectStatus.classList.add("is-invalid");
        selectStatus.style.border="1px solid red";
    }


    if (invoiceHeaderMaster.location_master_id == null){
        errors+="Branch Name Cannot be Empty \n";
        selectBranchName.classList.add("is-invalid");
        selectBranchName.style.border="1px solid red";
    }


    if (invoiceHeaderMaster.payment_type_id == null){
        errors+="Payment Cannot be Empty \n";
        selectPaymentType.classList.add("is-invalid");
        selectPaymentType.style.border="1px solid red";
    }

    if (invoiceHeaderMaster.invoice_header_payed_amount == null){
        errors+="Payed Amount Cannot be Empty \n";
        textPayedAmount.classList.add("is-invalid");
        textPayedAmount.style.border="1px solid red";
    }


    if (invoiceHeaderMaster.invoice_header_invoice_amount == null){
        errors+="Invoice Amount Cannot be Empty \n";
        textInvoiceValue.classList.add("is-invalid");
        textInvoiceValue.style.border="1px solid red";
    }


    if (invoiceHeaderMaster.invoice_header_balance_amount == null){
        errors+="Balance Amount Cannot be Empty \n";
        textBalanceAmount.classList.add("is-invalid");
        textBalanceAmount.style.border="1px solid red";
    }
    return errors;
}



const saveInvoiceHeader  = async ()=>{
    const errors = checkErrors();
    if (errors==""){
        const userConfirm = confirm(`Are You Sure to Add Following Information
Branch Code is ${invoiceHeaderMaster.location_master_id}
Status is ${invoiceHeaderMaster.invoice_status_invoice_status_id}
Payment Type is ${invoiceHeaderMaster.payment_type_id}
Invoice Amount is ${invoiceHeaderMaster.invoice_header_invoice_amount}
Payment Amount is ${invoiceHeaderMaster.invoice_header_payed_amount}
Balance Amount is ${invoiceHeaderMaster.invoice_header_balance_amount}`);

        if (userConfirm){

            try {
                const serverResponse  = await createInvoiceService(invoiceHeaderMaster);
                if (serverResponse.success){
                    alert(`Save Success`);
                    setTimeout(()=>{
                        window.location.reload();
                    },500)
                }
            }catch (error){
                console.error("INVOICE SAVE ERROR",error)
                alert(error.message);
            }




        }else {
            alert(`User Cancelled the Operation`)
        }


    }else {
        alert(`You Have following Errors \n ${errors}`);
    }


}



const refillInvoiceMaster =(obj)=>{
    invoiceHeaderMaster = JSON.parse(JSON.stringify(obj))
    oldInvoiceHeaderMaster = JSON.parse(JSON.stringify(obj))

    selectBranchName.value = invoiceHeaderMaster.locations.id
    textDiscountPercentage.value = invoiceHeaderMaster.invoice_header_discount_percentage
    textDate.value = invoiceHeaderMaster.invoice_header_created_date
    textPoNumber.value = invoiceHeaderMaster.invoice_header_po_number
    textDispatchNumber.value = invoiceHeaderMaster.invoice_header_dispatch_number
    textInvoiceValue.value = invoiceHeaderMaster.invoice_header_invoice_amount
    textPayedAmount.value = invoiceHeaderMaster.invoice_header_payed_amount
    textBalanceAmount.value = invoiceHeaderMaster.invoice_header_balance_amount
    selectStatus.value = invoiceHeaderMaster.status.id
    selectPaymentType.value = invoiceHeaderMaster.payment_type.id

    refreshInvoiceInnerTable();

}


const checkUpdatesInvoiceMaster = ()=>{

    let updates = ""

    if (oldInvoiceHeaderMaster.invoice_header_created_date !== invoiceHeaderMaster.invoice_header_created_date){
        updates+="Date is Changed \n"
    }

    if (oldInvoiceHeaderMaster.invoice_header_discount_percentage !== invoiceHeaderMaster.invoice_header_discount_percentage){
        updates+="Discount is Changed \n"
    }

    if (oldInvoiceHeaderMaster.invoice_status_invoice_status_id !== invoiceHeaderMaster.invoice_status_invoice_status_id){
        updates+="Status is Changed \n"
    }

    if (oldInvoiceHeaderMaster.location_master_id !== invoiceHeaderMaster.location_master_id){
        updates+="Location is Changed \n"
    }

    if (oldInvoiceHeaderMaster.invoice_header_po_number !== invoiceHeaderMaster.invoice_header_po_number){
        updates+="Po number is Changed \n"
    }

    if (oldInvoiceHeaderMaster.invoice_header_dispatch_number !== invoiceHeaderMaster.invoice_header_dispatch_number){
        updates+="Dispatch is changed \n"
    }

    if (oldInvoiceHeaderMaster.payment_type_id !== invoiceHeaderMaster.payment_type_id){
        updates+="Payment Type is changed \n"
    }

    if (oldInvoiceHeaderMaster.invoice_header_payed_amount !== invoiceHeaderMaster.invoice_header_payed_amount){
        updates+="Payed Amount is Changed \n"
    }

    if (oldInvoiceHeaderMaster.invoice_header_invoice_amount !== invoiceHeaderMaster.invoice_header_invoice_amount){
        updates+="Invoice Amount is Changed \n"
    }

    if (oldInvoiceHeaderMaster.invoice_header_balance_amount !== invoiceHeaderMaster.invoice_header_balance_amount){
        updates+="Balance is Changed \n"
    }

    if (invoiceHeaderMaster.items.length !== oldInvoiceHeaderMaster.items.length){
        updates+="Items are Changed \n"
    }else {

        for (let element of invoiceHeaderMaster.items){
            let extIndex = oldInvoiceHeaderMaster.items.map(item=> item.item_master_id).indexOf(element.item_master_id);
            // -1 is a special value returned by JavaScript's .indexOf() when the item cannot be found.
            if (extIndex === -1){
                updates +="Items are Changed \n";
                break;
            }

            const oldItem = oldInvoiceHeaderMaster.items[extIndex];
            if (
                oldItem.invoice_header_has_item_price !== element.invoice_header_has_item_price ||
                oldItem.invoice_header_has_item_quantity !== element.invoice_header_has_item_quantity ||
                oldItem.invoice_header_has_item_discount_amount !== element.invoice_header_has_item_discount_amount ||
                oldItem.invoice_header_has_item_value !== element.invoice_header_has_item_value
            ){
                updates+="Items Are Changed \n"
                break;
            }
        }
    }



    return updates;
}



const updateInvoiceHeader = async ()=>{

    const updates = checkUpdatesInvoiceMaster();
    if (updates!=""){
        const userConfirm = confirm(`Are You Sure to Change those Values \n ${updates}`);
        if (userConfirm){
            const serverResponse = await updateInvoiceHeaderService(invoiceHeaderMaster.invoice_header_id,invoiceHeaderMaster);
            if (serverResponse.success){
                alert("update success")
                setTimeout(()=>{
                    window.location.reload();
                },500);
            }
        }
    }else {
        alert("Nothing to Update")
    }




}















const deleteInvoiceMaster = async (obj)=>{
    console.log(obj)
const userConfirm = confirm(`are you sure to delete following invoice 
Invoice Number ${obj.invoice_header_id}`)
    if (userConfirm){
        const serverResponse = await deleteInvoiceService(obj.invoice_header_id);
        if (serverResponse.success){
            alert(`Delete Success`)
            setTimeout(()=>{
                window.location.reload();
            },500)
        }else {
            alert(`Something Went Wrong ${serverResponse.message}`);
        }
    }


}


const printInvoiceMaster = (obj) => {
    // 1. Format helpers
    const formatCurrency = (val) => {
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

    // 2. Build Table Rows
    const items = obj.items || [];

    const tableRows = items.map((item, index) => {
        const qty = parseFloat(item.invoice_header_has_item_quantity) || 0;
        const price = parseFloat(item.invoice_header_has_item_price);
        const discount = parseFloat(item.invoice_header_has_item_discount_amount);
        const computedValue = !isNaN(price) ? (qty * price) - (isNaN(discount) ? 0 : discount) : 0;
        const lineValue = item.invoice_header_has_item_value != null
            ? parseFloat(item.invoice_header_has_item_value)
            : computedValue;

        const itemCode = item.item_master_code || '-';
        const itemName = item.item_master_name || item.item_master_short_name || '-';

        return `
            <tr class="border-b border-gray-800 break-inside-avoid">
                <td class="border-r border-gray-800 px-2.5 py-2 text-center">${index + 1}</td>
                <td class="border-r border-gray-800 px-2.5 py-2">${itemCode}</td>
                <td class="border-r border-gray-800 px-2.5 py-2 font-medium">${itemName}</td>
                <td class="border-r border-gray-800 px-2.5 py-2 text-right tabular-nums">${formatQty(qty)}</td>
                <td class="border-r border-gray-800 px-2.5 py-2 text-right tabular-nums">${formatCurrency(price)}</td>
                <td class="border-r border-gray-800 px-2.5 py-2 text-right tabular-nums">${formatCurrency(discount)}</td>
                <td class="px-2.5 py-2 text-right font-semibold tabular-nums">${formatCurrency(lineValue)}</td>
            </tr>
        `;
    }).join('');

    // 3. Header / Payment / Totals
    const paymentType = (obj.payment_type && obj.payment_type.name) || '';
    const locationName = (obj.locations && obj.locations.name) || obj.location_master_name || '';

    const invoiceAmount = obj.invoice_header_invoice_amount != null
        ? parseFloat(obj.invoice_header_invoice_amount)
        : items.reduce((sum, item) => sum + (parseFloat(item.invoice_header_has_item_value) || 0), 0);

    const paidAmount = obj.invoice_header_payed_amount != null
        ? parseFloat(obj.invoice_header_payed_amount)
        : 0;

    const balanceAmount = obj.invoice_header_balance_amount != null
        ? parseFloat(obj.invoice_header_balance_amount)
        : paidAmount - invoiceAmount;

    // 4. Open New Window & Write HTML
    const newWindow = window.open('', '_blank');
    newWindow.document.write(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>Invoice - ${obj.invoice_header_code || ''}</title>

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
                        <h1 class="text-xl font-bold tracking-wide uppercase text-gray-900">Invoice</h1>
                    </div>

                    <!-- Customer / Location & Invoice Info Row -->
                    <div class="flex justify-between items-start gap-6 mb-6">

                        <!-- Customer Box (empty when not provided) -->
                        <div class="w-1/2">
                            <p class="text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1.5">Customer</p>
                            <div class="border border-gray-800 rounded-md p-3 min-h-[96px] leading-relaxed bg-gray-50/40">
                                <p class="font-bold text-sm text-gray-900">${obj.customer_name || ''}</p>
                                <p class="text-gray-700">${obj.customer_address || ''}</p>
                                <p class="text-gray-700">${obj.customer_contact || ''}</p>
                            </div>
                        </div>

                        <!-- Invoice Details Table -->
                        <div class="w-5/12 mt-5">
                            <table class="w-full border-collapse border border-gray-800 text-xs">
                                <tbody>
                                    <tr class="border-b border-gray-800">
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800 w-2/5">Invoice No</td>
                                        <td class="px-3 py-1.5 font-bold">${obj.invoice_header_code || '-'}</td>
                                    </tr>
                                    <tr class="border-b border-gray-800">
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800">Invoice Date</td>
                                        <td class="px-3 py-1.5 font-semibold">${formatDate(obj.invoice_header_created_date)}</td>
                                    </tr>
                                    <tr class="border-b border-gray-800">
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800">PO No</td>
                                        <td class="px-3 py-1.5">${obj.invoice_header_po_number || '-'}</td>
                                    </tr>
                                    <tr class="border-b border-gray-800">
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800">Dispatch No</td>
                                        <td class="px-3 py-1.5">${obj.invoice_header_dispatch_number || '-'}</td>
                                    </tr>
                                    <tr class="${locationName ? 'border-b border-gray-800' : ''}">
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800">Payment Type</td>
                                        <td class="px-3 py-1.5">${paymentType || '-'}</td>
                                    </tr>
                                    ${locationName ? `
                                    <tr>
                                        <td class="px-3 py-1.5 font-semibold bg-gray-100 border-r border-gray-800">Location</td>
                                        <td class="px-3 py-1.5">${locationName}</td>
                                    </tr>
                                    ` : ''}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Main Items Table -->
                    <table class="w-full border-collapse border border-gray-800 text-xs mb-6">
                        <thead>
                            <tr class="bg-gray-100 border-b border-gray-800 text-gray-900">
                                <th class="border-r border-gray-800 px-2.5 py-2.5 text-center w-10">#</th>
                                <th class="border-r border-gray-800 px-2.5 py-2.5 text-left w-20">Code</th>
                                <th class="border-r border-gray-800 px-2.5 py-2.5 text-left">Item Name</th>
                                <th class="border-r border-gray-800 px-2.5 py-2.5 text-right w-20">Qty</th>
                                <th class="border-r border-gray-800 px-2.5 py-2.5 text-right w-24">Price</th>
                                <th class="border-r border-gray-800 px-2.5 py-2.5 text-right w-24">Discount</th>
                                <th class="px-2.5 py-2.5 text-right w-28">Value</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${tableRows || `
                                <tr>
                                    <td colspan="7" class="px-3 py-6 text-center text-gray-500">No invoice items found.</td>
                                </tr>
                            `}
                        </tbody>
                    </table>

                    <!-- Totals / Payment Summary -->
                    <div class="flex justify-end mb-6 break-inside-avoid">
                        <div class="w-5/12">
                            <table class="w-full border-collapse border border-gray-800 text-xs">
                                <tbody>
                                    <tr class="border-b border-gray-800 bg-gray-100 font-bold">
                                        <td class="px-3 py-1.5 border-r border-gray-800 w-1/2 uppercase">Invoice Amount</td>
                                        <td class="px-3 py-1.5 text-right tabular-nums text-sm">${formatCurrency(invoiceAmount)}</td>
                                    </tr>
                                    <tr class="border-b border-gray-800">
                                        <td class="px-3 py-1.5 font-semibold bg-gray-50 border-r border-gray-800">Paid Amount</td>
                                        <td class="px-3 py-1.5 text-right tabular-nums">${formatCurrency(paidAmount)}</td>
                                    </tr>
                                    <tr>
                                        <td class="px-3 py-1.5 font-semibold bg-gray-50 border-r border-gray-800">Balance Amount</td>
                                        <td class="px-3 py-1.5 text-right font-semibold tabular-nums">${formatCurrency(balanceAmount)}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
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












// inner table functions are start from here
const refreshInvoiceInnerForm = async () => {

    invoiceItem = new Object();
    oldInvoiceItem = null

    selectItem.style.border = "1px solid #ced4da";
    textQuantity.style.border = "1px solid #ced4da";
    textRate.style.border = "1px solid #ced4da";
    textDiscountedAmount.style.border = "1px solid #ced4da";
    textValue.style.border = "1px solid #ced4da";

    selectItem.value = "";
    textQuantity.value = "";
    textRate.value = "";
    textDiscountedAmount.value = "";
    textValue.value = "";


    itemsList = await getAllItems();
    generateDataList(dataListItem,itemsList.data,"item_master_short_name");

    const textItem = document.getElementById("selectItem");

    textItem.addEventListener("change", () => {

        const selectedValue = textItem.value;

        const selectedItem = itemsList.data.find(item =>
            item.item_master_short_name === selectedValue
        );

        if (selectedItem) {
            invoiceItem.item_master_id = selectedItem.id;
            textItem.style.border="1px solid green";
        } else {
            productionItem.item_master_id = null;
            textItem.style.border="1px solid red";
        }

    });



    refreshInvoiceInnerTable();

}


const refreshInvoiceInnerTable = () => {


    const tableBody = document.getElementById("innerTableTbody");
    tableBody.innerHTML = ""

    invoiceHeaderMaster.items.forEach((item, index) => {


        const row = document.createElement("tr")

        const idCell = document.createElement("td");
        idCell.textContent = index + 1;
        idCell.classList.add("py-2");

        const nameCell = document.createElement("td");
        nameCell.textContent = item.item_master_short_name || item.item_master_id;

        const priceCell = document.createElement("td");
        priceCell.textContent = item.invoice_header_has_item_price;

        const quantityCell = document.createElement("td");
        quantityCell.textContent = item.invoice_header_has_item_quantity;

        const discountCell = document.createElement("td");
        discountCell.textContent = item.invoice_header_has_item_discount_amount;

        const valueCell = document.createElement("td");
        valueCell.textContent = item.invoice_header_has_item_value;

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
        row.appendChild(priceCell);
        row.appendChild(quantityCell);
        row.appendChild(discountCell);
        row.appendChild(valueCell);

        row.appendChild(actionCell);
        actionCell.appendChild(deleteButton);
        tableBody.appendChild(row);


    });

    new DataTable('#innerItemTable');

}



const deleteInnerRow = (obj) => {

    const userConfirm = confirm("Are You Sure to Remove Current Item");

    if (userConfirm) {

        let extIndex = invoiceHeaderMaster.items
            .map(item => item.item_master_id)
            .indexOf(obj.item_master_id);

        if (extIndex !== -1) {

            // Subtract the deleted item's value
            runningInvoiceValue -= Number(invoiceHeaderMaster.items[extIndex].invoice_header_has_item_value);
            invoiceHeaderMaster.invoice_header_invoice_amount = runningInvoiceValue;
            textInvoiceValue.style.border=`1px solid green`;
            textInvoiceValue.classList.add('is-valid');

            // Remove the item from the array
            invoiceHeaderMaster.items.splice(extIndex, 1);

            // Update the invoice total input
            textInvoiceValue.value = runningInvoiceValue.toFixed(2);

            alert("Item removed successfully");

            refreshInvoiceInnerTable();
        }
    }
};





const checkInnerFormErrors = ()=>{
    let errors ="";


    if (invoiceItem.item_master_id == null){
        errors+="Item Cannot Be Empty \n";
        selectItem.style.border="1px solid red";
    }

    if (invoiceItem.invoice_header_has_item_quantity == null){
        errors+="Quantity Cannot Be Empty \n";
        textQuantity.style.border="1px solid red";
    }


    if (invoiceItem.invoice_header_has_item_price == null){
        errors+="Rate Cannot Be Empty \n";
        textRate.style.border="1px solid red";
    }


    if (invoiceItem.invoice_header_has_item_value == null){
        errors+="Value Cannot Be Empty \n";
        textValue.style.border="1px solid red";
    }


    return errors;
}






const buttonInnerAdd = async () => {

    let errors = checkInnerFormErrors();

    if (errors == "") {
        const userConfirm = confirm("Are You Sure?");

        if (userConfirm) {

            invoiceHeaderMaster.items.push(invoiceItem);

            alert("Item Added Successfully");

            // Calculate the total of all invoice items
            runningInvoiceValue = invoiceHeaderMaster.items.reduce((total, item) => total + Number(item.invoice_header_has_item_value || 0),0);

            textInvoiceValue.value = runningInvoiceValue.toFixed(2);
            invoiceHeaderMaster.invoice_header_invoice_amount = runningInvoiceValue;
            textInvoiceValue.style.border=`1px solid green`;
            textInvoiceValue.classList.add('is-valid');

            refreshInvoiceInnerTable();

            await refreshInvoiceInnerForm();

        } else {
            alert("User Cancelled the operation");
        }
    } else {
        alert(`You Have Following Errors ${errors}`);
    }
};













// helping js funcions
function getInnerText(field){
    invoiceItem.itemName= field.value;
}




function getBalance(fieldName){
    let invoiceValue = Number(textInvoiceValue.value);
    let payedValue = Number(fieldName.value);

    let balanceAmount = payedValue-invoiceValue;
    invoiceHeaderMaster.invoice_header_balance_amount = balanceAmount.toFixed(2);
    textBalanceAmount.value=invoiceHeaderMaster.invoice_header_balance_amount
    textBalanceAmount.style.border=`1px solid green`;
    textBalanceAmount.classList.add('is-valid');

}



document.addEventListener("keydown",async function (event){
    if (event.ctrlKey && event.key==="Enter"){
        console.log("pressed ctrl and enter key");

        const shortName = document.getElementById("selectItem");
        const quantity = document.getElementById("textQuantity");

        const shortNameServerResponse = await getItemByShortNameService(shortName.value)
        console.log(shortNameServerResponse.data.item_master_price);

        const price = shortNameServerResponse.data.item_master_price

        // setting rate
        const rate = price*quantity.value
        invoiceItem.invoice_header_has_item_price = rate;
        textRate.value = rate
        textRate.style.border="1px solid green";


        //discount thing
        const discountPercentage = document.getElementById("textDiscountPercentage");
        let discountedAmount = document.getElementById("textDiscountedAmount");

        const discountValue = (rate/100)*discountPercentage.value;
        discountedAmount.value = discountValue;

        invoiceItem.invoice_header_has_item_discount_amount = discountValue;
        discountedAmount.style.border="1px solid green";


        let valueField =document.getElementById("textValue")
        valueField.value = rate - discountedAmount.value;
        invoiceItem.invoice_header_has_item_value = valueField.value;
        valueField.style.border="1px solid green";

        setTimeout(()=>{
            buttonInnerAdd();
        },500)



    }
})





async function checkQuantity(){
    let location = document.getElementById("selectBranchName");
    let itemShortName = document.getElementById("selectItem")


    const availableQuantity = await getAvailableItemQuantityService(location.value,itemShortName.value);
    console.log(availableQuantity);
    labelAvailableQuantity.innerText=availableQuantity
}

function validateQuantity(fieldId) {

    const typedQuantity = Number(fieldId.value);

    const availableQuantity = Number(labelAvailableQuantity.innerText);

    if (fieldId.value === "" || typedQuantity <= 0 || typedQuantity > availableQuantity) {

        console.log("not validated");

        invoiceItem.invoice_header_has_item_quantity = null;

        textQuantity.style.border = "1px solid red";

    } else {

        console.log("validated");

        invoiceItem.invoice_header_has_item_quantity = typedQuantity;

        textQuantity.style.border = "1px solid green";
    }
}