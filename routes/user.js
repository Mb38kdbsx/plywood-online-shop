import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import db from "../db.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

/* ================= REGISTER ================= */
router.post("/register", async (req, res) => {
  const { full_name, email, address, state, password } = req.body;

  if (!full_name || !email || !password)
    return res.status(400).json({ message: "All fields are required" });

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const accountNumber = Math.floor(10000 + Math.random() * 90000);

    await db.query(
      "INSERT INTO users (full_name, email, password, role, account_number, balance) VALUES (?, ?, ?, ?, ?, ?)",
      [full_name, email, hashedPassword, "user", accountNumber, 0]
    );

    res.status(201).json({ message: "Registered successfully" });

  } catch (err) {
    if (err.code === "ER_DUP_ENTRY")
      return res.status(400).json({ message: "Email already exists" });

    console.error(err);
    res.status(500).json({ message: "Registration failed" });
  }
});

/* ================= LOGIN ================= */
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: "Email and password required" });

  try {
    const [results] = await db.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (results.length === 0)
      return res.status(400).json({ message: "Invalid credentials" });

    const user = results[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        account_number: user.account_number,
        balance: user.balance
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Login failed" });
  }
});

/* ================= CURRENT USER ================= */
router.get("/me", authenticateToken, async (req, res) => {
  const [user] = await db.query(
    "SELECT id, full_name, email, role, account_number, balance FROM users WHERE id = ?",
    [req.user.id]
  );
  res.json(user[0]);
});

/* ================= DEPOSIT ================= */
router.post("/deposit", authenticateToken, async (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0)
    return res.status(400).json({ message: "Invalid amount" });

  try {
    await db.query(
      "UPDATE users SET balance = balance + ? WHERE id = ?",
      [amount, req.user.id]
    );

    await db.query(
      "INSERT INTO transactions (user_id, type, amount) VALUES (?, ?, ?)",
      [req.user.id, "deposit", amount]
    );

    res.json({ message: "Deposit successful" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Deposit failed" });
  }
});

/* ================= WITHDRAW ================= */
router.post("/withdraw", authenticateToken, async (req, res) => {
  const { amount } = req.body;

  if (amount < 1000 || amount > 500000)
    return res.status(400).json({ error: "Invalid withdrawal amount" });

  const [[user]] = await db.query(
    "SELECT balance FROM users WHERE id=?",
    [req.user.id]
  );

  if (amount > user.balance)
    return res.status(400).json({ error: "Insufficient balance" });

  await db.query(
    "INSERT INTO transactions (user_id, type, amount, status) VALUES (?, 'withdrawal', ?, 'pending')",
    [req.user.id, amount]
  );

  res.json({ message: "Withdrawal request submitted" });
});

/* ================= TRANSACTIONS ================= */
router.get("/transactions", authenticateToken, async (req, res) => {
  const [transactions] = await db.query(
    "SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC",
    [req.user.id]
  );

  res.json(transactions);
});

/* ================= BALANCE ================= */
router.get("/balance", authenticateToken, async (req, res) => {
  const [rows] = await db.query(
    "SELECT balance FROM users WHERE id=?",
    [req.user.id]
  );

  res.json({ balance: rows[0].balance });
});

export default router;