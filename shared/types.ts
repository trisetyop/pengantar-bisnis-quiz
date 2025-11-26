export type Difficulty = "Easy" | "Medium" | "Hard";
export interface Question {
  id: number;
  question: string;
  options: string[];
  answer: string;
  difficulty: Difficulty;
}
export interface QuizProgress {
  id: 'current';
  currentIndex: number;
  selectedAnswers: Record<number, string>;
  startTime: number;
}
export interface QuizResult {
  id?: number; // Auto-incremented by IndexedDB
  timestamp: number;
  score: number;
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  duration: number; // in seconds
  answers: Record<number, string>;
}