const multer = require("multer")
const path = require("path")

const createStorage = (folderPath) => {
  return multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, folderPath)
    },
    filename: (req, file, cb) => {
      const date = new Date().toISOString().split("T")[0]
      const uniqueName = `${date}-${Date.now()}${path.extname(file.originalname)}`
      cb(null, uniqueName)
    }
  })
}

const uploadAvatar = multer({
  storage: createStorage(process.env.AVATAR_PATH),
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png/
    const ext = path.extname(file.originalname).toLowerCase()
    if (allowed.test(ext)) {
      cb(null, true)
    } else {
      cb(new Error("Only .jpg .jpeg .png files are allowed!"))
    }
  }
})

const uploadProduct = multer({
  storage: createStorage(process.env.PRODUCT_PATH),
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|ico/
    const ext = path.extname(file.originalname).toLowerCase()
    if (allowed.test(ext)) {
      cb(null, true)
    } else {
      cb(new Error("Only .jpg .jpeg .png .ico files are allowed!"))
    }
  }
})

module.exports = { uploadAvatar, uploadProduct }