import express from 'express';
import multer from 'multer';
import { generateQA, exportToPDF } from '../controllers/qaController.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'text/plain',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, TXT, and DOCX are allowed.'));
    }
  }
});

// POST /api/qa/generate - Upload file and generate QA pairs
router.post('/generate', upload.single('file'), generateQA);

// POST /api/qa/export-pdf - Export QA dataset to PDF
router.post('/export-pdf', exportToPDF);

export default router;


