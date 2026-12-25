
const express = require("express");
const router = express.Router();

const {
  createTransfer,
  getTransfers,
  updateTransferStatus,
} = require("../controllers/externalTransferController");
const { requireAuth } = require("../middleware/auth");

router.use(requireAuth);

router.post("/", createTransfer);
router.get("/", getTransfers);
router.patch("/:id/status", updateTransferStatus);

module.exports = router;
