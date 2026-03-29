import React from 'react'
import { Link } from 'react-router-dom'
import { MdSpaceDashboard } from "react-icons/md"

const Adminbtn = () => {
  return (
    <Link
      to="/admin/dashboard"
      className="flex items-center text-[#DB4444] hover:scal-110 gap-1 text-4xl transition-transform duration-300 ease-in-out hover:scale-110"
      title="Admin Dashboard"
    >
      <MdSpaceDashboard />
    </Link>
  )
}

export default Adminbtn
