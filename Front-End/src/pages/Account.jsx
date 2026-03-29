import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../contexts/UserContext'
import api from '../API/api'
import Avatar from '../components/Avatar'
import toast from 'react-hot-toast'
import { FaSave, FaSignOutAlt, FaTrash, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa'
import { MdOutlineReceiptLong, MdClose } from 'react-icons/md'

const Account = () => {
  const { user, updateProfile, logout } = useUser()
  const navigate = useNavigate()

  // ---- States ----
  const [form, setForm] = useState({ name: '', email: '', phone: '' })
  const [loading, setLoading] = useState(false)
  const [pwd, setPwd] = useState({ current: '', newPassword: '', confirm: '' })
  const [pwdLoading, setPwdLoading] = useState(false)
  const [showCurrentPwd, setShowCurrentPwd] = useState(false)
  const [showNewPwd, setShowNewPwd] = useState(false)
  const [showConfirmPwd, setShowConfirmPwd] = useState(false)
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [avatarUploading, setAvatarUploading] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [pwdErrors, setPwdErrors] = useState({ current: '', newPassword: '', confirm: '', backend: '' })
  const [formErrors, setFormErrors] = useState({ name: '', email: '', phone: '' })
  const [otpModal, setOtpModal] = useState(false)
  const [otpCode, setOtpCode] = useState('')
  const [otpLoading, setOtpLoading] = useState(false)

  useEffect(() => {
    if (user) {
      setForm({ name: user.name || '', email: user.email || '', phone: user.phone || '' })
      setAvatarPreview(user.avatar || null)
      fetchMyOrders()
    }
  }, [user])

  const fetchMyOrders = async () => {
    try {
      setOrdersLoading(true)
      const res = await api.get('/orders/my')
      setOrders(res.data.Orders || [])
    } catch (err) {
      console.error("fetchMyOrders error:", err)
    } finally {
      setOrdersLoading(false)
    }
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const validateProfile = () => {
    let errs = { name: '', email: '', phone: '' }
    if (!form.name.trim()) errs.name = 'Name is required'
    if (!form.email.trim()) errs.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Invalid email format'
    
    setFormErrors(errs)
    return !errs.name && !errs.email && !errs.phone
  }

  const handleSaveProfile = async () => {
    if (!validateProfile()) return

    // If email changed, trigger verification
    if (form.email !== user.email) {
      try {
        setLoading(true)
        await api.post('/users/send-update-otp', { email: form.email })
        toast.success('Verification code sent to your new email')
        setOtpModal(true)
      } catch (err) {
        toast.error(err.response?.data?.Message || 'Failed to send OTP')
      } finally {
        setLoading(false)
      }
      return
    }

    try {
      setLoading(true)
      await updateProfile({ name: form.name, phone: form.phone })
      toast.success('Profile updated successfully')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyEmail = async () => {
    if (otpCode.length !== 6) {
      toast.error('Please enter 6-digit code')
      return
    }

    try {
      setOtpLoading(true)
      const res = await api.post('/users/verify-update-otp', { email: form.email, code: otpCode })
      // Update local storage/context user if necessary, updateProfile usually handles this
      await updateProfile({ name: form.name, phone: form.phone }) // Update other fields too
      toast.success('Email and profile updated successfully')
      setOtpModal(false)
      setOtpCode('')
    } catch (err) {
      toast.error(err.response?.data?.Message || 'Invalid code')
    } finally {
      setOtpLoading(false)
    }
  }

  const handleChangePassword = async () => {
    let errors = { current: '', newPassword: '', confirm: '', backend: '' }
    if (!pwd.current) errors.current = 'Current password is required'
    if (!pwd.newPassword) errors.newPassword = 'New password is required'
    if (!pwd.confirm) errors.confirm = 'Confirm password is required'
    if (pwd.newPassword && pwd.confirm && pwd.newPassword !== pwd.confirm) errors.confirm = "Passwords don't match"

    if (errors.current || errors.newPassword || errors.confirm) {
      setPwdErrors(errors)
      return
    }

    try {
      setPwdLoading(true)
      await updateProfile({ currentPassword: pwd.current, newPassword: pwd.newPassword })
      toast.success('Password changed successfully')
      setPwd({ current: '', newPassword: '', confirm: '' })
      setPwdErrors({ current: '', newPassword: '', confirm: '', backend: '' })
    } catch (err) {
      setPwdErrors({ ...errors, current: err?.response?.data?.message || 'Current password incorrect' })
    } finally {
      setPwdLoading(false)
    }
  }

  const handleAvatarSave = async (file) => {
    if (!file) return
    try {
      setAvatarUploading(true)
      const formData = new FormData()
      formData.append('avatar', file)
      await updateProfile(formData)
      toast.success('Avatar updated')
      setAvatarFile(null)
    } catch (err) {
      toast.error('Failed to upload avatar')
    } finally {
      setAvatarUploading(false)
    }
  }

  const handleRemoveAvatar = async () => {
    try {
      setAvatarUploading(true)
      await updateProfile({ avatar: null })
      toast.success('Avatar removed')
      setAvatarPreview(null)
    } catch (err) {
      toast.error('Failed to remove avatar')
    } finally {
      setAvatarUploading(false)
      setAvatarFile(null)
    }
  }

  const handleLogout = () => {
    toast.success('Logged out successfully')
    navigate('/')
    logout()
  }

  const handleDeleteAccount = async () => {
    try {
      setLoading(true)
      await api.delete('/users/profile')
      logout()
      toast.success('Account deleted')
      navigate("/signup")
    } catch (err) {
      toast.error('Failed to delete account')
    } finally {
      setLoading(false)
      setConfirmOpen(false)
    }
  }

  // Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } }
  }

  const slideLeft = {
    hidden: { opacity: 0, x: -50 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: "easeOut" } }
  }

  const slideUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  }

  const orderVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.4 } }
  }

  return (
    <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="py-12 px-4 pt-32 md:px-10 min-h-screen bg-gray-50/50"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Left Side: Profile Info */}
        <motion.div variants={slideLeft} className="md:col-span-4 space-y-6">
          <div className="bg-white rounded-[3rem] shadow-2xl shadow-gray-200/50 p-8 border border-white text-center">
            <div className="relative inline-block mb-6 group">
              <Avatar src={avatarPreview} size={180} onAvatarChange={(f) => { setAvatarFile(f); if (f) setAvatarPreview(URL.createObjectURL(f)) }} />
              
            </div>
            
            <h3 className="text-2xl font-bold text-gray-900 mb-1">{user?.name || 'Mazen User'}</h3>
            <p className="text-gray-400 font-medium text-sm mb-4">{user?.email}</p>
            <span className="px-4 py-1.5 bg-red-50 text-[#DB4444] rounded-full text-[10px] font-bold uppercase tracking-widest">{user?.role || 'Premium Client'}</span>
            
            <div className="mt-8 space-y-3">
                {avatarFile ? (
                    <div className="flex flex-col gap-2">
                        <button onClick={() => handleAvatarSave(avatarFile)} disabled={avatarUploading} className="w-full bg-[#DB4444] text-white py-3 rounded-2xl font-bold text-xs hover:bg-gray-900 transition-all cursor-pointer">
                            {avatarUploading ? 'UPLOADING...' : 'SAVE NEW AVATAR'}
                        </button>
                        <button onClick={() => { setAvatarFile(null); setAvatarPreview(user?.avatar || null) }} className="w-full bg-gray-100 text-gray-500 py-3 rounded-2xl font-bold text-xs hover:bg-gray-200 transition-all cursor-pointer">
                            CANCEL
                        </button>
                    </div>
                ) : (
                    avatarPreview && (
                        <button onClick={handleRemoveAvatar} disabled={avatarUploading} className="w-full text-gray-400 hover:text-red-500 font-bold text-[10px] uppercase tracking-widest transition-colors cursor-pointer">
                            Remove current Avatar
                        </button>
                    )
                )}
            </div>
          </div>

          <div className="bg-gray-900 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-gray-300">
            <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-[#DB4444] rounded-2xl flex items-center justify-center text-2xl shadow-lg shadow-red-900/20">
                    <MdOutlineReceiptLong />
                </div>
                <h4 className="font-bold uppercase tracking-[0.25em] text-sm">Account Menu</h4>
             </div>
             <div className="space-y-6">
                <button onClick={() => navigate('/cart')} className="w-full text-left text-gray-400 hover:text-white transition-all text-[15px] font-bold flex items-center justify-between group py-2">
                    View Shopping Cart <span className="group-hover:translate-x-2 transition-transform text-[#DB4444]">→</span>
                </button>
                <button onClick={() => navigate('/favorite')} className="w-full text-left text-gray-400 hover:text-white transition-all text-[15px] font-bold flex items-center justify-between group py-2">
                    Wishlist Items <span className="group-hover:translate-x-2 transition-transform text-[#DB4444]">→</span>
                </button>
             </div>
          </div>
        </motion.div>

        {/* Right Side: Settings & Orders */}
        <div className="md:col-span-8 space-y-8">
          
          {/* Edit Profile & Password combined in tabs or grid */}
          <div className="grid grid-cols-1 gap-8">
            <motion.div variants={slideUp} className="bg-white rounded-[3rem] p-8 shadow-sm border border-white">
                <div className="flex items-center justify-between mb-8">
                    <h4 className="text-sm font-bold uppercase tracking-[0.2em] text-gray-900">Personal Info</h4>
                    <button onClick={handleSaveProfile} disabled={loading} className="p-3 bg-[#DB4444] text-white rounded-2xl hover:bg-gray-900 transition-all cursor-pointer shadow-lg shadow-red-100">
                        <FaSave />
                    </button>
                </div>
                <div className="space-y-5">
                    <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-2 mb-2 block">Full Name</label>
                        <input name="name" value={form.name} onChange={handleChange} className={`w-full bg-gray-50 p-4 rounded-2xl border-2 transition-all outline-none font-bold text-gray-800 ${formErrors.name ? 'border-red-500' : 'border-transparent focus:border-[#DB4444] focus:bg-white'}`} />
                        {formErrors.name && <p className="text-red-500 text-[10px] font-bold mt-1 ml-2 uppercase">{formErrors.name}</p>}
                    </div>
                    <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-2 mb-2 block">Email Address</label>
                        <input name="email" value={form.email} onChange={handleChange} className={`w-full bg-gray-50 p-4 rounded-2xl border-2 transition-all outline-none font-bold text-gray-800 ${formErrors.email ? 'border-red-500' : 'border-transparent focus:border-[#DB4444] focus:bg-white'}`} />
                        {formErrors.email && <p className="text-red-500 text-[10px] font-bold mt-1 ml-2 uppercase">{formErrors.email}</p>}
                    </div>
                </div>
            </motion.div>

            <motion.div variants={slideUp} className="bg-white rounded-[3rem] p-8 shadow-sm border border-white">
                <div className="flex items-center justify-between mb-8">
                    <h4 className="text-sm font-bold uppercase tracking-[0.2em] text-gray-900">Security Gate</h4>
                    <button onClick={handleChangePassword} disabled={pwdLoading} className="p-3 bg-gray-900 text-white rounded-2xl hover:bg-[#DB4444] transition-all cursor-pointer shadow-lg shadow-gray-100">
                        <FaLock />
                    </button>
                </div>
                <div className="space-y-4">
                    <div className="relative">
                        <input type={showCurrentPwd ? 'text' : 'password'} value={pwd.current} onChange={(e) => setPwd({ ...pwd, current: e.target.value })} className="w-full bg-gray-50 p-4 rounded-2xl border-2 border-transparent focus:border-[#DB4444] transition-all outline-none font-bold text-sm" placeholder="Current Password" />
                        <button onMouseDown={() => setShowCurrentPwd(true)} onMouseUp={() => setShowCurrentPwd(false)} className="absolute right-4 top-1/2 text-2xl -translate-y-1/2 text-[#DB4444]">
                            {showCurrentPwd ? <FaEyeSlash /> : <FaEye />}
                        </button>
                    </div>
                    <div className="relative">
                        <input type={showNewPwd ? 'text' : 'password'} value={pwd.newPassword} onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })} className="w-full bg-gray-50 p-4 rounded-2xl border-2 border-transparent focus:border-[#DB4444] transition-all outline-none font-bold text-sm" placeholder="New Password" />
                        <button onMouseDown={() => setShowNewPwd(true)} onMouseUp={() => setShowNewPwd(false)} className="absolute right-4 top-1/2 text-2xl -translate-y-1/2 hover:text-[#DB4444] text-gray-800">
                            {showNewPwd ? <FaEyeSlash /> : <FaEye />}
                        </button>
                    </div>
                </div>
                {pwdErrors.current && <p className="text-[#DB4444] text-[10px] font-bold mt-2 ml-2 uppercase">{pwdErrors.current}</p>}
            </motion.div>
          </div>

          {/* Orders - Premium List */}
          <motion.div variants={slideUp} className="bg-white rounded-[3rem] p-10 shadow-sm border border-white overflow-hidden">
            <div className="flex items-center justify-between mb-10">
                <h4 className="text-sm font-bold uppercase tracking-[0.3em] text-[#DB4444]">Orders Journey</h4>
                <div className="px-4 py-1.5 bg-gray-50 rounded-xl text-[10px] font-bold text-gray-400">{orders.length} TOTAL</div>
            </div>
            
            {ordersLoading ? (
              <div className="flex justify-center py-20">
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="h-10 w-10 border-b-2 border-[#DB4444] rounded-full"></motion.div>
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-20 opacity-20 flex flex-col items-center">
                <MdOutlineReceiptLong className="text-7xl mb-4" />
                <p className="font-bold uppercase tracking-widest text-xs">No records found</p>
              </div>
            ) : (
              <div className="space-y-6">
                <AnimatePresence>
                  {orders.map((order) => (
                    <motion.div 
                        key={order._id} 
                        variants={orderVariants}
                        layout
                        className="group bg-gray-50/30 hover:bg-white rounded-[2.5rem] p-6 border border-transparent hover:border-red-50 hover:shadow-2xl hover:shadow-red-900/5 transition-all duration-500"
                    >
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-xl shadow-sm group-hover:bg-gray-900 group-hover:text-white transition-colors">
                                    <MdOutlineReceiptLong />
                                </div>
                                <div>
                                    <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest italic">#{order._id.slice(-8).toUpperCase()}</p>
                                    <p className="text-sm text-gray-900 font-bold">{new Date(order.createdAt).toLocaleDateString('en-GB')}</p>
                                </div>
                            </div>
                            <span className={`px-5 py-2 rounded-full text-[9px] font-bold uppercase tracking-[0.2em] shadow-sm ${
                                order.status === 'delivered' ? 'bg-green-500 text-white' :
                                order.status === 'pending' ? 'bg-amber-400 text-white' : 'bg-blue-500 text-white'
                            }`}>
                                {order.status}
                            </span>
                        </div>

                        <div className="flex justify-between items-end pt-5 border-t border-gray-100/50">
                            <div>
                                <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest leading-none mb-1">Items</p>
                                <p className="text-sm font-bold text-gray-900">{order.items.length} Products</p>
                            </div>
                            <div className="text-right">
                                <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest leading-none mb-1">Investment</p>
                                <p className="text-2xl font-bold text-[#DB4444] tracking-tighter">${order.totalAmount}</p>
                            </div>
                        </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </motion.div>

          {/* Danger Zone */}
          <motion.div 
            variants={slideUp} 
            className="bg-red-50/50 rounded-[2.5rem] p-8 flex flex-col sm:flex-row justify-between items-center gap-6 border border-red-100"
          >
            <div>
              <h4 className="text-red-600 font-bold uppercase tracking-widest text-xs mb-1">Danger Zone</h4>
              <p className="text-gray-500 text-[10px] font-medium">Permanently remove your account and all data.</p>
            </div>
            <div className="flex items-center gap-3">
                <button onClick={handleLogout} className="px-6 py-3 bg-white text-gray-900 rounded-2xl font-bold text-xs hover:bg-gray-900 hover:text-white transition-all cursor-pointer shadow-sm">
                    LOGOUT
                </button>
                <button onClick={() => setConfirmOpen(true)} className="px-6 py-3 bg-red-600 text-white rounded-2xl font-bold text-xs hover:bg-white hover:text-red-600 border border-transparent hover:border-red-600 transition-all cursor-pointer shadow-lg shadow-red-200">
                    DELETE ACCOUNT
                </button>
            </div>
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {otpModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOtpModal(false)} className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white max-w-sm w-full rounded-[3rem] p-10 relative z-10 shadow-3xl text-center">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Verify Email Change</h3>
              <p className="text-gray-400 text-sm mb-8">We've sent a code to <span className="text-[#DB4444] font-bold">{form.email}</span></p>
              
              <input 
                type="text" 
                maxLength="6" 
                value={otpCode} 
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className="w-full text-center text-4xl font-bold tracking-[10px] p-4 bg-gray-50 border-2 border-gray-100 rounded-[2rem] focus:border-[#DB4444] focus:outline-none mb-8"
              />

              <button onClick={handleVerifyEmail} disabled={otpLoading} className="w-full bg-gray-900 text-white py-4 rounded-2xl font-bold hover:bg-[#DB4444] transition-all">
                {otpLoading ? 'VERIFYING...' : 'CONFIRM CHANGE'}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Account Modal */}
      <AnimatePresence>
        {confirmOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setConfirmOpen(false)}
                className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
            />
            <motion.div 
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="bg-white max-w-md w-full rounded-[3rem] p-10 relative z-10 shadow-3xl text-center"
            >
              <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center text-3xl mx-auto mb-6">
                <FaTrash />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Are you absolutely sure?</h1>
              <p className="text-gray-400 font-medium mb-10 text-sm">This action cannot be undone. All your orders, favorites, and profile details will be cleared forever.</p>
              
              <div className="flex flex-col gap-3">
                <button
                    onClick={handleDeleteAccount}
                    className="w-full bg-red-600 text-white py-4 rounded-2xl font-bold hover:bg-red-700 transition-all shadow-xl shadow-red-200"
                >
                    YES, DELETE MY DATA
                </button>
                <button
                    className="w-full bg-gray-50 text-gray-500 py-4 rounded-2xl font-bold hover:bg-gray-100 transition-all"
                    onClick={() => setConfirmOpen(false)}
                >
                    BACK TO SAFETY
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default Account;