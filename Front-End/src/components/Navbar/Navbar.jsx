import { Link, useLocation } from "react-router-dom"
import { motion } from "framer-motion"
import { MdDashboard } from "react-icons/md"
import Logo from "./Logo"
import Links from "./Links"
import User from "./User"
import Cart from "./Cart"
import { useUser } from "../../contexts/UserContext"

const Navbar = () => {
    const { pathname } = useLocation()
    const { user } = useUser()

    const navLinks = [
        { name: "Home", to: "/" },
        { name: "Favorite", to: "/favorite" },
        { name: "Login", to: "/login" },
    ]

    return (
        <motion.div 
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            className="fixed bg-white top-0 left-0 right-0 z-40 shadow-lg md:px-10 px-5 py-4 border-b border-gray-50"
        >
            <div className="flex items-center justify-between gap-4 max-w-7xl mx-auto h-full">
                {/* Left: Logo */}
                <div className="flex-shrink-0">
                    <Logo />
                </div>

                {/* Center: Navigation Links (Desktop Only) */}
                <div className="hidden md:flex items-center gap-10">
                    {navLinks.map((link) => {
                        const isActive = pathname === link.to
                        return (
                            <Link
                                key={link.to}
                                to={link.to}
                                className={`relative text-[15px] font-bold uppercase tracking-[0.2em] transition-all duration-300 py-2 ${
                                    isActive ? "text-[#DB4444]" : "text-gray-400 hover:text-gray-900"
                                }`}
                            >
                                {link.name}
                                {isActive && (
                                    <motion.div 
                                        layoutId="navUnderline"
                                        className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#DB4444] rounded-full"
                                        transition={{ type: "spring", stiffness: 350, damping: 30 }}
                                    />
                                )}
                            </Link>
                        )
                    })}
                </div>

                {/* Right: Icons & Menu */}
                <div className="flex items-center md:gap-10 gap-8">
                    {/* Shop Icons */}
                    <div className="flex items-center md:gap-10 gap-8 border-l border-gray-100 pl-4 md:pl-6">
                        <User />
                        <Cart />
                    </div>
                    {/* Dashboard Icon for Admin */}
                    {user?.role === "admin" && (
                        <Link
                            to="/admin/dashboard"
                            className="text-4xl text-[#DB4444] transition-transform duration-300 ease-in-out hover:scale-110 md:block hidden"
                            title="Admin Dashboard"
                        >
                            <MdDashboard />
                        </Link>
                    )}

                    {/* Mobile Menu Toggle */}
                    <div className="md:hidden">
                        <Links />
                    </div>
                </div>
            </div>
        </motion.div>
    )
}

export default Navbar