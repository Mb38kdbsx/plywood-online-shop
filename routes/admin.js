import express from "express";
import db from "../db.js";
import { authenticateToken, authorizeRole } from "../middleware/auth.js";

const router = express.Router();

/* =====================================================
   GET ADMIN STATS
   Total Users and Total Revenue
===================================================== */
router.get("/stats", authenticateToken, authorizeRole("admin"), async (req, res) => {
  try {
    const [[users]] = await db.query("SELECT COUNT(*) as total FROM users");
    const [[revenue]] = await db.query(
      "SELECT IFNULL(SUM(amount),0) as total FROM transactions WHERE status = 'completed'"
    );

    res.json({
      users: users.total,
      revenue: revenue.total
    });

  } catch (err) {
    console.error("Stats error:", err);
    res.status(500).json({ message: "Failed to fetch stats" });
  }
});

/* =====================================================
   GET ALL USERS
===================================================== */
router.get("/users", authenticateToken, authorizeRole("admin"), async (req, res) => {
  try {
    const [users] = await db.query(
      "SELECT id, full_name, email, balance, role FROM users ORDER BY created_at DESC"
    );
    res.json(users);

  } catch (err) {
    console.error("Users fetch error:", err);
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

/* =====================================================
   DELETE USER
   Cannot delete main admin (id = 1)
===================================================== */
router.delete("/delete-user/:id", authenticateToken, authorizeRole("admin"), async (req, res) => {
  try {
    const userId = req.params.id;

    if (!userId) return res.status(400).json({ message: "User ID required" });
    if (parseInt(userId) === 1) return res.status(400).json({ message: "Cannot delete main admin" });

    await db.query("DELETE FROM users WHERE id = ?", [userId]);
    res.json({ success: true, message: "User deleted successfully" });

  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ message: "Failed to delete user" });
  }
});

/* =====================================================
   GET ALL TRANSACTIONS
===================================================== */
router.get("/transactions", authenticateToken, authorizeRole("admin"), async (req, res) => {
  try {
    const [results] = await db.query(
      `SELECT 
         t.id, 
         t.user_id, 
         u.full_name as userName, 
         t.type, 
         t.amount, 
         t.status, 
         t.created_at as date
       FROM transactions t
       JOIN users u ON u.id = t.user_id
       ORDER BY t.created_at DESC`
    );

    res.json(results);

  } catch (err) {
    console.error("Transactions fetch error:", err);
    res.status(500).json({ message: "Failed to fetch transactions" });
  }
});

export default router;