import express, { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { authenticate, AuthRequest } from '../middleware/auth';
import File from '../models/File';
import { extractTextFromFile } from '../utils/textExtractor';
import { generateQuizStream } from '../utils/quizGenerator';
import Quiz from '../models/Quiz';

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760') // 10MB default
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'text/plain', 'text/markdown'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF and text files are allowed.'));
    }
  }
});

// Upload file
router.post(
  '/',
  authenticate,
  upload.single('file'),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No file uploaded' });
        return;
      }

      const extractedText = await extractTextFromFile(req.file.path, req.file.mimetype);

      const fileDoc = new File({
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        path: req.file.path,
        extractedText,
        uploadedBy: req.user!.id
      });

      await fileDoc.save();

      res.json({
        id: fileDoc._id,
        filename: fileDoc.originalName,
        size: fileDoc.size,
        extractedTextLength: extractedText.length
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
);

// Generate quiz from file (streaming)
router.post(
  '/generate-quiz/:fileId',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { fileId } = req.params;
      const { difficulty = 'medium', numQuestions = 10, title } = req.body;
      
      // Set CORS headers for SSE
      res.setHeader('Access-Control-Allow-Origin', process.env.FRONTEND_URL || 'http://localhost:3000');
      res.setHeader('Access-Control-Allow-Credentials', 'true');

      const file = await File.findById(fileId);
      if (!file) {
        res.status(404).json({ error: 'File not found' });
        return;
      }

      if (file.uploadedBy.toString() !== req.user!.id && req.user!.role !== 'admin') {
        res.status(403).json({ error: 'Access denied' });
        return;
      }

      if (!file.extractedText) {
        res.status(400).json({ error: 'No text extracted from file' });
        return;
      }

      // Set up SSE headers
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no'); // Disable buffering in nginx

      let fullResponse = '';

      try {
        // Send initial connection message
        res.write(`data: ${JSON.stringify({ type: 'start', message: 'Starting quiz generation...' })}\n\n`);
        
        console.log('Starting quiz generation stream...', {
          fileId,
          difficulty,
          numQuestions,
          textLength: file.extractedText.length
        });

        for await (const chunk of generateQuizStream({
          text: file.extractedText,
          difficulty,
          numQuestions: parseInt(numQuestions)
        })) {
          fullResponse += chunk;
          res.write(`data: ${JSON.stringify({ type: 'chunk', content: chunk })}\n\n`);
        }
        
        console.log('Stream completed. Total response length:', fullResponse.length);

        // Parse the complete response
        let questions;
        try {
          // Try to parse as JSON object first
          let parsed;
          try {
            parsed = JSON.parse(fullResponse);
          } catch {
            // If direct parse fails, try to extract JSON from text
            const jsonMatch = fullResponse.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              parsed = JSON.parse(jsonMatch[0]);
            } else {
              throw new Error('No JSON found in response');
            }
          }
          
          // Extract questions array
          if (parsed.questions && Array.isArray(parsed.questions)) {
            questions = parsed.questions;
          } else if (Array.isArray(parsed)) {
            questions = parsed;
          } else {
            throw new Error('No questions array found in response');
          }
        } catch (parseError: any) {
          res.write(`data: ${JSON.stringify({ type: 'error', message: 'Failed to parse quiz data: ' + parseError.message })}\n\n`);
          res.end();
          return;
        }

        // Validate questions
        const validQuestions = questions
          .filter((q: any) => q.question && q.options && Array.isArray(q.options) && q.options.length === 4)
          .map((q: any) => ({
            question: q.question,
            options: q.options,
            correctAnswer: typeof q.correctAnswer === 'number' ? q.correctAnswer : parseInt(q.correctAnswer) || 0,
            explanation: q.explanation || 'No explanation provided',
            difficulty: q.difficulty || difficulty
          }));

        if (validQuestions.length === 0) {
          res.write(`data: ${JSON.stringify({ type: 'error', message: 'No valid questions generated' })}\n\n`);
          res.end();
          return;
        }

        // Save quiz to database
        const quiz = new Quiz({
          title: title || `Quiz from ${file.originalName}`,
          description: `Generated from ${file.originalName}`,
          questions: validQuestions,
          difficulty,
          timeLimit: 600, // 10 minutes
          createdBy: req.user!.id,
          sourceFile: file._id
        });

        await quiz.save();

        res.write(`data: ${JSON.stringify({ 
          type: 'complete', 
          quiz: {
            id: quiz._id,
            title: quiz.title,
            questions: quiz.questions,
            difficulty: quiz.difficulty
          }
        })}\n\n`);
        res.end();
      } catch (error: any) {
        console.error('Error during quiz generation:', error);
        const errorMessage = error.message || 'Failed to generate quiz';
        try {
          res.write(`data: ${JSON.stringify({ type: 'error', message: errorMessage })}\n\n`);
        } catch (writeError) {
          // Response might already be closed
          console.error('Failed to write error to stream:', writeError);
        }
        try {
          res.end();
        } catch (endError) {
          // Response might already be closed
          console.error('Failed to end response:', endError);
        }
      }
    } catch (error: any) {
      console.error('Error in quiz generation route:', error);
      // If headers haven't been sent, send JSON error
      if (!res.headersSent) {
        res.status(500).json({ error: error.message || 'Internal server error' });
      } else {
        // Headers already sent, try to send SSE error
        try {
          res.write(`data: ${JSON.stringify({ type: 'error', message: error.message || 'Internal server error' })}\n\n`);
          res.end();
        } catch (e) {
          // Response already closed
        }
      }
    }
  }
);

export default router;

