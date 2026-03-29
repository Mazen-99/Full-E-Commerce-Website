import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { MdEmail, MdCheckCircle } from "react-icons/md"
import { FaPhoneAlt } from "react-icons/fa"
import { ImHome } from "react-icons/im"
import api from "../API/api"
import toast from "react-hot-toast"
import { useUser } from "../contexts/UserContext"

const Contact = () => {
  const { user } = useUser()
  const [form, setForm] = useState({ name: "", email: "", message: "" })
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  // OTP State for Guest Users
  const [showModal, setShowModal] = useState(false)
  const [codeSent, setCodeSent] = useState(false)
  const [otp, setOtp] = useState("")
  const [verifying, setVerifying] = useState(false)

  useEffect(() => {
    if (user) {
      setForm(prev => ({ 
        ...prev, 
        name: user.name || "", 
        email: user.email || "" 
      }))
    }
  }, [user])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleInitialSubmit = (e) => {
    e.preventDefault()
    
    if (!user) {
      // Guest user must verify email first
      setShowModal(true)
    } else {
      // Logged in user can submit directly
      submitReport()
    }
  }

  const sendOTP = async () => {
    setLoading(true)
    try {
      // Send name, email AND message to be stored in the DB (pending verification)
      await api.post('/reports/send-otp', form)
      toast.success("Verification code sent to your email!")
      setCodeSent(true)
    } catch (err) {
      toast.error(err.response?.data?.Message || "Failed to send code")
    } finally {
      setLoading(false)
    }
  }

  const verifyAndSubmit = async () => {
    if (otp.length !== 6) return toast.error("Enter 6-digit code")
    
    setVerifying(true)
    try {
      // 1. Verify OTP - Backend will set the pre-recorded report to isVerified: true
      await api.post('/reports/verify-otp', { email: form.email, code: otp })
      
      toast.success("Message sent successfully!")
      setSubmitted(true)
      setForm(prev => ({ ...prev, message: "" }))
      
      setShowModal(false)
      setCodeSent(false)
      setOtp("")
    } catch (err) {
      toast.error(err.response?.data?.Message || "Invalid code")
    } finally {
      setVerifying(false)
    }
  }

  const submitReport = async () => {
    setLoading(true)
    try {
      await api.post('/reports', form)
      toast.success("Message sent successfully!")
      setSubmitted(true)
      setForm(prev => ({ ...prev, message: "" })) 
    } catch (err) {
      toast.error("Failed to send message.")
    } finally {
      setLoading(false)
    }
  }

  // Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1, 
      transition: { staggerChildren: 0.15, delayChildren: 0.2 } 
    }
  }

  const slideInLeft = {
    hidden: { opacity: 0, x: -50 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.8, ease: "easeOut" } }
  }

  const slideInRight = {
    hidden: { opacity: 0, x: 50 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.8, ease: "easeOut" } }
  }

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1 }
  }

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="pt-32 pb-20 md:px-10 px-5 bg-gray-50/20 min-h-screen"
    >
      <div className="max-w-5xl mx-auto">
        <motion.div variants={itemVariants} className="text-center mb-16">
          <h1 className="text-5xl font-black text-gray-900 tracking-tighter mb-4">Get in <span className="text-[#DB4444]">Touch</span></h1>
          <p className="text-gray-400 font-bold uppercase tracking-[0.2em] text-xs">We're here to help you 24/7</p>
        </motion.div>

        <div className="bg-white shadow-2xl shadow-gray-200/50 rounded-[3rem] p-8 md:p-14 border border-white flex flex-col md:flex-row gap-16 relative overflow-hidden">
          {/* Decorative background circle */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-red-50/50 rounded-full blur-3xl -z-0"></div>
          
          {/* Section 1 - Contact Info */}
          <motion.section variants={slideInLeft} className="flex-1 space-y-10 relative z-10">
            <div>
              <h2 className="text-2xl font-black mb-8 text-gray-900 flex items-center gap-3">
                <span className="w-2 h-8 bg-[#DB4444] rounded-full"></span>
                Contact Information
              </h2>
              <div className="space-y-6">
                {[
                  { icon: <MdEmail />, text: "mazen.e.commerce.support@gmail.com", label: "Email Support" },
                  { icon: <FaPhoneAlt />, text: "+20 123 456 789", label: "Direct Phone" },
                  { icon: <ImHome />, text: "Egypt, Cairo", label: "HQ Address" }
                ].map((item, i) => (
                  <motion.div 
                    key={i}
                    whileHover={{ x: 10 }}
                    className="flex items-center gap-5 group cursor-pointer"
                  >
                    <div className="w-14 h-14 bg-gray-50 text-gray-400 group-hover:bg-[#DB4444] group-hover:text-white rounded-2xl flex items-center justify-center text-2xl transition-all shadow-sm">
                      {item.icon}
                </div>
                    <div>
                      <p className="text-[10px] font-black text-[#DB4444] uppercase tracking-widest">{item.label}</p>
                      <p className="text-gray-600 font-bold text-sm tracking-tight group-hover:text-gray-900 transition-colors">{item.text}</p>
              </div>
                  </motion.div>
                ))}
              </div>
              </div>
            
            <div className="p-8 bg-gray-950 rounded-[2.5rem] border border-gray-900 shadow-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#DB4444]/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
              <p className="text-xs text-gray-500 font-black uppercase tracking-widest mb-2 relative z-10">Operational Status</p>
              <div className="flex items-center gap-3 relative z-10">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <p className="text-white font-bold text-lg">Online & Active 24/7</p>
              </div>
            </div>
          </motion.section>

          {/* Contact Form */}
          <motion.div variants={itemVariants} className="md:col-span-2">
            <div className="bg-white p-8 md:p-10 rounded-xl shadow-lg border border-gray-100">
              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div 
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-10"
                  >
                    <div className="text-6xl text-green-500 mb-6 flex justify-center">
                      <MdCheckCircle />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Thank You!</h3>
                    <p className="text-gray-600 mb-8">Your message has been sent successfully.</p>
                    <button 
                      onClick={() => setSubmitted(false)}
                      className="bg-black text-white px-8 py-3 rounded-lg font-bold hover:bg-[#DB4444] transition-all cursor-pointer"
                    >
                      Send Another Message
                    </button>
                  </motion.div>
                ) : (
                  <form key="form" onSubmit={handleInitialSubmit} className="space-y-6">
                    <div className="grid grid-cols-1">
                      <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-700">Your Name</label>
                        <input
                          type="text"
                          name="name"
                          value={form.name}
                          onChange={handleChange}
                          readOnly={!!user}
                          placeholder="Your Name *"
                          className={`w-full p-3 border-1 border-gray-200 rounded-lg focus:outline-[#DB4444] font-medium ${user ? 'bg-gray-50 text-gray-500' : 'bg-white'}`}
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-700">Your Email</label>
                        <input
                          type="email"
                          name="email"
                          value={form.email}
                          onChange={handleChange}
                          readOnly={!!user}
                          placeholder="Your Email *"
                          className={`w-full p-3 border-1 border-gray-200 rounded-lg focus:outline-[#DB4444] font-medium ${user ? 'bg-gray-50 text-gray-500' : 'bg-white'}`}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-sm font-semibold text-gray-700">Your Message</label>
                      <textarea
                        name="message"
                        value={form.message}
                        onChange={handleChange}
                        placeholder="Your Message *"
                        className="w-full p-3 border-1 border-gray-200 rounded-lg focus:outline-[#DB4444] h-52 font-medium"
                        required
                      />
                    </div>

                    <div className="flex justify-end">
                      <button
                        disabled={loading}
                        type="submit"
                        className="w-full md:w-auto px-12 py-4 bg-[#DB4444] text-white rounded-lg font-bold hover:bg-black transition-all cursor-pointer disabled:opacity-50"
                      >
                        {loading ? "Sending..." : "Send Message"}
                      </button>
                    </div>
                  </form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Verification Modal for Guest Users */}
      <AnimatePresence>
        {showModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100] p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-8 text-center"
            >
              {!codeSent ? (
                <>
                  <div className="w-16 h-16 bg-red-50 text-[#DB4444] rounded-full flex items-center justify-center mx-auto mb-4">
                    <MdEmail size={30} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Verify Your Email</h3>
                  <p className="text-gray-600 mb-6 text-sm">
                    We'll send a code to <span className="font-bold text-[#DB4444]">{form.email}</span> to verify your message.
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowModal(false)}
                      className="flex-1 py-2 border-2 border-gray-100 text-gray-500 rounded-xl font-bold hover:bg-gray-50 transition-all cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={sendOTP}
                      disabled={loading}
                      className="flex-1 py-2 bg-[#DB4444] text-white rounded-xl font-bold hover:bg-[#c13e3e] transition-all cursor-pointer disabled:opacity-50"
                    >
                      {loading ? "..." : "Send Code"}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MdCheckCircle size={30} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Enter Code</h3>
                  <p className="text-gray-500 text-sm mb-6 underline font-semibold">Sent to {form.email}</p>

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
                      onClick={verifyAndSubmit}
                      disabled={verifying}
                      className="w-full py-3 bg-gray-950 text-white rounded-xl font-bold hover:bg-[#DB4444] transition-all cursor-pointer disabled:opacity-50"
                    >
                      {verifying ? "VERIFYING..." : "VERIFY & SEND"}
                    </button>
                    <button
                      onClick={() => setCodeSent(false)}
                      className="text-xs font-bold text-gray-400 hover:text-[#DB4444] transition-colors cursor-pointer"
                    >
                      CHANGE EMAIL
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default Contact
