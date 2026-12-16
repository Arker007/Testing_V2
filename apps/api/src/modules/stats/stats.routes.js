/**
 * Stats Routes
 * Handles: /api/stats
 */
const express = require("express");
const router = express.Router();
const statsController = require("./stats.controller");
const { requireAuth } = require("../../middleware/auth");

router.get("/stats", requireAuth, (req, res, next) => statsController.getStats(req, res, next));

module.exports = router;
