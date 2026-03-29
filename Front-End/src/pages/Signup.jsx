import { useState } from "react"
import toast from 'react-hot-toast'
import { useNavigate, Link } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { useUser } from "../contexts/UserContext"
import UploadAvatar from "../components/UploadAvatar"
import { FaEye, FaEyeSlash } from "react-icons/fa6"

const Signup = () => {
    const { register, verifyOTP } = useUser()
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
    })

    const [avatarFile, setAvatarFile] = useState(null)
    const [errors, setErrors] = useState({})
    const [resetKey, setResetKey] = useState(0)
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [showModal, setShowModal] = useState(false)
    const [loading, setLoading] = useState(false)
    const [codeSent, setCodeSent] = useState(false)
    const [otp, setOtp] = useState("")
    const [verifying, setVerifying] = useState(false)

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const handleAvatarChange = (file) => {
        setAvatarFile(file)
    }

    const validate = () => {
        const newErrors = {}
        if (!formData.name.trim()) newErrors.name = "The Name is required"
        if (!formData.email.trim()) {
            newErrors.email = "The Email is required"
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = "The Email is invalid"
        }
        if (!formData.password) {
            newErrors.password = "The Password is required"
        } else if (formData.password.length < 8) {
            newErrors.password = "The password must be more 8 charts"
        }
        if (!formData.confirmPassword) {
            newErrors.confirmPassword = "Confirm Password is required"
        } else if (formData.confirmPassword !== formData.password) {
            newErrors.confirmPassword = "The password is't match"
        }
        return newErrors
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        const newErrors = validate()
        setErrors(newErrors)
        if (Object.keys(newErrors).length > 0) return
        setShowModal(true)
    }

    const handleConfirm = async () => {
        setLoading(true)
        try {
            const payload = {
                name: formData.name.trim(),
                email: formData.email.trim(),
                password: formData.password,
                avatarFile: avatarFile || undefined,
            }

            const res = await register(payload)
            console.log("Register response:", res)
            
            toast.success("Verification code sent to your email!")
            setCodeSent(true)

        } catch (err) {
            toast.error(err?.response?.data?.Message || "Registration failed")
        } finally {
            setLoading(false)
        }
    }

    const handleVerifyCode = async () => {
        if (otp.length !== 6) {
            toast.error("Please enter a 6-digit code")
            return
        }

        setVerifying(true)
        try {
            const res = await verifyOTP(formData.email, otp)
            toast.success(res.Message || "Account verified successfully!")

            setShowModal(false)
            setTimeout(() => {
                navigate("/login")
            }, 1000)

            setFormData({ name: "", email: "", password: "", confirmPassword: "" })
            setAvatarFile(null)
            setErrors({})
            setResetKey((prev) => prev + 1)
        } catch (err) {
            toast.error(err?.response?.data?.Message || "Invalid verification code")
        } finally {
            setVerifying(false)
        }
    }

    // Animation Variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    }

    const itemVariants = {
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0 }
    }

    return (
        <div className="py-20 md:px-6 px-4 min-h-screen flex items-center justify-center bg-gray-50/50 relative overflow-hidden">
            
            <motion.div 
                initial="hidden"
                animate="visible"
                variants={containerVariants}
                className="bg-white text-black mx-auto px-8 py-8 w-full max-w-md rounded-xl shadow-2xl z-10 border border-gray-100"
            >
                <motion.h2 variants={itemVariants} className="text-4xl font-bold mb-6 text-center text-[#DB4444]">
                    Create Account
                </motion.h2>

                {/* Upload Avatar */}
                <motion.div variants={itemVariants} className="flex justify-center mb-6">
                    <UploadAvatar key={resetKey} onAvatarChange={handleAvatarChange} />
                </motion.div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    
                    <motion.div variants={itemVariants} className="space-y-1">
                        <label className="text-gray-800 font-semibold text-sm">Name</label>
                        {errors.name && <p className="text-red-500 text-xs mb-1 font-medium">{errors.name}</p>}
                        <input
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className="p-2 border-1 border-gray-300 rounded-lg focus:outline-[#DB4444] w-full"
                            placeholder="Enter your name"
                        />
                    </motion.div>

                    <motion.div variants={itemVariants} className="space-y-1">
                        <label className="text-gray-800 font-semibold text-sm">Email</label>
                        {errors.email && <p className="text-red-500 text-xs mb-1 font-medium">{errors.email}</p>}
                        <input
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="p-2 border-1 border-gray-300 rounded-lg focus:outline-[#DB4444] w-full"
                            placeholder="Enter your email"
                        />
                    </motion.div>

                    <motion.div variants={itemVariants} className="space-y-1">
                        <label className="text-gray-800 font-semibold text-sm">Password</label>
                        {errors.password && <p className="text-red-500 text-xs mb-1 font-medium">{errors.password}</p>}
                        <div className="relative group">
                            <input
                                name="password"
                                type={showPassword ? "text" : "password"}
                                value={formData.password}
                                onChange={handleChange}
                                className="p-2 border-1 border-gray-300 rounded-lg focus:outline-[#DB4444] w-full pr-10"
                                placeholder="Enter your password"
                            />
                            <button
                                type="button"
                                onMouseDown={() => setShowPassword(true)}
                                onMouseUp={() => setShowPassword(false)}
                                className="absolute right-3 top-3 text-gray-500 hover:text-[#DB4444] transition-colors"
                            >
                                {showPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
                            </button>
                        </div>
                    </motion.div>

                    <motion.div variants={itemVariants} className="space-y-1">
                        <label className="text-gray-800 font-semibold text-sm">Confirm Password</label>
                        {errors.confirmPassword && <p className="text-red-500 text-xs mb-1 font-medium">{errors.confirmPassword}</p>}
                        <div className="relative group">
                            <input
                                name="confirmPassword"
                                type={showConfirmPassword ? "text" : "password"}
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                className="p-2 border-1 border-gray-300 rounded-lg focus:outline-[#DB4444] w-full pr-10"
                                placeholder="Confirm Password"
                            />
                            <button
                                type="button"
                                onMouseDown={() => setShowConfirmPassword(true)}
                                onMouseUp={() => setShowConfirmPassword(false)}
                                className="absolute right-3 top-3 text-gray-500 hover:text-[#DB4444] transition-colors"
                            >
                                {showConfirmPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
                            </button>
                        </div>
                    </motion.div>

                    <motion.div variants={itemVariants} className="flex justify-center pt-2">
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            disabled={loading}
                            type="submit"
                            className="w-[60%] bg-[#DB4444] border-2 border-[#DB4444] text-white py-2 rounded-lg font-medium hover:bg-white hover:text-[#DB4444] transition-all duration-300 cursor-pointer disabled:opacity-50"
                        >
                            {loading ? "Registering..." : "Register"}
                        </motion.button>
                    </motion.div>

                    <motion.p variants={itemVariants} className="mt-4 text-center text-gray-500 text-sm">
                        Already have an account?{" "}
                        <Link to="/login" className="text-[#DB4444] hover:underline ml-1">
                            LOG IN
                        </Link>
                    </motion.p>
                </form>
            </motion.div>

            {/* Confirmation Modal */}
            <AnimatePresence>
                {showModal && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100] p-4"
                    >
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-8"
                        >
                            <div className="text-center">
                                {!codeSent ? (
                                    <>
                                        <div className="w-16 h-16 bg-red-50 text-[#DB4444] rounded-full flex items-center justify-center mx-auto mb-4">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                            </svg>
                                        </div>
                                        <h3 className="text-xl font-bold text-gray-900 mb-2">Check Your Email!</h3>
                                        <p className="text-gray-600 mb-6 text-sm">
                                            Are you sure about <span className="font-semibold text-[#DB4444]">{formData.email}</span>? We'll send a 6-digit code.
                                        </p>
                                        <div className="flex gap-3">
                                            <button
                                                onClick={() => setShowModal(false)}
                                                disabled={loading}
                                                className="flex-1 py-2 border-2 border-gray-100 text-gray-500 rounded-xl font-bold hover:bg-gray-50 transition-all disabled:opacity-50 h-10"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={handleConfirm}
                                                disabled={loading}
                                                className="flex-1 py-2 bg-[#DB4444] text-white rounded-xl font-bold hover:bg-[#c13e3e] transition-all disabled:opacity-50 h-10"
                                            >
                                                {loading ? "..." : "Yes, Send"}
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                        </div>
                                        <h3 className="text-xl font-bold text-gray-900 mb-2">Verify Code</h3>
                                        <p className="text-gray-500 text-sm mb-6 underline font-semibold">Sent to {formData.email}</p>

                                        <input
                                            type="text"
                                            maxLength="6"
                                            value={otp}
                                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                                            placeholder="000000"
                                            className="w-full text-center text-3xl font-bold tracking-[8px] p-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-[#DB4444] focus:outline-none mb-6 transition-all"
                                        />

                                        <div className="flex flex-col gap-3">
                                            <button
                                                onClick={handleVerifyCode}
                                                disabled={verifying}
                                                className="w-full py-3 bg-gray-950 text-white rounded-xl font-bold hover:bg-[#DB4444] transition-all disabled:opacity-50"
                                            >
                                                {verifying ? "VERIFYING..." : "VERIFY CODE"}
                                            </button>
                                            <button
                                                onClick={() => setCodeSent(false)}
                                                className="text-xs font-bold text-gray-400 hover:text-[#DB4444] transition-colors"
                                            >
                                                CHANGE EMAIL
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

export default Signup