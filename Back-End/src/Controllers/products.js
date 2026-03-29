const productSchema = require("../Schemas/products")
const fs = require("fs")
const path = require("path")

// Helper function to delete product image from server
const deleteProductImage = (imageUrl) => {
    if (!imageUrl) return

    const imageName = imageUrl.split("/").pop()
    const imagePath = path.join(process.cwd(), "uploads", "products", imageName)

    if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath)
    }
}

exports.getAllProducts = async (req, res) => {
    try {
        let products = await productSchema.find()
        res.json({ Products: products, Message: "Products Found Successfully" })
    }
    catch (err) {
        res.status(400).json({ Message: "Products Not Found", Error: err })
    }
}

exports.searchProducts = async (req, res) => {
    try {
        const { name, minPrice, maxPrice, category } = req.query

        let filter = {}

        if (name) {
            filter.name = { $regex: name, $options: "i" }
        }
    
        if (category) {
            filter.category = category // Exact match for category
        }

        if (minPrice || maxPrice) {
            filter.price = {}
            if (minPrice) filter.price.$gte = Number(minPrice)
            if (maxPrice) filter.price.$lte = Number(maxPrice)
        }

        const products = await productSchema.find(filter)

        res.json({ Products: products, Message: "Search Results Found" })
    } catch (err) {
        res.status(400).json({ Message: "Error Searching Products", Error: err.message })
    }
}

exports.getCategories = async (req, res) => {
    try {
        let categories = await productSchema.distinct("category")
        res.json({ Categories: categories, Message: "Categories Found Successfully" })
    }
    catch (err) {
        res.status(400).json({ Message: "Error Getting Categories", Error: err })
    }
}

exports.addProduct = async (req, res) => {
    try {
        const { name, price, description, category } = req.body

        if (!req.file) {
            return res.status(400).json({ Message: "Image is required" })
        }

        const fullImageUrl = `${req.protocol}://${req.get("host")}/uploads/products/${req.file.filename}`

        let product = await productSchema.create({
            name,
            price,
            description,
            category,
            image: fullImageUrl
        })

        res.json({ Product: product, Message: "Product Added Successfully" })
    }
    catch (err) {
        res.status(400).json({ Message: "Error Adding Product", Error: err })
    }
}

exports.updateProduct = async (req, res) => {
    try {
        let product = await productSchema.findById(req.params.id)
        if (!product) {
            return res.status(404).json({ Message: "Product Not Found" })
        }

        if (req.file) {
            if (product.image) {
                const oldImageName = product.image.split("/").pop()
                const oldImagePath = path.join(__dirname, "..", "uploads", "products", oldImageName)

                if (fs.existsSync(oldImagePath)) {
                    fs.unlinkSync(oldImagePath)
                }
            }

            product.image = `${req.protocol}://${req.get("host")}/uploads/products/${req.file.filename}`
        }

        if (req.body.name) product.name = req.body.name
        if (req.body.price) product.price = req.body.price
        if (req.body.description) product.description = req.body.description
        if (req.body.category) product.category = req.body.category

        let updatedProduct = await product.save()
        res.json({ Product: updatedProduct, Message: "Product Updated Successfully" })
    }
    catch (err) {
        res.status(400).json({ Message: "Error Updating Product", Error: err })
    }
}

exports.deleteProduct = async (req, res) => {
    try {
        const product = await productSchema.findById(req.params.id)
        if (!product) {
            return res.status(404).json({ Message: "Product Not Found" })
        }

        // Delete product image from server
        deleteProductImage(product.image)

        await product.deleteOne()
        res.json({ Message: "Product Deleted Successfully" })
    }
    catch (err) {
        res.status(400).json({ Message: "Error Deleting Product", Error: err })
    }
}

exports.deleteAllProducts = async (req, res) => {
    try {
        const products = await productSchema.find()

        for (const product of products) {
            deleteProductImage(product.image)
        }

        await productSchema.deleteMany({})
        res.json({ Message: "All Products Deleted Successfully" })
    } catch (err) {
        res.status(400).json({ Message: "Error Deleting All Products", Error: err })
    }
}