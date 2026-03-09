document.addEventListener("DOMContentLoaded", () => {
    loadBalance();
    loadLedger();
    updateTrayUI();
    lucide.createIcons();
});
document.addEventListener("DOMContentLoaded", function () {

    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("sidebarOverlay");

    window.toggleSidebar = function () {
        sidebar.classList.toggle("-translate-x-full");
        overlay.classList.toggle("hidden");
    };

    // Close when clicking overlay
    overlay.addEventListener("click", function () {
        sidebar.classList.add("-translate-x-full");
        overlay.classList.add("hidden");
    });

});
