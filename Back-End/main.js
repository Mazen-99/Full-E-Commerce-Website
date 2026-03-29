require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const bodyParser = require('body-parser')
const cors = require("cors")
const path = require("path")
const port = process.env.PORT || 5000
const url = process.env.MONGO_URL

const userRouter = require('./src/Routers/users')
const productRouter = require('./src/Routers/products')
const cartRouter = require('./src/Routers/Cart')
const favoriteRouter = require('./src/Routers/favorite')
const categoryRouter = require('./src/Routers/category')
const reportsRouter = require('./src/Routers/reports')
const ordersRouter = require('./src/Routers/orders')
const statsRouter = require('./src/Routers/stats')

const app = express()
app.use(bodyParser.json())
app.use(cors({
    origin: process.env.FRONT_END_PORT
}))

const connectDB = async () => {
    try {
        mongoose.set('strictQuery', false)
        await mongoose.connect(url)
        console.log("Connected to DB✅")
    }
    catch (err) {
        console.log("Error in conncecting to DB❌")
    }
}
connectDB()

app.use('/api/users', userRouter)
app.use('/api', productRouter)
app.use('/api', cartRouter)
app.use('/uploads', express.static(path.join(__dirname, "uploads")))
app.use('/api', favoriteRouter)
app.use('/api', categoryRouter)
app.use('/api', reportsRouter)
app.use('/api', ordersRouter)
app.use('/api', statsRouter)

// Testing Endpoint
app.use('/', (req, res) => {
    res.send("Hello World")
})

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/api/`)
})