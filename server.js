require('dotenv').config();
const express = require('express');
const multer = require('multer');
const { v2: cloudinary } = require('cloudinary');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// إعداد Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// إعداد Multer + Cloudinary Storage
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'orders', // فولدر داخل حساب Cloudinary
    allowed_formats: ['jpg', 'png', 'pdf', 'docx'] // الصيغ المسموح بيها
  }
});

const upload = multer({ storage });

// Endpoint لاستقبال الطلبات
app.post('/orders', upload.single('file'), (req, res) => {
  const { name, phone, service, message } = req.body;
  const file = req.file;

  if (!name || !phone || !service) {
    return res.status(400).json({ error: 'Please fill all required fields.' });
  }

  // استخدم secure_url من Cloudinary
  const fileUrl = file?.path || null;

  res.json({
    success: true,
    data: {
      name,
      phone,
      service,
      message,
      fileUrl
    }
  });
});

// شغّل السيرفر
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
