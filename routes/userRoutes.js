const express = require("express");
const router = express.Router();

const db = require("../db");

// GET users
router.get("/", (req, res) => {
    db.query("SELECT * FROM users", (err, result) => {
        if (err) {
            return res.status(500).json(err);
        }

        res.json(result);
    });
});

// ADD user
router.post("/", (req, res) => {

    const { name, email } = req.body;

    const sql =
      "INSERT INTO users (name, email) VALUES (?, ?)";

    db.query(sql, [name, email], (err, result) => {

        if (err) {
            return res.status(500).json(err);
        }

        res.json({
            message: "User added successfully"
        });

    });

});

module.exports = router;