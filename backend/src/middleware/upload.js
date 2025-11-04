import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const destPath = path.join(__dirname, '../../uploads');
    // Ensure uploads directory exists before saving
    try {
      if (!fs.existsSync(destPath)) {
        fs.mkdirSync(destPath, { recursive: true });
      }
      // Log destination to help debug ENOENT issues
      console.log('Multer destination path:', destPath);
      cb(null, destPath);
    } catch (err) {
      cb(err);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const generatedName = file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname);
    // Log generated filename for easier tracing
    console.log('Multer generated filename:', generatedName);
    cb(null, generatedName);
  }
});

const fileFilter = (req, file, cb) => {
  // Accept files with an image/* mimetype. Also allow common image extensions as a secondary check.
  const allowedExts = /jpeg|jpg|png|gif|webp|svg|heic|heif/;
  const extname = file.originalname ? allowedExts.test(path.extname(file.originalname).toLowerCase()) : false;
  const isImageMime = !!(file.mimetype && file.mimetype.startsWith('image/'));

  if (isImageMime) {
    return cb(null, true);
  }

  // If mimetype didn't identify it as image, allow if extension matches known image extensions.
  if (extname) {
    console.warn('File mimetype not image/* but extension indicates image:', file.originalname, file.mimetype);
    return cb(null, true);
  }

  // Reject and log details for easier debugging
  console.warn('Rejected upload - only images allowed. Received:', {
    originalname: file.originalname,
    mimetype: file.mimetype,
    fieldname: file.fieldname
  });
  cb(new Error('Only image files are allowed'));
};

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter
});
