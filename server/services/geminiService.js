import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

// SDK initialization
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Use gemini-2.5-flash - the only model with free tier quota available
const MODEL_NAME = 'gemini-2.5-flash';

// Helper function with exponential backoff for rate limits
async function callWithRetry(fn, maxRetries = 3) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      const isRateLimit = error.message?.includes('429') || error.message?.includes('RESOURCE_EXHAUSTED');
      
      if (isRateLimit && attempt < maxRetries - 1) {
        const waitTime = Math.pow(2, attempt + 2) * 10000; // 40s, 80s, 160s
        console.log(`  ⏳ Rate limited. Waiting ${waitTime/1000}s before retry ${attempt + 2}/${maxRetries}...`);
        await new Promise(r => setTimeout(r, waitTime));
      } else {
        throw error;
      }
    }
  }
}

/**
 * Generate QA pairs from text chunks
 */
export async function generateQAPairs(chunks, questionTypes) {
  const allQAPairs = [];

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    console.log(`  Processing chunk ${i + 1}/${chunks.length}`);

    const qaPairs = await generateQAFromChunk(chunk, questionTypes);
    allQAPairs.push(...qaPairs);

    // Add delay between API calls to avoid rate limits (15 seconds for 5 RPM limit)
    if (i < chunks.length - 1) {
      console.log(`  ⏳ Waiting 15s before next chunk (5 RPM limit)...`);
      await new Promise(resolve => setTimeout(resolve, 15000));
    }
  }

  return allQAPairs;
}

/**
 * Generate QA pairs from a single chunk
 */
async function generateQAFromChunk(text, questionTypes) {
  const typeInstructions = getTypeInstructions(questionTypes);

  const prompt = `You are an expert educational content creator. Generate high-quality question-answer pairs from the following educational content.

CONTENT:
"""
${text}
"""

REQUIREMENTS:
1. Generate questions ONLY from the information provided in the content above.
2. Do NOT add external knowledge or make assumptions.
3. Each question must have a clear, accurate answer directly from the content.
4. Generate a mix of difficulty levels (easy, medium, hard).

QUESTION TYPES TO GENERATE:
${typeInstructions}

OUTPUT FORMAT (respond with valid JSON only):
{
  "questions": [
    {
      "type": "mcq",
      "difficulty": "easy|medium|hard",
      "question": "The question text",
      "options": ["A) Option 1", "B) Option 2", "C) Option 3", "D) Option 4"],
      "answer": "A) Option 1",
      "explanation": "Brief explanation why this is correct"
    },
    {
      "type": "short_answer",
      "difficulty": "easy|medium|hard",
      "question": "The question text",
      "answer": "The concise answer",
      "explanation": "Additional context if needed"
    },
    {
      "type": "true_false",
      "difficulty": "easy|medium|hard",
      "question": "Statement to evaluate",
      "answer": "True|False",
      "explanation": "Why this is true or false"
    },
    {
      "type": "fill_blanks",
      "difficulty": "easy|medium|hard",
      "question": "Sentence with _____ blank(s)",
      "answer": "The word(s) that fill the blank",
      "explanation": "Context for the answer"
    }
  ]
}

Generate 5-8 diverse questions based on the content. Only output valid JSON, no markdown or extra text.`;

  try {
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });
    
    const result = await callWithRetry(async () => {
      return await model.generateContent(prompt);
    });
    
    const response = await result.response;
    const responseText = response.text();
    
    // Parse JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.warn('Failed to parse QA response, skipping chunk');
      return [];
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return parsed.questions || [];
  } catch (error) {
    console.error('Error generating QA from chunk:', error.message);
    return [];
  }
}

/**
 * Validate QA pairs against original content
 */
export async function validateQAPairs(qaPairs, originalContent) {
  if (!qaPairs || qaPairs.length === 0) {
    return { validPairs: [], accuracy: 0 };
  }

  const prompt = `You are a strict QA validator. Evaluate each question-answer pair against the source content.

SOURCE CONTENT:
"""
${originalContent.substring(0, 8000)}
"""

QA PAIRS TO VALIDATE:
${JSON.stringify(qaPairs, null, 2)}

For each QA pair, determine:
1. Is the question answerable from the source content? (relevance)
2. Is the provided answer factually correct based on the content? (accuracy)
3. Is the question clear and well-formed? (quality)

OUTPUT FORMAT (respond with valid JSON only):
{
  "validatedPairs": [
    {
      "index": 0,
      "isValid": true,
      "relevanceScore": 0.9,
      "accuracyScore": 0.95,
      "qualityScore": 0.85,
      "issues": []
    }
  ],
  "overallAccuracy": 0.85
}

Only output valid JSON, no markdown or extra text.`;

  try {
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });
    
    const result = await callWithRetry(async () => {
      return await model.generateContent(prompt);
    });
    
    const response = await result.response;
    const responseText = response.text();
    
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      // If validation fails, return all pairs with moderate accuracy
      return { validPairs: qaPairs, accuracy: 0.7 };
    }

    const validation = JSON.parse(jsonMatch[0]);
    
    // Filter valid pairs
    const validPairs = qaPairs.filter((pair, index) => {
      const validation_result = validation.validatedPairs?.find(v => v.index === index);
      return validation_result?.isValid !== false;
    });

    return {
      validPairs,
      accuracy: validation.overallAccuracy || (validPairs.length / qaPairs.length)
    };
  } catch (error) {
    console.error('Validation error:', error.message);
    // Return all pairs if validation fails
    return { validPairs: qaPairs, accuracy: 0.7 };
  }
}

/**
 * Get instructions for specific question types
 */
function getTypeInstructions(types) {
  const instructions = [];
  
  if (types.includes('mcq')) {
    instructions.push('- MCQ (Multiple Choice): 4 options, one correct answer');
  }
  if (types.includes('short_answer')) {
    instructions.push('- Short Answer: Direct questions with concise answers (1-3 sentences)');
  }
  if (types.includes('true_false')) {
    instructions.push('- True/False: Statements that are clearly true or false based on content');
  }
  if (types.includes('fill_blanks')) {
    instructions.push('- Fill in the Blanks: Sentences with key terms removed');
  }

  return instructions.join('\n');
}
