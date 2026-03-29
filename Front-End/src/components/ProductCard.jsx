import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useUser } from "../contexts/UserContext";
import { useCart } from "../contexts/CartContext";
import { useFavorite } from "../contexts/FavoriteContext";
import { MdAddShoppingCart, MdFavorite, MdFavoriteBorder } from "react-icons/md";
import toast from "react-hot-toast";

const ProductCard = (product) => {
    const { name, category, price, image, _id, description } = product;
    const { user } = useUser();
    const { addToCart } = useCart();
    const { toggleFavorite, isFavorite } = useFavorite();
    const navigate = useNavigate();

    const [isTouched, setIsTouched] = useState(false);

    useEffect(() => {
        if (isTouched) {
            const timer = setTimeout(() => setIsTouched(false), 3000);
            return () => clearTimeout(timer);
        }
    }, [isTouched]);

    const handleCardClick = (e) => {
        const isMobileMode = window.innerWidth < 1024; // Standard breakpoint for Mobile/Tablet

        if (isMobileMode) {
            // Mobile Mode Logic: Toggle details on first tap, navigate on second
            if (!isTouched) {
                setIsTouched(true);
            } else {
                navigate(`/product/${_id}`);
            }
        } else {
            // Large Screen Logic: Navigate immediately on click
            navigate(`/product/${_id}`);
        }
    };

    const handleAddToCart = (e) => {
        e.stopPropagation();
        if (!user) {
            return toast.error("You must be logged in to put the product in the cart", {
                style: { background: '#FFCC00', color: '#000', fontWeight: 'bold' },
                icon: '⚠️',
            });
        }
        addToCart(product);
    };

    const handleToggleFavorite = (e) => {
        e.stopPropagation();
        toggleFavorite(product);
    };

    // State matching (Hover or Mobile Touch)
    const isActive = isTouched;

    return (
        <motion.div 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="group relative w-full h-[300px] rounded-[2rem] overflow-hidden cursor-pointer bg-gray-100 shadow-sm hover:shadow-xl transition-shadow duration-500"
            onClick={handleCardClick}
        >
            {/* 1. Image with Zoom */}
            <motion.img
                src={image}
                alt={name}
                initial={{ scale: 1 }}
                whileHover={{ scale: 1.1 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="absolute inset-0 w-full h-full object-cover"
            />

            {/* 2. Enhanced Overlay */}
            <div className={`absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent transition-opacity duration-500 ${isActive ? 'opacity-100' : 'opacity-60 group-hover:opacity-100'}`} />

            {/* 3. Action Buttons (Animated) */}
            <div className={`absolute top-4 right-4 flex flex-col gap-2 z-20 transition-all duration-500 ${isActive ? 'translate-y-0 opacity-100 pointer-events-auto' : 'translate-y-[-20px] opacity-0 pointer-events-none group-hover:translate-y-0 group-hover:opacity-100 group-hover:pointer-events-auto'}`}>
                <motion.button 
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handleToggleFavorite}
                    className="p-3 bg-white/20 backdrop-blur-xl rounded-full text-white border border-white/10 hover:bg-white/30 transition-colors"
                >
                    {isFavorite(_id) ? <MdFavorite className="text-xl text-red-500" /> : <MdFavoriteBorder className="text-xl" />}
                </motion.button>
                <motion.button 
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handleAddToCart}
                    className="p-3 bg-white/20 backdrop-blur-xl rounded-full text-white border border-white/10 hover:bg-[#DB4444] transition-colors"
                >
                    <MdAddShoppingCart className="text-xl" />
                </motion.button>
            </div>

            {/* 4. Price Badge */}
            <motion.div 
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="absolute top-4 left-4 bg-white text-black px-3 py-1.5 rounded-xl font-bold shadow-lg z-10"
            >
                ${price}
            </motion.div>

            {/* 5. Bottom Content */}
            <div className="absolute bottom-0 left-0 right-0 p-6 z-10">
                <motion.h3 
                    layout
                    className={`text-white font-bold text-xl mb-1 transition-all duration-500 ${isActive ? '-translate-y-2 text-[#DB4444]' : 'group-hover:-translate-y-2 group-hover:text-[#DB4444]'}`}
                >
                    {name}
                </motion.h3>

                <div className={`overflow-hidden transition-all duration-700 ease-in-out ${isActive ? 'max-h-40 opacity-100 mt-2' : 'max-h-0 opacity-0 group-hover:max-h-40 group-hover:opacity-100 group-hover:mt-2'}`}>
                    <p className="text-gray-200 text-xs leading-relaxed line-clamp-2 mb-3">
                        {description || category || "Premium quality product crafted with precision."}
                    </p>
                    <div className="flex items-center gap-2 text-white text-[10px] font-bold uppercase tracking-widest bg-white/10 w-fit px-3 py-1.5 rounded-lg backdrop-blur-sm">
                        Details <span className="text-[#DB4444]">→</span>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default ProductCard;