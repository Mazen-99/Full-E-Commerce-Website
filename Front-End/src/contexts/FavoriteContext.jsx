import { createContext, useContext, useState, useEffect } from "react"
import toast from "react-hot-toast"
import api from "../API/api"
import { useUser } from "./UserContext"

const FavoriteContext = createContext()

export const FavoriteProvider = ({ children }) => {
    const { user } = useUser()
    const [favorites, setFavorites] = useState([])
    const [loading, setLoading] = useState(false)

    // 1. Get Session ID: Use User ID if logged in, otherwise use random ID from localStorage
    const getSessionId = () => {
        if (user && user._id) return user._id
        let id = localStorage.getItem("fav_session_id")
        if (!id) {
            id = "sess_" + Date.now() + "_" + Math.floor(Math.random() * 1000)
            localStorage.setItem("fav_session_id", id)
        }
        return id
    }

    const fetchFavorites = async () => {
        try {
            setLoading(true)
            const sessionId = getSessionId()
            // Backend now accepts sessionId from req.query (standard for GET)
            const res = await api.get("/favorite", { params: { sessionId } })
            setFavorites(res.data.Favorite || [])
        } catch (err) {
            console.error("fetchFavorites", err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchFavorites()
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user])

    const toggleFavorite = async (product) => {
        const sessionId = getSessionId()
        const isExist = favorites.some(p => p._id === product._id)
        
        try {
            if (isExist) {
                // DELETE /api/favorite/:productId
                // Pass sessionId via params for more standard compatibility
                await api.delete(`/favorite/${product._id}`, { params: { sessionId } })
                setFavorites(prev => prev.filter(p => p._id !== product._id))
                toast.success("Removed from favorites")
            } else {
                // POST /api/favorite/:productId with body
                await api.post(`/favorite/${product._id}`, { sessionId })
                setFavorites(prev => [...prev, product])
                toast.success("Added to favorites")
            }
        } catch (err) {
            console.error("toggleFavorite error", err)
            toast.error("Failed to update favorites")
        }
    }

    const isFavorite = (productId) => {
        return favorites.some(p => p._id === productId)
    }

    return (
        <FavoriteContext.Provider value={{ favorites, toggleFavorite, isFavorite, loading }}>
            {children}
        </FavoriteContext.Provider>
    )
}

export const useFavorite = () => useContext(FavoriteContext)
