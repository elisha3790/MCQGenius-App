// Gemini API Integration Service
import Constants from 'expo-constants';

// Retrieve API key from dynamic Expo Config
const getGeminiApiKey = () => {
  return Constants.expoConfig?.extra?.geminiApiKey || '';
};

/**
 * Calls Gemini 1.5 Flash to generate MCQs from a base64 PDF string.
 * Uses responseMimeType: "application/json" to force JSON output.
 * Implements up to 3 retries in case of structural errors.
 * 
 * @param {string} base64Data - The PDF file converted to base64.
 * @param {number} count - Number of questions to generate (5 - 50).
 * @param {string} difficulty - Easy, Medium, Hard, or Mixed.
 * @param {string} topicFilter - Optional filter for topics (e.g., 'Chapter 3' or 'entire document').
 * @param {Array<string>} existingQuestions - List of previously generated question texts to ensure uniqueness.
 * @returns {Promise<Array>} Array of parsed MCQ objects.
 */
export const generateMCQs = async (
  base64Data,
  count,
  difficulty,
  topicFilter = 'entire document',
  existingQuestions = []
) => {
  const apiKey = getGeminiApiKey();
  if (!apiKey || apiKey.includes('YOUR_GEMINI_API_KEY')) {
    throw new Error('Gemini API Key is not configured. Please add your key in the .env file.');
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

  // Build the uniqueness warning prompt chunk if there are existing questions
  let uniquenessInstruction = '';
  if (existingQuestions && existingQuestions.length > 0) {
    uniquenessInstruction = `
CRITICAL: Do NOT generate any questions that are similar to the following questions previously generated from this PDF. They must be completely new and cover different text/concepts:
${existingQuestions.map((q, idx) => `${idx + 1}. "${q}"`).join('\n')}
`;
  }

  // Construct the structured prompt
  const promptText = `
Generate EXACTLY ${count} multiple-choice questions (MCQs) strictly from this PDF document.
Do not use any outside knowledge; all questions and correct answers must be factual and directly supportable by text in the PDF.

Configurations:
- Count: Exactly ${count} questions
- Difficulty level: ${difficulty}
- Specific topic or section filter: ${topicFilter || 'entire document'}

${uniquenessInstruction}

Format your output EXACTLY as a JSON array of objects. Do not wrap it in markdown code blocks. The response must be ONLY a valid JSON array. Each object in the array MUST strictly follow this JSON schema:
{
  "id": "string (unique question ID, e.g. q1, q2)",
  "question": "string (clear, concise MCQ question)",
  "options": {
    "A": "string (option A)",
    "B": "string (option B)",
    "C": "string (option C)",
    "D": "string (option D)"
  },
  "correct": "string (EXACTLY one character: 'A', 'B', 'C', or 'D')",
  "explanation": "string (detailed explanation explaining why the correct option is correct and why others are wrong, quoting or referencing the PDF content)",
  "topic": "string (the sub-topic or theme of the question)"
}
`;

  const payload = {
    contents: [
      {
        parts: [
          {
            inline_data: {
              mime_type: 'application/pdf',
              data: base64Data,
            },
          },
          {
            text: promptText,
          },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.7,
    },
  };

  let attempts = 0;
  const maxAttempts = 3;

  while (attempts < maxAttempts) {
    attempts++;
    try {
      console.log(`Gemini generation attempt ${attempts}/${maxAttempts}...`);
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Gemini API Error details:', errorData);
        throw new Error(`Gemini API responded with status ${response.status}: ${errorData.error?.message || response.statusText}`);
      }

      const responseJson = await response.json();
      
      // Extract the text content from the Gemini response structure
      const candidates = responseJson.candidates;
      if (!candidates || candidates.length === 0 || !candidates[0].content?.parts?.[0]?.text) {
        throw new Error('Invalid or empty response structure received from Gemini API.');
      }

      let responseText = candidates[0].content.parts[0].text.trim();
      
      // Clean markdown JSON wrappers if Gemini accidentally included them despite responseMimeType
      if (responseText.startsWith('```json')) {
        responseText = responseText.replace(/^```json/, '').replace(/```$/, '').trim();
      } else if (responseText.startsWith('```')) {
        responseText = responseText.replace(/^```/, '').replace(/```$/, '').trim();
      }

      // Try parsing the text into a JSON array
      let mcqs = JSON.parse(responseText);

      // Verify that it parsed as an array and has at least 1 question
      if (!Array.isArray(mcqs)) {
        // If it parsed as an object (e.g. { "questions": [...] }), try extracting the array
        if (mcqs.questions && Array.isArray(mcqs.questions)) {
          mcqs = mcqs.questions;
        } else if (typeof mcqs === 'object') {
          mcqs = Object.values(mcqs).find(val => Array.isArray(val)) || null;
        }
      }

      if (!mcqs || !Array.isArray(mcqs) || mcqs.length === 0) {
        throw new Error('Gemini response was parsed successfully but did not contain a valid MCQ array.');
      }

      // Validate the structure of each MCQ to ensure reliability in screens
      const validatedMcqs = mcqs.map((item, idx) => {
        return {
          id: item.id || `q_${Date.now()}_${idx}`,
          question: item.question || 'Missing question content.',
          options: {
            A: item.options?.A || 'Option A missing',
            B: item.options?.B || 'Option B missing',
            C: item.options?.C || 'Option C missing',
            D: item.options?.D || 'Option D missing',
          },
          correct: ['A', 'B', 'C', 'D'].includes(item.correct) ? item.correct : 'A',
          explanation: item.explanation || 'No explanation provided.',
          topic: item.topic || topicFilter || 'General',
        };
      });

      console.log(`Successfully generated and validated ${validatedMcqs.length} MCQs!`);
      return validatedMcqs;

    } catch (err) {
      console.error(`Gemini Generation Attempt ${attempts} failed:`, err.message);
      if (attempts >= maxAttempts) {
        throw new Error(`Failed to generate valid MCQs after ${maxAttempts} attempts. Detail: ${err.message}`);
      }
      // Wait slightly before retrying (exponential backoff helper)
      await new Promise(resolve => setTimeout(resolve, 1500 * attempts));
    }
  }
  
  throw new Error('Failed to generate MCQs: unknown error.');
};
