const express = require("express");
const { categorize, improve, match } = require("../controllers/aiController");

const router = express.Router();

router.post("/categorize", categorize);
router.post("/improve-request", improve);
router.post("/match", match);

module.exports = router;
