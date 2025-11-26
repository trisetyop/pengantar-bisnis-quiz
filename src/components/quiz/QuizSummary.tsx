import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, RotateCw, Eye } from 'lucide-react';
interface QuizSummaryProps {
  score: number;
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  onRetry: () => void;
  onReview: () => void;
}
const DonutChart = ({ percentage }: { percentage: number }) => {
  const sqSize = 120;
  const strokeWidth = 10;
  const radius = (sqSize - strokeWidth) / 2;
  const viewBox = `0 0 ${sqSize} ${sqSize}`;
  const dashArray = radius * Math.PI * 2;
  const dashOffset = dashArray - (dashArray * percentage) / 100;
  return (
    <div className="relative w-[120px] h-[120px]">
      <svg width={sqSize} height={sqSize} viewBox={viewBox}>
        <circle
          className="text-gray-200 dark:text-gray-700"
          cx={sqSize / 2}
          cy={sqSize / 2}
          r={radius}
          strokeWidth={`${strokeWidth}px`}
          fill="none"
          stroke="currentColor"
        />
        <circle
          className="text-quiz-primary"
          cx={sqSize / 2}
          cy={sqSize / 2}
          r={radius}
          strokeWidth={`${strokeWidth}px`}
          transform={`rotate(-90 ${sqSize / 2} ${sqSize / 2})`}
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          style={{
            strokeDasharray: dashArray,
            strokeDashoffset: dashOffset,
            transition: 'stroke-dashoffset 1s ease-out',
          }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-foreground">
        {Math.round(percentage)}%
      </div>
    </div>
  );
};
export function QuizSummary({
  score,
  correctCount,
  wrongCount,
  totalQuestions,
  onRetry,
  onReview,
}: QuizSummaryProps) {
  const percentage = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, type: 'spring' }}
      className="w-full max-w-2xl"
    >
      <Card className="w-full shadow-soft rounded-2xl border">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl md:text-4xl font-bold">Kuis Selesai!</CardTitle>
          <CardDescription className="text-lg">Berikut adalah hasil Anda:</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center space-y-8 pt-4">
          <DonutChart percentage={percentage} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center w-full">
            <div className="p-4 bg-secondary rounded-lg">
              <p className="text-sm text-muted-foreground">Skor</p>
              <p className="text-3xl font-bold text-quiz-primary">{score}</p>
            </div>
            <div className="p-4 bg-secondary rounded-lg flex flex-col items-center">
              <p className="text-sm text-muted-foreground">Benar</p>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-6 h-6 text-green-500" />
                <p className="text-3xl font-bold">{correctCount}</p>
              </div>
            </div>
            <div className="p-4 bg-secondary rounded-lg flex flex-col items-center">
              <p className="text-sm text-muted-foreground">Salah</p>
              <div className="flex items-center gap-2">
                <XCircle className="w-6 h-6 text-red-500" />
                <p className="text-3xl font-bold">{wrongCount}</p>
              </div>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 w-full pt-4">
            <Button size="lg" className="w-full" onClick={onReview}>
              <Eye className="mr-2 h-4 w-4" />
              Review Jawaban
            </Button>
            <Button size="lg" variant="outline" className="w-full" onClick={onRetry}>
              <RotateCw className="mr-2 h-4 w-4" />
              Coba Lagi
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}