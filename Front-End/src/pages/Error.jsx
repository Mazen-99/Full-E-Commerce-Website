import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MdGppBad, MdHome, MdLogin } from 'react-icons/md'

const Error = () => {
    const navigate = useNavigate()

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50/50 px-5 relative overflow-hidden">
            {/* Background blur elements */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl h-[500px] bg-[#DB4444]/5 rounded-full blur-[120px] -z-0"></div>
            
            <motion.div 
                initial={{ opacity: 0, scale: 0.8, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 100, damping: 15 }}
                className="bg-white/80 backdrop-blur-xl shadow-[0_32px_80px_-20px_rgba(0,0,0,0.1)] rounded-[3rem] p-12 md:p-16 max-w-xl w-full text-center border border-white relative z-10"
            >
                <motion.div 
                    animate={{ rotate: [0, -10, 10, -10, 0] }}
                    transition={{ repeat: Infinity, duration: 4 }}
                    className="w-24 h-24 bg-red-50 text-[#DB4444] rounded-[2.5rem] flex items-center justify-center text-5xl mx-auto mb-10 shadow-inner"
                >
                    <MdGppBad />
                </motion.div>
                
                <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4 tracking-tighter">Access <span className="text-[#DB4444]">Denied</span></h1>
                <p className="text-gray-400 font-medium text-lg mb-12 max-w-md mx-auto leading-relaxed">
                    It seems you've reached a restricted area or this page doesn't exist. Please sign in to continue or head back to the store.
                </p>
                
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                    <motion.div whileHover={{ y: -5 }} whileTap={{ scale: 0.95 }} className="flex-1">
                        <Link 
                            to='/login' 
                            className="w-full flex items-center justify-center gap-2 bg-[#DB4444] text-white py-5 px-8 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-red-100/50 hover:bg-gray-900 transition-all"
                        >
                            <MdLogin className="text-lg" /> Identification Login
                        </Link>
                    </motion.div>

                    <motion.div whileHover={{ y: -5 }} whileTap={{ scale: 0.95 }} className="flex-1">
                        <Link 
                            to='/' 
                            className="w-full flex items-center justify-center gap-2 bg-gray-950 text-white py-5 px-8 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-gray-800 transition-all"
                        >
                            <MdHome className="text-lg" /> Return To Store
                        </Link>
                    </motion.div>
                </div>

                <motion.button 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    onClick={() => navigate(-1)}
                    className="mt-12 text-gray-300 font-black uppercase tracking-[0.3em] text-[10px] hover:text-[#DB4444] transition-colors"
                >
                    &larr; Previous Page
                </motion.button>
            </motion.div>
        </div>
    )
}

export default Error
