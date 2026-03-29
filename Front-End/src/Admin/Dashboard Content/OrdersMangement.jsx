import React, { useEffect, useState } from 'react'
import api from '../../API/api'
import { MdOutlineReceiptLong, MdDeleteSweep, MdCheckCircle, MdLocalShipping, MdPendingActions, MdCancel, MdMoreVert, MdVisibility, MdClose, MdPhone, MdLocationOn, MdPerson, MdEmail, MdShoppingBag } from 'react-icons/md'
import { motion, AnimatePresence } from "framer-motion"
import toast from 'react-hot-toast'

const OrdersMangement = () => {
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)

    const [showDeleteModal, setShowDeleteModal] = useState(false)
    const [orderToDelete, setOrderToDelete] = useState(null)
    const [isDeleting, setIsDeleting] = useState(false)

    // Details Modal State
    const [showDetailsModal, setShowDetailsModal] = useState(false)
    const [selectedOrder, setSelectedOrder] = useState(null)

    // Active Dropdown State
    const [activeDropdown, setActiveDropdown] = useState(null)

    const fetchOrders = async () => {
        try {
            setLoading(true)
            const res = await api.get('/orders')
            setOrders(res.data.Orders || [])
        } catch (err) {
            console.error(err)
            toast.error("Failed to fetch orders")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchOrders()
        // Auto-refresh every 5 seconds
        const interval = setInterval(() => {
            // Background fetch without full loading state if already have data
            api.get('/orders').then(res => {
                setOrders(res.data.Orders || [])
            }).catch(err => console.error("Poll error", err))
        }, 5000)

        return () => clearInterval(interval)
    }, [])

    const handleUpdateStatus = async (orderId, newStatus) => {
        try {
            await api.put(`/orders/${orderId}`, { status: newStatus })
            toast.success(`Order set to ${newStatus}`)
            fetchOrders() 
            if (selectedOrder?._id === orderId) {
                setSelectedOrder({ ...selectedOrder, status: newStatus })
            }
        } catch (err) {
            toast.error("Update failed")
        }
    }

    const handleDeleteClick = (order) => {
        setOrderToDelete(order)
        setShowDeleteModal(true)
        setActiveDropdown(null)
    }

    const handleShowDetails = (order) => {
        setSelectedOrder(order)
        setShowDetailsModal(true)
        setActiveDropdown(null)
    }

    const confirmDelete = async () => {
        if (!orderToDelete) return
        try {
            setIsDeleting(true)
            await api.delete(`/orders/${orderToDelete._id}`)
            toast.success("Order deleted")
            setOrders(orders.filter(o => o._id !== orderToDelete._id))
            setShowDeleteModal(false)
            setOrderToDelete(null)
        } catch (err) {
            toast.error("Delete failed")
        } finally {
            setIsDeleting(false)
        }
    }

    const getStatusIcon = (status) => {
        switch (status) {
            case 'pending': return <MdPendingActions className="text-yellow-500" />
            case 'shipped': return <MdLocalShipping className="text-blue-500" />
            case 'delivered': return <MdCheckCircle className="text-green-500" />
            case 'canceled': return <MdCancel className="text-red-500" />
            default: return null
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

    const modalVariants = {
        hidden: { opacity: 0, scale: 0.95, y: 20 },
        visible: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", damping: 25, stiffness: 300 } },
        exit: { opacity: 0, scale: 0.95, y: 20 }
    }

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
        </div>
    )

    return (
        <motion.div 
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="p-4 md:p-8 min-h-screen"
        >
            <motion.div variants={itemVariants} className="flex items-center gap-4 mb-10">
                <div className="w-14 h-14 bg-red-50 text-[#DB4444] rounded-2xl flex items-center justify-center text-3xl shadow-sm">
                    <MdOutlineReceiptLong />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Orders Management</h1>
                    <p className="text-gray-400 font-medium text-sm">Review, track, and update customer orders.</p>
                </div>
            </motion.div>

            <motion.div variants={itemVariants} className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-100 border border-gray-50 overflow-visible">
                <div className="overflow-x-auto overflow-visible">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-100">
                                <th className="px-8 py-6 text-xs font-bold uppercase tracking-[0.2em] text-gray-400">Order & Customer</th>
                                <th className="px-8 py-6 text-xs font-bold uppercase tracking-[0.2em] text-gray-400">Items Summary</th>
                                <th className="px-8 py-6 text-xs font-bold uppercase tracking-[0.2em] text-gray-400">Total</th>
                                <th className="px-8 py-6 text-xs font-bold uppercase tracking-[0.2em] text-gray-400">Status</th>
                                <th className="px-8 py-6 text-xs font-bold uppercase tracking-[0.2em] text-gray-400 text-center">Actions</th>
                            </tr>
                        </thead>
                        <motion.tbody 
                            variants={containerVariants}
                            className="divide-y divide-gray-50"
                        >
                            {orders.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-8 py-20 text-center text-gray-400 font-bold italic">No orders found.</td>
                                </tr>
                            ) : orders.map((order) => (
                                <motion.tr 
                                    key={order._id} 
                                    variants={itemVariants}
                                    className="hover:bg-gray-50/30 transition-colors group text-sm md:text-base"
                                >
                                    <td className="px-8 py-6">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-bold text-[#DB4444] mb-1 uppercase tracking-widest bg-red-50 px-2 py-0.5 rounded-full w-fit">#{order._id.slice(-6).toUpperCase()}</span>
                                            <span className="font-bold text-gray-900 leading-tight mb-0.5">{order.User?.name || 'Guest'}</span>
                                            <span className="text-[10px] text-gray-400 font-bold overflow-hidden text-ellipsis whitespace-nowrap max-w-[150px]">{order.User?.email}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-3">
                                            <div className="flex -space-x-3">
                                                {order.items.slice(0, 3).map((it, idx) => (
                                                    <motion.div 
                                                        key={idx} 
                                                        whileHover={{ y: -5, zIndex: 10 }}
                                                        className="w-9 h-9 rounded-xl border-2 border-white bg-white shadow-sm overflow-hidden flex items-center justify-center p-1.5 cursor-help"
                                                    >
                                                        <img src={it.product?.image} alt="" className="w-full h-full object-contain" />
                                                    </motion.div>
                                                ))}
                                                {order.items.length > 3 && (
                                                    <div className="w-9 h-9 rounded-xl border-2 border-white bg-gray-900 flex items-center justify-center text-[10px] font-bold text-white shadow-sm">
                                                        +{order.items.length - 3}
                                                    </div>
                                                )}
                                            </div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{order.items.length} items</p>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className="text-base font-bold text-gray-900 tabular-nums">${order.totalAmount?.toLocaleString()}</span>
                                    </td>
                                    <td className="px-8 py-6">
                                        <motion.span 
                                            whileHover={{ scale: 1.05 }}
                                            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[9px] font-bold uppercase tracking-[0.15em] whitespace-nowrap transition-all ${order.status === 'delivered' ? 'bg-green-50 text-green-600' :
                                            order.status === 'shipped' ? 'bg-blue-50 text-blue-600' :
                                                order.status === 'canceled' ? 'bg-red-50 text-red-600' : 'bg-yellow-50 text-yellow-600'
                                            }`}>
                                            {getStatusIcon(order.status)}
                                            {order.status}
                                        </motion.span>
                                    </td>
                                    <td className="px-8 py-6 text-center relative overflow-visible">
                                        <motion.button 
                                            whileHover={{ scale: 1.1 }}
                                            whileTap={{ scale: 0.9 }}
                                            onClick={() => setActiveDropdown(activeDropdown === order._id ? null : order._id)}
                                            className="w-10 h-10 rounded-xl bg-gray-50 text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-all flex items-center justify-center mx-auto cursor-pointer"
                                        >
                                            <MdMoreVert size={24} />
                                        </motion.button>

                                        {/* Dropdown Menu */}
                                        <AnimatePresence>
                                            {activeDropdown === order._id && (
                                                <>
                                                    <motion.div 
                                                        initial={{ opacity: 0 }}
                                                        animate={{ opacity: 1 }}
                                                        exit={{ opacity: 0 }}
                                                        className="fixed inset-0 z-40" 
                                                        onClick={() => setActiveDropdown(null)} 
                                                    />
                                                    <motion.div 
                                                        initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                                        exit={{ opacity: 0, scale: 0.95, y: -10 }}
                                                        className="absolute right-8 top-16 w-48 bg-white rounded-2xl shadow-2xl border border-gray-50 py-3 z-50"
                                                    >
                                                        <motion.button 
                                                            whileHover={{ x: 5 }}
                                                            onClick={() => handleShowDetails(order)}
                                                            className="w-full px-5 py-3 text-left text-xs font-bold text-gray-600 hover:bg-red-50 hover:text-[#DB4444] transition-colors flex items-center gap-3 cursor-pointer"
                                                        >
                                                            <MdVisibility size={18} /> Show More
                                                        </motion.button>
                                                        <div className="my-2 border-t border-gray-50" />
                                                        <motion.button 
                                                            whileHover={{ x: 5 }}
                                                            onClick={() => handleDeleteClick(order)}
                                                            className="w-full px-5 py-3 text-left text-xs font-bold text-red-500 hover:bg-red-50 transition-colors flex items-center gap-3 cursor-pointer"
                                                        >
                                                            <MdDeleteSweep size={18} /> Delete Order
                                                        </motion.button>
                                                    </motion.div>
                                                </>
                                            )}
                                        </AnimatePresence>
                                    </td>
                                </motion.tr>
                            ))}
                        </motion.tbody>
                    </table>
                </div>
            </motion.div>

            {/* Order Details Modal */}
            <AnimatePresence>
                {showDetailsModal && selectedOrder && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-[80] p-4"
                    >
                        <motion.div 
                            variants={modalVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            className="bg-white rounded-[3rem] shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
                        >
                            {/* Modal Header */}
                            <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-gray-900 text-white rounded-2xl flex items-center justify-center text-xl">
                                        <MdShoppingBag />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Order Details</h2>
                                        <p className="text-[10px] text-[#DB4444] font-bold uppercase tracking-widest mt-0.5">ID: {selectedOrder._id}</p>
                                    </div>
                                </div>
                                <motion.button 
                                    whileHover={{ scale: 1.1, rotate: 90 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => setShowDetailsModal(false)}
                                    className="w-12 h-12 rounded-2xl bg-white text-gray-400 hover:text-red-500 transition-all flex items-center justify-center shadow-sm cursor-pointer"
                                >
                                    <MdClose size={24} />
                                </motion.button>
                            </div>

                            {/* Modal Body */}
                            <div className="overflow-y-auto p-8 custom-scrollbar">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
                                    {/* Customer Info */}
                                    <div className="space-y-6">
                                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-50 pb-3">Customer Information</h3>
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-4 text-gray-700">
                                                <div className="w-10 h-10 bg-blue-50 text-blue-500 rounded-xl flex items-center justify-center text-xl shadow-inner"><MdPerson /></div>
                                                <div>
                                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Name</p>
                                                    <p className="font-bold text-gray-900">{selectedOrder.User?.name || 'Guest'}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4 text-gray-700">
                                                <div className="w-10 h-10 bg-green-50 text-green-500 rounded-xl flex items-center justify-center text-xl shadow-inner"><MdEmail /></div>
                                                <div>
                                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Email</p>
                                                    <p className="font-bold text-gray-900">{selectedOrder.User?.email || 'N/A'}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4 text-gray-700">
                                                <div className="w-10 h-10 bg-purple-50 text-purple-500 rounded-xl flex items-center justify-center text-xl shadow-inner"><MdPhone /></div>
                                                <div>
                                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Phone Number</p>
                                                    <p className="font-bold text-gray-900">{selectedOrder.shippingAddress?.phone || selectedOrder.phone || 'No phone provided'}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Shipping Info & Status */}
                                    <div className="space-y-6">
                                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-50 pb-3">Delivery & Status</h3>
                                        <div className="space-y-4">
                                            <div className="flex items-start gap-4 text-gray-700">
                                                <div className="w-10 h-10 bg-red-50 text-red-500 rounded-xl flex items-center justify-center text-xl shadow-inner flex-shrink-0"><MdLocationOn /></div>
                                                <div>
                                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Delivery Address</p>
                                                    <p className="font-bold text-gray-900 leading-relaxed text-sm">
                                                        {selectedOrder.shippingAddress?.address || 
                                                         (selectedOrder.shippingAddress?.street ? `${selectedOrder.shippingAddress.street}, ${selectedOrder.shippingAddress.city}` : 'Address not registered')}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="p-4 bg-gray-50 rounded-2xl">
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3">Update Order Progress</p>
                                                <div className="flex flex-wrap gap-2">
                                                    {['pending', 'shipped', 'delivered', 'canceled'].map((s) => (
                                                        <motion.button
                                                            whileHover={{ scale: 1.05 }}
                                                            whileTap={{ scale: 0.95 }}
                                                            key={s}
                                                            onClick={() => handleUpdateStatus(selectedOrder._id, s)}
                                                            className={`px-4 py-2 rounded-xl text-[9px] font-bold uppercase tracking-widest transition-all cursor-pointer ${
                                                                selectedOrder.status === s 
                                                                ? 'bg-gray-900 text-white shadow-lg' 
                                                                : 'bg-white text-gray-500 hover:bg-gray-200 shadow-sm'
                                                            }`}
                                                        >
                                                            {s}
                                                        </motion.button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Products Table */}
                                <div className="space-y-6">
                                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-50 pb-3">Ordered Items</h3>
                                    <div className="bg-gray-50 rounded-3xl overflow-hidden shadow-inner">
                                        <table className="w-full text-left">
                                            <thead className="bg-gray-900/5 text-[9px] font-bold uppercase tracking-widest text-gray-500">
                                                <tr>
                                                    <th className="px-6 py-4">Product</th>
                                                    <th className="px-6 py-4 text-center">Qty</th>
                                                    <th className="px-6 py-4 text-right">Price</th>
                                                    <th className="px-6 py-4 text-right">Total</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {selectedOrder.items.map((it, idx) => (
                                                    <tr key={idx} className="text-sm">
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-4">
                                                                <div className="w-12 h-12 bg-white rounded-xl p-1 shadow-sm overflow-hidden flex items-center justify-center flex-shrink-0">
                                                                    <img src={it.product?.image} alt="" className="w-full h-full object-contain" />
                                                                </div>
                                                                <span className="font-bold text-gray-900 truncate max-w-[200px]">{it.product?.name}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 text-center font-bold text-gray-400 italic">x{it.quantity}</td>
                                                        <td className="px-6 py-4 text-right font-medium text-gray-600">${it.price}</td>
                                                        <td className="px-6 py-4 text-right font-bold text-gray-900">${(it.price * it.quantity).toLocaleString()}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                            <tfoot>
                                                <tr className="bg-gray-900 text-white">
                                                    <td colSpan="3" className="px-6 py-5 text-right font-bold uppercase tracking-widest text-xs">Total Amount</td>
                                                    <td className="px-6 py-5 text-right font-bold text-xl text-[#DB4444]">${selectedOrder.totalAmount?.toLocaleString()}</td>
                                                </tr>
                                            </tfoot>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}

                {showDeleteModal && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[100] p-4"
                    >
                        <motion.div 
                            variants={modalVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            className="bg-white rounded-[2.5rem] shadow-2xl max-w-sm w-full p-8"
                        >
                            <div className="text-center">
                                <motion.div 
                                    initial={{ scale: 0.5, rotate: -45 }}
                                    animate={{ scale: 1, rotate: 0 }}
                                    className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner"
                                >
                                    <MdDeleteSweep size={48} />
                                </motion.div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-2">Delete Order?</h2>
                                <p className="text-gray-500 mb-8 leading-relaxed text-sm font-medium">
                                    Are you sure you want to remove order <b className="text-red-500">#{orderToDelete?._id.slice(-6).toUpperCase()}</b>? This action cannot be undone.
                                </p>
                                <div className="flex gap-4">
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => setShowDeleteModal(false)}
                                        className="flex-1 px-4 py-4 border-2 border-gray-100 text-gray-500 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-gray-50 transition-all cursor-pointer"
                                    >
                                        Cancel
                                    </motion.button>
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={confirmDelete}
                                        disabled={isDeleting}
                                        className="flex-1 px-4 py-4 bg-red-500 text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-red-600 shadow-xl shadow-red-200 transition-all disabled:opacity-50 cursor-pointer"
                                    >
                                        {isDeleting ? "Deleting..." : "Confirm"}
                                    </motion.button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    )
}

export default OrdersMangement
