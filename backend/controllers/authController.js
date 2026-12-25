"use strict";

const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


function generateToken(user) {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing from .env");
  return jwt.sign({ id: user._id, email: user.email, role: user.role || "customer" }, process.env.JWT_SECRET, { expiresIn: "1d" });
}

function safeUser(user) {
  return { id: user._id, name: user.name, email: user.email, mobile: user.mobile, role: user.role, status: user.status, createdAt: user.createdAt };
}



// Register a new user and save the data in MongoDB.

async function register(req, res) {
  try {
    const { name, email, password, mobile } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Enter a valid email address."
      });
    }

    if (name.trim().length < 2 || password.length < 8) {
      return res.status(400).json({
        message: "Name must have at least 2 characters and password at least 8."
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      mobile: mobile || null
    });

    return res.status(201).json({
      ok: true,
      message: "Registration successful.",
      user: safeUser(user)
    });

  } catch (error) {
    console.error("Registration error:", error.message);

    return res.status(500).json({
      message: "Registration failed."
    });
  }
}


async function login(req, res) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password || typeof email !== "string" || typeof password !== "string") return res.status(400).json({ message: "Email and password are required.", code: "validation" });
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    if (!user) return res.status(401).json({ message: "Invalid email or password.", code: "unauthorized" });
    if (user.status === "blocked") return res.status(403).json({ message: "Your account is blocked.", code: "account_blocked" });
    if (!(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: "Invalid email or password.", code: "unauthorized" });
    const token = generateToken(user);
    return res.json({ ok: true, message: "Login successful.", token, user: safeUser(user) });
  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({ message: "Login failed.", code: "server_error" });
  }
}

async function me(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(401).json({ message: "Invalid or expired token.", code: "unauthorized" });
  return res.json({ ok: true, user: safeUser(user) });
}

async function resetPassword(req, res) {
  return res.status(501).json({ message: "Secure password reset service is not configured yet.", code: "not_configured" });
}

module.exports = { me, login, register, resetPassword };
