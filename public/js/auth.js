// AUTH CHECK
document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    if (!token) {
        alert("Session expired. Please login again.");
        window.location.href = "index.html";
        return;
    }

    const user = JSON.parse(localStorage.getItem("user"));
    if (user) {
        document.getElementById("userFullName").innerText = user.full_name;
    }
});
document.addEventListener("DOMContentLoaded", async () => {

    const token = localStorage.getItem("token");

    if (!token) return;

    try {
        const response = await fetch("/api/user", {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!response.ok) return;

        const data = await response.json();

        const nameElement = document.getElementById("topUserName");

        if (nameElement) {
            nameElement.innerText = data.full_name;
        }

    } catch (error) {
        console.error("User fetch error:", error);
    }
});
// LOGOUT
function handleLogout() {
    localStorage.clear();
    window.location.href = "index.html";
}