import { createContext, useContext, useEffect, useState } from "react"
import api from "../API/api"
import { useUser } from "./UserContext"

const ProductsContext = createContext()

export const ProductsProvider = ({ children }) => {
    const [products, setProducts] = useState([])
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const [activeFilters, setActiveFilters] = useState({ name: "", category: "" })
    const { user } = useUser()

    useEffect(() => {
        if (!loading) { // Avoid starting fetch if already fetching
             fetchProducts()
             fetchCategories()
        }
    }, [])

    useEffect(() => {
        // Background Polling (Every 10 seconds, respects current filters)
        const pollInterval = setInterval(() => {
            refreshDataSilent()
        }, 10000)

        return () => clearInterval(pollInterval)
    }, [activeFilters]) // Restart interval whenever filters change to avoid stale closures

    const fetchProducts = async () => {
        try {
            setLoading(true)
            const res = await api.get("/products")
            setProducts(res.data.Products || res.data.products || [])
            setError(null)
        } catch (err) {
            console.error("fetchProducts", err)
            setError(err)
        } finally {
            setLoading(false)
        }
    }

    // Refresh data without showing loading spinner, respecting current filters
    const refreshDataSilent = async () => {
        try {
            // Use activeFilters to ensure background fetch doesn't overwrite specific search results
            const params = {}
            if (activeFilters.name) params.name = activeFilters.name
            if (activeFilters.category) params.category = activeFilters.category

            const [prodRes, catRes] = await Promise.all([
                activeFilters.name || activeFilters.category 
                    ? api.get("/products/search", { params })
                    : api.get("/products"),
                api.get("/categorys")
            ])
            setProducts(prodRes.data.Products || prodRes.data.products || [])
            setCategories(catRes.data.Categories || [])
            setError(null)
        } catch (err) {
            console.error("Background Refresh Failed", err)
        }
    }

    const fetchCategories = async () => {
        try {
            const res = await api.get("/categorys")
            setCategories(res.data.Categories || [])
        } catch (err) {
            console.error("fetchCategories", err)
        }
    }

    const getProductById = async (id) => {
        try {
            const res = await api.get(`/products/search?id=${id}`) // Adjust if backend has different id route
            // Backend searchProducts is flexible, but maybe we need a direct get /products/:id
            // Let's assume we can fetch it or find it. I'll add a direct route check later.
            // For now, let's use the find in array as fallback or fetch.
            const existing = products.find(p => p._id === id)
            if (existing) return existing
            
            const resSingle = await api.get(`/products`) // get all and find if no direct single route
            const all = resSingle.data.Products || []
            return all.find(p => p._id === id)
        } catch (err) {
            throw err
        }
    }

    const searchProducts = async ({ name, minPrice, maxPrice, category }) => {
        try {
            setLoading(true)
            setActiveFilters({ name: name || "", category: category || "" }) // Save filters for polling
            const params = {}
            if (name) params.name = name
            if (minPrice) params.minPrice = minPrice
            if (maxPrice) params.maxPrice = maxPrice
            if (category) params.category = category
            const res = await api.get("/products/search", { params })
            setProducts(res.data.Products || [])
            setError(null)
        } catch (err) {
            throw err
        } finally {
            setLoading(false)
        }
    }

    const createProduct = async ({ name, price, description, category, imageFile }) => {
        if (!user || user.role !== "admin") throw new Error("Forbidden: admin only")
        try {
            const form = new FormData()
            form.append("name", name)
            form.append("price", price)
            form.append("description", description)
            form.append("category", category)
            if (imageFile) form.append("image", imageFile)
            const res = await api.post("/products", form, {
                headers: { "Content-Type": "multipart/form-data" },
            })
            setProducts((p) => [...p, res.data.Product])
            return res.data
        } catch (err) {
            throw err
        }
    }

    const updateProduct = async (id, { name, price, description, category, imageFile }) => {
        if (!user || user.role !== "admin") throw new Error("Forbidden: admin only")
        try {
            let res
            if (imageFile) {
                const form = new FormData()
                if (name) form.append("name", name)
                if (price) form.append("price", price)
                if (description) form.append("description", description)
                if (category) form.append("category", category)
                form.append("image", imageFile)
                res = await api.put(`/products/${id}`, form, {
                    headers: { "Content-Type": "multipart/form-data" },
                })
            } else {
                res = await api.put(`/products/${id}`, { name, price, description, category })
            }
            setProducts((prev) => prev.map((p) => (p._id === id || p.id === id ? res.data.Product || res.data : p)))
            return res.data
        } catch (err) {
            throw err
        }
    }

    const deleteProduct = async (id) => {
        if (!user || user.role !== "admin") throw new Error("Forbidden: admin only")
        try {
            await api.delete(`/products/${id}`)
            setProducts((prev) => prev.filter((p) => (p._id || p.id) !== id))
        } catch (err) {
            throw err
        }
    }

    const deleteAllProducts = async () => {
        if (!user || user.role !== "admin") throw new Error("Forbidden: admin only")
        try {
            await api.delete("/products")
            setProducts([])
        } catch (err) {
            throw err
        }
    }

    const value = { products, categories, loading, error, searchProducts, createProduct, updateProduct, deleteProduct, deleteAllProducts, getProductById }

    return (
        <ProductsContext.Provider value={value}>
            {children}
        </ProductsContext.Provider>
    )
}

export const useProducts = () => useContext(ProductsContext)