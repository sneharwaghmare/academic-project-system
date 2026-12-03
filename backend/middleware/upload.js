const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadsBaseDir = path.join(__dirname, '..', 'uploads');
const paymentDir = path.join(uploadsBaseDir, 'payments');
const docsDir = path.join(uploadsBaseDir, 'documents');
const templatesDir = path.join(uploadsBaseDir, 'templates');

[uploadsBaseDir, paymentDir, docsDir, templatesDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'payment_screenshot') {
      cb(null, paymentDir);
    } else if (file.fieldname === 'template_file') {
      cb(null, templatesDir);
    } else {
      cb(null, docsDir);
    }
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedExts = ['.png', '.jpg', '.jpeg', '.webp', '.pdf', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx', '.zip'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedExts.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${ext} is not supported. Allowed formats: PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, ZIP, PNG, JPG`), false);
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB max
  fileFilter
});

module.exports = {
  upload,
  uploadsBaseDir,
  paymentDir,
  docsDir,
  templatesDir
};
