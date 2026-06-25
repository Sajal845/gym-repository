const db = require("./db");

const seedData = async () => {
  try {
    console.log("Initializing database connection for seeding...");
    await db.connect();
    
    console.log("Clearing old collections...");
    await db.clearAll();

    console.log("Seeding members...");
    const membersData = [
      { _id: "m1", gymId: "GYM1001", name: "John Doe", phone: "9876543210", monthlyFee: 1500, plan: "1 Month", status: "Active", lastPaidMonth: "May 2024", admissionDate: new Date("2024-01-10T10:00:00Z").toISOString() },
      { _id: "m2", gymId: "GYM1002", name: "Rahul Sharma", phone: "9876543211", monthlyFee: 1200, plan: "3 Months", status: "Active", lastPaidMonth: "May 2024", admissionDate: new Date("2024-02-15T10:00:00Z").toISOString() },
      { _id: "m3", gymId: "GYM1003", name: "Aman Verma", phone: "9876543212", monthlyFee: 1800, plan: "1 Month", status: "Active", lastPaidMonth: "April 2024", admissionDate: new Date("2024-03-20T10:00:00Z").toISOString() },
      { _id: "m4", gymId: "GYM1004", name: "Vikas Singh", phone: "9876543213", monthlyFee: 1200, plan: "6 Months", status: "Active", lastPaidMonth: "May 2024", admissionDate: new Date("2024-04-05T10:00:00Z").toISOString() },
      { _id: "m5", gymId: "GYM1005", name: "Rohit Kumar", phone: "9876543214", monthlyFee: 1500, plan: "1 Month", status: "Active", lastPaidMonth: "May 2024", admissionDate: new Date("2024-04-12T10:00:00Z").toISOString() }
    ];

    for (const m of membersData) {
      await db.saveMember(m);
    }
    console.log(`Seeded ${membersData.length} members.`);

    console.log("Seeding payments history...");
    const paymentsData = [
      {
        _id: "p1",
        memberId: "m1",
        memberName: "John Doe",
        amount: 1500,
        date: new Date("2024-05-01T10:00:00Z").toISOString(),
        status: "Paid",
        paymentMethod: "Cash"
      },
      {
        _id: "p2",
        memberId: "m2",
        memberName: "Rahul Sharma",
        amount: 1200,
        date: new Date("2024-05-01T10:00:00Z").toISOString(),
        status: "Paid",
        paymentMethod: "UPI"
      },
      {
        _id: "p3",
        memberId: "m3",
        memberName: "Aman Verma",
        amount: 1800,
        date: new Date("2024-04-30T10:00:00Z").toISOString(),
        status: "Paid",
        paymentMethod: "Card"
      }
    ];

    // Seed historical payments for 6-month area chart
    const monthsOffset = [5, 4, 3, 2, 1, 0];
    const baseAmounts = [9000, 13000, 10000, 14000, 19000, 23000];

    for (let i = 0; i < monthsOffset.length; i++) {
      const offset = monthsOffset[i];
      const targetDate = new Date();
      targetDate.setMonth(targetDate.getMonth() - offset);
      
      const paymentDate1 = new Date(targetDate);
      paymentDate1.setDate(5);
      
      const paymentDate2 = new Date(targetDate);
      paymentDate2.setDate(15);

      const payment1 = {
        _id: `hist-p1-${i}`,
        memberId: "m4",
        memberName: "Vikas Singh",
        amount: Math.round(baseAmounts[i] * 0.4),
        date: paymentDate1.toISOString(),
        status: "Paid",
        paymentMethod: "UPI"
      };

      const payment2 = {
        _id: `hist-p2-${i}`,
        memberId: "m5",
        memberName: "Rohit Kumar",
        amount: Math.round(baseAmounts[i] * 0.6),
        date: paymentDate2.toISOString(),
        status: "Paid",
        paymentMethod: "Cash"
      };

      await db.savePayment(payment1);
      await db.savePayment(payment2);
    }

    for (const p of paymentsData) {
      await db.savePayment(p);
    }
    console.log("Seeded payments.");

    console.log("Seeding today's attendance...");
    const today = new Date();
    const dateStr = today.toISOString().split("T")[0] + "T00:00:00.000Z";

    const attendanceData = [
      { _id: `m1-${dateStr}`, memberId: "m1", memberName: "John Doe", date: dateStr, status: "Present" },
      { _id: `m2-${dateStr}`, memberId: "m2", memberName: "Rahul Sharma", date: dateStr, status: "Present" },
      { _id: `m3-${dateStr}`, memberId: "m3", memberName: "Aman Verma", date: dateStr, status: "Absent" },
      { _id: `m4-${dateStr}`, memberId: "m4", memberName: "Vikas Singh", date: dateStr, status: "Present" },
      { _id: `m5-${dateStr}`, memberId: "m5", memberName: "Rohit Kumar", date: dateStr, status: "Present" }
    ];

    await db.saveBulkAttendance(attendanceData, dateStr);
    console.log("Seeded attendance.");

    console.log("Database seeded successfully! 🎉");
    process.exit(0);
  } catch (error) {
    console.error("Seeding error:", error);
    process.exit(1);
  }
};

seedData();
