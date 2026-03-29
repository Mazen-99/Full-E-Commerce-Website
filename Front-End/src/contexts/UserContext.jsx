import { createContext, useContext, useEffect, useState } from "react"
import api from "../API/api"

const UserContext = createContext()

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [token, setToken] = useState(localStorage.getItem("token") || null)
    const [loading, setLoading] = useState(!!token)
    const [error, setError] = useState(null)

    useEffect(() => {
        const fetchProfile = async () => {
            if (!token) return setLoading(false)
            try {
                setLoading(true)
                const res = await api.get("/users/profile")
                setUser(res.data.User || res.data.user || null)
                setError(null)
            } catch (err) {
                console.error("fetchProfile", err)
                localStorage.removeItem("token")
                setToken(null)
                setUser(null)
                setError(err)
            } finally {
                setLoading(false)
            }
        }
        fetchProfile()
    }, [token])

    const verifyOTP = async (email, code) => {
        try {
            const res = await api.post("/users/verify-otp", { email, code })
            return res.data
        } catch (err) {
            throw err
        }
    }

    const signup = async (payload) => {
        try {
            let res
            const hasFile = payload.avatar instanceof File || payload.avatarFile instanceof File
            
            if (hasFile) {
                const form = new FormData()
                Object.entries(payload).forEach(([k, v]) => {
                    if (v !== undefined && v !== null) {
                        // Support both avatar and avatarFile naming
                        if (k === "avatarFile") form.append("avatar", v)
                        else form.append(k, v)
                    }
                })
                res = await api.post("/users/register", form, {
                    headers: { "Content-Type": "multipart/form-data" },
                })
            } else {
                res = await api.post("/users/register", payload)
            }
            return res.data
        } catch (err) {
            throw err
        }
    }

    const login = async ({ credential, password }) => {
        try {
            const res = await api.post("/users/login", {
                email: credential,
                password,
            })
            const tokenFromServer = res.data.Token
            if (tokenFromServer) {
                localStorage.setItem("token", tokenFromServer)
                setToken(tokenFromServer)
            }
            setUser(res.data.User || null)
            return res.data
        } catch (err) {
            throw err
        }
    }

    const updateProfile = async (payload) => {
        try {
            let res
            // If payload contains a File (avatar) or is FormData, send as multipart/form-data
            if (payload instanceof FormData) {
                res = await api.put("/users/profile", payload, { headers: { "Content-Type": "multipart/form-data" } })
            } else if (payload && payload.avatar && payload.avatar instanceof File) {
                const form = new FormData()
                Object.entries(payload).forEach(([k, v]) => {
                    if (v !== undefined && v !== null) form.append(k, v)
                })
                res = await api.put("/users/profile", form, { headers: { "Content-Type": "multipart/form-data" } })
            } else {
                res = await api.put("/users/profile", payload)
            }
            setUser(res.data.User || res.data.user || null)
            return res.data
        } catch (err) {
            throw err
        }
    }


    const logout = () => {
        localStorage.removeItem("token")
        setToken(null)
        setUser(null)
    }

    const value = {
        user, token, loading, error, signup, login, logout, updateProfile, setUser, verifyOTP,
        register: signup // Alias for backward compatibility
    }

    return (
        <UserContext.Provider value={value}>
            {children}
        </UserContext.Provider>
    )
}

export const useUser = () => useContext(UserContext)