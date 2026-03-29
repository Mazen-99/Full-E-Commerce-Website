import { motion, AnimatePresence } from "framer-motion"
import { useProducts } from "../contexts/ProductsContext"
import ProductCard from "../components/ProductCard"

const ProductsList = () => {
    const { products, loading, error } = useProducts()

    // Stagger variants for the container
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.1
            }
        }
    }

    const cardVariants = {
        hidden: { opacity: 0, scale: 0.8 },
        visible: { 
            opacity: 1, 
            scale: 1, 
            transition: { duration: 0.4, ease: "easeOut" } 
        },
        exit: { 
            opacity: 0, 
            scale: 0.8, 
            transition: { duration: 0.3 } 
        }
    }

    if (loading) return (
        <div className="flex justify-center items-center py-20 min-h-[400px]">
            <div className="flex flex-col items-center gap-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-t-2 border-[#DB4444]"></div>
                <p className="text-gray-400 font-medium animate-pulse text-xs uppercase tracking-widest">Searching Catalog...</p>
            </div>
        </div>
    )

    if (error) return (
        <div className="text-center py-20 bg-red-50 rounded-3xl border border-red-100 mx-5 md:mx-0">
            <p className="text-red-600 font-bold mb-2">Something went wrong!</p>
            <p className="text-red-400 text-sm">{error.message}</p>
        </div>
    )

    if (products.length === 0) return (
        <div className="text-center py-20 bg-gray-50 rounded-[3rem] border-2 border-dashed border-gray-100 mx-5 md:mx-0">
            <p className="text-gray-400 text-lg font-medium">No products found for this search. 🛍️</p>
        </div>
    )

    return (
        <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 py-10 px-2 lg:px-0"
        >
            <AnimatePresence mode="popLayout">
                {products.map((product) => (
                    <motion.div 
                        key={product._id} 
                        layout
                        variants={cardVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                    >
                        <ProductCard {...product} />
                    </motion.div>
                ))}
            </AnimatePresence>
        </motion.div>
    )
}

export default ProductsList