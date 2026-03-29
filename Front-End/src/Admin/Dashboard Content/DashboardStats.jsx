import React, { useEffect, useState } from 'react'
import api from '../../API/api'
import { MdPeople, MdInventory, MdShoppingBag, MdAttachMoney, MdArrowUpward, MdOutlineReceiptLong } from 'react-icons/md'
import { motion } from "framer-motion"
import toast from 'react-hot-toast'

const DashboardStats = ({ onSectionChange }) => {
    const [stats, setStats] = useState(null)
    const [recentOrders, setRecentOrders] = useState([])
    const [loading, setLoading] = useState(true)

    const fetchStats = async (isBackground = false) => {
        try {
            if (!isBackground) setLoading(true)
            const res = await api.get('/stats')
            setStats(res.data.Stats)
            setRecentOrders(res.data.RecentOrders)
        } catch (err) {
            console.error(err)
            if (!isBackground) toast.error("Failed to load dashboard data")
        } finally {
            if (!isBackground) setLoading(false)
        }
    }

    useEffect(() => {
        fetchStats()
        // Auto-refresh every 5 seconds in background
        const interval = setInterval(() => {
            fetchStats(true)
        }, 5000)

        return () => clearInterval(interval)
    }, [])

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
        </div>
    )

    const statCards = [
        { 
            title: 'Total Users', 
            value: stats?.totalUsers || 0, 
            icon: <MdPeople />, 
            color: 'bg-blue-50 text-blue-600',
            trend: '+12% from last month' 
        },
        { 
            title: 'Total Products', 
            value: stats?.totalProducts || 0, 
            icon: <MdInventory />, 
            color: 'bg-purple-50 text-purple-600',
            trend: 'In Stock' 
        },
        { 
            title: 'Total Orders', 
            value: stats?.totalOrders || 0, 
            icon: <MdShoppingBag />, 
            color: 'bg-orange-50 text-orange-600',
            trend: 'Orders Placed' 
        },
        { 
            title: 'Total Revenue', 
            value: `$${stats?.totalRevenue?.toLocaleString() || 0}`, 
            icon: <MdAttachMoney />, 
            color: 'bg-green-50 text-green-600',
            trend: 'Direct Earnings' 
        },
    ]

    // Animation Variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    }

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    }

    return (
        <motion.div 
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="p-4 md:p-8"
        >
            <motion.div variants={itemVariants} className="flex items-center gap-4 mb-10">
                <div className="w-14 h-14 bg-red-50 text-[#DB4444] rounded-2xl flex items-center justify-center text-3xl shadow-sm">
                    <MdOutlineReceiptLong />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Dashboard Overview</h1>
                    <p className="text-gray-400 font-medium text-sm">Welcome back! Here's what's happening today.</p>
                </div>
            </motion.div>

            {/* Stat Cards Grid */}
            <motion.div variants={containerVariants} className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                {statCards.map((stat, idx) => (
                    <motion.div 
                        key={idx} 
                        variants={itemVariants}
                        whileHover={{ y: -5 }}
                        className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-50 hover:shadow-xl hover:shadow-gray-100 transition-all group overflow-hidden relative"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className={`w-14 h-14 ${stat.color} rounded-2xl flex items-center justify-center text-3xl transition-transform group-hover:scale-110 duration-500`}>
                                {stat.icon}
                            </div>
                            <div className="flex items-center gap-1 text-green-500 text-xs font-bold bg-green-50 px-2.5 py-1.5 rounded-full">
                                <MdArrowUpward />
                                {idx === 3 ? 'Active' : 'Global'}
                            </div>
                        </div>
                        <div>
                            <p className="text-gray-400 font-bold text-xs uppercase tracking-widest mb-1">{stat.title}</p>
                            <h3 className="text-3xl font-bold text-gray-900 tracking-tight">{stat.value}</h3>
                        </div>
                        {/* Abstract Background Elements */}
                        <div className={`absolute -right-4 -bottom-4 w-24 h-24 ${stat.color} opacity-[0.03] rounded-full`}></div>
                    </motion.div>
                ))}
            </motion.div>

            {/* Bottom Section: Recent Activities */}
            <div className="grid grid-cols-1 gap-8">
                {/* Recent Orders Table */}
                <motion.div variants={itemVariants} className="lg:col-span-2 bg-white rounded-[2.5rem] shadow-xl shadow-gray-100 border border-gray-50 overflow-hidden">
                    <div className="p-8 border-b border-gray-50 flex items-center justify-between">
                        <h2 className="text-xl font-bold text-gray-900 tracking-tight">Latest Order</h2>
                        <motion.button 
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => onSectionChange('orders')}
                            className="text-[#DB4444] text-sm font-bold hover:underline px-4 py-2 bg-red-50/50 rounded-xl transition-colors cursor-pointer"
                        >
                            View All
                        </motion.button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">
                                <tr>
                                    <th className="px-8 py-5">Customer</th>
                                    <th className="px-8 py-5">Status</th>
                                    <th className="px-8 py-5 text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {!recentOrders || recentOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan="3" className="px-8 py-10 text-center text-gray-400 font-bold italic">No orders yet...</td>
                                    </tr>
                                ) : (
                                    <tr className="bg-red-50/30 group">
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center font-bold text-gray-400 overflow-hidden text-xs uppercase shadow-sm">
                                                    {recentOrders[0].User?.name?.charAt(0) || 'G'}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900 group-hover:text-[#DB4444] transition-colors">{recentOrders[0].User?.name || 'Guest'}</p>
                                                    <p className="text-[10px] text-gray-400 font-medium tracking-wider uppercase">#{recentOrders[0]._id.slice(-6)}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                                                recentOrders[0].status === 'delivered' ? 'bg-green-100 text-green-600' :
                                                recentOrders[0].status === 'canceled' ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-600'
                                            }`}>
                                                {recentOrders[0].status}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5 text-right font-bold text-gray-900">
                                            ${recentOrders[0].totalAmount?.toLocaleString()}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </motion.div>

                {/* Quick Shortcuts / Info Area */}
                <motion.div variants={itemVariants} className="space-y-6">
                    <motion.div 
                        whileHover={{ scale: 1.01 }}
                        className="bg-gray-900 p-8 rounded-[2.5rem] shadow-xl text-white relative overflow-hidden group"
                    >
                        <div className="relative z-10">
                            <h3 className="text-xl font-bold mb-2 tracking-tight">Need Help?</h3>
                            <p className="text-gray-400 text-sm font-medium mb-6 leading-relaxed">Contact with the developer to fix any issues. <a href="https://github.com/mazen-99" target="_blank" rel="noopener noreferrer" className="text-[#DB4444] hover:underline">@Mazen Ahmed</a></p>
                            <a href="https://wa.me/201118301578" target="_blank" rel="noopener noreferrer">
                                <motion.button 
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="w-full bg-[#DB4444] text-white py-4 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-[#c13e3e] transition-all shadow-xl shadow-red-900/20 cursor-pointer"
                                >
                                    Contact on Whatsapp
                                </motion.button>
                            </a>
                        </div>
                        {/* Decorative circle */}
                        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-[#DB4444] opacity-10 rounded-full group-hover:scale-150 transition-transform duration-700"></div>
                    </motion.div>

                    <motion.div 
                        whileHover={{ scale: 1.01 }}
                        className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-gray-100 border border-gray-50"
                    >
                        <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-6">Inventory Status</h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center bg-gray-50 p-4 rounded-2xl">
                                <span className="text-xs font-bold text-gray-500">Products in Stock</span>
                                <span className="text-lg font-bold text-[#DB4444]">{stats?.totalProducts || 0}</span>
                            </div>
                            <div className="flex justify-between items-center bg-gray-50 p-4 rounded-2xl">
                                <span className="text-xs font-bold text-gray-500">Categories</span>
                                <span className="text-lg font-bold text-gray-900">12</span>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            </div>
        </motion.div>
    )
}

export default DashboardStats
