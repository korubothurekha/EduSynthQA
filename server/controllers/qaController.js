import { processFile } from '../services/fileProcessor.js';
import { generateQAPairs, validateQAPairs } from '../services/geminiService.js';
import { chunkText } from '../utils/chunker.js';
import { createQAPDF } from '../utils/pdfGenerator.js';

const MAX_REGENERATION_ATTEMPTS = 3;
const ACCURACY_THRESHOLD = 0.6; // 60%

export async function generateQA(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { questionTypes } = req.body;
    const selectedTypes = questionTypes ? JSON.parse(questionTypes) : ['mcq', 'short_answer', 'true_false', 'fill_blanks'];

    console.log(`📄 Processing file: ${req.file.originalname}`);

    // Step 1: Extract text from file
    const extractedText = await processFile(req.file);
    
    if (!extractedText || extractedText.trim().length < 100) {
      return res.status(400).json({ 
        error: 'Content too short or empty',
        message: 'Please upload a document with more educational content (at least 100 characters).'
      });
    }

    console.log(`📝 Extracted ${extractedText.length} characters`);

    // Step 2: Chunk the text for better processing
    const chunks = chunkText(extractedText);
    console.log(`🧩 Created ${chunks.length} chunks`);

    // Step 3: Generate QA pairs with regeneration logic
    let qaDataset = [];
    let attempt = 0;
    let overallAccuracy = 0;

    while (attempt < MAX_REGENERATION_ATTEMPTS) {
      attempt++;
      console.log(`🔄 Generation attempt ${attempt}/${MAX_REGENERATION_ATTEMPTS}`);

      // Generate QA pairs from all chunks
      const rawQAPairs = await generateQAPairs(chunks, selectedTypes);
      
      // Step 4: Validate QA pairs
      const validationResult = await validateQAPairs(rawQAPairs, extractedText);
      
      qaDataset = validationResult.validPairs;
      overallAccuracy = validationResult.accuracy;

      console.log(`✅ Accuracy: ${(overallAccuracy * 100).toFixed(1)}%`);

      if (overallAccuracy >= ACCURACY_THRESHOLD) {
        break;
      }

      if (attempt < MAX_REGENERATION_ATTEMPTS) {
        console.log(`⚠️ Accuracy below threshold, regenerating...`);
      }
    }

    // Step 5: Check if we met the threshold
    if (overallAccuracy < ACCURACY_THRESHOLD) {
      return res.status(422).json({
        error: 'Content quality insufficient',
        message: 'The uploaded content could not generate quality QA pairs after multiple attempts. Please upload clearer, more structured educational content.',
        accuracy: overallAccuracy,
        attempts: attempt
      });
    }

    // Success response
    res.json({
      success: true,
      message: 'QA dataset generated successfully',
      data: {
        qaDataset,
        metadata: {
          totalQuestions: qaDataset.length,
          accuracy: overallAccuracy,
          attempts: attempt,
          sourceFile: req.file.originalname,
          questionTypes: selectedTypes
        }
      }
    });

  } catch (error) {
    console.error('Error generating QA:', error);
    res.status(500).json({ 
      error: 'Failed to generate QA dataset',
      message: error.message 
    });
  }
}

export async function exportToPDF(req, res) {
  try {
    const { qaDataset, metadata } = req.body;

    if (!qaDataset || !Array.isArray(qaDataset) || qaDataset.length === 0) {
      return res.status(400).json({ error: 'No QA dataset provided' });
    }

    const pdfBuffer = await createQAPDF(qaDataset, metadata);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=EduSynthQA_Dataset_${Date.now()}.pdf`);
    res.send(pdfBuffer);

  } catch (error) {
    console.error('Error exporting PDF:', error);
    res.status(500).json({ 
      error: 'Failed to export PDF',
      message: error.message 
    });
  }
}


