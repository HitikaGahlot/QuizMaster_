import mongoose, { Document, Schema } from 'mongoose';

export interface IQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface IQuiz extends Document {
  title: string;
  description: string;
  questions: IQuestion[];
  difficulty: 'easy' | 'medium' | 'hard';
  timeLimit: number; // in seconds
  createdBy: mongoose.Types.ObjectId;
  sourceFile?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema = new Schema<IQuestion>({
  question: { type: String, required: true },
  options: { type: [String], required: true },
  correctAnswer: { type: Number, required: true },
  explanation: { type: String, required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true }
}, { _id: false });

const QuizSchema = new Schema<IQuiz>({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  questions: { type: [QuestionSchema], required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
  timeLimit: { type: Number, default: 600 }, // 10 minutes default
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  sourceFile: { type: Schema.Types.ObjectId, ref: 'File' }
}, {
  timestamps: true
});

export default mongoose.model<IQuiz>('Quiz', QuizSchema);

