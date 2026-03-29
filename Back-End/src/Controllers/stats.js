const userSchema = require('../Schemas/users')
const productSchema = require('../Schemas/products')
const orderSchema = require('../Schemas/orders')

exports.getDashboardStats = async (req, res) => {
    try {
        const [totalUsers, totalProducts, totalOrders, orders] = await Promise.all([
            userSchema.countDocuments(),
            productSchema.countDocuments(),
            orderSchema.countDocuments(),
            orderSchema.find({ status: { $ne: 'canceled' } })
        ])

        const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0)

        // Latest orders for a quick look
        const recentOrders = await orderSchema.find()
            .populate('User', 'name email image')
            .sort({ createdAt: -1 })
            .limit(5)

        res.status(200).json({
            Stats: {
                totalUsers,
                totalProducts,
                totalOrders,
                totalRevenue
            },
            RecentOrders: recentOrders
        })
    } catch (err) {
        res.status(500).json({ Message: err.message })
    }
}
