const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
  memberId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Member",
    required: true
  },
  memberName: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ["Paid", "Pending"],
    default: "Paid"
  },
  paymentMethod: {
    type: String,
    enum: ["Cash", "UPI", "Card"],
    default: "Cash"
  }
});

module.exports = mongoose.model("Payment", paymentSchema);
