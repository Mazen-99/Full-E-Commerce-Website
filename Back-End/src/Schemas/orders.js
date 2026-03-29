const mongoose = require('mongoose')
const Schema = mongoose.Schema

const orderSchema = new Schema({
    User: {
        type: Schema.Types.ObjectId,
        ref: "Users",
        required: true
    },
    items: [
        {
            product: {
                type: Schema.Types.ObjectId,
                ref: "Products",
                required: true
            },
            quantity: {
                type: Number,
                required: true
            },
            price: {
                type: Number,
                required: true
            }
        }
    ],
    totalAmount: {
        type: Number,
        required: true
    },
    shippingAddress: {
        address: { type: String },
        phone: { type: String }
    },
    paymentMethod: {
        type: String,
        enum: ['card', 'cash'],
        default: 'cash'
    },
    status: {
        type: String,
        enum: ['pending', 'shipped', 'delivered', 'canceled'],
        default: 'pending'
    }
}, { timestamps: true })

module.exports = mongoose.model('Orders', orderSchema)
