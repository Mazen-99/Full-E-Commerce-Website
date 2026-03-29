const express = require('express')
const router = express.Router()
const orderController = require("../Controllers/orders")
const auth = require("../Middleware/auth")
const admin = require("../Middleware/admin")

// Place New Order
router.post('/orders', auth, orderController.createOrder)

// Get My Orders (Logged In User)
router.get('/orders/my', auth, orderController.getMyOrders)

// Get All Orders (Admin Only)
router.get('/orders', auth, admin, orderController.getAllOrders)

// Update Order Status (Admin Only)
router.put('/orders/:orderId', auth, admin, orderController.updateOrderStatus)

// Delete Order (Admin Only)
router.delete('/orders/:orderId', auth, admin, orderController.deleteOrder)


module.exports = router
