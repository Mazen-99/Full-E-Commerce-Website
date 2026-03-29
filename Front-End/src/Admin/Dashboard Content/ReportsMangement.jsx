import React, { useEffect, useState } from 'react'
import api from '../../API/api'
import { MdDeleteForever, MdEmail, MdPerson, MdCalendarToday } from "react-icons/md"
import { motion, AnimatePresence } from "framer-motion"
import toast from 'react-hot-toast'

const ReportsMangement = () => {
    const [reports, setReports] = useState([])
    const [loading, setLoading] = useState(false)

    const fetchReports = async (isInitial = false) => {
        try {
            if (isInitial) setLoading(true)
            const res = await api.get('/reports')
            setReports(res.data.Reports || [])
        } catch (err) {
            console.error(err)
            if (isInitial) toast.error('Failed to fetch reports')
        } finally {
            if (isInitial) setLoading(false)
        }
    }

    useEffect(() => {
        // Initial fetch
        fetchReports(true)

        // Set interval for polling every 5 seconds
        const interval = setInterval(() => {
            fetchReports(false)
        }, 5000)

        // Cleanup on unmount
        return () => clearInterval(interval)
    }, [])

    const handleDeleteReport = async (id) => {
        try {
            await api.delete(`/reports/${id}`)
            toast.success('Report deleted successfully')
            fetchReports()
        } catch (err) {
            toast.error('Failed to delete report')
        }
    }

    // Animation Variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    }

    const itemVariants = {
        hidden: { opacity: 0, y: 15 },
        visible: { opacity: 1, y: 0 }
    }

    return (
        <motion.div 
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className='p-4 md:p-8 bg-gray-50/50 min-h-screen'
        >
            <div className='max-w-6xl mx-auto'>
                <motion.div variants={itemVariants} className='mb-10'>
                    <h1 className='text-4xl font-extrabold text-gray-900 mb-2 tracking-tight'>
                        Customer <span className='text-[#DB4444]'>Reports</span>
                    </h1>
                    <p className='text-gray-500 font-medium'>Messages and feedback received from the contact form</p>
                </motion.div>

                {loading ? (
                    <div className='flex justify-center items-center h-64'>
                        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-[#DB4444]'></div>
                    </div>
                ) : (
                    <motion.div variants={containerVariants} className='grid grid-cols-1 gap-6'>
                        <AnimatePresence>
                            {reports.map((report) => (
                                <motion.div 
                                    key={report._id} 
                                    variants={itemVariants}
                                    layout
                                    initial="hidden"
                                    animate="visible"
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    whileHover={{ y: -3 }}
                                    className='bg-white rounded-[2.5rem] shadow-sm border border-gray-100 p-6 hover:shadow-xl hover:shadow-gray-200/50 transition-all relative group overflow-hidden'
                                >
                                    <div className='flex flex-col md:flex-row justify-between gap-6'>
                                        <div className='flex-1'>
                                            <div className='flex items-center gap-4 mb-5'>
                                                <div className='w-14 h-14 bg-red-50 text-[#DB4444] rounded-2xl flex items-center justify-center text-2xl shadow-inner'>
                                                    <MdPerson />
                                                </div>
                                                <div>
                                                    <h3 className='font-bold text-gray-900 text-lg'>{report.name}</h3>
                                                    <div className='flex items-center gap-2 text-gray-500 text-sm font-medium'>
                                                        <MdEmail className='text-gray-400' />
                                                        <span className='hover:text-[#DB4444] transition-colors cursor-pointer'>{report.email}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className='bg-gray-50 rounded-2xl p-6 text-gray-700 leading-relaxed italic border border-gray-100 relative'>
                                                <span className="text-4xl text-gray-200 absolute -top-1 left-2">"</span>
                                                {report.message}
                                                <span className="text-4xl text-gray-200 absolute -bottom-4 right-2">"</span>
                                            </div>
                                        </div>

                                        <div className='flex flex-col justify-between items-end gap-6'>
                                            <div className='flex items-center gap-2 text-gray-400 text-[10px] font-bold uppercase tracking-widest bg-gray-50 px-4 py-2 rounded-full border border-gray-100'>
                                                <MdCalendarToday />
                                                {new Date(report.date).toLocaleDateString()} at {new Date(report.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                            <motion.button
                                                whileHover={{ scale: 1.1, rotate: 5 }}
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => handleDeleteReport(report._id)}
                                                className='p-4 text-red-500 bg-red-50 rounded-2xl hover:bg-red-500 hover:text-white transition-all shadow-sm cursor-pointer'
                                                title='Delete Report'
                                            >
                                                <MdDeleteForever className='text-3xl' />
                                            </motion.button>
                                        </div>
                                    </div>
                                    {/* Decorative underline */}
                                    <div className="absolute bottom-0 left-0 h-1 bg-[#DB4444] opacity-0 group-hover:opacity-100 transition-opacity w-full"></div>
                                </motion.div>
                            ))}
                        </AnimatePresence>

                        {reports.length === 0 && (
                            <motion.div 
                                variants={itemVariants}
                                className='text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-gray-100'
                            >
                                <div className="text-5xl mb-4">🎉</div>
                                <p className='text-gray-400 font-bold uppercase tracking-widest text-xs'>No reports found yet. All clear!</p>
                            </motion.div>
                        )}
                    </motion.div>
                )}
            </div>
        </motion.div>
    )
}

export default ReportsMangement
