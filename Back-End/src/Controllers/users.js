const userSchema = require("../Schemas/users")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const fs = require("fs")
const path = require("path")
const crypto = require("crypto")
const nodemailer = require("nodemailer")

// Email Transporter
const transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
})

// Helper function to delete avatar file
const deleteAvatar = (avatarUrl) => {
    if (!avatarUrl) return

    const avatarName = avatarUrl.split("/").pop()
    const avatarPath = path.join(process.cwd(), "uploads", "avatars", avatarName)

    if (fs.existsSync(avatarPath)) {
        fs.unlinkSync(avatarPath)
    }
}

exports.register = async (req, res) => {
    try {
        const { email } = req.body
        const existingUser = await userSchema.findOne({ email })
        if (existingUser) {
            return res.status(400).json({ Message: "Email already exists" })
        }

        let user = new userSchema(req.body)

        if (req.file) {
            user.avatar = `${req.protocol}://${req.get("host")}/uploads/avatars/${req.file.filename}`
        }
        else {
            user.avatar = null
        }

        const hashedPassword = await bcrypt.hash(user.password, 10)
        user.password = hashedPassword

        // --- EMAIL VERIFICATION SECTION ---
        // Generate 6-digit Verification Code
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString()
        user.verificationCode = otpCode
        user.isVerified = false // Initially false until verified

        let createdUser = await user.save()

        // Send Verification Email with OTP Code
        await transporter.sendMail({
            from: `"Mazen E-Commerce Store" <${process.env.EMAIL_USER}>`,
            to: user.email,
            subject: "Your Account Verification Code",
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px; text-align: center;">
                    <h2 style="color: #333;">Action Required: Verify Your Account</h2>
                    <p>Hello ${user.name},</p>
                    <p>To complete your registration, please use the following verification code:</p>
                    <div style="margin: 30px 0;">
                        <span style="font-size: 32px; font-weight: bold; color: #DB4444; letter-spacing: 5px; background: #f9f9f9; padding: 10px 20px; border-radius: 5px; border: 1px dashed #DB4444;">
                            ${otpCode}
                        </span>
                    </div>
                    <p>This code will expire shortly. If you did not request this, please ignore this email.</p>
                    <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                    <p style="color: #888; font-size: 12px;">Thank you for joining our store!</p>
                </div>
            `
        })

        res.json({ Message: "Account created! Verification code sent to your email." })
    }
    catch (err) {
        console.log(err)
        res.status(400).json({ Message: "Failed Registration", Error: err.message })
    }
}

exports.verifyOTP = async (req, res) => {
    try {
        const { email, code } = req.body
        const user = await userSchema.findOne({ email, verificationCode: code })

        if (!user) {
            return res.status(400).json({ Message: "Invalid verification code or email" })
        }

        user.isVerified = true
        user.verificationCode = undefined
        await user.save()

        res.status(200).json({ Message: "Email Verified Successfully!" })
    } catch (err) {
        res.status(400).json({ Message: "Verification Failed", Error: err.message })
    }
}

exports.login = async (req, res) => {
    try {
        let user = await userSchema.findOne({ email: req.body.email })
        if (!user) {
            return res.status(404).json({ Message: "Invalid Email or Password" })
        }

        if (!user.isVerified) {
            return res.status(401).json({ Message: "Please verify your email first before logging in." })
        }
        let passwordCheck = await user.comparePassword(req.body.password)
        if (passwordCheck === false) {
            return res.status(404).json({ Message: "Invalid Email or Password" })
        }
        const token = jwt.sign({ _id: user.id, name: user.name, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' })
        res.status(200).json({ Message: "Login Successfully", User: { name: user.name, email: user.email, avatar: user.avatar, role: user.role }, Token: token })
    }
    catch (err) {
        res.status(400).json({ Message: "User Not Found", Error: err })
    }
}

exports.getAllUsers = async (req, res) => {
    try {
        let users = await userSchema.find().select("-password")
        res.json({ Users: users })
    }
    catch (err) {
        res.status(400).json({ Message: "Users Not Found", Error: err })
    }
}

exports.profile = async (req, res) => {
    try {
        let user = await userSchema.findOne({ _id: req.user._id }).select("-password")

        if (!user) {
            res.status(404).json({ Message: "User Not Found" })
        }

        res.json({ Message: 'Done', User: user })
    }
    catch (err) {
        res.status(400).json({ Message: "Error Getting Profile!!", Error: err })
    }
}

exports.updateProfile = async (req, res) => {
    try {
        let user = await userSchema.findById(req.user._id)

        if (!user) {
            return res.status(404).json({ Message: "User not found" })
        }

        if (req.body.name) user.name = req.body.name
        if (req.body.email) user.email = req.body.email


        if (req.file) {
            user.avatar = `${req.protocol}://${req.get("host")}/uploads/avatars/${req.file.filename}`
        }

        if (req.body.avatar === null) {
            deleteAvatar(user.avatar)
            user.avatar = null
        }

        if (req.body.newPassword && req.body.newPassword.trim() !== '') {
            if (!req.body.currentPassword) {
                return res.status(400).json({ Message: "Current password is required" })
            }

            const isMatch = await bcrypt.compare(req.body.currentPassword, user.password)
            if (!isMatch) {
                return res.status(400).json({ Message: "It's not the current password" })
            }

            user.password = await bcrypt.hash(req.body.newPassword, 10)
        }


        let updatedUser = await user.save()

        res.json({
            Message: "Profile Updated Successfully",
            User: {
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                avatar: updatedUser.avatar,
                role: updatedUser.role
            }
        })
    }
    catch (err) {
        res.status(400).json({ Message: "Error Updating Profile!!", Error: err })
    }
}

exports.deleteProfileByUser = async (req, res) => {
    try {
        const deletedUser = await userSchema.findByIdAndDelete(req.user._id)

        if (!deletedUser) {
            return res.status(404).json({ Message: "User Not Found" })
        }

        // Delete avatar from server
        deleteAvatar(deletedUser.avatar)

        res.json({ Message: "Your account has been deleted successfully" })
    }
    catch (err) {
        res.status(400).json({
            Message: "Error Deleting Profile!!",
            Error: err.message
        })
    }
}

exports.deleteProfileByAdmin = async (req, res) => {
    try {
        const deletedUser = await userSchema.findByIdAndDelete(req.params.id)

        if (!deletedUser) {
            return res.status(404).json({ Message: "User Not Found" })
        }

        // Delete avatar from server
        deleteAvatar(deletedUser.avatar)

        res.json({ Message: "Profile Deleted Successfully" })
    }
    catch (err) {
        res.status(400).json({
            Message: "Error Deleting Profile!!",
            Error: err.message
        })
    }
}

exports.changeUserRole = async (req, res) => {
    try {
        const user = await userSchema.findById(req.params.id)

        if (!user) {
            return res.status(404).json({ Message: "User Not Found" })
        }

        user.role = req.body.role || user.role

        const updatedUser = await user.save()

        res.json({
            Message: "Role Updated Successfully",
            User: {
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                avatar: updatedUser.avatar,
                role: updatedUser.role
            }
        })
    }
    catch (err) {
        res.status(400).json({ Message: "Error Changing User Role!!", Error: err })
    }
}

exports.sendUpdateEmailOTP = async (req, res) => {
    try {
        const { email } = req.body
        const user = await userSchema.findById(req.user._id)
        if (!user) return res.status(404).json({ Message: "User not found" })

        // Check if email already taken
        const existingUser = await userSchema.findOne({ email, _id: { $ne: req.user._id } })
        if (existingUser) return res.status(400).json({ Message: "Email already exists" })

        const otpCode = Math.floor(100000 + Math.random() * 900000).toString()
        user.verificationCode = otpCode
        await user.save()

        await transporter.sendMail({
            from: `"Mazen Store Support" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: "Verify Your New Email Address",
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px; text-align: center;">
                    <h2 style="color: #333;">Security: Verify Email Change</h2>
                    <p>Hello ${user.name},</p>
                    <p>You requested to change your account email to ${email}. Please use this code to verify:</p>
                    <div style="margin: 30px 0;">
                        <span style="font-size: 32px; font-weight: bold; color: #DB4444; letter-spacing: 5px; background: #f9f9f9; padding: 10px 20px; border-radius: 5px; border: 1px dashed #DB4444;">
                            ${otpCode}
                        </span>
                    </div>
                    <p>If you didn't request this change, please ignore this message.</p>
                </div>
            `
        })

        res.json({ Message: "Verification code sent to your new email!" })
    } catch (err) {
        res.status(500).json({ Message: "Error sending OTP", Error: err.message })
    }
}

exports.verifyUpdateEmailOTP = async (req, res) => {
    try {
        const { email, code } = req.body
        const user = await userSchema.findOne({ _id: req.user._id, verificationCode: code })

        if (!user) return res.status(400).json({ Message: "Invalid or expired verification code" })

        user.email = email
        user.verificationCode = undefined
        await user.save()

        res.json({ Message: "Email updated successfully!", User: { name: user.name, email: user.email, avatar: user.avatar, role: user.role } })
    } catch (err) {
        res.status(500).json({ Message: "Verification failed", Error: err.message })
    }
}

