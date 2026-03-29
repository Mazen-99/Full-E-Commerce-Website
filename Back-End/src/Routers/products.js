const express = require("express")
const router = express.Router()
const productsController = require("../Controllers/products")
const auth = require("../Middleware/auth")
const admin = require("../Middleware/admin")
const upload = require("../Middleware/upload")

// Get All Products
router.get('/products', productsController.getAllProducts)

// Search In Products By Name & Price Range & Category
router.get('/products/search', productsController.searchProducts)

// Add Product (Admin Only)
router.post('/products', auth, admin, upload.uploadProduct.single('image'), productsController.addProduct)

// Update Product (Admin Only)
router.put('/products/:id', auth, admin, upload.uploadProduct.single('image'), productsController.updateProduct)

// Delete Product (Admin Only)
router.delete('/products/:id', auth, admin, productsController.deleteProduct)

// Delete All Products (Admin Only)
router.delete('/products', auth, admin, productsController.deleteAllProducts)

module.exports = router