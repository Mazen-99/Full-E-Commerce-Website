import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useFavorite } from '../contexts/FavoriteContext'
import ProductCard from '../components/ProductCard'
import { MdFavorite, MdArrowBack } from 'react-icons/md'
import { FaHeartBroken } from "react-icons/fa"
import { Link } from 'react-router-dom'

const Favorite = () => {
    const { favorites, loading } = useFavorite()

    // Animation Variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { 
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    }

    const itemVariants = {
        hidden: { opacity: 0, scale: 0.9, y: 20 },
        visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
        exit: { opacity: 0, scale: 0.5, transition: { duration: 0.3 } }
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

    return (
        <motion.div 
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="pt-28 pb-20 px-5 md:px-10 min-h-screen bg-gray-50/50"
        >
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-12 border-b border-gray-100 pb-10">
                    <motion.div variants={itemVariants} className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-red-50 text-[#DB4444] rounded-[2rem] flex items-center justify-center text-4xl shadow-sm">
                            <MdFavorite />
                        </div>
                        <div>
                            <h1 className="text-5xl font-bold text-gray-900 tracking-tighter uppercase leading-none">Your <span className="text-[#DB4444]">Wishlist</span></h1>
                            <p className="text-gray-400 font-bold mt-2 uppercase tracking-widest text-[10px]">Saved items you'll love to buy soon</p>
                        </div>
                    </motion.div>
                            <motion.div variants={itemVariants}>
                                <Link 
                                    to="/"
                                    className="flex items-center gap-2 text-gray-400 hover:text-[#DB4444] font-bold uppercase tracking-widest text-xs transition-colors group mb-2 w-fit"
                                >
                                    <MdArrowBack className="text-xl group-hover:-translate-x-2 transition-transform" />
                                    Explore Collection
                                </Link>
                            </motion.div>
                </div>

                {favorites.length === 0 ? (
                    <motion.div 
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-[4rem] p-24 text-center border-2 border-dashed border-gray-100 flex flex-col items-center shadow-2xl shadow-gray-100/50"
                    >
                        <motion.div 
                            animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.2, 0.1] }}
                            transition={{ duration: 3, repeat: Infinity }}
                            className="w-40 h-40 rounded-full flex items-center justify-center mb-8 text-[10rem] grayscale "
                        >
                            <FaHeartBroken />
                        </motion.div>
                        <h2 className="text-4xl font-bold text-gray-900 mb-6 tracking-tight">Nothing loved yet!</h2>
                        <p className="text-gray-400 mb-12 font-medium max-w-sm text-lg leading-relaxed">Your favorites list is currently empty. Start browsing our shop and tap the heart icon to save products here!</p>
                        <Link 
                            to="/"
                            className="bg-[#DB4444] text-white px-12 py-6 rounded-3xl font-bold hover:bg-gray-900 transition-all shadow-2xl shadow-red-100 active:scale-95"
                        >
                            FIND SOMETHING LOVELY
                        </Link>
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        <AnimatePresence mode='popLayout'>
                            {favorites.map((product) => (
                                <motion.div 
                                    key={product._id} 
                                    variants={itemVariants}
                                    layout
                                    initial="hidden"
                                    animate="visible"
                                    exit="exit"
                                >
                                    <ProductCard {...product} />
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}

                {favorites.length > 0 && (
                    <motion.div 
                        variants={itemVariants}
                        className="mt-32 pt-20 border-t border-gray-100 text-center"
                    >
                        <p className="text-gray-300 font-bold uppercase tracking-[0.5em] text-xs mb-4">Mazen Developer & E-commerce</p>
                        <p className="text-gray-400 font-bold text-sm italic">"The things you love say a lot about who you are."</p>
                    </motion.div>
                )}
            </div>
        </motion.div>
    )
}

export default Favorite;
