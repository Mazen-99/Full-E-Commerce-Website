const express = require('express')
const router = express.Router()
const statsController = require("../Controllers/stats")
const auth = require("../Middleware/auth")
const admin = require("../Middleware/admin")

// Get Dashboard Statistics (Admin Only)
router.get('/stats', auth, admin, statsController.getDashboardStats)

module.exports = router
