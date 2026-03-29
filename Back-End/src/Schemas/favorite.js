const mongoose = require('mongoose')
const Schema = mongoose.Schema

const favoriteSchema = new Schema({
    User: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Users",
        required: false
    },
    SessionId: {
        type: String,
        required: true
    },
    Products: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Products",
            required: true
        }
    ]
}, { timestamps: true })

module.exports = mongoose.model('Favorite', favoriteSchema)