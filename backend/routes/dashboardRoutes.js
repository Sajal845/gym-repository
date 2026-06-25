const express = require("express");
const router = express.Router();
const db = require("../db");

router.get("/stats", async (req, res) => {
  try {
    const members = await db.getMembers();
    const payments = await db.getPayments();
    const attendance = await db.getAttendance();

    // 1. Total Members
    const totalMembers = members.length;
    const activeMembers = members.filter(m => m.status === "Active").length;

    // 2. Revenue (Sum of all paid payments)
    const paidPayments = payments.filter(p => p.status === "Paid");
    const totalRevenue = paidPayments.reduce((acc, curr) => acc + curr.amount, 0);

    // 3. Pending Payments count
    const pendingFeesCount = payments.filter(p => p.status === "Pending").length;

    // 4. Today's Attendance stats
    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];
    
    const todayAttendance = attendance.filter(a => a.date.split("T")[0] === todayStr);

    let attendancePercentage = 85; // Default fallback if no records today
    let presentCount = 0;
    let absentCount = 0;
    
    if (todayAttendance.length > 0) {
      presentCount = todayAttendance.filter(r => r.status === "Present").length;
      absentCount = todayAttendance.filter(r => r.status === "Absent").length;
      attendancePercentage = Math.round((presentCount / todayAttendance.length) * 100);
    } else {
      presentCount = activeMembers;
      absentCount = 0;
      attendancePercentage = activeMembers > 0 ? 100 : 0;
    }

    // 5. Recent Members (5 items)
    // Sort by admissionDate descending
    const sortedMembers = [...members].sort((a, b) => new Date(b.admissionDate) - new Date(a.admissionDate));
    const recentMembers = sortedMembers.slice(0, 5);

    // 6. Recent Payments (5 items)
    // Sort by date descending
    const sortedPayments = [...payments].sort((a, b) => new Date(b.date) - new Date(a.date));
    const recentPayments = sortedPayments.slice(0, 5);

    // 7. Revenue Overview (Area Chart Data for the last 6 months)
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const chartData = [];
    
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const year = d.getFullYear();
      const monthIndex = d.getMonth();
      const monthName = months[monthIndex];

      // Filter payments for this month & year
      const monthPayments = paidPayments.filter(p => {
        const pDate = new Date(p.date);
        return pDate.getFullYear() === year && pDate.getMonth() === monthIndex;
      });
      
      const revenue = monthPayments.reduce((sum, p) => sum + p.amount, 0);
      chartData.push({
        name: monthName,
        revenue: revenue || 0
      });
    }

    res.json({
      totalMembers,
      activeMembers,
      totalRevenue,
      pendingFeesCount,
      attendance: {
        percentage: attendancePercentage,
        present: presentCount,
        absent: absentCount,
        total: todayAttendance.length || activeMembers
      },
      recentMembers,
      recentPayments,
      revenueOverview: chartData
    });

  } catch (error) {
    console.error("Error gathering dashboard stats:", error);
    res.status(500).json({ error: "Failed to gather dashboard statistics" });
  }
});

module.exports = router;
