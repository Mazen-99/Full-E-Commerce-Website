import { createContext, useContext, useEffect, useMemo, useState } from "react"
import api from "../API/api"
import { useUser } from "./UserContext"
import toast from "react-hot-toast"

const CartContext = createContext()

export const CartProvider = ({ children }) => {
    const { user, token } = useUser()
    const [cart, setCart] = useState([])
    const [loading, setLoading] = useState(false)

    const fetchCart = async () => {
        // Now it works for both user and admin
        if (user && token) {
            try {
                setLoading(true)
                const res = await api.get("/cart")
                const items = res.data.items || []
                // Normalize products
                const normalized = items.map((it) => ({
                    ...(it.product || {}),
                    quantity: it.quantity || 1,
                    cartItemId: it._id
                }))
                setCart(normalized)
            } catch (err) {
                console.error("fetchCart error", err)
            } finally {
                setLoading(false)
            }
        } else {
            // Guest or Admin (Backend denies admin cart)
            const local = JSON.parse(localStorage.getItem("guest_cart") || "[]")
            setCart(local)
        }
    }

    useEffect(() => {
        fetchCart()
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user, token])

    const addToCart = async (product, qty = 1) => {
        if (user && token) {
            const addToCartPromise = api.post("/cart", { 
                productId: product._id || product.id, 
                quantity: qty 
            });

            toast.promise(addToCartPromise, {
                loading: 'Adding to cart...',
                success: (res) => {
                    fetchCart();
                    return res.data.Message || 'Added to cart! 🛍️';
                },
                error: (err) => err.response?.data?.Message || 'Failed to add to cart',
            }, {
                style: {
                    minWidth: '250px',
                    borderRadius: '15px',
                    fontWeight: 'bold',
                },
                success: {
                    duration: 2000,
                }
            });
        } else {
            // Guest logic
            setCart((prev) => {
                const exist = prev.find((i) => (i._id || i.id) === (product._id || product.id))
                let next
                if (exist) {
                    next = prev.map((i) => ((i._id || i.id) === (product._id || product.id) ? { ...i, quantity: i.quantity + qty } : i))
                } else {
                    next = [...prev, { ...product, quantity: qty }]
                }
                localStorage.setItem("guest_cart", JSON.stringify(next))
                return next
            })
            toast.success("Added to guest cart! 🛒", {
                style: {
                    borderRadius: '15px',
                    fontWeight: 'bold',
                }
            })
        }
    }

    const removeFromCart = async (productId) => {
        if (user && token) {
            try {
                await api.delete(`/cart/${productId}`)
                fetchCart()
                toast.success("Removed from cart")
            } catch (err) {
                toast.error("Failed to remove item")
            }
        } else {
            const next = cart.filter((i) => (i._id || i.id) !== productId)
            localStorage.setItem("guest_cart", JSON.stringify(next))
            setCart(next)
        }
    }

    const updateQty = async (productId, quantity) => {
        if (user && token) {
            try {
                await api.put(`/cart/${productId}`, { quantity })
                fetchCart()
            } catch (err) {
                toast.error("Failed to update quantity")
            }
        } else {
            setCart((prev) => {
                const next = prev.map((i) => ((i._id || i.id) === productId ? { ...i, quantity } : i))
                localStorage.setItem("guest_cart", JSON.stringify(next))
                return next
            })
        }
    }

    const clearCart = async () => {
        if (user && token) {
            try {
                await api.delete("/cart")
                setCart([])
            } catch (err) {
                toast.error("Failed to clear cart")
            }
        } else {
            localStorage.removeItem("guest_cart")
            setCart([])
        }
    }

    const totalPrice = useMemo(() => cart.reduce((sum, i) => sum + (i.price || 0) * (i.quantity || 0), 0), [cart])
    const totalCount = useMemo(() => cart.reduce((sum, i) => sum + (i.quantity || 0), 0), [cart])

    return (
        <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQty, clearCart, totalPrice, totalCount, loading }}>
            {children}
        </CartContext.Provider>
    )
}

export const useCart = () => useContext(CartContext)