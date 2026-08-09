const express = require("express");
const { getUser, updateUser, getDashboard, listHelpers } = require("../controllers/userController");

const router = express.Router();

router.get("/", listHelpers);
router.get("/:id", getUser);
router.put("/:id", updateUser);
router.get("/:id/dashboard", getDashboard);

module.exports = router;
