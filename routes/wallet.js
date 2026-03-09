const express = require("express");
const axios = require("axios");
const router = express.Router();
const authMiddleware = require("../middleware/auth");
const db = require("../db");

// ================= VERIFY DEPOSIT =================
router.post("/verify-deposit", authMiddleware, async (req, res) => {
    const { reference, amount } = req.body;
    const userId = req.user.id;

    if (!reference || !amount) {
        return res.status(400).json({ error: "Missing data" });
    }

    try {
        const paystackRes = await axios.get(
            `https://api.paystack.co/transaction/verify/${reference}`,
            {
                headers: {
                    Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`
                }
            }
        );

        const payment = paystackRes.data.data;

        // ❗ Double safety checks
        if (payment.status !== "success") {
            return res.status(400).json({ error: "Payment not successful" });
        }

        if (payment.amount !== amount * 100) {
            return res.status(400).json({ error: "Amount mismatch" });
        }

        const [existing] = await db.query(
            "SELECT id FROM transactions WHERE reference = ?",
            [reference]
        );

        if (existing.length > 0) {
            return res.status(400).json({ error: "Transaction already processed" });
        }

        // 💰 Credit wallet
        await db.query(
            "UPDATE wallets SET balance = balance + ? WHERE user_id = ?",
            [amount, userId]
        );

        // 🧾 Save transaction
        await db.query(
            `INSERT INTO transactions 
            (user_id, reference, type, amount, status) 
            VALUES (?, ?, 'deposit', ?, 'success')`,
            [userId, reference, amount]
        );

        res.json({ message: "Deposit verified and wallet credited" });

    } catch (err) {
        console.error("Paystack error:", err.response?.data || err.message);
        res.status(500).json({ error: "Verification failed" });
    }
});

module.exports = router;