const favoriteSchema = require("../Schemas/favorite")

exports.getFavorite = async (req, res) => {
    try {
        const sessionId = req.query.sessionId || req.body.sessionId // Using query or body for more flexibility

        const favorite = await favoriteSchema
            .findOne({ SessionId: sessionId })
            .populate("Products")

        if (!favorite || favorite.Products.length === 0) {
            return res.status(200).json({
                Favorite: [],
                Message: "Favorite is empty"
            })
        }

        res.status(200).json({
            Favorite: favorite.Products,
            Message: "Favorite found successfully"
        })
    }
    catch (err) {
        res.status(500).json({
            Message: "Error fetching favorite",
            Error: err.message
        })
    }
}

exports.addToFavorite = async (req, res) => {
    try {
        const { productId } = req.params
        const { sessionId } = req.body

        let favorite = await favoriteSchema.findOne({ SessionId: sessionId })

        if (!favorite) {
            favorite = new favoriteSchema({
                SessionId: sessionId,
                Products: [productId]
            })
        } else {
            if (favorite.Products.some(p => p.toString() === productId)) {
                return res.status(400).json({ Message: "Product already in favorites" })
            }
            favorite.Products.push(productId)
        }

        await favorite.save()
        res.status(200).json({
            Favorite: favorite.Products,
            Message: "Product added to favorites successfully"
        })
    }
    catch (err) {
        res.status(500).json({
            Message: "Error adding to favorites",
            Error: err.message
        })
    }
}

exports.deleteFromFavorite = async (req, res) => {
    try {
        const { productId } = req.params
        const sessionId = req.query.sessionId || req.body.sessionId

        const favorite = await favoriteSchema.findOne({ SessionId: sessionId })

        if (!favorite) {
            return res.status(404).json({ Message: "Favorite not found" })
        }

        favorite.Products = favorite.Products.filter(
            (p) => p.toString() !== productId.toString()
        )

        await favorite.save()
        res.status(200).json({
            Favorite: favorite.Products,
            Message: "Product removed from favorites"
        })
    }
    catch (err) {
        res.status(500).json({
            Message: "Error removing product from favorites",
            Error: err.message
        })
    }
}

exports.deleteAllFavorite = async (req, res) => {
    try {
        const sessionId = req.query.sessionId || req.body.sessionId // Using query or body for more flexibility

        const favorite = await favoriteSchema.findOne({ SessionId: sessionId })
        if (!favorite) {
            return res.status(404).json({ Message: "Favorite not found" })
        }

        favorite.Products = []
        await favorite.save()

        res.status(200).json({
            Favorite: favorite.Products,
            Message: "All products removed from favorites"
        })
    }
    catch (err) {
        res.status(500).json({
            Message: "Error clearing favorites",
            Error: err.message
        })
    }
}