const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db");

const JWT_SECRET = process.env.JWT_SECRET || "gymAuthSecretKey123!_@";

// POST register admin user
router.post("/register", async (req, res) => {
  try {
    const { username, email, password, role, avatar } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: "Username, email, and password are required." });
    }

    const users = await db.getUsers();
    
    // Check if username or email already exists
    const exists = users.some(
      u => u.username.toLowerCase() === username.toLowerCase() || u.email.toLowerCase() === email.toLowerCase()
    );

    if (exists) {
      return res.status(400).json({ error: "Username or email is already registered." });
    }

    // Hash the password securely
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      _id: Date.now().toString(),
      username,
      email,
      password: hashedPassword,
      role: role || "Administrator",
      avatar: avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop",
      createdAt: new Date().toISOString()
    };

    await db.saveUser(newUser);

    // Sign JWT token
    const token = jwt.sign(
      { id: newUser._id, username: newUser.username, role: newUser.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Return user details without password
    const userResponse = { ...newUser };
    delete userResponse.password;

    res.status(201).json({ user: userResponse, token });
  } catch (error) {
    console.error("Error in registration:", error);
    res.status(500).json({ error: "Failed to register admin account." });
  }
});

// POST login admin user
router.post("/login", async (req, res) => {
  try {
    const { usernameOrEmail, password } = req.body;

    if (!usernameOrEmail || !password) {
      return res.status(400).json({ error: "Username/Email and password are required." });
    }

    const users = await db.getUsers();
    
    // Find user by username or email
    const user = users.find(
      u => u.username.toLowerCase() === usernameOrEmail.toLowerCase() || u.email.toLowerCase() === usernameOrEmail.toLowerCase()
    );

    if (!user) {
      return res.status(401).json({ error: "Invalid username or password." });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid username or password." });
    }

    // Sign JWT token
    const token = jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Return user details without password
    const userResponse = { ...user };
    delete userResponse.password;

    res.json({ user: userResponse, token });
  } catch (error) {
    console.error("Error in login:", error);
    res.status(500).json({ error: "Failed to authenticate." });
  }
});

// GET validate session and get current profile
router.get("/me", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Access denied. No session token provided." });
    }

    const token = authHeader.split(" ")[1];
    
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const users = await db.getUsers();
      const user = users.find(u => u._id.toString() === decoded.id.toString());

      if (!user) {
        return res.status(404).json({ error: "User profile not found." });
      }

      const userResponse = { ...user };
      delete userResponse.password;

      res.json(userResponse);
    } catch (e) {
      return res.status(401).json({ error: "Session expired or invalid token." });
    }
  } catch (error) {
    console.error("Error in session validation:", error);
    res.status(500).json({ error: "Failed to validate session." });
  }
});

// PUT update admin user profile
router.put("/update", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Access denied. No session token provided." });
    }

    const token = authHeader.split(" ")[1];
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (e) {
      return res.status(401).json({ error: "Session expired or invalid token." });
    }

    const { username, role, avatar, password } = req.body;
    const users = await db.getUsers();
    
    // Find user record in array or Mongo
    const userIndex = users.findIndex(u => u._id.toString() === decoded.id.toString());
    if (userIndex === -1) {
      return res.status(404).json({ error: "User profile not found." });
    }

    const user = users[userIndex];

    // If username is changing, ensure it's unique
    if (username && username.toLowerCase() !== user.username.toLowerCase()) {
      const exists = users.some(u => u.username.toLowerCase() === username.toLowerCase() && u._id.toString() !== user._id.toString());
      if (exists) {
        return res.status(400).json({ error: "Username is already taken by another account." });
      }
      user.username = username;
    }

    if (role) user.role = role;
    if (avatar !== undefined) user.avatar = avatar;

    // Hash the password if changed and not the bullets placeholder
    if (password && password !== "••••••••" && password.trim() !== "") {
      user.password = await bcrypt.hash(password, 10);
    }

    await db.saveUser(user);

    // Sign new JWT token since user info changed
    const newToken = jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    const userResponse = { ...user };
    delete userResponse.password;

    res.json({ user: userResponse, token: newToken });
  } catch (error) {
    console.error("Error updating admin profile:", error);
    res.status(500).json({ error: "Failed to update profile settings." });
  }
});

module.exports = router;
