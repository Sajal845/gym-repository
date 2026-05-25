const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// MongoDB Connection
mongoose.connect("mongodb://127.0.0.1:27017/gymDB")
.then(() => {
    console.log("MongoDB Connected");
})
.catch((err) => {
    console.log("MongoDB Error:", err);
});

// Schema
const memberSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },

    phone: {
        type: String,
        required: true,
    },

    admissionDate: {
        type: Date,
        default: Date.now,
    },

    monthlyFee: {
        type: Number,
        required: true,
    },

    lastPaidMonth: {
        type: String,
        required: true,
    },

    photo: {
        type: String,
        default: "",
    },
});

// Model
const Member = mongoose.model("Member", memberSchema);

// Multer Storage
const storage = multer.diskStorage({

    destination: function (req, file, cb) {
        cb(null, "uploads/");
    },

    filename: function (req, file, cb) {
        cb(null, Date.now() + "-" + file.originalname);
    },

});

const upload = multer({ storage });

// Default Route
app.get("/", (req, res) => {
    res.send("Gym Management Backend Running");
});

// Add Member
app.post("/add", upload.single("photo"), async (req, res) => {

    try {

        const member = new Member({
            name: req.body.name,
            phone: req.body.phone,
            monthlyFee: req.body.monthlyFee,
            lastPaidMonth: req.body.lastPaidMonth,
            photo: req.file ? req.file.filename : "",
        });

        await member.save();

        res.status(201).json({
            success: true,
            message: "Member Added Successfully",
            member,
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Error Adding Member",
        });
    }
});

// Get All Members
app.get("/members", async (req, res) => {

    try {

        const members = await Member.find();

        res.json(members);

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Error Fetching Members",
        });
    }
});

// Update Member
app.put("/update/:id", async (req, res) => {

    try {

        await Member.findByIdAndUpdate(req.params.id, {
            monthlyFee: req.body.monthlyFee,
            lastPaidMonth: req.body.lastPaidMonth,
        });

        res.json({
            success: true,
            message: "Member Updated Successfully",
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Update Failed",
        });
    }
});

// Delete Member
app.delete("/delete/:id", async (req, res) => {

    try {

        await Member.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: "Member Deleted Successfully",
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Delete Failed",
        });
    }
});

// Start Server
app.listen(5000, () => {
    console.log("Server running on port 5000");
});