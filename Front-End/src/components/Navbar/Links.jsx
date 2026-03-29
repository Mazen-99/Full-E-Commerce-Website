import { useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { FiMenu, FiX } from "react-icons/fi"
import { useUser } from "../../contexts/UserContext"

const Links = () => {
    const [isOpen, setIsOpen] = useState(false)
    const { pathname } = useLocation()
    const { user } = useUser()

    const navLinks = [
        { name: "Home", to: "/" },
        { name: "About", to: "/about" },
        { name: "Contact", to: "/contact" },
        { name: "Favorite", to: "/favorite" },
    ]

    const toggleMenu = () => setIsOpen(!isOpen)
    const closeMenu = () => setIsOpen(false)

    return (
        <div className="relative">
            {/* Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 backdrop-blur-sm z-40 transition-opacity"
                    onClick={closeMenu}
                />
            )}

            {/* Menu Toggle Button */}
            <button
                onClick={toggleMenu}
                className="text-3xl focus:outline-none z-50 cursor-pointer h-10 flex items-center transition-all text-[#DB4444]"
            >
                <FiMenu />
            </button>

            {/* Sidebar Menu */}
            <div
                className={`fixed top-0 right-0 h-full w-[70%] max-w-xs bg-white shadow-2xl z-50 transform ${isOpen ? "translate-x-0" : "translate-x-full"
                    } transition-transform duration-500 ease-in-out px-8 pt-10`}
            >
                <div className="flex items-center justify-between mb-12">
                    <h1 className="text-2xl font-bold text-[#DB4444] tracking-tight">E-Shop</h1>
                    <button 
                        onClick={closeMenu}
                        className="p-2 bg-gray-50 rounded-xl text-gray-400 hover:text-[#DB4444] transition-colors"
                    >
                        <FiX size={24} />
                    </button>
                </div>

                <div className="flex flex-col gap-3">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Navigation</p>
                    {navLinks.map((link) => (
                        <Link
                            key={link.to}
                            to={link.to}
                            onClick={closeMenu}
                            className={`flex items-center gap-4 text-base font-bold px-5 py-4 rounded-2xl transition-all duration-300 ${pathname === link.to
                                    ? "bg-[#DB4444] text-white shadow-lg shadow-red-200"
                                    : "text-gray-600 hover:bg-gray-50 hover:pl-7"
                                }`}
                        >
                            {link.name}
                        </Link>
                    ))}

                    {/* Conditional Admin Link in Sidebar for Mobile */}
                    {user?.role === "admin" && (
                        <div className="mt-8 pt-8 border-t border-gray-100">
                            <p className="text-[10px] font-bold text-[#DB4444] uppercase tracking-widest mb-4">Management</p>
                            <Link
                                to="/admin/dashboard"
                                onClick={closeMenu}
                                className={`flex items-center gap-4 text-base font-bold px-5 py-4 rounded-2xl transition-all duration-300 ${pathname === "/admin/dashboard"
                                        ? "bg-gray-900 text-white shadow-lg"
                                        : "text-gray-600 hover:bg-gray-50 hover:pl-7"
                                    }`}
                            >
                                Admin Dashboard
                            </Link>
                        </div>
                    )}
                </div>

                <div className="absolute bottom-10 left-8 right-8 text-center">
                    <p className="text-[11px] font-bold text-gray-300">© {new Date().getFullYear()} Mazen Ahmed</p>
                </div>
            </div>
        </div>
    )
}

export default Links
