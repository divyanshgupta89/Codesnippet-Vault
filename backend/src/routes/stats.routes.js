const express = require("express");
const protect = require("../middleware/auth.middleware");
const { getStats } = require("../controllers/stats.controller");

const router = express.Router();

router.get("/", protect, getStats);

module.exports = router;
