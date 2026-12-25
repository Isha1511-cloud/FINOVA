
const ExternalTransfer = require("../models/ExternalTransfer");

async function createTransfer(req, res) {
  try {
    const {
      beneficiaryName,
      accountNumber,
      ifsc,
      amount,
    } = req.body;

    if (!beneficiaryName || !accountNumber || !ifsc || !amount) {
      return res.status(400).json({
        success: false,
        message: "All beneficiary and transfer details are required.",
      });
    }

    if (!/^\d{9,18}$/.test(String(accountNumber))) {
      return res.status(400).json({
        success: false,
        message: "Invalid bank account number.",
      });
    }

    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc.toUpperCase())) {
      return res.status(400).json({
        success: false,
        message: "Invalid IFSC code.",
      });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) < 1) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid transfer amount.",
      });
    }

        const transfer = await ExternalTransfer.create({
    userId: req.user.id,
    beneficiaryName,
    maskedAccountNumber: `****${String(accountNumber).slice(-4)}`,
    ifsc: ifsc.toUpperCase(),
    amount: Number(amount),
    status: "created",
statusHistory: [
  {
    status: "created",
    updatedAt: new Date(),
  },
],
    });

    return res.status(201).json({
      success: true,
      message: "Transfer request saved. No money has been transferred yet.",
      transfer,
    });
  } catch (error) {
    console.error("External transfer error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to create transfer request.",
    });
  }
}

async function getTransfers(req, res) {
  try {
   const transfers = await ExternalTransfer.find({
  userId: req.user.id,
})
  .select(
    "beneficiaryName maskedAccountNumber ifsc amount currency status statusHistory createdAt"
  )
  .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: transfers.length,
      transfers,
    });
  } catch (error) {
    console.error("Transfer history error:", error.message);

    console.error("Status update error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch transfer history.",
    });
  }
}


async function updateTransferStatus(req, res) {
  try {
    const allowedStatuses = [
      "created",
      "pending",
      "processing",
      "processed",
      "failed",
    ];

    const { status } = req.body;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid demo transfer status.",
      });
    }

    const transfer = await ExternalTransfer.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!transfer) {
      return res.status(404).json({
        success: false,
        message: "Transfer not found.",
      });
    }

    if (transfer.status !== status) {
      transfer.status = status;

      transfer.statusHistory.push({
        status: status,
        updatedAt: new Date(),
      });

      await transfer.save();
    }

    return res.status(200).json({
      success: true,
      message: "Demo transfer status updated successfully.",
      transfer,
    });

  } catch (error) {
    console.error("Status update error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update demo transfer status.",
    });
  }
}


module.exports = {
  createTransfer,
  getTransfers,
  updateTransferStatus,
};
