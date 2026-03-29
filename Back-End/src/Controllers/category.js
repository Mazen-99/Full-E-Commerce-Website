const categorySchema = require("../Schemas/category")

exports.getAllCategories = async (req, res) => {
    try {
        const categories = await categorySchema.find()
        res.json({ Categories: categories, Message: "Categories Found Successfully" })
    }
    catch (err) {
        res.status(400).json({ Message: "Categories Not Found", Error: err })
    }
}

exports.addCategory = async (req, res) => {
    try {
        const { name } = req.body
        const existingCategory = await categorySchema.findOne({ name })
        if (existingCategory) {
            return res.status(400).json({ Message: "Category already exists" })
        }

        const category = await categorySchema.create({ name })
        res.json({ Category: category, Message: "Category Added Successfully" })
    }
    catch (err) {
        res.status(400).json({ Message: "Error Adding Category", Error: err })
    }
}

exports.deleteCategory = async (req, res) => {
    try {
        await categorySchema.findByIdAndDelete(req.params.id)
        res.json({ Message: "Category Deleted Successfully" })
    }
    catch (err) {
        res.status(400).json({ Message: "Error Deleting Category", Error: err })
    }
}
