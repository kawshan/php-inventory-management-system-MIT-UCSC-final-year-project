 async function getAllDisposalTypeService() {

     let baseURL ="../../server/controller/DisposalTypeController.php";
     const response = await fetch(
        `${baseURL}?method=findAll`
    );

    if (!response.ok) {
        throw new Error("Failed to get item sizes");
    }

    return await response.json();
}