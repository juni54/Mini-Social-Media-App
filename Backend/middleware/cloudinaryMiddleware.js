import multer from "multer";

// ✅ Allow only images + pdf + docx
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("❌ Invalid file type. Only images, PDF, or DOCX allowed."));
  }
};

const storage = multer.memoryStorage(); // 🟢 You are storing in memory (Good for Cloudinary)

const upload = multer({ storage, fileFilter });

export default upload;

