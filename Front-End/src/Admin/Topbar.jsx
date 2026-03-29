import React from 'react'
import { MdMenu } from 'react-icons/md'

const Topbar = ({ onMenuClick }) => {
  return (
    <div className='py-2 px-3 bg-white shadow-lg rounded-lg mb-5 flex justify-between items-center'>
      <h1 className='text-xl text-[#DB4444] sm:text-2xl font-bold'>Admin Dashboard</h1>
      <button className='sm:hidden p-2 rounded-md hover:bg-gray-200 cursor-pointer duration-300' onClick={onMenuClick}>
        <MdMenu className='text-3xl' />
      </button>
    </div>
  )
}

export default Topbar
