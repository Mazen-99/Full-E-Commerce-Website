import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useProducts } from '../contexts/ProductsContext'
import { useCart } from '../contexts/CartContext'
import { useFavorite } from '../contexts/FavoriteContext'
import { useUser } from '../contexts/UserContext'
import { MdAddShoppingCart, MdFavorite, MdFavoriteBorder, MdArrowBack } from 'react-icons/md'
import toast from 'react-hot-toast'

const ProductDetails = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const { getProductById } = useProducts()
    const { addToCart } = useCart()
    const { toggleFavorite, isFavorite } = useFavorite()
    const { user } = useUser()

    const [product, setProduct] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const data = await getProductById(id)
                setProduct(data)
            } catch (err) {
                toast.error("Product not found")
                navigate('/')
            } finally {
                setLoading(false)
            }
        }
        fetchProduct()
    }, [id, getProductById, navigate])

    const handleAddToCart = () => {
        if (!user) {
            return toast.error("You must be logged in to put the product in the cart", {
                style: { background: '#FFCC00', color: '#000', fontWeight: 'bold' },
                icon: '⚠️',
            })
        }
        addToCart(product)
    }

    // Animation Variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.2
            }
        }
    }

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
    }

    const imageVariants = {
        hidden: { opacity: 0, scale: 0.8, filter: "blur(10px)" },
        visible: { opacity: 1, scale: 1, filter: "blur(0px)", transition: { duration: 0.8, ease: "easeOut" } }
    }

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-white">
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="rounded-full h-16 w-16 border-b-2 border-[#DB4444]"
            />
        </div>
    )

    if (!product) return null

    return (
        <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="pt-32 pb-20 px-5 md:px-10 min-h-screen bg-gray-50/20"
        >
            <div className="max-w-6xl mx-auto">
                <motion.div variants={itemVariants}>
                    <Link
                        to="/"
                        className="flex items-center gap-2 text-gray-400 hover:text-[#DB4444] font-bold uppercase tracking-widest text-xs mb-10 transition-colors group w-fit"
                    >
                        <MdArrowBack className="text-xl group-hover:-translate-x-2 transition-transform" />
                        Back to shopping
                    </Link>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
                    {/* Left: Product Image */}
                    <motion.div
                        variants={imageVariants}
                        className="bg-white rounded-[3rem] flex items-center justify-center shadow-2xl shadow-red-50/50 border border-white relative overflow-hidden group h-min"
                    >
                        <motion.img
                            src={product.image}
                            alt={product.name}
                            whileHover={{ scale: 1.05 }}
                            transition={{ duration: 0.6 }}
                            className="w-full h-full object-contain max-h-[500px] select-none z-10"
                        />
                        <div className="absolute inset-0 bg-red-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </motion.div>

                    {/* Right: Info */}
                    <div className="flex flex-col justify-center">
                        <motion.span variants={itemVariants} className="text-[#DB4444] font-bold uppercase tracking-[0.2em] text-sm mb-4 block">
                            {product.category}
                        </motion.span>

                        <motion.h1 variants={itemVariants} className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 leading-tight tracking-tighter">
                            {product.name}
                        </motion.h1>

                        <motion.div variants={itemVariants} className="flex items-center gap-4 mb-8">
                            <span className="text-3xl font-bold text-gray-900">${product.price}</span>
                            <span className="bg-red-50 text-[#DB4444] px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest">In Stock</span>
                        </motion.div>

                        <motion.p variants={itemVariants} className="text-gray-500 text-lg leading-relaxed font-medium mb-12 border-l-4 border-red-100 pl-6 bg-white/50 py-4 rounded-r-2xl whitespace-pre-wrap">
                            {product.description}
                        </motion.p>

                        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4">
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={handleAddToCart}
                                className="flex-1 bg-gray-900 text-white py-6 rounded-3xl font-bold text-lg flex items-center justify-center gap-4 shadow-2xl shadow-gray-200 hover:bg-[#DB4444] hover:shadow-red-200 transition-all cursor-pointer"
                            >
                                <MdAddShoppingCart className="text-2xl" />
                                ADD TO CART
                            </motion.button>
                            <motion.div className='w-12 h-12 bg-white rounded-3xl border-2 border-gray-100 mx-auto'>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => toggleFavorite(product)}
                                    className={`p-6 rounded-3xl border-2 transition-all cursor-pointer ${isFavorite(product._id) ? "bg-red-50 border-[#DB4444] text-[#DB4444] shadow-lg shadow-red-200" : "bg-white border-gray-100 text-gray-400 hover:border-[#DB4444] hover:text-[#DB4444]"}`}
                                >
                                    {isFavorite(product._id) ? <MdFavorite className="text-3xl" /> : <MdFavoriteBorder className="text-3xl" />}
                                </motion.button>
                            </motion.div>
                        </motion.div>

                        <motion.div
                            variants={itemVariants}
                            className="mt-12 flex items-center gap-10 border-t border-gray-100 pt-10"
                        >
                            <div className="group">
                                <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-1 group-hover:text-[#DB4444] transition-colors">Authentic</p>
                                <p className="text-gray-900 font-bold">100% Genuine</p>
                            </div>
                            <div className="group">
                                <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-1 group-hover:text-[#DB4444] transition-colors">Shipping</p>
                                <p className="text-gray-900 font-bold">Free Express</p>
                            </div>
                            <div className="group">
                                <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-1 group-hover:text-[#DB4444] transition-colors">Return</p>
                                <p className="text-gray-900 font-bold">30 Days Easy</p>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </motion.div>
    )
}

export default ProductDetails;
