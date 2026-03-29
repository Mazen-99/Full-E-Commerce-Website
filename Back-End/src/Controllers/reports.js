const reportSchema = require("../Schemas/reports")
const nodemailer = require("nodemailer")

// Email Transporter (same as users)
const transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
})

// Add New Report (From Contact Page)
exports.addReport = async (req, res) => {
    try {
        const { name, email, message } = req.body
        const report = await reportSchema.create({ name, email, message, isVerified: true }) // Directly verified if no OTP flow
        res.status(201).json({ Report: report, Message: "Report Sent Successfully" })
    } catch (err) {
        res.status(400).json({ Message: "Error Sending Report", Error: err })
    }
}

// Send OTP for Contact Report (Guest Users)
exports.sendReportOTP = async (req, res) => {
    try {
        const { email, name, message } = req.body
        if (!email || !message) return res.status(400).json({ Message: "Email and Message are required" })

        const otpCode = Math.floor(100000 + Math.random() * 900000).toString()
        
        // Create Report with pending verification and the message content
        await reportSchema.create({ name, email, message, verificationCode: otpCode, isVerified: false })

        await transporter.sendMail({
            from: `"Mazen Store Support" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: "Your Contact Verification Code",
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px; text-align: center;">
                    <h2 style="color: #333;">Verify Your Message</h2>
                    <p>Hello ${name || 'Valued Customer'},</p>
                    <p>To ensure your message reaches our team, please verify your email using this code:</p>
                    <div style="margin: 30px 0;">
                        <span style="font-size: 32px; font-weight: bold; color: #DB4444; letter-spacing: 5px; background: #f9f9f9; padding: 10px 20px; border-radius: 5px; border: 1px dashed #DB4444;">
                            ${otpCode}
                        </span>
                    </div>
                    <p>This code will expire in 10 minutes.</p>
                </div>
            `
        })

        res.json({ Message: "Verification code sent to your email!" })
    } catch (err) {
        res.status(500).json({ Message: "Failed to send email", Error: err.message })
    }
}

// Verify OTP for Contact Report
exports.verifyReportOTP = async (req, res) => {
    try {
        const { email, code } = req.body
        
        // Find the most recent unverified report for this email and code
        const report = await reportSchema.findOne({ email, verificationCode: code, isVerified: false }).sort({ date: -1 })

        if (!report) {
            return res.status(400).json({ Message: "Invalid or expired verification code" })
        }

        report.isVerified = true
        report.verificationCode = undefined
        await report.save()

        res.json({ Message: "Email verified & Message sent successfully!" })
    } catch (err) {
        res.status(400).json({ Message: "Verification Failed", Error: err.message })
    }
}

// Get All Reports (For Admin Dashboard)
exports.getAllReports = async (req, res) => {
    try {
        // Only return verified reports
        const reports = await reportSchema.find({ isVerified: true }).sort({ date: -1 })
        res.status(200).json({ Reports: reports, Message: "Reports Found Successfully" })
    } catch (err) {
        res.status(400).json({ Message: "Error Getting Reports", Error: err })
    }
}

// Delete Report
exports.deleteReport = async (req, res) => {
    try {
        await reportSchema.findByIdAndDelete(req.params.id)
        res.status(200).json({ Message: "Report Deleted Successfully" })
    } catch (err) {
        res.status(400).json({ Message: "Error Deleting Report", Error: err })
    }
}
