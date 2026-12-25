"use strict";
const Account = require("../models/Account");
const { serializeAccount } = require("../utils/serializers");
const { isObjectIdString, sendError } = require("../utils/http");

// GET /api/accounts  - only the authenticated user's accounts
async function list(req, res) {
  const accounts = await Account.find({ userId: req.user.id }).sort({ createdAt: 1 }).lean();
  res.json(accounts.map(serializeAccount));
}

// GET /api/accounts/:id - 404 (not 403) for other users' accounts so existence is not revealed
async function getById(req, res) {
  const { id } = req.params;
  if (!isObjectIdString(id)) return sendError(res, 404, "Account not found", "not_found");
  const account = await Account.findOne({ _id: id, userId: req.user.id }).lean();
  if (!account) return sendError(res, 404, "Account not found", "not_found");
  res.json(serializeAccount(account));
}

// POST /api/accounts - Create a new account
async function create(req, res) {
  try {
    const { accountType } = req.body || {};

    const allowedTypes = [
      "savings",
      "current",
      "salary",
      "fixed_deposit"
    ];

    if (!allowedTypes.includes(accountType)) {
      return res.status(400).json({
        message: "Invalid account type."
      });
    }

    // Generate a fictional account number for this demo app
    const crypto = require("crypto");
    const accountNumber = String(
      crypto.randomInt(100000000000, 999999999999)
    );

    const account = await Account.create({
      userId: req.user.id,
      accountType,
      accountNumber,
      balance: 0,
      available: 0,
      currency: "INR",
      status: "active"
    });

    return res.status(201).json({
      message: "Account created successfully.",
      account: serializeAccount(account)
    });

  } catch (error) {
    console.error("Create account error:", error.message);

    return res.status(500).json({
      message: "Could not create account."
    });
  }
}
module.exports = { list, getById, create };