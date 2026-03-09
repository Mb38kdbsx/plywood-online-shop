function loadLedger() {
    fetch("/api/user-transactions", {
        headers: { Authorization: "Bearer " + localStorage.getItem("token") }
    })
    .then(res => res.json())
    .then(data => {
        const ledger = document.getElementById("ledgerBody");
        ledger.innerHTML = "";

        if (!data.length) {
            ledger.innerHTML = `<tr><td colspan="6" class="text-center py-10 italic">No transactions yet</td></tr>`;
            return;
        }

        data.forEach(tx => {
            let color = tx.status === "success" ? "bg-green-500" :
                        tx.status === "failed" ? "bg-red-500" : "bg-yellow-500";

            ledger.innerHTML += `
                <tr>
                    <td>${tx.reference}</td>
                    <td>${tx.type}</td>
                    <td>₦${tx.amount.toLocaleString()}</td>
                    <td>Paystack</td>
                    <td><span class="${color}">${tx.status}</span></td>
                    <td><button onclick="printReceipt('${tx.reference}',${tx.amount})">Print</button></td>
                </tr>`;
        });
    });
}

function printReceipt(ref, total) {
    const w = window.open("", "_blank");
    w.document.write(`<h2>ALH DAN MAI GORO</h2><p>${ref}</p><h3>₦${total}</h3>`);
    w.print();
}
const token = localStorage.getItem("token");

fetch("/api/user/me", {
    headers: {
        Authorization: "Bearer " + token
    }
})
.then(res => res.json())
.then(data => {
    document.getElementById("topUserName").innerText = data.full_name;
});