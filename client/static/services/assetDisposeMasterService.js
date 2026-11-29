async function getAllDisposeService() {
    let baseURL = "../../server/controller/AssetDisposeMasterController.php";
    const response = await fetch(`${baseURL}?method=findAll`);
    if (!response.ok) {
        throw new Error("Failed to get assignments")
    } else {
        return await response.json();
    }
}



async function saveDisposeMasterService(data) {
    let baseURL = "../../server/controller/AssetDisposeMasterController.php";
    const response = await fetch(`${baseURL}?method=create`,
        {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(data)
        });
    const result = await response.json();
    if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to Create dispose")
    }
    return result;
}


async function updateDisposeMasterService(id, data) {
    let baseURL = "../../server/controller/AssetDisposeMasterController.php";
    const response = await fetch(`${baseURL}?method=update&id=${id}`,
        {
            method: "PUT",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(data)
        });
    const result = await response.json();
    if (!response.ok || !result.success){
        throw new Error(result.message || "Failed to Update Dispose");
    }
  return result;
}



async function deleteDisposeMasterService(id){
    let baseURL = "../../server/controller/AssetDisposeMasterController.php";
    const response = await fetch(`${baseURL}?method=delete&id=${encodeURIComponent(id)}`,
        {method:"DELETE"});
    const result = await response.json();
    if (!response.ok || !result.success){
        throw new Error(result.message || `Failed to delete dispose`);
    }
    return result;
}








