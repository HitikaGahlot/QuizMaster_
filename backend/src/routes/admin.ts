import express, { Response } from 'express';
import { authenticate, AuthRequest, requireAdmin } from '../middleware/auth';
import Quiz from '../models/Quiz';
import File from '../models/File';
import User from '../models/User';
import { generateQuiz } from '../utils/quizGenerator';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(requireAdmin);

// Get all files
router.get('/files', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const files = await File.find()
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(files);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get all quizzes
router.get('/quizzes', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const quizzes = await Quiz.find()
      .populate('createdBy', 'name email')
      .populate('sourceFile', 'originalName')
      .sort({ createdAt: -1 });

    res.json(quizzes);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Regenerate quiz
router.post('/quizzes/:id/regenerate', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { difficulty = 'medium', numQuestions = 10 } = req.body;

    const quiz = await Quiz.findById(req.params.id).populate('sourceFile');
    if (!quiz) {
      res.status(404).json({ error: 'Quiz not found' });
      return;
    }

    const sourceFile = quiz.sourceFile as any;
    if (!sourceFile || !sourceFile.extractedText) {
      res.status(400).json({ error: 'Source file text not available' });
      return;
    }

    const questions = await generateQuiz({
      text: sourceFile.extractedText,
      difficulty,
      numQuestions: parseInt(numQuestions)
    });

    quiz.questions = questions;
    quiz.difficulty = difficulty;
    await quiz.save();

    res.json({
      id: quiz._id,
      title: quiz.title,
      questions: quiz.questions,
      difficulty: quiz.difficulty
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get all users
router.get('/users', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get statistics
router.get('/stats', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const [totalUsers, totalQuizzes, totalFiles, totalAttempts] = await Promise.all([
      User.countDocuments(),
      Quiz.countDocuments(),
      File.countDocuments(),
      require('../models/Attempt').default.countDocuments()
    ]);

    res.json({
      totalUsers,
      totalQuizzes,
      totalFiles,
      totalAttempts
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

