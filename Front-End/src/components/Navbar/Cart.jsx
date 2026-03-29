import { TiShoppingCart } from "react-icons/ti"
import { Link } from "react-router-dom"
import { useCart } from "../../contexts/CartContext"
import { useUser } from "../../contexts/UserContext"

const Cart = () => {
    const { totalCount } = useCart()
    const { user } = useUser()

    if (!user) return null

    return (
        <div className="relative h-10 flex items-center">
            <Link
                to="/cart"
                className="flex items-center h-full text-4xl text-[#DB4444] cursor-pointer relative
                transition-transform duration-300 ease-in-out 
                hover:scale-110"
            >
                <TiShoppingCart />
                <span className="absolute -top-2 -right-2 bg-[#DB4444] text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {totalCount}
                </span>
            </Link>
        </div>
    )
}

export default Cart
