/**
 * Chunk text into manageable pieces for LLM processing
 * Uses semantic chunking with overlap
 */

const MAX_CHUNK_SIZE = 2000; // characters
const OVERLAP_SIZE = 200;   // characters overlap between chunks

/**
 * Split text into chunks for processing
 * @param {string} text - The full text to chunk
 * @returns {string[]} Array of text chunks
 */
export function chunkText(text) {
  if (!text || text.length === 0) {
    return [];
  }

  // If text is small enough, return as single chunk
  if (text.length <= MAX_CHUNK_SIZE) {
    return [text];
  }

  const chunks = [];
  
  // First, try to split by headings/sections
  const sections = splitBySections(text);
  
  for (const section of sections) {
    if (section.length <= MAX_CHUNK_SIZE) {
      chunks.push(section);
    } else {
      // Split large sections by paragraphs
      const paragraphChunks = splitByParagraphs(section);
      chunks.push(...paragraphChunks);
    }
  }

  return chunks.filter(chunk => chunk.trim().length > 50);
}

/**
 * Split text by section headings
 */
function splitBySections(text) {
  // Common heading patterns
  const headingPatterns = [
    /\n#{1,3}\s+/g,           // Markdown headings
    /\n[A-Z][^.!?\n]{0,50}:\s*\n/g,  // Title case with colon
    /\n\d+\.\s+[A-Z]/g,       // Numbered sections
    /\n[A-Z]{2,}[A-Z\s]{0,30}\n/g,   // ALL CAPS headings
  ];

  let sections = [text];

  for (const pattern of headingPatterns) {
    const newSections = [];
    for (const section of sections) {
      const parts = section.split(pattern);
      newSections.push(...parts);
    }
    sections = newSections;
  }

  return sections.filter(s => s.trim().length > 0);
}

/**
 * Split section by paragraphs with overlap
 */
function splitByParagraphs(text) {
  const paragraphs = text.split(/\n\n+/);
  const chunks = [];
  let currentChunk = '';

  for (const paragraph of paragraphs) {
    if ((currentChunk + paragraph).length <= MAX_CHUNK_SIZE) {
      currentChunk += (currentChunk ? '\n\n' : '') + paragraph;
    } else {
      if (currentChunk) {
        chunks.push(currentChunk);
        // Add overlap from end of previous chunk
        const overlap = currentChunk.slice(-OVERLAP_SIZE);
        currentChunk = overlap + '\n\n' + paragraph;
      } else {
        // Single paragraph is too long, split by sentences
        const sentenceChunks = splitBySentences(paragraph);
        chunks.push(...sentenceChunks);
        currentChunk = '';
      }
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk);
  }

  return chunks;
}

/**
 * Split by sentences as last resort
 */
function splitBySentences(text) {
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  const chunks = [];
  let currentChunk = '';

  for (const sentence of sentences) {
    if ((currentChunk + sentence).length <= MAX_CHUNK_SIZE) {
      currentChunk += sentence;
    } else {
      if (currentChunk) {
        chunks.push(currentChunk.trim());
      }
      currentChunk = sentence;
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}


