import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Quiz, Answer } from '../types';
import toast from 'react-hot-toast';

export const QuizPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [timeRemaining, setTimeRemaining] = useState(600); // 10 minutes default
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());

  useEffect(() => {
    if (id) {
      fetchQuiz();
    }
  }, [id]);

  useEffect(() => {
    if (started && !completed && timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            handleComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [started, completed, timeRemaining]);

  const fetchQuiz = async () => {
    try {
      const response = await api.get(`/quiz/${id}`);
      setQuiz(response.data);
      setTimeRemaining(response.data.timeLimit);
      setLoading(false);
    } catch (error: any) {
      toast.error('Failed to load quiz');
      navigate('/');
    }
  };

  const handleStart = async () => {
    try {
      const response = await api.post(`/quiz/${id}/start`);
      setAttemptId(response.data.attemptId);
      setQuiz(response.data.quiz);
      setStarted(true);
      setQuestionStartTime(Date.now());
    } catch (error: any) {
      toast.error('Failed to start quiz');
    }
  };

  const handleSubmitAnswer = async () => {
    if (selectedAnswer === null) {
      toast.error('Please select an answer');
      return;
    }

    setSubmitting(true);
    const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);

    try {
      const response = await api.post(`/quiz/${id}/answer`, {
        attemptId,
        questionIndex: currentQuestion,
        selectedAnswer,
        timeSpent,
      });

      const newAnswer: Answer = {
        questionIndex: currentQuestion,
        selectedAnswer,
        isCorrect: response.data.isCorrect,
        timeSpent,
      };

      setAnswers([...answers, newAnswer]);
      setScore(response.data.score);

      if (currentQuestion < quiz!.questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer(null);
        setQuestionStartTime(Date.now());
      } else {
        handleComplete();
      }
    } catch (error: any) {
      toast.error('Failed to submit answer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleComplete = async () => {
    try {
      const response = await api.post(`/quiz/${id}/complete`, { attemptId });
      setCompleted(true);
      setScore(response.data.score);
      toast.success(`Quiz completed! Score: ${response.data.score}/${response.data.totalQuestions}`);
    } catch (error: any) {
      toast.error('Failed to complete quiz');
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!quiz) {
    return null;
  }

  if (!started) {
    return (
      <div className="px-4 py-6 max-w-3xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{quiz.title}</h1>
          <p className="text-gray-600 mb-6">{quiz.description}</p>
          <div className="space-y-4 mb-8">
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-md">
              <span className="text-gray-700">Questions:</span>
              <span className="font-semibold">{quiz.questions.length}</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-md">
              <span className="text-gray-700">Time Limit:</span>
              <span className="font-semibold">{formatTime(quiz.timeLimit)}</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-md">
              <span className="text-gray-700">Difficulty:</span>
              <span className="font-semibold capitalize">{quiz.difficulty}</span>
            </div>
          </div>
          <button
            onClick={handleStart}
            className="bg-primary-600 text-white px-8 py-3 rounded-md hover:bg-primary-700 font-medium text-lg"
          >
            Start Quiz
          </button>
        </div>
      </div>
    );
  }

  if (completed) {
    const percentage = Math.round((score / quiz.questions.length) * 100);
    return (
      <div className="px-4 py-6 max-w-3xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Quiz Completed!</h1>
          <div className="mb-6">
            <div className="text-6xl font-bold text-primary-600 mb-2">{percentage}%</div>
            <div className="text-xl text-gray-600">
              {score} out of {quiz.questions.length} correct
            </div>
          </div>
          <div className="space-y-4 mb-8">
            {answers.map((answer, idx) => {
              const question = quiz.questions[answer.questionIndex];
              return (
                <div
                  key={idx}
                  className={`p-4 rounded-md border-2 ${
                    answer.isCorrect ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className="font-semibold">Question {answer.questionIndex + 1}</span>
                    <span className={answer.isCorrect ? 'text-green-600' : 'text-red-600'}>
                      {answer.isCorrect ? '✓ Correct' : '✗ Incorrect'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 mb-2">{question.question}</p>
                  <p className="text-xs text-gray-600">
                    Your answer: {question.options[answer.selectedAnswer]}
                  </p>
                </div>
              );
            })}
          </div>
          <button
            onClick={() => navigate('/')}
            className="bg-primary-600 text-white px-8 py-3 rounded-md hover:bg-primary-700 font-medium"
          >
            Back to Quizzes
          </button>
        </div>
      </div>
    );
  }

  const question = quiz.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / quiz.questions.length) * 100;

  return (
    <div className="px-4 py-6 max-w-3xl mx-auto">
      {/* Timer and Progress */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <div className="text-2xl font-bold text-primary-600">{formatTime(timeRemaining)}</div>
          <div className="text-sm text-gray-600">
            Question {currentQuestion + 1} of {quiz.questions.length}
          </div>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-lg shadow-md p-8 mb-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">{question.question}</h2>
        <div className="space-y-3">
          {question.options.map((option, index) => (
            <button
              key={index}
              onClick={() => setSelectedAnswer(index)}
              className={`w-full text-left p-4 rounded-md border-2 transition ${
                selectedAnswer === index
                  ? 'border-primary-600 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <span className="font-medium mr-2">{String.fromCharCode(65 + index)}.</span>
              {option}
            </button>
          ))}
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSubmitAnswer}
          disabled={selectedAnswer === null || submitting}
          className="bg-primary-600 text-white px-8 py-3 rounded-md hover:bg-primary-700 disabled:opacity-50 font-medium"
        >
          {submitting ? 'Submitting...' : currentQuestion === quiz.questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
        </button>
      </div>
    </div>
  );
};

