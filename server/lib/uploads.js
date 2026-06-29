const path = require('path');
const multer = require('multer');

const uploadDir = path.join(__dirname, '../data/uploads');

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '') || '';
    const base = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${base}${ext}`);
  },
});

const upload = multer({ storage });

function applyUploadedFiles(body, files = []) {
  const next = { ...body };
  files.forEach((file) => {
    if (file.fieldname) {
      next[file.fieldname] = file.filename;
    }
  });
  return next;
}

module.exports = {
  uploadDir,
  upload,
  applyUploadedFiles,
};
