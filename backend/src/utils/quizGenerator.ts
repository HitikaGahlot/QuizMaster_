import OpenAI from 'openai';
import { IQuestion } from '../models/Quiz';

// Lazy initialization of OpenAI client
let openai: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!openai) {
    const apiKey = process.env.OPENAI_API_KEY?.trim();
    if (!apiKey) {
      console.error('OPENAI_API_KEY is missing or empty. Current env:', {
        hasKey: !!process.env.OPENAI_API_KEY,
        keyLength: process.env.OPENAI_API_KEY?.length || 0,
        keyStart: process.env.OPENAI_API_KEY?.substring(0, 10) || 'N/A'
      });
      throw new Error('OPENAI_API_KEY environment variable is not set. Please add it to your .env file.');
    }
    console.log('Initializing OpenAI client with API key (length:', apiKey.length, ')');
    openai = new OpenAI({
      apiKey: apiKey
    });
  }
  return openai;
}

export interface QuizGenerationOptions {
  text: string;
  difficulty: 'easy' | 'medium' | 'hard';
  numQuestions: number;
}

export async function generateQuiz(
  options: QuizGenerationOptions
): Promise<IQuestion[]> {
  const client = getOpenAIClient();
  const { text, difficulty, numQuestions } = options;

  const prompt = `You are an expert quiz generator. Generate ${numQuestions} multiple-choice questions based on the following text.

Text content:
${text.substring(0, 8000)} ${text.length > 8000 ? '...' : ''}

Requirements:
- Generate exactly ${numQuestions} questions
- Difficulty level: ${difficulty}
- Each question must have exactly 4 options (A, B, C, D)
- Only one correct answer per question
- Provide a clear explanation for each answer
- Questions should test understanding, not just memorization
- Format your response as a JSON array with this structure:
[
  {
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0,
    "explanation": "Explanation of why this answer is correct",
    "difficulty": "${difficulty}"
  }
]

Return ONLY the JSON array, no additional text.`;

  try {
    // Use configurable model or fallback to gpt-3.5-turbo (more accessible)
    const model = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';
    console.log('Using OpenAI model:', model);
    
    const completion = await client.chat.completions.create({
      model: model,
      messages: [
        {
          role: 'system',
          content: 'You are a quiz generation expert. Return a JSON object with a "questions" array containing the quiz questions.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      response_format: { type: 'json_object' }
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from OpenAI');
    }

    // Parse JSON response
    let parsed;
    try {
      parsed = JSON.parse(content);
      // Extract questions array from response
      if (parsed.questions && Array.isArray(parsed.questions)) {
        parsed = parsed.questions;
      } else if (Array.isArray(parsed)) {
        // Already an array
      } else {
        throw new Error('Invalid response format: questions array not found');
      }
    } catch (e: any) {
      // Try to extract JSON array from text as fallback
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        try {
          parsed = JSON.parse(jsonMatch[0]);
        } catch (parseError) {
          throw new Error('Could not parse JSON from response: ' + e.message);
        }
      } else {
        throw new Error('Could not parse JSON from response: ' + e.message);
      }
    }

    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error('Invalid questions format');
    }

    // Validate and format questions
    const questions: IQuestion[] = parsed.map((q: any, index: number) => {
      if (!q.question || !q.options || !Array.isArray(q.options) || q.options.length !== 4) {
        throw new Error(`Invalid question format at index ${index}`);
      }
      return {
        question: q.question,
        options: q.options,
        correctAnswer: typeof q.correctAnswer === 'number' ? q.correctAnswer : parseInt(q.correctAnswer) || 0,
        explanation: q.explanation || 'No explanation provided',
        difficulty: q.difficulty || difficulty
      };
    });

    return questions.slice(0, numQuestions);
  } catch (error) {
    console.error('Error generating quiz:', error);
    throw new Error('Failed to generate quiz. Please try again.');
  }
}

export async function* generateQuizStream(
  options: QuizGenerationOptions
): AsyncGenerator<string, void, unknown> {
  const client = getOpenAIClient();
  const { text, difficulty, numQuestions } = options;

  const prompt = `You are an expert quiz generator. Generate ${numQuestions} multiple-choice questions based on the following text.

Text content:
${text.substring(0, 8000)} ${text.length > 8000 ? '...' : ''}

Requirements:
- Generate exactly ${numQuestions} questions
- Difficulty level: ${difficulty}
- Each question must have exactly 4 options (A, B, C, D)
- Only one correct answer per question
- Provide a clear explanation for each answer
- Questions should test understanding, not just memorization
- Format your response as a JSON object with a "questions" array:
{
  "questions": [
    {
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Explanation of why this answer is correct",
      "difficulty": "${difficulty}"
    }
  ]
}

Return ONLY valid JSON, no additional text.`;

  try {
    // Use configurable model or fallback to gpt-3.5-turbo (more accessible)
    const model = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';
    console.log('Creating OpenAI stream request with model:', model);
    
    const stream = await client.chat.completions.create({
      model: model,
      messages: [
        {
          role: 'system',
          content: 'You are a quiz generation expert. Return a JSON object with a "questions" array. Return ONLY valid JSON.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      stream: true
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        yield content;
      }
      
      // Check for errors in the chunk
      if (chunk.choices[0]?.finish_reason === 'error') {
        throw new Error('OpenAI API returned an error');
      }
    }
  } catch (error: any) {
    console.error('Error streaming quiz:', error);
    if (error.message) {
      throw error;
    }
    throw new Error(error.message || 'Failed to stream quiz generation. Please check your OpenAI API key and try again.');
  }
}

