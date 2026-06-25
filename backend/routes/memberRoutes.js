const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const db = require("../db");

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, "_"));
  }
});

const upload = multer({ storage: storage });

// GET all members
router.get("/", async (req, res) => {
  try {
    const members = await db.getMembers();
    // Sort by admissionDate descending
    members.sort((a, b) => new Date(b.admissionDate) - new Date(a.admissionDate));
    res.json(members);
  } catch (error) {
    console.error("Error fetching members:", error);
    res.status(500).json({ error: "Failed to fetch members" });
  }
});

// POST add member
router.post("/", upload.single("photo"), async (req, res) => {
  try {
    const { name, phone, monthlyFee, plan, status } = req.body;

    if (!name || !phone || !monthlyFee) {
      return res.status(400).json({ error: "Name, phone, and monthly fee are required." });
    }

    const members = await db.getMembers();
    const gymId = `GYM${1000 + members.length + 1}`;
    
    const newMember = {
      _id: Date.now().toString(),
      gymId,
      name,
      phone,
      monthlyFee: Number(monthlyFee),
      plan: plan || "1 Month",
      status: status || "Active",
      photo: req.file ? req.file.filename : "",
      lastPaidMonth: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }),
      admissionDate: new Date().toISOString()
    };

    await db.saveMember(newMember);
    res.status(201).json(newMember);
  } catch (error) {
    console.error("Error adding member:", error);
    res.status(500).json({ error: "Failed to add member" });
  }
});

// PUT update member
router.put("/:id", upload.single("photo"), async (req, res) => {
  try {
    const { name, phone, monthlyFee, plan, status, lastPaidMonth } = req.body;
    const members = await db.getMembers();
    const member = members.find(m => m._id.toString() === req.params.id);

    if (!member) {
      return res.status(404).json({ error: "Member not found" });
    }

    if (name) member.name = name;
    if (phone) member.phone = phone;
    if (monthlyFee) member.monthlyFee = Number(monthlyFee);
    if (plan) member.plan = plan;
    if (status) member.status = status;
    if (lastPaidMonth) member.lastPaidMonth = lastPaidMonth;
    if (req.file) member.photo = req.file.filename;

    await db.saveMember(member);
    res.json(member);
  } catch (error) {
    console.error("Error updating member:", error);
    res.status(500).json({ error: "Failed to update member" });
  }
});

// DELETE member
router.delete("/:id", async (req, res) => {
  try {
    const members = await db.getMembers();
    const member = members.find(m => m._id.toString() === req.params.id);
    
    if (!member) {
      return res.status(404).json({ error: "Member not found" });
    }

    // Delete photo file if exists
    if (member.photo) {
      const photoPath = path.join(uploadDir, member.photo);
      if (fs.existsSync(photoPath)) {
        try {
          fs.unlinkSync(photoPath);
        } catch (e) {
          console.error("Failed to delete photo file:", e);
        }
      }
    }

    await db.deleteMember(req.params.id);
    res.json({ message: "Member deleted successfully" });
  } catch (error) {
    console.error("Error deleting member:", error);
    res.status(500).json({ error: "Failed to delete member" });
  }
});

module.exports = router;
