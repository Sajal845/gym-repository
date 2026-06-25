const express = require("express");
const router = express.Router();
const db = require("../db");

// GET attendance by date
router.get("/", async (req, res) => {
  try {
    const { date } = req.query;
    const allAttendance = await db.getAttendance();

    if (date) {
      const searchDateStr = new Date(date).toISOString().split("T")[0];
      const records = allAttendance.filter(a => a.date.split("T")[0] === searchDateStr);
      return res.json(records);
    }

    res.json(allAttendance);
  } catch (error) {
    console.error("Error fetching attendance:", error);
    res.status(500).json({ error: "Failed to fetch attendance" });
  }
});

// POST mark or toggle attendance
router.post("/", async (req, res) => {
  try {
    const { memberId, status, date } = req.body;

    if (!memberId || !status) {
      return res.status(400).json({ error: "Member ID and status are required." });
    }

    const members = await db.getMembers();
    const member = members.find(m => m._id.toString() === memberId);
    if (!member) {
      return res.status(404).json({ error: "Member not found." });
    }

    const inputDate = date ? new Date(date) : new Date();
    const dateStr = inputDate.toISOString().split("T")[0] + "T00:00:00.000Z";

    const record = {
      _id: `${memberId}-${dateStr}`,
      memberId,
      memberName: member.name,
      date: dateStr,
      status: status
    };

    await db.saveAttendance(record);
    res.status(200).json(record);
  } catch (error) {
    console.error("Error marking attendance:", error);
    res.status(500).json({ error: "Failed to mark attendance" });
  }
});

// POST bulk mark attendance for a date
router.post("/bulk", async (req, res) => {
  try {
    const { records, date } = req.body;
    if (!records || !Array.isArray(records)) {
      return res.status(400).json({ error: "Invalid data format. Expected an array of records." });
    }

    const inputDate = date ? new Date(date) : new Date();
    const dateStr = inputDate.toISOString().split("T")[0] + "T00:00:00.000Z";

    const members = await db.getMembers();
    const validRecords = records.filter(rec => 
      rec.memberId && 
      rec.memberId !== "memberId" && 
      members.some(m => m._id.toString() === rec.memberId.toString())
    );

    const formattedRecords = validRecords.map(rec => {
      const member = members.find(m => m._id.toString() === rec.memberId);
      return {
        _id: `${rec.memberId}-${dateStr}`,
        memberId: rec.memberId,
        memberName: member.name,
        date: dateStr,
        status: rec.status
      };
    });

    await db.saveBulkAttendance(formattedRecords, dateStr);
    res.json({ success: true, message: "Attendance records updated successfully" });
  } catch (error) {
    console.error("Error in bulk attendance update:", error);
    res.status(500).json({ error: "Failed to perform bulk attendance update" });
  }
});

module.exports = router;
