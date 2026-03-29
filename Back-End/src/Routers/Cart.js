const express = require("express")
const router = express.Router()
const cartController = require("../Controllers/Cart")
const auth = require("../Middleware/auth")

// Get user cart
router.get('/cart', auth, cartController.getCart)

// Add product to cart
router.post('/cart', auth, cartController.addToCart)

// Update quantity of a product in cart
router.put('/cart/:productId', auth, cartController.updateCartItem)

// Remove one product from cart
router.delete('/cart/:productId', auth, cartController.deleteFromCart)

// Clear entire cart
router.delete('/cart', auth, cartController.clearCart)

module.exports = router