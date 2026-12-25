"use strict";

const mongoose = require("mongoose");

const pendingRegistrationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true }, // already bcrypt-hashed before storing
  mobile: { type: String, default: null, trim: true },
  otpHash: { type: String, required: true, select: false },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
  attempts: { type: Number, default: 0 },
  lastSentAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.models.PendingRegistration || mongoose.model("PendingRegistration", pendingRegistrationSchema);
