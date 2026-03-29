const cartSchema = require("../Schemas/Cart")
const productSchema = require("../Schemas/products")

exports.getCart = async (req, res) => {
    try {
        const cart = await cartSchema.findOne({ User: req.user._id }).populate("items.product")

        if (!cart) {
            return res.status(200).json({
                items: [],
                totalPrice: 0,
                totalQuantity: 0,
            })
        }

        let totalPrice = 0
        let totalQuantity = 0

        cart.items.forEach(item => {
            totalPrice += item.product.price * item.quantity
            totalQuantity += item.quantity
        })

        res.status(200).json({
            items: cart.items,
            totalPrice,
            totalQuantity,
        })
    } catch (err) {
        res.status(400).json({ Message: "Error Getting Cart", Error: err })
    }
}

exports.addToCart = async (req, res) => {
    try {
        const { productId, quantity = 1 } = req.body
        if (!productId) {
            return res.status(400).json({ Message: "Product ID is required" })
        }

        const product = await productSchema.findById(productId)
        if (!product) {
            return res.status(404).json({ Message: "Product Not Found" })
        }

        let cart = await cartSchema.findOne({ User: req.user._id })
        if (!cart) {
            cart = new cartSchema({ User: req.user._id, items: [] })
        }

        const existingItem = cart.items.find(item => item.product.toString() === productId)
        if (existingItem) {
            existingItem.quantity += quantity
        } else {
            cart.items.push({ product: productId, quantity })
        }

        await cart.save()
        await cart.populate("items.product", "name price image category")

        res.json({ Message: "Product added to cart successfully", ProductName: product.name, ProductPrice: product.price })
    } catch (err) {
        res.status(400).json({ Message: "Error Adding Product To Cart", Error: err })
    }
}

exports.updateCartItem = async (req, res) => {
    try {
        const { productId } = req.params
        let { quantity } = req.body
        quantity = Number(quantity)

        if (!productId || !quantity) return res.status(400).json({ Message: "Product ID and quantity required" })

        if (quantity <= 0) return res.status(400).json({ Message: "Quantity must be greater than 0" })

        const cart = await cartSchema.findOne({ User: req.user._id })
        if (!cart) return res.status(404).json({ Message: "Cart not found" })

        const item = cart.items.find(item => item.product.toString() === productId)
        if (!item) return res.status(404).json({ Message: "Product not in cart" })

        item.quantity = quantity
        await cart.save()
        await cart.populate("items.product", "name price image category")

        res.json({ Message: "Cart updated successfully" })
    } catch (err) {
        res.status(400).json({ Message: "Error updating cart", Error: err })
    }
}

exports.deleteFromCart = async (req, res) => {
    try {
        const { productId } = req.params

        const cart = await cartSchema.findOne({ User: req.user._id })
        if (!cart) return res.status(404).json({ Message: "Cart not found" })

        const item = cart.items.find(item => item.product.toString() === productId)
        if (!item) return res.status(404).json({ Message: "Product not in cart" })

        cart.items = cart.items.filter(item => item.product.toString() !== productId)
        await cart.save()
        await cart.populate("items.product", "name price image category")

        res.json({ Message: "Product deleted from cart successfully" })
    }
    catch (err) {
        res.status(400).json({ Message: "Error deleting from cart", Error: err })
    }
}

exports.clearCart = async (req, res) => {
    try {
        const cart = await cartSchema.findOne({ User: req.user._id })
        if (!cart) return res.status(404).json({ Message: "Cart not found" })

        cart.items = []
        await cart.save()
        await cart.populate("items.product", "name price image category")

        res.json({ Message: "Cart cleared successfully" })
    }
    catch (err) {
        res.status(400).json({ Message: "Error Can't Clearing Cart", Error: err })
    }
}