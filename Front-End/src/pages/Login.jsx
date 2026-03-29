import React, { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useUser } from "../contexts/UserContext"
import { FaEye, FaEyeSlash } from "react-icons/fa6"
import toast from 'react-hot-toast'

const Login = () => {
  const { login } = useUser()
  const navigate = useNavigate()

  const [form, setForm] = useState({ credential: "", password: "" })
  const [errors, setErrors] = useState({ credential: "", password: "" })
  const [showPassword, setShowPassword] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })

    setErrors({ ...errors, [e.target.name]: "" })
  }

  const validateInputs = () => {
    let newErrors = {}
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const phoneRegex = /^[0-9]{10,15}$/

    if (!form.credential || (!emailRegex.test(form.credential) && !phoneRegex.test(form.credential))) {
      newErrors.credential = "Invalid email"
    }
    if (!form.password) {
      newErrors.password = "Password is required"
    }


    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateInputs()) return

    try {
      const res = await login(form)

      if (res && res.User) {
        toast.success("Logged in successfully!")

        setTimeout(() => {
          if (res.User.role === "admin") {
            navigate("/admin/dashboard")
          } else {
            navigate("/")
          }
        }, 500)
      } else {
        setErrors({
          credential: "Invalid email or password",
          password: "Invalid email or password"
        })
      }
    } catch (err) {
      setErrors({
        credential: "Invalid email or password",
        password: "Invalid email or password"
      })
    }
  }


  return (
    <div className="pt-15 md:px-10 px-5 min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white shadow-2xl rounded-lg p-8 w-full max-w-md">
        <h1 className="text-4xl font-bold mb-6 text-[#DB4444] text-center">
          Login
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">

          {/* Credential Error */}
          <div>
            <label className="text-gray-800 font-semibold">Email</label>
            {errors.credential && (
              <p className="text-red-500 text-sm">{errors.credential}</p>
            )}
            <input
              type="text"
              name="credential"
              value={form.credential}
              onChange={handleChange}
              placeholder="Email or Phone"
              className="p-2 border-1 border-gray-300 rounded-lg focus:outline-[#DB4444] w-full mb-2"
            />
          </div>

          {/* Password Error */}
          <div>
            <label className="text-gray-800 font-semibold">Password</label>
            {errors.password && (
              <p className="text-red-500 text-sm">{errors.password}</p>
            )}
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Password"
                className="p-2 border-1 border-gray-300 rounded-lg focus:outline-[#DB4444] w-full pr-10"
              />
              <button
                type="button"
                onMouseDown={() => setShowPassword(true)}
                onMouseUp={() => setShowPassword(false)}
                onMouseLeave={() => setShowPassword(false)}
                onTouchStart={() => setShowPassword(true)}
                onTouchEnd={() => setShowPassword(false)}
                onTouchCancel={() => setShowPassword(false)}
                className="absolute right-3 top-3 text-gray-600 hover:text-[#DB4444] cursor-pointer"
              >
                {showPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
              </button>
            </div>
          </div>

          <div className="flex justify-center">
            <button
              type="submit"
              className="w-[60%] bg-[#DB4444] border-2 border-[#DB4444] text-white py-2 rounded-lg font-medium hover:bg-white hover:text-[#DB4444] transition-all duration-300 cursor-pointer"
            >
              Login
            </button>
          </div>
        </form>

        <p className="mt-4 text-center text-gray-500 text-sm">
          Don't have an account?{" "}
          <Link to="/signup" className="text-[#DB4444] hover:underline">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Login
