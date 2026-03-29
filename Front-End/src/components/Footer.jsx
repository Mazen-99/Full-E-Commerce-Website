import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Logo from "./Navbar/Logo";
import { useUser } from "../contexts/UserContext";
import { MdSend, MdEmail } from "react-icons/md";
import { FaPhoneAlt } from "react-icons/fa";
import { ImHome } from "react-icons/im";

const Footer = () => {
  const { user } = useUser();

  const containerVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { duration: 0.8, staggerChildren: 0.1, delayChildren: 0.2 } 
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <motion.footer 
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={containerVariants}
      className="bg-gray-950 text-white py-5 md:px-10 px-6 border-t border-gray-900"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-10">

        {/* Column 1 - Brand & Subscribe */}
        <motion.div variants={itemVariants} className="space-y-6">
          <div className="mb-4">
            <Logo white />
          </div>
          <h2 className="text-xl font-bold tracking-tight">Stay in the loop</h2>
          <p className="text-sm text-gray-400 font-medium">Get 10% off your first order & exclusive updates.</p>
          <div className="relative group max-w-[260px]">
            <input 
              type="text" 
              placeholder="Email address" 
              className="w-full py-4 pl-4 pr-12 bg-gray-900 border border-gray-800 rounded-2xl focus:outline-none focus:border-[#DB4444] transition-all font-bold text-xs" 
            />
            <button className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#DB4444] rounded-xl flex items-center justify-center text-white hover:bg-white hover:text-red-500 transition-all shadow-lg active:scale-95">
              <MdSend />
            </button>
          </div>
        </motion.div>

        {/* Column 2 - Support */}
        <motion.div variants={itemVariants} className="space-y-8">
          <h3 className="text-lg font-black uppercase tracking-widest text-[#DB4444]">Support</h3>
          <div className="space-y-5">
            <div className="flex gap-4 group cursor-pointer items-start">
              <div className="w-10 h-10 bg-gray-900 rounded-xl flex items-center justify-center text-xl text-gray-500 group-hover:bg-[#DB4444] group-hover:text-white transition-all flex-shrink-0">
                <MdEmail />
              </div>
              <p className="text-sm font-bold text-gray-400 group-hover:text-white transition-colors break-all leading-relaxed">mazen.e.commerce.support@gmail.com</p>
            </div>
            <div className="flex gap-4 group cursor-pointer items-center">
              <div className="w-10 h-10 bg-gray-900 rounded-xl flex items-center justify-center text-xl text-gray-500 group-hover:bg-[#DB4444] group-hover:text-white transition-all flex-shrink-0">
                <FaPhoneAlt />
              </div>
              <p className="text-sm font-bold text-gray-400 group-hover:text-white transition-colors">+20 123 456 789</p>
            </div>
            <div className="flex gap-4 group cursor-pointer items-center">
              <div className="w-10 h-10 bg-gray-900 rounded-xl flex items-center justify-center text-xl text-gray-500 group-hover:bg-[#DB4444] group-hover:text-white transition-all flex-shrink-0">
                <ImHome />
              </div>
              <p className="text-sm font-bold text-gray-400 group-hover:text-white transition-colors leading-relaxed">Egypt, Cairo</p>
            </div>
          </div>
        </motion.div>

        {/* Column 3 - Account */}
        <motion.div variants={itemVariants} className="space-y-8 md:ml-10">
          <h3 className="text-lg font-black uppercase tracking-widest text-[#DB4444]">Account</h3>
          <div className="flex flex-col space-y-4">
            {[
              { name: "My Profile", to: "/account", auth: true },
              { name: "Login", to: "/login", auth: false },
              { name: "Cart", to: "/cart", auth: true },
              { name: "Favorite", to: "/favorite", auth: false }
            ].map((link, i) => (
              (!link.auth || user) && (
                <Link 
                  key={i}
                  to={link.to}
                  className="text-sm font-bold text-gray-400 hover:text-[#DB4444] transition-all hover:translate-x-2 w-fit"
                >
                  {link.name}
                </Link>
              )
            ))}
          </div>
        </motion.div>

        {/* Column 4 - Discovery */}
        <motion.div variants={itemVariants} className="space-y-8">
          <h3 className="text-lg font-black uppercase tracking-widest text-[#DB4444]">Discovery</h3>
          <div className="flex flex-col space-y-4">
            <Link to="/about" className="text-sm font-bold text-gray-400 hover:text-[#DB4444] transition-all hover:translate-x-2 w-fit">About</Link>
            <Link to="/contact" className="text-sm font-bold text-gray-400 hover:text-[#DB4444] transition-all hover:translate-x-2 w-fit">Contact</Link>
            <Link to="/privacypolicy" className="text-sm font-bold text-gray-400 hover:text-[#DB4444] transition-all hover:translate-x-2 w-fit">Privacy Policy</Link>
            <Link to="/" className="text-sm font-bold text-gray-400 hover:text-[#DB4444] transition-all hover:translate-x-2 w-fit">Explore Store</Link>
          </div>
        </motion.div>
      </div>

      <motion.div variants={itemVariants} className="pt-5 border-t border-gray-700 flex flex-col md:flex-row justify-between items-center gap-6">
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-600">&copy; {new Date().getFullYear()} Mazen E-Commerce Architecture</p>
        <div className="flex gap-6">
            <div className="w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center hover:bg-[#DB4444] cursor-pointer transition-colors shadow-lg">
                <span className="text-[10px] font-black italic">FB</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center hover:bg-[#DB4444] cursor-pointer transition-colors shadow-lg">
                <span className="text-[10px] font-black italic">IG</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center hover:bg-[#DB4444] cursor-pointer transition-colors shadow-lg">
                <span className="text-[10px] font-black italic">TW</span>
            </div>
        </div>
      </motion.div>
    </motion.footer>
  );
};

export default Footer;
