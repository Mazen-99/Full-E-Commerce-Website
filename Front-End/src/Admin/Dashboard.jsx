import React, { useState } from 'react'
import Topbar from './Topbar'
import Sidebar from './Sidebar'
import DashboardStats from './Dashboard Content/DashboardStats'
import ProductManagement from './Dashboard Content/ProductsMangement'
import UserManagement from './Dashboard Content/UserMangement'
import ReportsMangement from './Dashboard Content/ReportsMangement'
import OrdersMangement from './Dashboard Content/OrdersMangement'
import { motion, AnimatePresence } from "framer-motion"

const Dashboard = () => {
    const [activeSection, setActiveSection] = useState('stats')
    const [showMobileSidebar, setShowMobileSidebar] = useState(false)

    const renderContent = () => {
        switch (activeSection) {
            case 'stats':
                return <DashboardStats onSectionChange={setActiveSection} />
            case 'products':
                return <ProductManagement />
            case 'orders':
                return <OrdersMangement />
            case 'users':
                return <UserManagement />
            case 'reports':
                return <ReportsMangement />
            default:
                return <DashboardStats />
        }
    }

    return (
        <div className='flex flex-col bg-gray-100 min-h-screen'>
            <div className='py-5 px-4 sm:px-6 lg:px-10'>
                <Topbar onMenuClick={() => setShowMobileSidebar(true)} />
            </div>
            <div className='flex flex-1 gap-4 sm:gap-5 px-4 sm:px-6 lg:px-10 pb-5'>
                {/* Desktop Sidebar */}
                <div className='hidden sm:block w-full sm:w-1/4'>
                    <Sidebar activeSection={activeSection} onSectionChange={setActiveSection} />
                </div>
                {/* Mobile Sidebar */}
                <div className={`fixed inset-y-0 right-0 w-2/3 sm:w-1/4 bg-white z-50 transform ${showMobileSidebar ? 'translate-x-0' : 'translate-x-full'} transition-transform duration-300 ease-in-out sm:hidden`}>
                    <Sidebar activeSection={activeSection} onSectionChange={(section) => { setActiveSection(section); setShowMobileSidebar(false) }} />
                </div>
                {/* Overlay for mobile sidebar */}
                {showMobileSidebar && (
                    <div className='fixed inset-0 bg-black/50 z-40 sm:hidden' onClick={() => setShowMobileSidebar(false)}></div>
                )}
                {/* Main Content */}
                <div className='flex-1 bg-white rounded-lg shadow-lg p-4 sm:p-5 overflow-y-auto min-h-[500px]'>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeSection}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                        >
                            {renderContent()}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </div>
    )
}

export default Dashboard
