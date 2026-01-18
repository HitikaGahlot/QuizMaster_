export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
}

export interface Question {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface Quiz {
  _id: string;
  title: string;
  description: string;
  questions: Omit<Question, 'correctAnswer'>[];
  difficulty: 'easy' | 'medium' | 'hard';
  timeLimit: number;
  createdBy: {
    _id: string;
    name: string;
    email: string;
  };
  createdAt: string;
}

export interface QuizWithAnswers extends Quiz {
  questions: Question[];
}

export interface Attempt {
  _id: string;
  quiz: string | Quiz;
  user: string;
  answers: Answer[];
  score: number;
  totalQuestions: number;
  timeSpent: number;
  completed: boolean;
  startedAt: string;
  completedAt?: string;
}

export interface Answer {
  questionIndex: number;
  selectedAnswer: number;
  isCorrect: boolean;
  timeSpent: number;
}

export interface FileUpload {
  id: string;
  filename: string;
  size: number;
  extractedTextLength: number;
}

