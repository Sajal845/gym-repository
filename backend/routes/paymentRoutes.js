const express = require("express");
const router = express.Router();
const db = require("../db");

// GET all payments
router.get("/", async (req, res) => {
  try {
    const payments = await db.getPayments();
    // Sort by date descending
    payments.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json(payments);
  } catch (error) {
    console.error("Error fetching payments:", error);
    res.status(500).json({ error: "Failed to fetch payments" });
  }
});

// POST add payment
router.post("/", async (req, res) => {
  try {
    const { memberId, amount, status, paymentMethod, date } = req.body;

    if (!memberId || !amount) {
      return res.status(400).json({ error: "Member ID and amount are required." });
    }

    const members = await db.getMembers();
    const member = members.find(m => m._id.toString() === memberId);
    if (!member) {
      return res.status(404).json({ error: "Member not found." });
    }

    const paymentDateStr = date ? new Date(date).toISOString() : new Date().toISOString();

    const newPayment = {
      _id: Date.now().toString(),
      memberId,
      memberName: member.name,
      amount: Number(amount),
      status: status || "Paid",
      paymentMethod: paymentMethod || "Cash",
      date: paymentDateStr
    };

    await db.savePayment(newPayment);

    // If status is Paid, update Member's lastPaidMonth
    if (status === "Paid") {
      const pDate = new Date(paymentDateStr);
      const monthStr = pDate.toLocaleString('default', { month: 'long', year: 'numeric' });
      member.lastPaidMonth = monthStr;
      await db.saveMember(member);
    }

    res.status(201).json(newPayment);
  } catch (error) {
    console.error("Error adding payment:", error);
    res.status(500).json({ error: "Failed to add payment" });
  }
});

// PUT update payment status
router.put("/:id", async (req, res) => {
  try {
    const { status, paymentMethod, amount } = req.body;
    const payments = await db.getPayments();
    const payment = payments.find(p => p._id.toString() === req.params.id);

    if (!payment) {
      return res.status(404).json({ error: "Payment not found" });
    }

    if (status) payment.status = status;
    if (paymentMethod) payment.paymentMethod = paymentMethod;
    if (amount) payment.amount = Number(amount);

    await db.savePayment(payment);

    // If payment status was updated to Paid, update the member's lastPaidMonth
    if (status === "Paid") {
      const members = await db.getMembers();
      const member = members.find(m => m._id.toString() === payment.memberId);
      if (member) {
        const monthStr = new Date(payment.date).toLocaleString('default', { month: 'long', year: 'numeric' });
        member.lastPaidMonth = monthStr;
        await db.saveMember(member);
      }
    }

    res.json(payment);
  } catch (error) {
    console.error("Error updating payment:", error);
    res.status(500).json({ error: "Failed to update payment" });
  }
});

module.exports = router;
