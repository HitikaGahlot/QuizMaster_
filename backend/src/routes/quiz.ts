import express, { Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import Quiz from '../models/Quiz';
import Attempt from '../models/Attempt';

const router = express.Router();

// Get all quizzes
router.get('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const quizzes = await Quiz.find()
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .select('-questions.correctAnswer'); // Don't expose correct answers

    res.json(quizzes);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get quiz by ID (without answers)
router.get('/:id', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('createdBy', 'name email')
      .select('-questions.correctAnswer');

    if (!quiz) {
      res.status(404).json({ error: 'Quiz not found' });
      return;
    }

    res.json(quiz);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get quiz with answers (for review)
router.get('/:id/with-answers', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('createdBy', 'name email');

    if (!quiz) {
      res.status(404).json({ error: 'Quiz not found' });
      return;
    }

    // Only allow if user created it or is admin
    if (quiz.createdBy.toString() !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    res.json(quiz);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Start quiz attempt
router.post('/:id/start', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      res.status(404).json({ error: 'Quiz not found' });
      return;
    }

    const attempt = new Attempt({
      quiz: quiz._id,
      user: req.user!.id,
      totalQuestions: quiz.questions.length,
      startedAt: new Date()
    });

    await attempt.save();

    res.json({
      attemptId: attempt._id,
      quiz: {
        id: quiz._id,
        title: quiz.title,
        description: quiz.description,
        questions: quiz.questions.map(q => ({
          question: q.question,
          options: q.options,
          difficulty: q.difficulty
        })),
        timeLimit: quiz.timeLimit
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Submit answer
router.post('/:id/answer', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { attemptId, questionIndex, selectedAnswer, timeSpent } = req.body;

    const attempt = await Attempt.findById(attemptId);
    if (!attempt) {
      res.status(404).json({ error: 'Attempt not found' });
      return;
    }

    if (attempt.user.toString() !== req.user!.id) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    if (attempt.completed) {
      res.status(400).json({ error: 'Quiz already completed' });
      return;
    }

    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      res.status(404).json({ error: 'Quiz not found' });
      return;
    }

    const question = quiz.questions[questionIndex];
    if (!question) {
      res.status(400).json({ error: 'Invalid question index' });
      return;
    }

    const isCorrect = question.correctAnswer === selectedAnswer;

    // Check if answer already exists
    const existingAnswerIndex = attempt.answers.findIndex(
      a => a.questionIndex === questionIndex
    );

    const answer = {
      questionIndex,
      selectedAnswer,
      isCorrect,
      timeSpent: timeSpent || 0
    };

    if (existingAnswerIndex >= 0) {
      attempt.answers[existingAnswerIndex] = answer;
    } else {
      attempt.answers.push(answer);
    }

    // Update score
    attempt.score = attempt.answers.filter(a => a.isCorrect).length;
    attempt.timeSpent = attempt.answers.reduce((sum, a) => sum + a.timeSpent, 0);

    await attempt.save();

    res.json({
      isCorrect,
      correctAnswer: question.correctAnswer,
      explanation: question.explanation,
      score: attempt.score,
      totalQuestions: attempt.totalQuestions
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Complete quiz
router.post('/:id/complete', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { attemptId } = req.body;

    const attempt = await Attempt.findById(attemptId)
      .populate('quiz');
    if (!attempt) {
      res.status(404).json({ error: 'Attempt not found' });
      return;
    }

    if (attempt.user.toString() !== req.user!.id) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    attempt.completed = true;
    attempt.completedAt = new Date();
    await attempt.save();

    const quiz = attempt.quiz as any;

    res.json({
      attemptId: attempt._id,
      score: attempt.score,
      totalQuestions: attempt.totalQuestions,
      percentage: Math.round((attempt.score / attempt.totalQuestions) * 100),
      timeSpent: attempt.timeSpent,
      answers: attempt.answers.map((ans, idx) => ({
        questionIndex: ans.questionIndex,
        question: quiz.questions[ans.questionIndex]?.question,
        selectedAnswer: ans.selectedAnswer,
        correctAnswer: quiz.questions[ans.questionIndex]?.correctAnswer,
        isCorrect: ans.isCorrect,
        explanation: quiz.questions[ans.questionIndex]?.explanation
      }))
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's quiz attempts
router.get('/attempts/history', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const attempts = await Attempt.find({ user: req.user!.id })
      .populate('quiz', 'title difficulty')
      .sort({ completedAt: -1, startedAt: -1 })
      .limit(50);

    res.json(attempts);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

