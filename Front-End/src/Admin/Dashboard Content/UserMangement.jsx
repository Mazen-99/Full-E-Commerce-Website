import React, { useEffect, useMemo, useState } from 'react'
import api from '../../API/api'
import { useUser } from '../../contexts/UserContext'
import { MdDeleteForever } from "react-icons/md"
import { FaRegUserCircle } from 'react-icons/fa'
import { motion, AnimatePresence } from "framer-motion"

const UserMangement = () => {
  const { user: loggedInUser } = useUser()

  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const [enableRoleChange, setEnableRoleChange] = useState(false)
  const [search, setSearch] = useState('')

  // Modal State
  const [showModal, setShowModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [newRole, setNewRole] = useState('user')

  // Delete Modal State
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [userToDelete, setUserToDelete] = useState(null)

  // ================= Fetch Users =================
  const fetchUsers = async () => {
    try {
      const res = await api.get('/users/allusers')
      setUsers(res.data.Users || [])
    } catch (err) {
      setError(err)
    }
  }

  useEffect(() => {
    fetchUsers()

    // 🔥 Auto Refresh every 5 seconds
    const interval = setInterval(fetchUsers, 5000)
    return () => clearInterval(interval)
  }, [])

  // ================= Delete User =================
  const handleDelete = (user) => {
    if (user.role === 'admin') return alert('Cannot delete admin')
    if (loggedInUser?._id === user._id) return alert('Cannot delete yourself')

    setUserToDelete(user)
    setShowDeleteModal(true)
  }

  const confirmDelete = async () => {
    if (!userToDelete) return
    try {
      setLoading(true)
      await api.delete(`/users/profile/${userToDelete._id}`)
      setUsers(prev => prev.filter(u => u._id !== userToDelete._id))
      setShowDeleteModal(false)
      setUserToDelete(null)
    } catch (err) {
      alert('Failed to delete user')
    } finally {
      setLoading(false)
    }
  }

  // ================= Confirm Role Change =================
  const confirmChangeRole = async () => {
    try {
      await api.put(`/users/changerole/${selectedUser._id}`, {
        role: newRole
      })

      setUsers(prev =>
        prev.map(u =>
          u._id === selectedUser._id ? { ...u, role: newRole } : u
        )
      )

      setShowModal(false)
    } catch {
      alert('Failed to change role')
    }
  }

  // ================= Search =================
  const filteredUsers = useMemo(() => {
    return users.filter(u =>
      `${u.name} ${u.email} ${u.phone}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
  }, [users, search])

  // Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 }
  }

  const modalVariants = {
    hidden: { opacity: 0, scale: 0.9, y: 20 },
    visible: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", damping: 25, stiffness: 300 } },
    exit: { opacity: 0, scale: 0.9, y: 20 }
  }

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className='flex flex-col items-center w-full'
    >
      <motion.h1 variants={itemVariants} className='text-3xl font-bold text-[#DB4444] mb-6'>
        Users Management
      </motion.h1>

      {/* Controls */}
      <motion.div variants={itemVariants} className='w-full max-w-5xl flex flex-col md:flex-row gap-4 mb-4 justify-between'>
        <input
          placeholder="Search by name or email"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="px-4 py-2 border-2 border-[#DB4444] focus:outline-none rounded-lg w-full md:w-1/2"
        />

        <motion.label 
          whileHover={{ x: 3 }}
          className='flex items-center gap-2 text-gray-600 font-medium cursor-pointer'
        >
          <input
            type="checkbox"
            checked={enableRoleChange}
            onChange={() => setEnableRoleChange(!enableRoleChange)}
            className="accent-[#DB4444] cursor-pointer"
          />
          Change The Role
        </motion.label>
      </motion.div>

      {/* Table */}
      <motion.div variants={itemVariants} className='max-h-[70vh] w-full max-w-5xl overflow-auto rounded-lg shadow-md scrollbar-hide'>
        <table className='w-full bg-white'>
          <thead className='bg-gray-200 text-gray-600 text-sm uppercase'>
            <tr>
              <th className='py-4 md:px-2 px-3'>Avatar</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Created</th>
              <th className='md:px-2 px-3'>Actions</th>
            </tr>
          </thead>

          <motion.tbody 
            variants={containerVariants}
            className='text-center text-sm'
          >
            {filteredUsers.map(user => {
              const isSelf = loggedInUser?._id === user._id

              return (
                <motion.tr 
                  key={user._id} 
                  variants={itemVariants}
                  className='border-b border-gray-200 hover:bg-gray-50 transition-colors'
                >
                  <td className='py-3'>
                    <motion.div whileHover={{ scale: 1.1 }} className="w-fit mx-auto">
                      {user.avatar ? (
                        <img src={user.avatar} className='w-10 h-10 mx-auto rounded-full object-cover shadow-sm' alt="" />
                      ) : (
                        <FaRegUserCircle className='w-10 h-10 mx-auto text-[#DB4444]' />
                      )}
                    </motion.div>
                  </td>

                  <td className='px-3 font-medium'>{user.name}</td>
                  <td className='px-3 text-gray-500'>{user.email}</td>

                  <td className='px-3'>
                    {enableRoleChange && !isSelf ? (
                      <select
                        value={user.role}
                        onChange={e => {
                          setSelectedUser(user)
                          setNewRole(e.target.value)
                          setShowModal(true)
                        }}
                        className="border-2 border-[#DB4444] rounded-lg px-2 py-1 focus:outline-none bg-white cursor-pointer"
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    ) : (
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest
                        ${user.role === 'admin'
                          ? 'bg-red-100 text-red-600'
                          : 'bg-green-100 text-green-600'}`}>
                        {user.role}
                      </span>
                    )}
                  </td>

                  <td className='px-3 text-gray-400'>{new Date(user.createdAt).toLocaleDateString()}</td>

                  <td className='px-3'>
                    <motion.button
                      whileHover={{ scale: 1.2, rotate: 5 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleDelete(user)}
                      disabled={user.role === 'admin' || isSelf}
                      className='text-red-600 disabled:opacity-30 transition-all cursor-pointer p-2'
                    >
                      <MdDeleteForever className='text-2xl' />
                    </motion.button>
                  </td>
                </motion.tr>
              )
            })}
          </motion.tbody>
        </table>
      </motion.div>

      {/* Modals Area */}
      <AnimatePresence>
        {/* Role Change Modal */}
        {showModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div 
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-8"
            >
              <h2 className="text-2xl text-center font-bold text-[#DB4444] mb-4 tracking-tight">
                Confirm Role Change
              </h2>

              <p className="text-gray-600 mb-8 text-center leading-relaxed">
                Are you sure you want to change <b>{selectedUser?.name}</b> role to <b className='text-[#DB4444] uppercase'>{newRole}</b>?
              </p>

              <div className="flex justify-center gap-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-3 border-2 border-gray-200 text-gray-600 rounded-xl font-bold hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  Cancel
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={confirmChangeRole}
                  className="flex-1 px-4 py-3 bg-[#DB4444] text-white rounded-xl font-bold hover:bg-[#c13e3e] shadow-lg shadow-red-200 transition-colors cursor-pointer uppercase text-xs tracking-widest"
                >
                  Confirm
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div 
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-8"
            >
              <div className="text-center">
                <motion.div 
                  initial={{ rotate: -10, scale: 0.8 }}
                  animate={{ rotate: 0, scale: 1 }}
                  className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner"
                >
                  <MdDeleteForever className="text-5xl" />
                </motion.div>
                
                <h2 className="text-2xl font-bold text-gray-900 mb-2 tracking-tight">Delete User?</h2>
                <p className="text-gray-600 mb-8 leading-relaxed">
                  Are you sure you want to permanently delete 
                  <span className="font-bold text-red-600 block mt-1">{userToDelete?.name}</span>
                  This action cannot be undone.
                </p>

                <div className="flex gap-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowDeleteModal(false)}
                    className="flex-1 px-4 py-3 border-2 border-gray-200 text-gray-600 rounded-xl font-bold hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={confirmDelete}
                    disabled={loading}
                    className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 shadow-lg shadow-red-200 transition-colors cursor-pointer disabled:opacity-50 uppercase text-xs tracking-widest"
                  >
                    {loading ? "Deleting..." : "Yes, Delete"}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default UserMangement
