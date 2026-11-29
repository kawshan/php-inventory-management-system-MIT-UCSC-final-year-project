window.addEventListener('load', function () {

    refreshMaintenanceMasterForm();
    refreshMaintenanceMasterTable();

});


// master form refresh function
const refreshMaintenanceMasterForm = async () => {

    maintenanceMaster = new Object();
    oldMaintenanceMaster = null;
    maintenanceMaster.asset = new Array();

    textDate.value = "";
    selectStatus.value = "";

    textDate.style.border = "1px solid #ced4da";
    selectStatus.style.border = "1px solid #ced4da";

    await refreshInnerForm();

}


// master table refresh function
const refreshMaintenanceMasterTable = async () => {

    let maintenanceListResponse = await getAllMaintenanceService();

    let maintenanceList = maintenanceListResponse.data ?? maintenanceListResponse;

    console.log("Asset Maintenance", maintenanceList);

    const tableBody = document.getElementById("maintenanceMasterTableTbody");

    tableBody.innerHTML = "";

    maintenanceList.forEach((item, index) => {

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
                `<span>${innerItem.name}(${innerItem.rate +" "+ innerItem.description}) &nbsp;&nbsp;</span>`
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
            refillMaintenanceMaster(item);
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
            deleteMaintenanceMaster(item);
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

        tableBody.appendChild(row);

    });


    new DataTable('#maintenanceMasterTable', {
        layout: {
            topStart: {
                buttons: ['copyHtml5', 'excelHtml5', 'csvHtml5', 'pdfHtml5']
            }
        }
    });

}


// master validation function
const checkErrorsMaintenanceMaster = () => {

    let errors = "";

    if (maintenanceMaster.date == null || maintenanceMaster.date == "") {

        errors += "Date Cannot Be Empty \n";

        textDate.classList.add("is-invalid");
        textDate.style.border = "1px solid red";

    }

    if (maintenanceMaster.status == null || maintenanceMaster.status === "") {

        errors += "Status Cannot Be Empty \n";

        selectStatus.classList.add("is-invalid");
        selectStatus.style.border = "1px solid red";

    }

    if (maintenanceMaster.asset.length == 0) {

        errors += "At Least One Asset Must Be Added \n";

    }

    return errors;

}


// save master function
const saveMaintenanceMaster = async () => {

    let errors = checkErrorsMaintenanceMaster();

    if (errors == "") {

        const userConfirm = confirm(`Are You Sure To Add Following Details

Date is ${maintenanceMaster.date}

Status is ${maintenanceMaster.status}

Number of Assets is ${maintenanceMaster.asset.length}
`);

        if (userConfirm) {

            try {

                const serverResponse = await saveMaintenanceMasterService(maintenanceMaster);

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
const refillMaintenanceMaster = (obj) => {

    maintenanceMaster = JSON.parse(JSON.stringify(obj));

    oldMaintenanceMaster = JSON.parse(JSON.stringify(obj));

    textDate.value = maintenanceMaster.date;

    selectStatus.value = maintenanceMaster.status;

    refreshInnerTable();

}


// check master updates
const checkUpdateMaintenanceMaster = () => {

    let updates = "";

    if (oldMaintenanceMaster.date != maintenanceMaster.date) {

        updates += "Date Is Changed \n";

    }

    if (oldMaintenanceMaster.status != maintenanceMaster.status) {

        updates += "Status Is Changed \n";

    }


    // checking assets
    if (maintenanceMaster.asset.length !== oldMaintenanceMaster.asset.length) {

        updates += "Assets Are Changed \n";

    } else {

        for (let element of maintenanceMaster.asset) {

            let extIndex = oldMaintenanceMaster.asset
                .map(item => item.asset_master_id)
                .indexOf(element.asset_master_id);

            if (extIndex === -1) {

                updates += "Assets Are Changed \n";

                break;

            } else {

                const oldAsset = oldMaintenanceMaster.asset[extIndex];

                if (
                    oldAsset.rate != element.rate ||
                    oldAsset.description != element.description
                ) {

                    updates += "Asset Maintenance Details Are Changed \n";

                    break;

                }

            }

        }

    }

    return updates;

}


// update master function
const updateMaintenanceMaster = async () => {

    const updates = checkUpdateMaintenanceMaster();

    if (updates != "") {

        const userConfirm = confirm(`Are You Sure to Update Following Details

${updates}`);

        if (userConfirm) {

            try {

                const serverResponse = await updateMaintenanceMasterService(
                    maintenanceMaster.id,
                    maintenanceMaster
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
const deleteMaintenanceMaster = async (obj) => {

    const userConfirm = confirm(`Are You Sure to Delete Maintenance Details

Date is ${obj.date}

Maintenance Code is ${obj.code}

Status is ${obj.status}
`);

    if (userConfirm) {

        try {

            const serverResponse = await deleteMaintenanceMasterService(obj.id,obj);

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
const printMaintenanceMaster = (obj) => {

    // print functionality can be implemented later

}


// inner functions start from here


// refresh inner form
const refreshInnerForm = async () => {

    maintenanceAsset = new Object();

    oldMaintenanceAsset = null;

    selectItem.style.border = "1px solid #ced4da";

    textRate.style.border = "1px solid #ced4da";

    textDescription.style.border = "1px solid #ced4da";

    selectItem.value = "";

    textRate.value = "";

    textDescription.value = "";


    // get all assets
    assetList = await getAllAsseMasterService();

    generateDataList(dataListItem, assetList.data, "name");


    // asset selection
    const textItem = document.getElementById("selectItem");

    textItem.onchange = () => {

        const selectedValue = textItem.value;

        const selectedItem = assetList.data.find(item =>
            item.name.trim() === selectedValue.trim()
        );

        if (selectedItem) {

            maintenanceAsset.asset_master_id = selectedItem.id;

            maintenanceAsset.asset_name = selectedItem.name;

            textItem.style.border = "1px solid green";

        } else {

            maintenanceAsset.asset_master_id = null;

            maintenanceAsset.asset_name = null;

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

    maintenanceMaster.asset.forEach((item, index) => {

        const row = document.createElement("tr");

        // index cell
        const idCell = document.createElement("td");

        idCell.textContent = index + 1;

        idCell.classList.add("py-2");

        // asset name cell
        const nameCell = document.createElement("td");

        nameCell.textContent = item.asset_name || item.name;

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

        let extIndex = maintenanceMaster.asset
            .map(item => item.asset_master_id)
            .indexOf(obj.asset_master_id);

        if (extIndex !== -1) {

            maintenanceMaster.asset.splice(extIndex, 1);

            alert("Delete Success");

            await refreshInnerTable();

        }

    }

}


// check inner form errors
const checkInnerFormErrors = () => {

    let errors = "";

    if (maintenanceAsset.asset_master_id == null) {

        errors += "Asset Cannot Be Empty \n";

        selectItem.style.border = "1px solid red";

    }



    if (maintenanceAsset.rate == null || maintenanceAsset.rate == "") {

        errors += "Rate Cannot Be Empty \n";

        textRate.style.border = "1px solid red";

    }

    return errors;

}


// add inner row
const buttonInnerAdd = async () => {

    let errors = checkInnerFormErrors();

    if (errors == "") {

        const userConfirm = confirm("Are You Sure to Add This Asset?");

        if (userConfirm) {

            await maintenanceMasterDuplicateCheck();

        }

    } else {

        alert(`You Have Following Errors \n ${errors}`);

    }

}


// check duplicate assets
const maintenanceMasterDuplicateCheck = async () => {

    const extIndex = maintenanceMaster.asset
        .map(item => item.asset_master_id)
        .indexOf(maintenanceAsset.asset_master_id);

    if (extIndex === -1) {

        console.log(maintenanceAsset);

        maintenanceMaster.asset.push(maintenanceAsset);

        await refreshInnerTable();

        await refreshInnerForm();

        alert("Save Success");

    } else {

        alert("This Asset Already Exists");

    }

}