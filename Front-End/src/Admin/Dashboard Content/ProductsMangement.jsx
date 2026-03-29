import React, { useEffect, useState, useMemo, useRef } from 'react'
import api from '../../API/api'
import { MdDeleteForever, MdAddCircle, MdCloudUpload, MdCategory, MdMoreVert, MdEdit, MdCheck, MdClose } from "react-icons/md"
import { motion, AnimatePresence } from "framer-motion"
import toast from 'react-hot-toast'
import ReactCrop, { centerCrop, makeAspectCrop } from "react-image-crop"
import 'react-image-crop/dist/ReactCrop.css'

const ProductsMangement = () => {
    const [products, setProducts] = useState([])
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(false)
    const [search, setSearch] = useState('')

    // Modal State
    const [showAddModal, setShowAddModal] = useState(false)
    const [showEditModal, setShowEditModal] = useState(false)
    const [showDeleteModal, setShowDeleteModal] = useState(false)
    const [showCategoryModal, setShowCategoryModal] = useState(false)
    const [productToDelete, setProductToDelete] = useState(null)
    const [productToEdit, setProductToEdit] = useState(null)
    const [activeMenuId, setActiveMenuId] = useState(null)

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        price: '',
        category: '',
        description: '',
        image: null
    })
    const [imagePreview, setImagePreview] = useState(null)
    const [newCategoryName, setNewCategoryName] = useState('')

    // Cropping State
    const [rawImage, setRawImage] = useState(null)
    const [cropping, setCropping] = useState(false)
    const [crop, setCrop] = useState() // React-image-crop state
    const [imgRef, setImgRef] = useState(null)
    const [completedCrop, setCompletedCrop] = useState(null)
    const fileInputRef = useRef(null)

    // ================= Fetch Data =================
    const fetchData = async () => {
        try {
            const [prodRes, catRes] = await Promise.all([
                api.get('/products'),
                api.get('/categorys')
            ])
            setProducts(prodRes.data.Products || [])
            setCategories(catRes.data.Categories || [])
        } catch (err) {
            console.error(err)
            toast.error('Failed to fetch data')
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    // ================= Handlers =================
    const handleInputChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
    }

    const handleImageChange = (e) => {
        const selected = e.target.files[0]
        if (selected) {
            const url = URL.createObjectURL(selected)
            setRawImage(url)
            setCropping(true)
        }
    }

    const onImageLoad = (e) => {
        const { width, height } = e.currentTarget
        const initialCrop = centerCrop(
            makeAspectCrop({ unit: '%', width: 90 }, 1, width, height),
            width,
            height
        )
        setCrop(initialCrop)
        setImgRef(e.currentTarget)
    }

    const getCroppedImg = (image, crop) => {
        const canvas = document.createElement('canvas')
        const scaleX = image.naturalWidth / image.width
        const scaleY = image.naturalHeight / image.height
        canvas.width = crop.width
        canvas.height = crop.height
        const ctx = canvas.getContext('2d')

        ctx.drawImage(
            image,
            crop.x * scaleX,
            crop.y * scaleY,
            crop.width * scaleX,
            crop.height * scaleY,
            0,
            0,
            crop.width,
            crop.height
        )

        return new Promise((resolve) => {
            canvas.toBlob((blob) => {
                if (!blob) return
                const file = new File([blob], 'product.jpg', { type: 'image/jpeg' })
                resolve({ file, preview: URL.createObjectURL(file) })
            }, 'image/jpeg')
        })
    }

    const handleCropSave = async () => {
        if (!completedCrop || !imgRef) return
        try {
            const { file, preview } = await getCroppedImg(imgRef, completedCrop)
            setFormData(prev => ({ ...prev, image: file }))
            setImagePreview(preview)
            setCropping(false)
            setRawImage(null)
        } catch (e) {
            console.error(e)
            toast.error("Failed to crop image")
        }
    }

    const handleAddProduct = async (e) => {
        e.preventDefault()
        if (!formData.image) return toast.error('Please upload an image')
        if (!formData.category) return toast.error('Please select a category')

        const data = new FormData()
        data.append('name', formData.name)
        data.append('price', formData.price)
        data.append('category', formData.category)
        data.append('description', formData.description)
        data.append('image', formData.image)

        try {
            setLoading(true)
            await api.post('/products', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            toast.success('Product added successfully')
            setShowAddModal(false)
            setFormData({ name: '', price: '', category: '', description: '', image: null })
            setImagePreview(null)
            fetchData()
        } catch (err) {
            toast.error(err.response?.data?.Message || 'Failed to add product')
        } finally {
            setLoading(false)
        }
    }

    const handleEditClick = (product) => {
        setProductToEdit(product)
        setFormData({
            name: product.name,
            price: product.price,
            category: product.category,
            description: product.description,
            image: null
        })
        setImagePreview(product.image)
        setShowEditModal(true)
        setActiveMenuId(null)
    }

    const handleUpdateProduct = async (e) => {
        e.preventDefault()
        const data = new FormData()
        data.append('name', formData.name)
        data.append('price', formData.price)
        data.append('category', formData.category)
        data.append('description', formData.description)
        if (formData.image) data.append('image', formData.image)

        try {
            setLoading(true)
            await api.put(`/products/${productToEdit._id}`, data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            toast.success('Product updated successfully')
            setShowEditModal(false)
            setFormData({ name: '', price: '', category: '', description: '', image: null })
            setImagePreview(null)
            fetchData()
        } catch (err) {
            toast.error(err.response?.data?.Message || 'Failed to update product')
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteProduct = async () => {
        try {
            setLoading(true)
            await api.delete(`/products/${productToDelete._id}`)
            toast.success('Product deleted')
            setShowDeleteModal(false)
            fetchData()
        } catch (err) {
            toast.error('Failed to delete product')
        } finally {
            setLoading(false)
        }
    }

    const handleAddCategory = async (e) => {
        e.preventDefault()
        if (!newCategoryName.trim()) return
        try {
            setLoading(true)
            await api.post('/categorys', { name: newCategoryName })
            toast.success('Category added')
            setNewCategoryName('')
            fetchData()
        } catch (err) {
            toast.error(err.response?.data?.Message || 'Failed to add category')
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteCategory = async (id) => {
        try {
            await api.delete(`/categorys/${id}`)
            toast.success('Category deleted')
            fetchData()
        } catch (err) {
            toast.error('Failed to delete category')
        }
    }

    // ================= Filtered Products =================
    const filteredProducts = useMemo(() => {
        return products.filter(p =>
            `${p.name} ${p.category}`.toLowerCase().includes(search.toLowerCase())
        )
    }, [products, search])

    // Animation Variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
    }

    const rowVariants = {
        hidden: { opacity: 0, x: -10 },
        visible: { opacity: 1, x: 0 }
    }

    const modalVariants = {
        hidden: { opacity: 0, scale: 0.95, y: 20 },
        visible: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", damping: 25, stiffness: 300 } },
        exit: { opacity: 0, scale: 0.95, y: 20 }
    }

    return (
        <motion.div 
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="p-4 md:p-8"
        >
            {/* Unified Header */}
            <motion.div variants={rowVariants} className="flex items-center gap-4 mb-10">
                <div className="w-14 h-14 bg-red-50 text-[#DB4444] rounded-2xl flex items-center justify-center text-3xl shadow-sm">
                    <MdAddCircle />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Products <span className="text-[#DB4444]">Catalog</span></h1>
                    <p className="text-gray-400 font-medium text-sm">Manage your store inventory, categories and items.</p>
                </div>
            </motion.div>

            {/* Action Center */}
            <motion.div variants={rowVariants} className="flex flex-col lg:flex-row gap-4 mb-10 items-stretch justify-center">
                <div className="flex gap-4">
                    <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setShowCategoryModal(true)} 
                        className="flex-1 lg:flex-none flex items-center justify-center gap-2 bg-gray-900 text-white px-8 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-gray-800 transition-all shadow-lg cursor-pointer"
                    >
                        <MdCategory className="text-xl" /> Categories
                    </motion.button>
                    <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setShowAddModal(true)} 
                        className="flex-1 lg:flex-none flex items-center justify-center gap-2 bg-[#DB4444] text-white px-8 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-[#c13e3e] transition-all shadow-lg shadow-red-100 cursor-pointer"
                    >
                        <MdAddCircle className="text-xl" /> Add Product
                    </motion.button>
                </div>
            </motion.div>
            
            <motion.div variants={rowVariants} className="relative flex-1 group mb-10">
                <input
                    type="text"
                    placeholder="Search products by name or category..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full px-6 py-4 bg-white border-2 border-transparent focus:border-[#DB4444] rounded-2xl shadow-sm focus:outline-none transition-all text-gray-700 font-bold"
                />
            </motion.div>

            {/* Table */}
            <motion.div variants={rowVariants} className="bg-white rounded-3xl shadow-xl shadow-gray-100 overflow-hidden border border-gray-50">
                <div className="overflow-x-auto max-h-[520px] overflow-y-auto custom-scrollbar">
                    <table className="w-full text-left border-collapse">
                        <thead className='bg-gray-50 sticky top-0 z-10 shadow-sm'>
                            <tr className="bg-gray-50/50 border-b border-gray-100">
                                <th className="px-8 py-6 text-xs font-bold uppercase tracking-[0.2em] text-gray-400">Product Details</th>
                                <th className="px-8 py-6 text-xs font-bold uppercase tracking-[0.2em] text-gray-400">Category</th>
                                <th className="px-8 py-6 text-xs font-bold uppercase tracking-[0.2em] text-gray-400">Price</th>
                                <th className="px-8 py-6 text-xs font-bold uppercase tracking-[0.2em] text-gray-400 text-center">Control</th>
                            </tr>
                        </thead>
                        <motion.tbody 
                            variants={containerVariants}
                            className="divide-y divide-gray-100"
                        >
                            {filteredProducts.map(product => (
                                <motion.tr 
                                    key={product._id} 
                                    variants={rowVariants}
                                    className="hover:bg-gray-50/80 transition-colors group"
                                >
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-sm bg-gray-100 border border-gray-200">
                                                <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-gray-900 group-hover:text-[#DB4444] transition-colors truncate max-w-[180px]" title={product.name}>{product.name}</h3>
                                                <p className="text-xs text-gray-400 line-clamp-1 max-w-[200px]">{product.description}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className="px-4 py-1.5 bg-gray-100 text-gray-600 rounded-full text-[10px] font-bold uppercase tracking-widest">
                                            {product.category}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className="text-lg font-bold text-gray-900">
                                            ${product.price}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6 text-center relative">
                                        <button
                                            onClick={() => setActiveMenuId(activeMenuId === product._id ? null : product._id)}
                                            className="p-2 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                                        >
                                            <MdMoreVert className="text-2xl text-gray-500" />
                                        </button>

                                        <AnimatePresence>
                                            {activeMenuId === product._id && (
                                                <>
                                                    <motion.div 
                                                        initial={{ opacity: 0 }}
                                                        animate={{ opacity: 1 }}
                                                        exit={{ opacity: 0 }}
                                                        className="fixed inset-0 z-10" 
                                                        onClick={() => setActiveMenuId(null)}
                                                    ></motion.div>
                                                    <motion.div 
                                                        initial={{ opacity: 0, scale: 0.9, y: -10 }}
                                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                                        exit={{ opacity: 0, scale: 0.9, y: -10 }}
                                                        className="absolute right-12 top-1/2 -translate-y-1/2 bg-white shadow-2xl rounded-2xl border border-gray-100 py-2 z-20 w-36"
                                                    >
                                                        <button
                                                            onClick={() => handleEditClick(product)}
                                                            className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 text-gray-700 font-bold transition-colors text-sm"
                                                        >
                                                            <MdEdit className="text-blue-500 text-xl" />
                                                            Edit
                                                        </button>
                                                        <button
                                                            onClick={() => { setProductToDelete(product); setShowDeleteModal(true); setActiveMenuId(null) }}
                                                            className="w-full flex items-center gap-3 px-4 py-2 hover:bg-red-50 text-red-500 font-bold transition-colors text-sm"
                                                        >
                                                            <MdDeleteForever className="text-xl" />
                                                            Delete
                                                        </button>
                                                    </motion.div>
                                                </>
                                            )}
                                        </AnimatePresence>
                                    </td>
                                </motion.tr>
                            ))}
                            {filteredProducts.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="px-8 py-20 text-center text-gray-400 font-bold">No products found.</td>
                                </tr>
                            )}
                        </motion.tbody>
                    </table>
                </div>
            </motion.div>

            {/* Modals Area */}
            <AnimatePresence>
                {showCategoryModal && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className='fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[60] p-4'
                    >
                        <motion.div 
                            variants={modalVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            className='bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md p-8 relative'
                        >
                            <div className='mb-6'>
                                <h2 className='text-2xl font-bold text-gray-900'>Manage <span className='text-[#DB4444]'>Categories</span></h2>
                                <p className='text-gray-500'>Add or remove product categories</p>
                            </div>

                            <form onSubmit={handleAddCategory} className='flex gap-2 mb-6'>
                                <input
                                    required
                                    value={newCategoryName}
                                    onChange={e => setNewCategoryName(e.target.value)}
                                    placeholder="New category name..."
                                    className='flex-1 px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-[#DB4444] focus:outline-none transition-all'
                                />
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    type="submit"
                                    disabled={loading}
                                    className='px-6 bg-[#DB4444] text-white rounded-2xl font-bold hover:bg-[#c13e3e] transition-all cursor-pointer'
                                >
                                    {loading ? '...' : 'Add'}
                                </motion.button>
                            </form>

                            <div className='max-h-60 overflow-y-auto space-y-2 pr-2 custom-scrollbar'>
                                {categories.map(cat => (
                                    <div key={cat._id} className='flex items-center justify-between p-3 bg-gray-50 rounded-xl group hover:bg-gray-100 transition-colors'>
                                        <span className='font-bold text-gray-700 capitalize'>{cat.name}</span>
                                        <button
                                            onClick={() => handleDeleteCategory(cat._id)}
                                            className='text-gray-400 hover:text-red-500 transition-colors p-1 cursor-pointer'
                                        >
                                            <MdDeleteForever className='text-xl' />
                                        </button>
                                    </div>
                                ))}
                                {categories.length === 0 && <p className='text-center text-gray-400 py-4'>No categories yet</p>}
                            </div>

                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setShowCategoryModal(false)}
                                className='w-full mt-6 py-4 border-2 border-gray-100 text-gray-500 rounded-2xl font-bold hover:bg-gray-50 transition-all cursor-pointer'
                            >
                                Close
                            </motion.button>
                        </motion.div>
                    </motion.div>
                )}

                {showEditModal && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className='fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[60] p-4'
                    >
                        <motion.div 
                             variants={modalVariants}
                             initial="hidden"
                             animate="visible"
                             exit="exit"
                            className='bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8 md:p-12 relative'
                        >
                            <div className='mb-8'>
                                <h2 className='text-3xl font-bold text-gray-900'>Edit <span className='text-[#DB4444]'>Product</span></h2>
                                <p className='text-gray-500'>Update the details for <b className='text-gray-800'>{productToEdit?.name}</b></p>
                            </div>

                            <form onSubmit={handleUpdateProduct} className='space-y-6'>
                                <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                                    <div className='space-y-2'>
                                        <label className='text-sm font-bold text-gray-700 ml-1 uppercase tracking-wider'>Product Name</label>
                                        <input
                                            required
                                            name="name"
                                            value={formData.name}
                                            placeholder="E.g. Wireless Headphones"
                                            onChange={handleInputChange}
                                            className='w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-[#DB4444] focus:outline-none transition-all'
                                        />
                                    </div>
                                    <div className='space-y-2'>
                                        <label className='text-sm font-bold text-gray-700 ml-1 uppercase tracking-wider'>Price ($)</label>
                                        <input
                                            required
                                            type="number"
                                            name="price"
                                            value={formData.price}
                                            placeholder="0.00"
                                            onChange={handleInputChange}
                                            className='w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-[#DB4444] focus:outline-none transition-all'
                                        />
                                    </div>
                                </div>

                                <div className='space-y-2'>
                                    <label className='text-sm font-bold text-gray-700 ml-1 uppercase tracking-wider'>Category</label>
                                    <select
                                        required
                                        name="category"
                                        value={formData.category}
                                        onChange={handleInputChange}
                                        className='w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-[#DB4444] focus:outline-none transition-all appearance-none cursor-pointer'
                                    >
                                        <option value="">Select Category</option>
                                        {categories.map(cat => (
                                            <option key={cat._id} value={cat.name}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className='space-y-2'>
                                    <label className='text-sm font-bold text-gray-700 ml-1 uppercase tracking-wider'>Description</label>
                                    <textarea
                                        required
                                        name="description"
                                        rows="4"
                                        value={formData.description}
                                        placeholder="Write something about this product..."
                                        onChange={handleInputChange}
                                        className='w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-[#DB4444] focus:outline-none transition-all resize-none'
                                    />
                                </div>

                                <div className='space-y-2'>
                                    <label className='text-sm font-bold text-gray-700 ml-1 uppercase tracking-wider'>Product Image (Optional)</label>
                                    <div className='relative group'>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            className='hidden'
                                            id="edit-product-image"
                                        />
                                        <motion.label
                                            whileHover={{ scale: 1.01 }}
                                            htmlFor="edit-product-image"
                                            className={`flex flex-col items-center justify-center w-full h-48 rounded-3xl border-2 border-dashed transition-all cursor-pointer ${imagePreview ? 'border-[#DB4444] bg-red-50/30' : 'border-gray-200 bg-gray-50 hover:border-[#DB4444] hover:bg-red-50/20'
                                                }`}
                                        >
                                            {imagePreview ? (
                                                <img src={imagePreview} className='w-full h-full object-contain p-2' alt="Preview" />
                                            ) : (
                                                <div className='text-center'>
                                                    <MdCloudUpload className='text-5xl text-gray-300 mx-auto mb-2 group-hover:text-[#DB4444]' />
                                                    <p className='text-gray-400 font-medium'>Click to change image</p>
                                                </div>
                                            )}
                                        </motion.label>
                                    </div>
                                </div>

                                <div className='flex gap-4 pt-4'>
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        type="button"
                                        onClick={() => { setShowEditModal(false); setImagePreview(null) }}
                                        className='flex-1 px-8 py-4 border-2 border-gray-200 text-gray-600 rounded-2xl font-bold hover:bg-gray-50 transition-all cursor-pointer'
                                    >
                                        Cancel
                                    </motion.button>
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        type="submit"
                                        disabled={loading}
                                        className='flex-1 px-8 py-4 bg-gray-900 text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-gray-800 shadow-lg transition-all disabled:opacity-50 cursor-pointer'
                                    >
                                        {loading ? 'Updating...' : 'Update Product'}
                                    </motion.button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}

                {showAddModal && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className='fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[60] p-4'
                    >
                        <motion.div 
                            variants={modalVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            className='bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8 md:p-12 relative'
                        >
                            <div className='mb-8'>
                                <h2 className='text-3xl font-bold text-gray-900'>Add New <span className='text-[#DB4444]'>Product</span></h2>
                                <p className='text-gray-500'>Fill in the details to list a new item in your store</p>
                            </div>

                            <form onSubmit={handleAddProduct} className='space-y-6'>
                                <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                                    <div className='space-y-2'>
                                        <label className='text-sm font-bold text-gray-700 ml-1 uppercase tracking-wider'>Product Name</label>
                                        <input
                                            required
                                            name="name"
                                            placeholder="E.g. Wireless Headphones"
                                            onChange={handleInputChange}
                                            className='w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-[#DB4444] focus:outline-none transition-all'
                                        />
                                    </div>
                                    <div className='space-y-2'>
                                        <label className='text-sm font-bold text-gray-700 ml-1 uppercase tracking-wider'>Price ($)</label>
                                        <input
                                            required
                                            type="number"
                                            name="price"
                                            placeholder="0.00"
                                            onChange={handleInputChange}
                                            className='w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-[#DB4444] focus:outline-none transition-all'
                                        />
                                    </div>
                                </div>

                                <div className='space-y-2'>
                                    <label className='text-sm font-bold text-gray-700 ml-1 uppercase tracking-wider'>Category</label>
                                    <select
                                        required
                                        name="category"
                                        onChange={handleInputChange}
                                        className='w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-[#DB4444] focus:outline-none appearance-none cursor-pointer'
                                    >
                                        <option value="">Select Category</option>
                                        {categories.map(cat => (
                                            <option key={cat._id} value={cat.name}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className='space-y-2'>
                                    <label className='text-sm font-bold text-gray-700 ml-1 uppercase tracking-wider'>Description</label>
                                    <textarea
                                        required
                                        name="description"
                                        rows="4"
                                        placeholder="Write something about this product..."
                                        onChange={handleInputChange}
                                        className='w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-[#DB4444] focus:outline-none transition-all resize-none'
                                    />
                                </div>

                                <div className='space-y-2'>
                                    <label className='text-sm font-bold text-gray-700 ml-1 uppercase tracking-wider'>Product Image</label>
                                    <div className='relative group'>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            className='hidden'
                                            id="product-image"
                                        />
                                        <motion.label
                                            whileHover={{ scale: 1.01 }}
                                            htmlFor="product-image"
                                            className={`flex flex-col items-center justify-center w-full h-48 rounded-3xl border-2 border-dashed transition-all cursor-pointer ${imagePreview ? 'border-[#DB4444] bg-red-50/30' : 'border-gray-200 bg-gray-50 hover:border-[#DB4444] hover:bg-red-50/20'
                                                }`}
                                        >
                                            {imagePreview ? (
                                                <img src={imagePreview} className='w-full h-full object-contain p-2' alt="Preview" />
                                            ) : (
                                                <div className='text-center'>
                                                    <MdCloudUpload className='text-5xl text-gray-300 mx-auto mb-2 group-hover:text-[#DB4444]' />
                                                    <p className='text-gray-400 font-medium'>Click to upload or drag & drop</p>
                                                    <p className='text-gray-300 text-xs mt-1'>Supports JPEG, PNG, WEBP</p>
                                                </div>
                                            )}
                                        </motion.label>
                                        <AnimatePresence>
                                            {imagePreview && (
                                                <motion.button
                                                    initial={{ opacity: 0, scale: 0.5 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 0.5 }}
                                                    type="button"
                                                    onClick={() => { setImagePreview(null); setFormData(p => ({ ...p, image: null })) }}
                                                    className='absolute -top-2 -right-2 bg-white text-red-500 rounded-full p-1 shadow-md border border-gray-100 hover:scale-110 cursor-pointer'
                                                >
                                                    <MdDeleteForever className='text-xl' />
                                                </motion.button>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </div>

                                <div className='flex gap-4 pt-4'>
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        type="button"
                                        onClick={() => setShowAddModal(false)}
                                        className='flex-1 px-8 py-4 border-2 border-gray-200 text-gray-600 rounded-2xl font-bold hover:bg-gray-50 transition-all cursor-pointer'
                                    >
                                        Cancel
                                    </motion.button>
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        type="submit"
                                        disabled={loading}
                                        className='flex-1 px-8 py-4 bg-[#DB4444] text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-[#c13e3e] shadow-lg shadow-red-100 transition-all disabled:opacity-50 cursor-pointer'
                                    >
                                        {loading ? 'Adding Product...' : 'Add Product'}
                                    </motion.button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}

                {showDeleteModal && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[70] p-4"
                    >
                        <motion.div 
                            variants={modalVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            className="bg-white rounded-[2.5rem] shadow-2xl max-w-sm w-full p-8"
                        >
                            <div className="text-center">
                                <motion.div 
                                    initial={{ scale: 0.5 }}
                                    animate={{ scale: 1 }}
                                    className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner"
                                >
                                    <MdDeleteForever className="text-6xl" />
                                </motion.div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-2">Delete Product?</h2>
                                <p className="text-gray-500 mb-8 leading-relaxed">
                                    Are you sure you want to remove <b className='text-red-500'>{productToDelete?.name}</b> from the catalog? This cannot be undone.
                                </p>
                                <div className="flex gap-4">
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => setShowDeleteModal(false)}
                                        className="flex-1 px-4 py-3 border-2 border-gray-100 text-gray-500 rounded-2xl font-bold hover:bg-gray-50 transition-all cursor-pointer"
                                    >
                                        Cancel
                                    </motion.button>
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={handleDeleteProduct}
                                        disabled={loading}
                                        className="flex-1 px-4 py-3 bg-red-500 text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-red-600 shadow-lg shadow-red-100 transition-all disabled:opacity-50 cursor-pointer"
                                    >
                                        {loading ? "Deleting..." : "Delete"}
                                    </motion.button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}

                {cropping && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/95 backdrop-blur-md flex flex-col items-center justify-center z-[100] p-4"
                    >
                        <div className="mb-6 text-center">
                            <h2 className="text-white text-2xl font-bold mb-1">Adjust Product Image</h2>
                            <p className="text-gray-400 text-sm">Drag the corners to crop the image</p>
                        </div>

                        <div className="relative max-w-4xl max-h-[60vh] overflow-auto bg-gray-800 rounded-3xl shadow-2xl p-4 border border-white/10 custom-scrollbar">
                            <ReactCrop
                                crop={crop}
                                onChange={c => setCrop(c)}
                                onComplete={c => setCompletedCrop(c)}
                                className="max-w-full h-auto"
                            >
                                <img 
                                    src={rawImage} 
                                    alt="Crop me" 
                                    onLoad={onImageLoad}
                                    style={{ maxHeight: '55vh' }} 
                                />
                            </ReactCrop>
                        </div>
                        
                        <div className="mt-8 flex gap-6 w-full max-w-md">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                type="button"
                                onClick={() => { setCropping(false); setRawImage(null) }}
                                className="flex-1 flex items-center justify-center gap-2 py-4 bg-white/10 hover:bg-white/20 text-white rounded-2xl font-bold transition-all border border-white/10 cursor-pointer"
                            >
                                <MdClose className="text-xl" /> Cancel
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                type="button"
                                onClick={handleCropSave}
                                className="flex-1 flex items-center justify-center gap-2 py-4 bg-[#DB4444] hover:bg-[#c13e3e] text-white rounded-2xl font-bold transition-all shadow-xl shadow-red-900/40 cursor-pointer"
                            >
                                <MdCheck className="text-xl" /> Crop & Save
                            </motion.button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    )
}

export default ProductsMangement
