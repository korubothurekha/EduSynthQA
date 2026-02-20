import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';

/**
 * Process uploaded file and extract text content
 * Supports: PDF, TXT, DOCX
 */
export async function processFile(file) {
  const { mimetype, buffer } = file;

  switch (mimetype) {
    case 'application/pdf':
      return extractFromPDF(buffer);
    
    case 'text/plain':
      return buffer.toString('utf-8');
    
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      return extractFromDOCX(buffer);
    
    default:
      throw new Error(`Unsupported file type: ${mimetype}`);
  }
}

/**
 * Extract text from PDF file
 */
async function extractFromPDF(buffer) {
  try {
    const data = await pdfParse(buffer);
    return cleanText(data.text);
  } catch (error) {
    throw new Error(`Failed to parse PDF: ${error.message}`);
  }
}

/**
 * Extract text from DOCX file
 */
async function extractFromDOCX(buffer) {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return cleanText(result.value);
  } catch (error) {
    throw new Error(`Failed to parse DOCX: ${error.message}`);
  }
}

/**
 * Clean and normalize extracted text
 */
function cleanText(text) {
  return text
    // Normalize whitespace
    .replace(/\s+/g, ' ')
    // Remove excessive newlines
    .replace(/\n{3,}/g, '\n\n')
    // Trim
    .trim();
}


