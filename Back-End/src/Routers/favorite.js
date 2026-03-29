const express = require('express')
const router = express.Router()
const favoriteController = require("../Controllers/favorite")

// Get All Products From Favorite
router.get('/favorite', favoriteController.getFavorite)

// Add Product To Favorite
router.post('/favorite/:productId', favoriteController.addToFavorite)

// Delete Product From Favorite
router.delete('/favorite/:productId', favoriteController.deleteFromFavorite)

// Delete All Products From Favorite
router.delete('/favorite', favoriteController.deleteAllFavorite)

module.exports = router