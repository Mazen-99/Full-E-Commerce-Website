import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCart } from '../contexts/CartContext'
import { useUser } from '../contexts/UserContext'
import { MdPayments, MdLocalShipping, MdCreditCard, MdCheckCircle, MdArrowBack, MdPhone, MdLocationOn } from 'react-icons/md'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../API/api'

const CheckOut = () => {
    const { cart, totalPrice, clearCart } = useCart()
    const { user } = useUser()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)
    const [step, setStep] = useState(1) // 1: Info/Payment, 2: Success

    const [form, setForm] = useState({
        address: '',
        phone: user?.phone || '',
        paymentMethod: 'cash', // cash or card
        cardNo: '**** **** **** ****',
        cardName: user?.name || 'YOUR NAME',
        cardExpiry: 'MM/YY',
        cardCvv: '***'
    })

    const handleInputChange = (e) => {
        const { name, value } = e.target
        setForm(prev => ({ ...prev, [name]: value }))
    }

    const handlePlaceOrder = async () => {
        if (!form.address || !form.phone) {
            return toast.error("Please fill in your address and phone number")
        }

        try {
            setLoading(true)
            const orderData = {
                items: cart,
                totalAmount: totalPrice,
                shippingAddress: { address: form.address, phone: form.phone },
                paymentMethod: form.paymentMethod
            }

            await api.post("/orders", orderData)
            toast.success("Order Placed Successfully!")
            clearCart()
            setStep(2)
        } catch (err) {
            toast.error("Failed to place order.")
        } finally {
            setLoading(false)
        }
    }

    // Variants
    const pageVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, staggerChildren: 0.1 } },
        exit: { opacity: 0, scale: 0.95, transition: { duration: 0.4 } }
    }

    const itemVariants = {
        hidden: { opacity: 0, x: -20 },
        visible: { opacity: 1, x: 0 }
    }

    const successVariants = {
        hidden: { scale: 0.8, opacity: 0 },
        visible: { 
            scale: 1, 
            opacity: 1, 
            transition: { 
                type: "spring", 
                stiffness: 200, 
                damping: 20, 
                delayChildren: 0.3,
                staggerChildren: 0.1 
            } 
        }
    }

    return (
        <div className="pt-28 pb-20 px-5 md:px-10 min-h-screen bg-gray-50/30 font-sans">
            <div className="max-w-6xl mx-auto">
                <AnimatePresence mode="wait">
                    {step === 1 ? (
                        <motion.div
                            key="checkout-form"
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            variants={pageVariants}
                            className="flex flex-col lg:flex-row gap-12"
                        >
                            {/* Left Side: Form */}
                            <div className="flex-1 space-y-8">
                                <motion.div variants={itemVariants} className="flex items-center gap-4 mb-4">
                                    <div className="relative group">
                                        <img src={user?.avatar || "https://cdn-icons-png.flaticon.com/512/149/149071.png"} className="w-14 h-14 rounded-full border-2 border-[#DB4444] object-cover" alt="User" />
                                        <div className="absolute inset-0 rounded-full bg-[#DB4444]/10 animate-ping group-hover:block hidden"></div>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900 leading-none text-lg">Shipping for {user?.name}</h3>
                                        <p className="text-xs font-bold text-gray-400 tracking-widest mt-1 uppercase">{user?.email}</p>
                                    </div>
                                </motion.div>

                                {/* Delivery Details */}
                                <motion.div variants={itemVariants} className="bg-white rounded-[2.5rem] p-8 border border-white shadow-xl shadow-gray-200/50">
                                    <h2 className="text-lg font-bold mb-8 flex items-center gap-3 text-gray-800">
                                        <div className="w-10 h-10 bg-red-50 text-[#DB4444] rounded-xl flex items-center justify-center">
                                            <MdLocalShipping />
                                        </div>
                                        Delivery Details
                                    </h2>
                                    <div className="space-y-6">
                                        <div className="relative group">
                                            <MdLocationOn className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-[#DB4444] transition-colors text-xl" />
                                            <input
                                                type="text"
                                                name="address"
                                                value={form.address}
                                                onChange={handleInputChange}
                                                placeholder="Shipping Address..."
                                                className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-[#DB4444] focus:bg-white text-gray-800 font-bold focus:outline-none transition-all text-sm"
                                            />
                                        </div>
                                        <div className="relative group">
                                            <MdPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-[#DB4444] transition-colors text-xl" />
                                            <input
                                                type="text"
                                                name="phone"
                                                value={form.phone}
                                                onChange={handleInputChange}
                                                placeholder="Mobile Number"
                                                className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-[#DB4444] focus:bg-white text-gray-800 font-bold focus:outline-none transition-all text-sm"
                                            />
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Payment Method */}
                                <motion.div variants={itemVariants} className="bg-white rounded-[3rem] p-8 border border-white shadow-xl shadow-gray-200/50">
                                    <h2 className="text-lg font-bold mb-8 flex items-center gap-3 text-gray-800">
                                        <div className="w-10 h-10 bg-red-50 text-[#DB4444] rounded-xl flex items-center justify-center">
                                            <MdPayments />
                                        </div>
                                        Payment Method
                                    </h2>
                                    <div className="flex gap-4 mb-8">
                                        {['cash', 'card'].map(method => (
                                            <button 
                                                key={method}
                                                onClick={() => setForm(p => ({ ...p, paymentMethod: method }))} 
                                                className={`flex-1 py-5 rounded-2xl border-2 transition-all flex items-center justify-center gap-3 font-bold text-sm ${form.paymentMethod === method ? 'border-[#DB4444] bg-red-50/30 text-[#DB4444]' : 'border-gray-50 text-gray-400'}`}
                                            >
                                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${form.paymentMethod === method ? 'border-[#DB4444]' : 'border-gray-200'}`}>
                                                    {form.paymentMethod === method && <motion.div layoutId="dot" className="w-2.5 h-2.5 bg-[#DB4444] rounded-full"></motion.div>}
                                                </div>
                                                {method.toUpperCase()}
                                            </button>
                                        ))}
                                    </div>

                                    <AnimatePresence mode='wait'>
                                        {form.paymentMethod === 'card' && (
                                            <motion.div 
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                className="space-y-6"
                                            >
                                                <div className="max-w-[340px] mx-auto h-48 rounded-[2.5rem] p-8 text-white shadow-2xl bg-gradient-to-br from-[#DB4444] to-gray-900 relative overflow-hidden">
                                                    <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
                                                    <div className="flex justify-between items-start mb-8">
                                                        <div className="w-12 h-9 bg-amber-400/90 rounded-lg shadow-inner"></div>
                                                        <MdCreditCard className="text-4xl opacity-40" />
                                                    </div>
                                                    <p className="text-xl font-bold tracking-[0.25em] mb-6 drop-shadow-md">{form.cardNo || '**** **** **** ****'}</p>
                                                    <div className="flex justify-between items-end">
                                                        <div className="space-y-1">
                                                            <p className="text-[8px] opacity-50 uppercase tracking-widest font-bold">Card Holder</p>
                                                            <p className="text-[10px] font-bold uppercase tracking-widest">{form.cardName || user?.name}</p>
                                                        </div>
                                                        <div className="text-right space-y-1">
                                                            <p className="text-[8px] opacity-50 uppercase tracking-widest font-bold">Expiry</p>
                                                            <p className="text-[10px] font-bold uppercase tracking-widest">{form.cardExpiry || '12/28'}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <input type="text" name="cardNo" onChange={handleInputChange} placeholder="Card Number" className="col-span-2 w-full bg-gray-50 p-4 rounded-2xl border-2 border-transparent focus:border-[#DB4444] transition-all outline-none font-bold text-sm" />
                                                    <input type="text" name="cardExpiry" onChange={handleInputChange} placeholder="MM/YY" className="w-full bg-gray-50 p-4 rounded-2xl border-2 border-transparent focus:border-[#DB4444] transition-all outline-none font-bold text-sm" />
                                                    <input type="password" name="cardCvv" onChange={handleInputChange} placeholder="CVV" className="w-full bg-gray-50 p-4 rounded-2xl border-2 border-transparent focus:border-[#DB4444] transition-all outline-none font-bold text-sm" />
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            </div>

                            {/* Right Side: Summary */}
                            <motion.div variants={itemVariants} className="w-full lg:w-[400px] sticky top-32 h-fit">
                                <div className="bg-white rounded-[3rem] p-10 shadow-2xl shadow-gray-200/50 border border-white">
                                    <h2 className="text-2xl font-bold mb-8 pb-6 border-b border-gray-100 flex items-center justify-between">
                                        Review Bag <span className="text-[#DB4444] bg-red-50 px-3 py-1 rounded-full text-xs">{cart.length} ITEMS</span>
                                    </h2>

                                    <div className="space-y-4 max-h-60 overflow-y-auto pr-2 mb-8 no-scrollbar">
                                        {cart.map(it => (
                                            <div key={it._id} className="flex gap-4 items-center group">
                                                <div className="w-16 h-16 bg-gray-50 rounded-2xl p-2 flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
                                                    <img src={it.image} alt={it.name} className="w-full h-full object-contain" />
                                                </div>
                                                <div className="flex-1">
                                                    <h4 className="text-sm font-bold text-gray-900 truncate max-w-[180px]">{it.name}</h4>
                                                    <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">{it.quantity}X ${it.price}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="space-y-4 mb-10 pt-8 border-t border-gray-50 font-bold uppercase tracking-widest text-[10px] text-gray-400">
                                        <div className="flex justify-between">
                                            <span>Subtotal</span>
                                            <span className="text-gray-900">${totalPrice}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Shipping Cost</span>
                                            <span className="text-green-500 font-black">COMPLIMENTARY</span>
                                        </div>
                                        <div className="flex justify-between items-end pt-4 border-t border-gray-50">
                                            <span className="text-gray-900 text-xs">Total Due</span>
                                            <span className="text-4xl font-bold text-[#DB4444] tracking-tighter">${totalPrice}</span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handlePlaceOrder}
                                        disabled={loading || cart.length === 0}
                                        className="w-full py-6 rounded-3xl font-bold text-lg bg-[#DB4444] text-white hover:bg-gray-900 active:scale-95 transition-all shadow-xl shadow-red-100 uppercase"
                                    >
                                        {loading ? "PROCESSING..." : "Pay & Confirm"}
                                    </button>

                                    <Link to="/cart" className="w-full mt-6 text-gray-400 hover:text-gray-900 font-bold uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 group transition-colors">
                                        <MdArrowBack className="group-hover:-translate-x-1 transition-transform" />   Return to Bag
                                    </Link>
                                </div>
                            </motion.div>
                        </motion.div>
                    ) : (
                        <motion.div 
                            key="success-screen"
                            initial="hidden"
                            animate="visible"
                            variants={successVariants}
                            className="pt-32 flex flex-col items-center text-center px-5"
                        >
                            <motion.div 
                                animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                                transition={{ duration: 1, delay: 0.5 }}
                                className="w-32 h-32 bg-green-50 text-green-500 rounded-[3rem] flex items-center justify-center text-6xl mb-10 shadow-inner"
                            >
                                <MdCheckCircle />
                            </motion.div>
                            <motion.h2 variants={itemVariants} className="text-5xl font-bold text-gray-900 mb-6 tracking-tight">Success Confirmed!</motion.h2>
                            <motion.p variants={itemVariants} className="text-gray-400 font-medium mb-12 max-w-sm text-lg leading-relaxed">Your order was placed successfully. We'll send you a confirmation email shortly.</motion.p>
                            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                                <button onClick={() => navigate('/account')} className="px-12 py-5 bg-gray-900 text-white rounded-2xl font-bold hover:shadow-2xl transition-all active:scale-95">VIEW MY ORDERS</button>
                                <button onClick={() => navigate('/')} className="px-12 py-5 bg-[#DB4444] text-white rounded-2xl font-bold shadow-xl shadow-red-100 hover:bg-gray-900 transition-all active:scale-95">CONTINUE SHOPPING</button>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    )
}

export default CheckOut;