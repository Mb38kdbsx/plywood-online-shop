// ================= TRAY STATE =================
let tray = JSON.parse(localStorage.getItem("cart")) || [];

// ================= DRAWER =================
function toggleDrawer() {
    const drawer = document.getElementById("trayDrawer");
    const panel = document.getElementById("drawerPanel");

    if (drawer.classList.contains("invisible")) {
        drawer.classList.remove("invisible");
        panel.classList.remove("translate-x-full");
    } else {
        panel.classList.add("translate-x-full");
        setTimeout(() => drawer.classList.add("invisible"), 400);
    }
}

// ================= QUICK SELECT =================
function quickSelect(price) {
    document.getElementById("trayItem").value = price;
    document.getElementById("trayQty").value = 1;

    if (document.getElementById("trayDrawer").classList.contains("invisible")) {
        toggleDrawer();
    }
}

// ================= ADD TO TRAY =================
function addToTray() {
    const select = document.getElementById("trayItem");
    const qtyInput = document.getElementById("trayQty");
    const qty = parseInt(qtyInput.value);

    if (!qty || qty <= 0) {
        alert("Enter valid quantity");
        return;
    }

    const name = select.options[select.selectedIndex].text.split(" (")[0];
    const price = parseInt(select.value);

    const existing = tray.find(item => item.name === name);

    if (existing) {
        existing.qty += qty;
    } else {
        tray.push({ name, price, qty });
    }

    qtyInput.value = "";
    updateTrayUI();
}

// ================= UPDATE UI =================
function updateTrayUI() {
    const list = document.getElementById("trayList");
    const dot = document.getElementById("cart-dot");
    const totalEl = document.getElementById("trayGrandTotal");
    const payBtnText = document.getElementById("payButtonText");

    list.innerHTML = "";
    let total = 0;
    let totalQty = 0;

    if (tray.length === 0) {
        list.innerHTML = `
            <div class="text-center py-10 text-slate-400">
                <p class="text-lg font-semibold">Your cart is empty</p>
                <p class="text-sm">Add products to your cart.</p>
            </div>`;
    }

    tray.forEach((item, index) => {
        total += item.price * item.qty;
        totalQty += item.qty;

        list.innerHTML += `
            <div class="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm mb-3">
                <div>
                    <p class="font-bold">${item.name}</p>
                    <p class="text-sm text-gray-500">₦${item.price.toLocaleString()}</p>
                </div>

                <div class="flex items-center gap-2">
                    <button onclick="decreaseQty(${index})" class="px-2 bg-gray-200 rounded">−</button>
                    <span>${item.qty}</span>
                    <button onclick="increaseQty(${index})" class="px-2 bg-gray-200 rounded">+</button>
                </div>

                <div class="text-right">
                    <p class="font-bold">₦${(item.price * item.qty).toLocaleString()}</p>
                    <button onclick="removeItem(${index})" class="text-red-500 text-xs">Remove</button>
                </div>
            </div>`;
    });

    totalEl.innerText = "₦" + total.toLocaleString();
    payBtnText.innerText = total > 0 ? `Pay ₦${total.toLocaleString()}` : "Secure Checkout";

    dot.innerText = totalQty;
    dot.classList.toggle("hidden", totalQty === 0);

    localStorage.setItem("cart", JSON.stringify(tray));
}

// ================= QUANTITY =================
function increaseQty(index) {
    tray[index].qty++;
    updateTrayUI();
}

function decreaseQty(index) {
    if (tray[index].qty > 1) {
        tray[index].qty--;
    } else {
        tray.splice(index, 1);
    }
    updateTrayUI();
}

function removeItem(index) {
    tray.splice(index, 1);
    updateTrayUI();
}

// ================= PAYSTACK CHECKOUT =================
function finalizeOrder() {
    if (tray.length === 0) {
        alert("Tray is empty");
        return;
    }

    const totalAmount = tray.reduce((sum, item) => sum + item.price * item.qty, 0);
    const payBtn = document.getElementById("payButton");

    payBtn.disabled = true;
    document.getElementById("payButtonText").innerText = "Opening Paystack...";

    const handler = PaystackPop.setup({
        key: "pk_test_d89d20833f54752699c730ad03d9e1f4b9469113",
        email: "customer@email.com",
        amount: totalAmount * 100,
        currency: "NGN",
        ref: "DMG-" + Date.now(),

        callback: function (response) {
            alert("Payment Successful\nRef: " + response.reference);
            tray = [];
            updateTrayUI();
            payBtn.disabled = false;
            document.getElementById("payButtonText").innerText = "Secure Checkout";
        },

        onClose: function () {
            payBtn.disabled = false;
            document.getElementById("payButtonText").innerText = "Secure Checkout";
        }
    });

    handler.openIframe();
}

// ================= INIT =================
document.addEventListener("DOMContentLoaded", updateTrayUI);