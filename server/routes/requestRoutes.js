const express = require("express");
const {
  getRequests,
  getRequestById,
  createRequest,
  updateRequest,
  offerHelp,
  acceptHelper,
  resolveRequest,
} = require("../controllers/requestController");

const router = express.Router();

router.get("/", getRequests);
router.get("/:id", getRequestById);
router.post("/", createRequest);
router.put("/:id", updateRequest);
router.post("/:id/help", offerHelp);
router.put("/:id/accept", acceptHelper);
router.put("/:id/resolve", resolveRequest);

module.exports = router;
