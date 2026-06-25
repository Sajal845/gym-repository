const mongoose = require("mongoose");

const memberSchema = new mongoose.Schema({
  gymId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  monthlyFee: {
    type: Number,
    required: true
  },
  plan: {
    type: String,
    default: "1 Month"
  },
  status: {
    type: String,
    enum: ["Active", "Inactive"],
    default: "Active"
  },
  photo: {
    type: String,
    default: ""
  },
  lastPaidMonth: {
    type: String,
    default: ""
  },
  admissionDate: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Member", memberSchema);
