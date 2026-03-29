import React from "react"
import { motion } from "framer-motion"
import { MdSecurity, MdDataUsage, MdShield, MdShare, MdCookie, MdVerifiedUser, MdUpdate, MdContactSupport } from "react-icons/md"

const PrivacyPolicy = () => {
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { 
            opacity: 1, 
            transition: { staggerChildren: 0.15, delayChildren: 0.1 } 
        }
    }

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
    }

    const sections = [
        { title: "1. Information We Collect", icon: <MdDataUsage />, items: ["Name, email address, and account details sign up.", "Shipping address and contact number for orders.", "Secure payment information processing.", "Technical browser data and cookies."] },
        { title: "2. How We Use Information", icon: <MdShield />, items: ["Process and deliver orders effectively.", "Real-time customer support & inquiries.", "Website UX & performance optimization.", "Subscription-based promotional updates."] },
        { title: "3. Information Protection", icon: <MdSecurity />, text: "Passwords are encrypted and stored using military-grade security standards. We do not sell, rent, or trade your personal data to any third parties under any circumstances." },
        { title: "4. Sharing of Information", icon: <MdShare />, text: "We only share data with verified shipping partners and secure payment gateways to complete your transactions and fulfill legal requirements." },
        { title: "5. Cookie Policy", icon: <MdCookie />, text: "We use cookies to enhance your journey, like remembering items in your cart. You can manage cookie preferences in your browser settings easily." },
        { title: "6. Your Rights", icon: <MdVerifiedUser />, items: ["Full access to update or delete your data.", "One-click opt-out from communications.", "Formal request for total account removal."] },
        { title: "7. Policy Updates", icon: <MdUpdate />, text: "We periodically update this policy. Any changes will be announced here with a revised effective date for full transparency." },
        { title: "8. Reach Out To Us", icon: <MdContactSupport />, text: "If you have privacy concerns, contact our dedicated support team at mazen.e.commerce.support@gmail.com or via +20 123 456 789." }
    ]

    return (
        <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={containerVariants}
            className='pt-28 pb-20 md:px-10 px-5 bg-gray-50/20'
        >
            <div className="max-w-4xl mx-auto">
                <motion.div variants={itemVariants} className="text-center mb-16">
                    <h1 className="text-5xl font-black text-gray-900 tracking-tighter mb-4">Privacy <span className="text-[#DB4444]">Policy</span></h1>
                    <p className="text-gray-400 font-bold uppercase tracking-[0.3em] text-[10px]">Effective: March 2026 • Version 2.1</p>
                </motion.div>

                <div className="bg-white shadow-2xl shadow-gray-200/50 rounded-[3rem] p-10 md:p-16 border border-white">
                    {sections.map((sec, idx) => (
                        <motion.section 
                            key={idx} 
                            variants={itemVariants} 
                            className={`mb-12 ${idx !== sections.length - 1 ? 'pb-12 border-b border-gray-50' : ''}`}
                        >
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-12 h-12 bg-red-50 text-[#DB4444] rounded-2xl flex items-center justify-center text-2xl shadow-sm">
                                    {sec.icon}
                                </div>
                                <h2 className="text-2xl font-black text-gray-900 tracking-tight">{sec.title}</h2>
                            </div>
                            
                            {sec.items ? (
                                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {sec.items.map((it, i) => (
                                        <li key={i} className="flex items-start gap-3 p-4 bg-gray-50 rounded-2xl text-sm font-bold text-gray-600">
                                            <div className="w-1.5 h-1.5 bg-[#DB4444] rounded-full mt-1.5 flex-shrink-0"></div>
                                            {it}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-gray-500 leading-relaxed font-medium text-lg pl-2 border-l-4 border-red-50">
                                    {sec.text}
                                </p>
                            )}
                        </motion.section>
                    ))}

                    <motion.div variants={itemVariants} className="mt-16 text-center">
                        <p className="text-gray-300 font-bold text-[9px] uppercase tracking-[0.5em] mb-4">Dedicated to your security &copy; {new Date().getFullYear()}</p>
                    </motion.div>
                </div>
            </div>
        </motion.div>
    )
}

export default PrivacyPolicy
