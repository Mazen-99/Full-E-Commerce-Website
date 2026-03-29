import { FaRegHeart } from "react-icons/fa6"
import { Link } from "react-router-dom"

const Favorite = () => {
    return (
        <div className="relative h-10 flex items-center transition-transform duration-300 ease-in-out hover:scale-110">
            <Link to={'/favorite'} className="flex items-center h-full text-3xl text-[#DB4444] cursor-pointer
                ">
                <FaRegHeart />
            </Link>
        </div>
    )
}

export default Favorite
