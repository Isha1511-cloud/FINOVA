
const mongoose = require("mongoose");

const externalTransferSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    beneficiaryName: {
      type: String,
      required: true,
      trim: true,
    },
    maskedAccountNumber: {
        type: String,
        required: true,
    },
    ifsc: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    currency: {
      type: String,
      default: "INR",
    },
    provider: {
      type: String,
      default: "razorpayx",
    },
    providerPayoutId: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ["created", "pending", "processing", "processed", "failed"],
      default: "created",
    },
    statusHistory: [
  {
    status: {
      type: String,
      enum: ["created", "pending", "processing", "processed", "failed"],
      required: true,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
],
  },
  { timestamps: true }
);

module.exports = mongoose.model("ExternalTransfer", externalTransferSchema);
