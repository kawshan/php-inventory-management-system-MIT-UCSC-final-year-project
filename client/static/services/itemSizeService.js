 async function getAllItemSizes() {

     let baseURL ="../../server/controller/ItemSizeController.php";
     const response = await fetch(
        `${baseURL}?method=getAllItemSize`
    );

    if (!response.ok) {
        throw new Error("Failed to get item sizes");
    }

    return await response.json();
}