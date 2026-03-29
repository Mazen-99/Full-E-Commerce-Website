const mongoose = require('mongoose')
const Schema = mongoose.Schema

const cartSchema = new Schema({
    User: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Users",
        required: true
    },
    items: [
        {
            product: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Products",
                required: true
            },
            quantity: {
                type: Number,
                required: true,
                min: 1,
                default: 1
            }
        }
    ]
}, { timestamps: true })

module.exports = mongoose.model('Cart', cartSchema)