const jwt = require('jsonwebtoken')

module.exports = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(400).send("Access Denied: No Token Provided")
        }

        const token = authHeader.split(' ')[1]
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET)

        req.user = decodedToken;
        next();
    } catch (err) {
        return res.status(400).send("Invalid Token!!", err)
    }
}