import { useState, useEffect, useRef } from "react"
import toast from 'react-hot-toast'
import { FaRegUserCircle } from "react-icons/fa"
import { Link, useNavigate } from "react-router-dom"
import { useUser } from "../../contexts/UserContext"

const User = () => {
    const [isOpen, setIsOpen] = useState(false)
    const { user, logout } = useUser()
    const menuRef = useRef(null)

    const toggleMenu = () => setIsOpen(!isOpen)
    const closeMenu = () => setIsOpen(false)
    const navigate = useNavigate()

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                closeMenu()
            }
        }

        document.addEventListener("mousedown", handleClickOutside)
        return () => {
            document.removeEventListener("mousedown", handleClickOutside)
        }
    }, [])

    const UserBeforLogin = [
        { name: "Log In", to: "/login" },
        { name: "Sign Up", to: "/signup" },
    ]

    const UserAfterLogin = [
        { name: "Account", to: "/account" },
        { name: "Logout", to: "/login" },
    ]

    return (
        <div className="relative h-10"
            ref={menuRef}>
            <button
                className="flex items-center justify-center h-full text-3xl text-[#DB4444] cursor-pointer relative transition-transform duration-300 ease-in-out hover:scale-110"
                onClick={toggleMenu}
            >
                {user?.avatar ? (
                    <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-12 h-12 rounded-full object-cover border-2 border-[#DB4444]"
                    />
                ) : (
                    <FaRegUserCircle className="w-9 h-9 text-3xl text-[#DB4444]" />
                )}

            </button>

            {isOpen && (
                <div className="absolute right-[-3.5rem] mt-4 w-44 bg-white shadow-lg rounded-lg z-50 animate-dropdown">
                    <span className="absolute top-[-0.7rem] right-17 w-0 h-0 border-x-[0.7rem] border-x-transparent border-b-[#DB4444] border-b-[0.7rem]"></span>

                    <div className="p-3 flex flex-col items-center">
                        {!user ? (
                            UserBeforLogin.map((item, index) => (
                                <Link
                                    key={index}
                                    to={item.to}
                                    onClick={closeMenu}
                                    className="block w-full text-center text-black px-3 py-2 mb-1 text-lg transition duration-200 ease-in-out hover:text-[#DB4444] hover:font-semibold transation-all cursor-pointer"
                                >
                                    {item.name}
                                </Link>
                            ))
                        ) : (
                            UserAfterLogin.map((item, index) =>
                                item.name === "Logout" ? (
                                    <button
                                        key={index}
                                        onClick={() => {
                                            logout()
                                            toast.success("Logged out successfully")
                                            closeMenu()
                                        }}
                                        className="block w-full text-center text-black px-3 py-2 mb-1 text-lg transition duration-200 ease-in-out hover:text-[#DB4444] hover:font-semibold cursor-pointer"
                                    >
                                        {item.name}
                                    </button>
                                ) : (
                                    <Link
                                        key={index}
                                        to={item.to}
                                        onClick={closeMenu}
                                        className="block w-full text-center text-black px-3 py-2 mb-1 text-lg transition duration-200 ease-in-out hover:text-[#DB4444] hover:font-semibold cursor-pointer"
                                    >
                                        {item.name}
                                    </Link>
                                )
                            )
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}

export default User
