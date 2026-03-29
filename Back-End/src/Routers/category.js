const express = require("express")
const router = express.Router()
const categoryController = require("../Controllers/category")
const auth = require("../Middleware/auth")
const admin = require("../Middleware/admin")

// Get All Categories
router.get('/categorys', categoryController.getAllCategories)

// Add Category (Admin Only)
router.post('/categorys', auth, admin, categoryController.addCategory)

// Delete Category (Admin Only)
router.delete('/categorys/:id', auth, admin, categoryController.deleteCategory)

module.exports = router
