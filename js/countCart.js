
let count;
function countCart() {
    let giohang = JSON.parse(localStorage.getItem('giohang_Storage')) || [];
    count = 0;
    for (let i = 0; i < giohang.length; i++) {
        count += giohang[i].sl;

    }
    console.log(count);
    document.getElementById("countCart").innerText=count;

}

countCart();