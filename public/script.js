/* =========================
   AUTH CHECK
========================= */
const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "index.html";
}

/* =========================
   CONFIG
========================= */
const API_URL = "http://localhost:5000";

/* =========================
   DISPLAY USER
========================= */
document.addEventListener("DOMContentLoaded", () => {
    const name = localStorage.getItem("userName") || "Merchant";
    const nameElement = document.getElementById("displayUserName");
    if (nameElement) {
        nameElement.innerText = name;
    }

    loadOrders();
});

/* =========================
   CART SYSTEM
========================= */
let cart = [];

function toggleDrawer() {
    const drawer = document.getElementById("trayDrawer");
    const panel = document.getElementById("drawerPanel");

    drawer.classList.toggle("invisible");
    panel.classList.toggle("translate-x-full");
}

function addToTray() {
    const price = parseInt(document.getElementById("trayItem").value);
    const qty = parseInt(document.getElementById("trayQty").value);

    if (!price || !qty || qty <= 0) {
        alert("Please select product and quantity");
        return;
    }

    const total = price * qty;

    cart.push({ price, qty, total });
    renderCart();
}

function renderCart() {
    const trayList = document.getElementById("trayList");
    const totalElement = document.getElementById("trayGrandTotal");

    trayList.innerHTML = "";
    let grandTotal = 0;

    cart.forEach((item, index) => {
        grandTotal += item.total;

        trayList.innerHTML += `
            <div class="bg-slate-100 p-4 rounded-xl flex justify-between items-center">
                <div>
                    <p class="font-bold">₦${item.price.toLocaleString()} x ${item.qty}</p>
                    <p class="text-xs text-gray-500">Subtotal</p>
                </div>
                <div class="flex gap-4 items-center">
                    <p class="font-bold">₦${item.total.toLocaleString()}</p>
                    <button onclick="removeItem(${index})" class="text-red-500 text-sm">Remove</button>
                </div>
            </div>
        `;
    });

    totalElement.innerText = "₦" + grandTotal.toLocaleString();
}

function removeItem(index) {
    cart.splice(index, 1);
    renderCart();
}

/* =========================
   CHECKOUT
========================= */
async function finalizeOrder() {
    if (cart.length === 0) {
        alert("Your tray is empty");
        return;
    }

    const total = cart.reduce((sum, item) => sum + item.total, 0);

    try {
        const response = await fetch(`${API_URL}/order`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({
                total: total,
                items: cart
            })
        });

        const data = await response.json();

        if (response.ok) {
            alert("Order saved successfully!");
            cart = [];
            renderCart();
            toggleDrawer();
            loadOrders();
        } else {
            alert(data.message || "Order failed");
        }

    } catch (error) {
        console.error(error);
        alert("Server error. Make sure backend is running.");
    }
}

/* =========================
   LOAD ORDER HISTORY
========================= */
async function loadOrders() {
    try {
        const response = await fetch(`${API_URL}/orders`, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const orders = await response.json();

        const table = document.getElementById("orderTableBody");
        if (!table) return;

        table.innerHTML = "";

        orders.forEach(order => {
            table.innerHTML += `
                <tr>
                    <td>${order.id}</td>
                    <td>${order.user_name}</td>
                    <td>₦${Number(order.total_amount).toLocaleString()}</td>
                    <td>${new Date(order.created_at).toLocaleString()}</td>
                </tr>
            `;
        });

    } catch (error) {
        console.error("Failed to load orders");
    }
}