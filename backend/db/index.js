const mongoose = require("mongoose");
const jsonDb = require("./jsonDb");
const Member = require("../models/member");
const Payment = require("../models/payment");
const Attendance = require("../models/attendance");
const User = require("../models/user");

let useMongo = false;

const connectDb = async () => {
  const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/gymDB";
  console.log("Database: Attempting to connect to MongoDB...");
  
  try {
    // Attempt connection with a short 3-second timeout
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 3000
    });
    useMongo = true;
    console.log("✅ MongoDB Connected Successfully (Mongoose Mode Active)");
  } catch (error) {
    console.warn("⚠️ MongoDB Connection Failed. Falling back to local JSON File Database.");
    console.log("📂 File DB Path: backend/data/db.json");
    useMongo = false;
  }
};

const db = {
  connect: connectDb,
  isMongoActive: () => useMongo,

  // MEMBERS
  getMembers: async () => {
    if (useMongo) {
      const list = await Member.find().lean();
      return list;
    }
    return jsonDb.getMembers();
  },
  
  saveMember: async (memberData) => {
    if (useMongo) {
      // Ensure we have a string ID if it doesn't exist
      const id = memberData._id || new mongoose.Types.ObjectId().toString();
      
      const updatePayload = { ...memberData };
      delete updatePayload._id; // Remove _id from update payload for mongo compatibility

      const result = await Member.findOneAndUpdate(
        { $or: [{ _id: id }, { gymId: memberData.gymId }] },
        { $set: updatePayload },
        { upsert: true, new: true, lean: true }
      );
      return result;
    }
    return jsonDb.saveMember(memberData);
  },

  deleteMember: async (id) => {
    if (useMongo) {
      await Member.findByIdAndDelete(id);
      await Payment.deleteMany({ memberId: id });
      await Attendance.deleteMany({ memberId: id });
      return;
    }
    return jsonDb.deleteMember(id);
  },

  // PAYMENTS
  getPayments: async () => {
    if (useMongo) {
      return await Payment.find().lean();
    }
    return jsonDb.getPayments();
  },

  savePayment: async (paymentData) => {
    if (useMongo) {
      const id = paymentData._id || new mongoose.Types.ObjectId().toString();
      const updatePayload = { ...paymentData };
      delete updatePayload._id;

      const result = await Payment.findByIdAndUpdate(
        id,
        { $set: updatePayload },
        { upsert: true, new: true, lean: true }
      );
      return result;
    }
    return jsonDb.savePayment(paymentData);
  },

  // USERS
  getUsers: async () => {
    if (useMongo) {
      return await User.find().lean();
    }
    return jsonDb.getUsers();
  },

  saveUser: async (userData) => {
    if (useMongo) {
      const id = userData._id || new mongoose.Types.ObjectId().toString();
      const updatePayload = { ...userData };
      delete updatePayload._id;

      const result = await User.findByIdAndUpdate(
        id,
        { $set: updatePayload },
        { upsert: true, new: true, lean: true }
      );
      return result;
    }
    return jsonDb.saveUser(userData);
  },

  // ATTENDANCE
  getAttendance: async () => {
    if (useMongo) {
      return await Attendance.find().lean();
    }
    return jsonDb.getAttendance();
  },

  saveAttendance: async (recordData) => {
    if (useMongo) {
      const result = await Attendance.findOneAndUpdate(
        { memberId: recordData.memberId, date: new Date(recordData.date) },
        { $set: { memberName: recordData.memberName, status: recordData.status } },
        { upsert: true, new: true, lean: true }
      );
      return result;
    }
    return jsonDb.saveAttendance(recordData);
  },

  saveBulkAttendance: async (records, dateStr) => {
    if (useMongo) {
      const targetDate = new Date(dateStr);
      const startOfDay = new Date(targetDate.setHours(0,0,0,0));
      const endOfDay = new Date(targetDate.setHours(23,59,59,999));

      // Remove existing records for this day
      await Attendance.deleteMany({
        date: { $gte: startOfDay, $lte: endOfDay }
      });

      // Insert new records
      const mongoRecords = records.map(r => ({
        memberId: r.memberId,
        memberName: r.memberName,
        status: r.status,
        date: startOfToday(dateStr)
      }));

      if (mongoRecords.length > 0) {
        await Attendance.insertMany(mongoRecords);
      }
      return;
    }
    return jsonDb.saveBulkAttendance(records, dateStr);
  },

  clearAll: async () => {
    if (useMongo) {
      await Member.deleteMany({});
      await Payment.deleteMany({});
      await Attendance.deleteMany({});
      await User.deleteMany({});
      return;
    }
    jsonDb.clearAll();
  }
};

// Helper for start of day
function startOfToday(dateStr) {
  const d = new Date(dateStr);
  d.setHours(0,0,0,0);
  return d;
}

module.exports = db;
