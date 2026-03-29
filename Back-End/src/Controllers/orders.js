const orderSchema = require("../Schemas/orders")
const cartSchema = require("../Schemas/Cart")

exports.createOrder = async (req, res) => {
    try {
        const { items, shippingAddress, paymentMethod, totalAmount } = req.body

        if (!items || items.length === 0) {
            return res.status(400).json({ Message: "Your cart is empty" })
        }

        // 1. Create New Order
        const order = new orderSchema({
            User: req.user._id,
            items: items.map(it => ({
                product: it._id, // Fixed: Extract _id directly from product object
                quantity: it.quantity,
                price: it.price
            })),
            totalAmount,
            shippingAddress,
            paymentMethod,
            status: 'pending'
        })

        await order.save()

        // 2. Clear User's Cart in Database after successful order
        const cart = await cartSchema.findOne({ User: req.user._id })
        if (cart) {
            cart.items = []
            await cart.save()
        }

        res.status(201).json({
            Order: order,
            Message: "Order Placed Successfully! Your cart is now empty."
        })
    }
    catch (err) {
        res.status(500).json({
            Message: "Error creating order",
            Error: err.message
        })
    }
}

exports.getMyOrders = async (req, res) => {
    try {
        const orders = await orderSchema.find({ User: req.user._id })
            .populate("items.product", "name price image")
            .sort({ createdAt: -1 })

        res.status(200).json({
            Orders: orders,
            Message: "Your orders found successfully"
        })
    }
    catch (err) {
        res.status(500).json({
            Message: "Error fetching your orders",
            Error: err.message
        })
    }
}

exports.getAllOrders = async (req, res) => {
     try {
        const orders = await orderSchema.find()
            .populate("User", "name email")
            .populate("items.product", "name price image")
            .sort({ createdAt: -1 })

        res.status(200).json({
            Orders: orders,
            Message: "All orders fetched successfully (Admin Only)"
        })
    }
    catch (err) {
        res.status(500).json({
            Message: "Error fetching all orders",
            Error: err.message
        })
    }
}

exports.updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params
        const { status } = req.body

        const order = await orderSchema.findByIdAndUpdate(
            orderId,
            { status },
            { new: true }
        )

        if (!order) return res.status(404).json({ Message: "Order not found" })

        res.status(200).json({
            Order: order,
            Message: `Order status updated to ${status}`
        })
    } catch (err) {
        res.status(500).json({ Message: "Update failed", Error: err.message })
    }
}

exports.deleteOrder = async (req, res) => {
    try {
        const { orderId } = req.params
        await orderSchema.findByIdAndDelete(orderId)
        res.status(200).json({ Message: "Order Deleted Successfully" })
    } catch (err) {
        res.status(500).json({ Message: "Delete failed", Error: err.message })
    }
}

