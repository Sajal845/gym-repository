const fs = require("fs");
const path = require("path");

const dbDir = path.join(__dirname, "../data");
const dbPath = path.join(dbDir, "db.json");

// Ensure data directory exists
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Initial structure
const getInitialData = () => ({
  members: [],
  payments: [],
  attendance: [],
  users: []
});

const readDb = () => {
  if (!fs.existsSync(dbPath)) {
    const initial = getInitialData();
    fs.writeFileSync(dbPath, JSON.stringify(initial, null, 2));
    return initial;
  }
  try {
    const data = fs.readFileSync(dbPath, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading JSON database, resetting...", error);
    const initial = getInitialData();
    fs.writeFileSync(dbPath, JSON.stringify(initial, null, 2));
    return initial;
  }
};

const writeDb = (data) => {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Error writing to JSON database:", error);
  }
};

// Database operations helper
const db = {
  // Members operations
  getMembers: () => readDb().members,
  saveMember: (member) => {
    const data = readDb();
    const index = data.members.findIndex(m => m._id === member._id);
    if (index >= 0) {
      data.members[index] = member;
    } else {
      data.members.push(member);
    }
    writeDb(data);
    return member;
  },
  deleteMember: (id) => {
    const data = readDb();
    data.members = data.members.filter(m => m._id !== id);
    // Also delete associated payments and attendance
    data.payments = data.payments.filter(p => p.memberId !== id);
    data.attendance = data.attendance.filter(a => a.memberId !== id);
    writeDb(data);
  },
  
  // Payments operations
  getPayments: () => readDb().payments,
  savePayment: (payment) => {
    const data = readDb();
    const index = data.payments.findIndex(p => p._id === payment._id);
    if (index >= 0) {
      data.payments[index] = payment;
    } else {
      data.payments.push(payment);
    }
    writeDb(data);
    return payment;
  },
  
  // Users operations
  getUsers: () => {
    const data = readDb();
    return data.users || [];
  },
  saveUser: (user) => {
    const data = readDb();
    if (!data.users) data.users = [];
    const index = data.users.findIndex(u => u._id === user._id || u.username === user.username);
    if (index >= 0) {
      data.users[index] = { ...data.users[index], ...user };
    } else {
      data.users.push(user);
    }
    writeDb(data);
    return user;
  },

  // Attendance operations
  getAttendance: () => readDb().attendance,
  saveAttendance: (record) => {
    const data = readDb();
    const index = data.attendance.findIndex(a => a.memberId === record.memberId && a.date === record.date);
    if (index >= 0) {
      data.attendance[index] = record;
    } else {
      data.attendance.push(record);
    }
    writeDb(data);
    return record;
  },
  saveBulkAttendance: (records, dateStr) => {
    const data = readDb();
    // Filter out existing records for this date
    data.attendance = data.attendance.filter(a => a.date !== dateStr);
    // Add new ones
    data.attendance.push(...records);
    writeDb(data);
  },

  // Reset database for seeding
  clearAll: () => {
    writeDb(getInitialData());
  }
};

module.exports = db;
