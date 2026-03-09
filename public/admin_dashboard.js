// ================= PROTECT ADMIN PAGE =================
const token = localStorage.getItem("token");
const role = localStorage.getItem("role");

if (!token || role !== "admin") {
  alert("Access denied");
  window.location.href = "/index.html";
}

// ================= API HELPER =================
async function fetchAPI(url, options = {}) {
  options.headers = {
    ...options.headers,
    Authorization: "Bearer " + token
  };

  try {
    const res = await fetch(url, options);
    if (!res.ok) throw new Error("Network error: " + res.status);
    return await res.json();
  } catch (err) {
    alert("Error: " + err.message);
    return null;
  }
}

// ================= LOAD STATS =================
async function loadStats() {
  const data = await fetchAPI("/api/admin/stats");
  if (!data) return;

  document.getElementById("totalUsers").innerText = data.users || 0;
  document.getElementById("totalRevenue").innerText = "₦" + (data.revenue || 0);
}

// ================= LOAD USERS =================
async function loadUsers() {
  const users = await fetchAPI("/api/admin/users");
  if (!users) return;

  const table = document.getElementById("usersTable");
  table.innerHTML = "";

  users.forEach(user => {
    table.innerHTML += `
      <tr class="hover:bg-gray-700">
        <td class="p-2 border border-gray-700">${user.id}</td>
        <td class="p-2 border border-gray-700">${user.full_name}</td>
        <td class="p-2 border border-gray-700">${user.email}</td>
        <td class="p-2 border border-gray-700">₦${user.balance}</td>
        <td class="p-2 border border-gray-700">
          <button onclick="deleteUser(${user.id})" class="bg-red-600 px-2 py-1 rounded hover:bg-red-700">Delete</button>
        </td>
      </tr>
    `;
  });
}

// ================= DELETE USER =================
async function deleteUser(id) {
  if (!confirm("Are you sure you want to delete this user?")) return;

  const res = await fetchAPI(`/api/admin/delete-user/${id}`, { method: "DELETE" });
  if (res?.success) {
    alert(res.message);
    loadUsers();
  } else {
    alert(res?.message || "Failed to delete user");
  }
}

// ================= LOAD TRANSACTIONS =================
async function loadTransactions() {
  const transactions = await fetchAPI("/api/admin/transactions");
  if (!transactions) return;

  const table = document.getElementById("transactionsTable");
  table.innerHTML = "";

  transactions.forEach(tx => {
    const date = new Date(tx.date).toLocaleString();
    table.innerHTML += `
      <tr class="hover:bg-gray-700">
        <td class="p-2 border border-gray-700">${tx.id}</td>
        <td class="p-2 border border-gray-700">${tx.userName}</td>
        <td class="p-2 border border-gray-700">${tx.type}</td>
        <td class="p-2 border border-gray-700">₦${tx.amount}</td>
        <td class="p-2 border border-gray-700">${tx.status}</td>
        <td class="p-2 border border-gray-700">${date}</td>
      </tr>
    `;
  });
}

// ================= LOGOUT =================
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  window.location.href = "/login.html";
}

// ================= INITIALIZE =================
loadStats();
loadUsers();
loadTransactions();