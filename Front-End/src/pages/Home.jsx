import React, { useState, useEffect } from "react"
import { motion } from "framer-motion"
import HeroSection from "../components/HeroSection"
import ProductsList from "../components/ProductsList"
import { useProducts } from "../contexts/ProductsContext"
import { MdSearch } from "react-icons/md"

const Home = () => {
    const { categories, searchProducts } = useProducts()
    const [searchQuery, setSearchQuery] = useState("")
    const [activeCategory, setActiveCategory] = useState("")

    const handleSearch = (e) => {
        setSearchQuery(e.target.value)
    }

    // Debounced Search Logic
    useEffect(() => {
        const timer = setTimeout(() => {
            searchProducts({ name: searchQuery, category: activeCategory })
        }, 400) // Wait 400ms after user stops typing

        return () => clearTimeout(timer)
    }, [searchQuery, activeCategory])

    const handleCategoryClick = (catName) => {
        const newCat = activeCategory === catName ? "" : catName
        setActiveCategory(newCat)
    }

    // Variants for entrance animations
    const sectionVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
    }

    const itemVariants = {
        hidden: { opacity: 0, scale: 0.95 },
        visible: { opacity: 1, scale: 1, transition: { duration: 0.4 } }
    }

    return (
        <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className='pt-28 mb-20'
        >
            {/* 1. Hero Section */}
            <motion.div
                variants={sectionVariants}
                className="px-5 md:px-10 mb-6"
            >
                <HeroSection />
            </motion.div>

            {/* 2. Search & Categories Section */}
            <motion.div
                variants={sectionVariants}
                viewport={{ once: true }}
                className="pt-4 pb-6 px-5 md:px-10 border-b border-gray-100"
            >
                <div className="max-w-7xl mx-auto space-y-6">
                    {/* Search Input */}
                    <div className="relative group max-w-3xl mx-auto">
                        <MdSearch className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl text-gray-400 group-focus-within:text-[#DB4444] transition-colors" />
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={searchQuery}
                            onChange={handleSearch}
                            className="w-full pl-14 pr-6 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-[#DB4444] focus:bg-white text-gray-800 font-bold focus:outline-none transition-all shadow-sm"
                        />
                    </div>

                    {/* Compact Categories Row */}
                    <h1 className="text-md font-bold text-gray-900 uppercase tracking-widest leading-none">Serach by Category</h1>
                    <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar no-scrollbar">
                        <button
                            onClick={() => handleCategoryClick("")}
                            className={`px-6 py-2.5 rounded-xl font-bold whitespace-nowrap transition-all text-xs uppercase tracking-wider border ${activeCategory === "" ? "bg-[#DB4444] border-[#DB4444] text-white shadow-lg shadow-red-100" : "bg-white text-gray-500 border-gray-100 hover:border-[#DB4444] hover:text-[#DB4444]"}`}
                        >
                            All Products
                        </button>

                        {/* التعديل هنا: نتحقق من وجود الكاتيجوريز ونعطيها أنيميشن مستقل */}
                        {categories && categories.length > 0 && categories.map((cat, idx) => (
                            <motion.button
                                key={cat._id || idx}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.3, delay: idx * 0.05 }}
                                onClick={() => handleCategoryClick(cat.name)}
                                className={`px-6 py-2.5 rounded-xl font-bold whitespace-nowrap transition-all uppercase tracking-wider text-xs border ${activeCategory === cat.name ? "bg-gray-900 border-gray-900 text-white shadow-xl shadow-gray-200" : "bg-white text-gray-500 border-gray-100 hover:border-[#DB4444] hover:text-[#DB4444]"}`}
                            >
                                {cat.name}
                            </motion.button>
                        ))}
                    </div>
                </div>
            </motion.div>

            {/* 3. Products Catalog */}
            <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                variants={sectionVariants}
                className="px-5 md:px-10"
            >
                <div className="max-w-7xl mx-auto mt-10">
                    <div className="flex items-center gap-2 mb-8 ml-2">
                        <span className="w-8 h-1 bg-[#DB4444] rounded-full"></span>
                        <h2 className="text-xl font-bold text-gray-900 uppercase tracking-widest leading-none">Products</h2>
                    </div>

                    <ProductsList />
                </div>
            </motion.div>
        </motion.div>
    )
}

export default Home
