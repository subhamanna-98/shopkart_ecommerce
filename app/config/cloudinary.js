const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'shopkart/products', 
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp']
  }
});

const upload = multer({ storage });

// Single Image & Multiple Images for Products
const uploadProductImages = multer({ storage }).fields([
  { name: 'thumbnail', maxCount: 1 },
  { name: 'images', maxCount: 8 }
]);

module.exports = { cloudinary, upload, uploadProductImages };