const express = require("express");
const router = express.Router();

const { requireAuth } = require("../middleware/auth");

// Demo payout status
router.use(requireAuth);

router.get("/status", (req, res) => {
  res.status(200).json({
    success: true,
    mode: "DEMO",
    provider: "FINOVA Demo Payout System",
    message: "Demo payout system is active. No real money is transferred.",
    statuses: ["created", "pending", "processing", "processed", "failed"],
  });
});

module.exports = router;