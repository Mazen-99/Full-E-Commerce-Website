import React from "react"
import { motion } from "framer-motion"
import { MdInfo, MdVisibility, MdRocketLaunch, MdStar, MdAlternateEmail, MdPhone } from "react-icons/md"

const About = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1, 
      transition: { staggerChildren: 0.2, delayChildren: 0.3 } 
    }
  }

  const sectionVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { duration: 0.8, ease: "easeOut" } 
    }
  }

  const iconBoxStyle = "w-12 h-12 bg-red-50 text-[#DB4444] rounded-2xl flex items-center justify-center text-2xl shadow-sm mb-4"

  return (
    <motion.div 
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={containerVariants}
      className="pt-28 pb-20 md:px-10 px-5 bg-gray-50/30 min-h-screen font-sans"
    >
      <div className="max-w-4xl mx-auto">
        <motion.div 
          variants={sectionVariants}
          className="text-center mb-16"
        >
          <h1 className="text-5xl md:text-6xl font-black mb-6 text-gray-900 tracking-tighter">
            Our <span className="text-[#DB4444]">Story</span>
          </h1>
          <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">Building the future of modern e-commerce</p>
        </motion.div>

        <div className="bg-white shadow-2xl shadow-gray-200/50 rounded-[3rem] p-10 md:p-16 border border-white">
          
          {/* Section 1 - Company Intro */}
          <motion.section variants={sectionVariants} className="mb-16">
            <div className={iconBoxStyle}><MdInfo /></div>
            <h2 className="text-2xl font-bold mb-4 text-gray-900">1. Who We Are</h2>
            <p className="text-gray-600 leading-relaxed text-lg font-medium">
              Mazen E-Commerce is a fast-growing online store dedicated to providing the best shopping experience. 
              We offer a wide range of high-quality products, from electronics to fashion, all at competitive prices. 
              Our goal is to make online shopping <span className="text-[#DB4444] font-bold">easy, fun, and reliable</span> for everyone.
            </p>
          </motion.section>

          {/* Section 2 - Our Vision */}
          <motion.section variants={sectionVariants} className="mb-16">
            <div className={iconBoxStyle}><MdVisibility /></div>
            <h2 className="text-2xl font-bold mb-4 text-gray-900">2. Our Vision</h2>
            <p className="text-gray-600 leading-relaxed text-lg font-medium">
              To become the most trusted online store where customers can find everything they need in one place. 
              We aim to deliver seamless, secure, and enjoyable shopping experiences that keep our customers coming back for more.
            </p>
          </motion.section>

          {/* Section 3 - Our Mission */}
          <motion.section variants={sectionVariants} className="mb-16">
            <div className={iconBoxStyle}><MdRocketLaunch /></div>
            <h2 className="text-2xl font-bold mb-4 text-gray-900">3. Our Mission</h2>
            <p className="text-gray-600 leading-relaxed text-lg font-medium">
              Our mission is to provide high-quality products with excellent customer service. 
              We focus on <span className="text-gray-900 font-bold underline decoration-[#DB4444]">reliability, speed, and innovation</span> to ensure our customers are satisfied and happy with their purchases.
            </p>
          </motion.section>

          {/* Section 4 - Why Choose Us */}
          <motion.section variants={sectionVariants} className="mb-16">
            <div className={iconBoxStyle}><MdStar /></div>
            <h2 className="text-2xl font-bold mb-6 text-gray-900">4. Why Choose Us</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                "Wide selection of products",
                "High quality verified items",
                "Fast and reliable delivery",
                "Easy returns and refunds",
                "Secure online payment",
                "24/7 Premium Support"
              ].map((item, i) => (
                <motion.div 
                  key={i}
                  whileHover={{ x: 10 }}
                  className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl group transition-all hover:bg-red-50"
                >
                  <div className="w-2 h-2 rounded-full bg-[#DB4444]"></div>
                  <span className="text-sm font-bold text-gray-600 group-hover:text-gray-900">{item}</span>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* Section 5 - Contact Us */}
          <motion.section variants={sectionVariants} className="pt-10 border-t border-gray-100">
            <h2 className="text-2xl font-bold mb-6 text-gray-900">5. Get In Touch</h2>
            <div className="flex flex-col md:flex-row gap-8">
               <motion.div 
                 whileHover={{ y: -5 }}
                 className="flex-1 p-6 rounded-3xl bg-gray-900 text-white flex items-center gap-4"
                >
                 <MdAlternateEmail className="text-3xl text-[#DB4444]" />
                 <div>
                   <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Email Support</p>
                   <p className="text-sm font-bold">mazen.e.commerce.support@gmail.com</p>
                 </div>
               </motion.div>
               <motion.div 
                 whileHover={{ y: -5 }}
                 className="flex-1 p-6 rounded-3xl bg-gray-50 flex items-center gap-4"
                >
                 <MdPhone className="text-3xl text-[#DB4444]" />
                 <div>
                   <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Direct Line</p>
                   <p className="text-sm font-black text-gray-900">+20 123 456 789</p>
                 </div>
               </motion.div>
            </div>
          </motion.section>

          <motion.div variants={sectionVariants} className="mt-20 text-center">
            <p className="text-gray-400 font-bold text-[10px] uppercase tracking-[0.3em] mb-2">Designed by Mazen Developer</p>
            <p className="text-gray-900 font-black text-sm">&copy; {new Date().getFullYear()} Mazen E-Commerce. All rights reserved.</p>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}

export default About
