import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCart } from '../contexts/CartContext'
import { MdDelete, MdAdd, MdRemove, MdShoppingCartCheckout, MdArrowBack } from 'react-icons/md'
import { useNavigate, Link } from 'react-router-dom'
import { FaShoppingCart } from "react-icons/fa"

const Cart = () => {
  const { cart, updateQty, removeFromCart, totalPrice, totalCount, clearCart, loading } = useCart()
  const navigate = useNavigate()

  // Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  }

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, scale: 0.95, x: 50, transition: { duration: 0.2 } }
  }

  const summaryVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        className="rounded-full h-16 w-16 border-b-2 border-[#DB4444]"
      />
    </div>
  )

  return (
    <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="pt-28 pb-20 px-5 md:px-10 min-h-screen bg-gray-50/50"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-12">
          <motion.div variants={itemVariants}>
            <h1 className="text-5xl font-bold text-gray-900 tracking-tighter">Your <span className="text-[#DB4444]">Shopping Bag</span></h1>
            <p className="text-gray-400 font-bold mt-2 uppercase tracking-widest text-xs">Total {totalCount} items in your bag</p>
          </motion.div>
          <motion.button
            variants={itemVariants}
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-400 hover:text-[#DB4444] font-bold uppercase tracking-widest text-xs transition-colors group"
          >
            <MdArrowBack className="text-xl group-hover:-translate-x-2 transition-transform" />
            Continue Shopping
          </motion.button>
        </div>

        {cart.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[3rem] p-20 text-center border-2 border-dashed border-gray-100 flex flex-col items-center"
          >
            <div className="w-32 h-32 bg-gray-50 rounded-full flex items-center justify-center mb-6 text-6xl text-gray-200">
                <FaShoppingCart />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Your bag is empty!</h2>
            <p className="text-gray-400 mb-10 font-medium max-w-sm">Looks like you haven't added anything to your cart yet. Go back and discover our amazing products!</p>
            <Link
              to="/"
              className="bg-[#DB4444] text-white px-10 py-5 rounded-2xl font-bold hover:bg-gray-900 transition-all shadow-xl shadow-red-100 active:scale-95"
            >
              START SHOPPING
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-10 items-start">
            {/* Items List */}
            <div className="xl:col-span-2 space-y-6">
              <AnimatePresence mode='popLayout'>
                {cart.map((product) => (
                    <motion.div 
                        key={product._id} 
                        variants={itemVariants}
                        layout
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-white flex flex-col sm:flex-row items-center gap-8 group hover:shadow-xl transition-shadow relative overflow-hidden"
                    >
                    <div className="w-32 h-32 bg-gray-50 rounded-[2rem] p-4 flex items-center justify-center overflow-hidden flex-shrink-0 group-hover:bg-red-50/30 transition-colors">
                        <img src={product.image} alt={product.name} className="w-full h-full object-contain transform group-hover:scale-110 transition-transform duration-500" />
                    </div>

                    <div className="flex-1 text-center sm:text-left">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-1 block">{product.category}</span>
                        <h3 className="text-xl font-bold text-gray-900 mb-2 truncate max-w-[300px]">{product.name}</h3>
                        <p className="text-[#DB4444] font-bold text-2xl mb-4 sm:mb-0">${product.price}</p>
                    </div>

                    <div className="flex items-center gap-4 bg-gray-50 p-2 rounded-2xl border border-gray-100">
                        <button
                        onClick={() => product.quantity > 1 && updateQty(product._id, product.quantity - 1)}
                        className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-gray-400 hover:text-[#DB4444] hover:shadow-md transition-all active:scale-90"
                        >
                        <MdRemove className="text-xl" />
                        </button>
                        <span className="font-bold text-lg w-6 text-center">{product.quantity}</span>
                        <button
                        onClick={() => updateQty(product._id, product.quantity + 1)}
                        className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-gray-400 hover:text-[#DB4444] hover:shadow-md transition-all active:scale-90"
                        >
                        <MdAdd className="text-xl" />
                        </button>
                    </div>

                    <button
                        onClick={() => removeFromCart(product._id)}
                        className="p-4 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all active:scale-90"
                    >
                        <MdDelete className="text-2xl" />
                    </button>
                    </motion.div>
                ))}
              </AnimatePresence>

              <motion.div variants={itemVariants} className="flex justify-end pt-4">
                <button
                  onClick={clearCart}
                  className="text-gray-400 hover:text-[#DB4444] font-bold uppercase tracking-widest text-xs flex items-center gap-2 group"
                >
                  <MdDelete className="text-xl group-hover:animate-bounce" />
                  Discard entire Bag
                </button>
              </motion.div>
            </div>

            {/* Order Summary Checkout Box */}
            <motion.div 
                variants={summaryVariants}
                className="xl:col-span-1 sticky top-32"
            >
              <div className="bg-gray-900 rounded-[3rem] p-10 text-white shadow-2xl shadow-gray-200">
                <h2 className="text-2xl font-bold mb-10 pb-6 border-b border-white/5 uppercase tracking-widest flex items-center gap-3">
                  Summary <span className="w-10 h-0.5 bg-[#DB4444] rounded-full"></span>
                </h2>

                <div className="space-y-6 mb-12">
                  <div className="flex justify-between items-center text-gray-400 font-bold">
                    <span>Subtotal Products</span>
                    <span className="text-white">${totalPrice}</span>
                  </div>
                  <div className="flex justify-between items-center text-gray-400 font-bold">
                    <span>Estimated Shipping</span>
                    <span className="text-green-400">FREE</span>
                  </div>
                </div>

                <div className="flex justify-between items-center mb-12">
                  <span className="text-gray-400 font-bold uppercase tracking-widest text-sm">TOTAL AMOUNT</span>
                  <span className="text-4xl font-bold">${totalPrice}</span>
                </div>

                <Link
                  to="/checkout"
                  className="w-full bg-[#DB4444] py-6 rounded-3xl font-bold text-lg flex items-center justify-center gap-4 hover:scale-105 active:scale-95 transition-all shadow-xl shadow-red-900/40"
                >
                  <MdShoppingCartCheckout className="text-2xl" />
                  CHECKOUT NOW
                </Link>

                <p className="text-center text-[10px] text-gray-500 mt-10 font-bold uppercase tracking-widest">Secure Payment Processing</p>
                <div className="flex justify-center gap-4 mt-4 opacity-30 grayscale hover:grayscale-0 transition-all">
                  <div className="w-10 h-6 bg-white rounded-md"></div>
                  <div className="w-10 h-6 bg-white rounded-md"></div>
                  <div className="w-10 h-6 bg-white rounded-md"></div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default Cart;
