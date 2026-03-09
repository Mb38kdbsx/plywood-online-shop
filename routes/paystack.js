import express from "express";
import axios from "axios";
import db from "../db.js";

const router = express.Router();

/* ===============================
   INITIALIZE PAYMENT
================================= */
router.post("/initialize-payment", async (req, res) => {
    const { amount, user_id, email } = req.body;

    if (!amount || amount <= 0) {
        return res.status(400).json({ message: "Invalid amount" });
    }

    const reference = "DEP_" + Date.now();

    try {
        // 1️⃣ Save transaction as pending
        await db.query(
            `INSERT INTO transactions (user_id, reference, type, amount, status)
             VALUES (?, ?, 'deposit', ?, 'pending')`,
            [user_id, reference, amount]
        );

        // 2️⃣ Initialize Paystack
        const response = await axios.post(
            "https://api.paystack.co/transaction/initialize",
            {
                email,
                amount: amount * 100, // convert to kobo
                reference,
                callback_url: "http://localhost:5000/api/payment-success"
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.PAYSTACK_SECRET}`,
                    "Content-Type": "application/json"
                }
            }
        );

        res.json({
            authorization_url: response.data.data.authorization_url
        });

    } catch (error) {
        console.error(error.response?.data || error.message);
        res.status(500).json({ message: "Payment initialization failed" });
    }
});

/* ===============================
   PAYMENT SUCCESS (Callback)
================================= */
router.get("/payment-success", async (req, res) => {
    const { reference } = req.query;

    try {
        const response = await axios.get(
            `https://api.paystack.co/transaction/verify/${reference}`,
            {
                headers: {
                    Authorization: `Bearer ${process.env.PAYSTACK_SECRET}`
                }
            }
        );

        if (response.data.data.status === "success") {

            // 1️⃣ Mark transaction successful
            await db.query(
                "UPDATE transactions SET status='success' WHERE reference=?",
                [reference]
            );

            // 2️⃣ Credit user balance
            await db.query(`
                UPDATE users u
                JOIN transactions t ON u.id = t.user_id
                SET u.balance = u.balance + t.amount
                WHERE t.reference = ?
            `, [reference]);

            return res.redirect("/dashboard.html");
        }

        res.redirect("/dashboard.html");

    } catch (error) {
        console.error(error.message);
        res.redirect("/dashboard.html");
    }
});

export default router;