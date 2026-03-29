import { MdDashboard, MdShoppingCart, MdReceiptLong, MdPeopleAlt, MdBarChart } from 'react-icons/md'
import { Link } from 'react-router'
import { FaHome } from "react-icons/fa"
import { motion } from "framer-motion"

const Sidebar = ({ activeSection, onSectionChange }) => {

  const menuItems = [
    { name: 'Dashboard', icon: <MdDashboard />, id: 1, section: 'stats' },
    { name: 'Products', icon: <MdShoppingCart />, id: 2, section: 'products' },
    { name: 'Orders', icon: <MdReceiptLong />, id: 3, section: 'orders' },
    { name: 'Users', icon: <MdPeopleAlt />, id: 4, section: 'users' },
    { name: 'Reports', icon: <MdBarChart />, id: 5, section: 'reports' },
  ]

  const getItemClass = (section) => {
    const isActive = activeSection === section
    const baseClass = 'flex items-center gap-3 text-lg cursor-pointer transition-all duration-300 ease-in-out'
    const activeClass = 'text-[#DB4444] font-semibold translate-x-3'
    const hoverClass = 'hover:text-[#DB4444] hover:font-semibold'
    return `${baseClass} ${isActive ? activeClass : hoverClass}`
  }

  // Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  }

  const itemVariants = {
    hidden: { opacity: 0, x: -10 },
    visible: { opacity: 1, x: 0 }
  }

  return (
    <div className='py-3 px-3 bg-white rounded-lg shadow-lg'>
      <div className='flex justify-center items-center'>
        <h1 className='text-2xl sm:text-3xl font-bold text-[#DB4444] tracking-widest'>MENU</h1>
      </div>

      <span className='border-b-2 border-[#DB4444] block mt-2 mb-10'></span>
      <motion.ul 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className='flex flex-col gap-7 sm:gap-5'
      >
        {menuItems.map((item) => (
          <motion.li
            key={item.id}
            variants={itemVariants}
            whileHover={{ x: 5 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSectionChange(item.section)}
            className={getItemClass(item.section)}
          >
            <span className="text-2xl flex-shrink-0">{item.icon}</span>
            <span>{item.name}</span>
          </motion.li>
        ))}
        <motion.li variants={itemVariants}>
          <Link to={'/'}>
            <button className='flex items-center gap-4 text-lg hover:text-[#DB4444] duration-500 cursor-pointer'> <span className='text-2xl'><FaHome /></span> Back to home</button>
          </Link>
        </motion.li>
        <motion.p variants={itemVariants} className='text-center text-[12px] mt-4'>
          &copy; {new Date().getFullYear()} Mazen Ahmed
        </motion.p>
      </motion.ul>
    </div>
  )
}

export default Sidebar
