const express = require("express")
const router = express.Router()
const reportsController = require("../Controllers/reports")
const auth = require("../Middleware/auth")
const admin = require("../Middleware/admin")

// Add Report (Public)
router.post('/reports', reportsController.addReport)

// OTP for Guests
router.post('/reports/send-otp', reportsController.sendReportOTP)
router.post('/reports/verify-otp', reportsController.verifyReportOTP)

// Get All Reports (Admin Only)
router.get('/reports', auth, admin, reportsController.getAllReports)

// Delete Report (Admin Only)
router.delete('/reports/:id', auth, admin, reportsController.deleteReport)

module.exports = router
