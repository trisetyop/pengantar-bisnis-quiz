import React, { useState, useEffect } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, RotateCw, Eye, Award } from 'lucide-react';
interface QuizSummaryProps {
  score: number;
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  onRetry: () => void;
  onReview: () => void;
}
const AnimatedCounter = ({ value }: { value: number }) => {
  const spring = useSpring(0, { stiffness: 100, damping: 30 });
  const display = useTransform(spring, (current) => Math.round(current));
  useEffect(() => {
    spring.set(value);
  }, [spring, value]);
  return <motion.span>{display}</motion.span>;
};
const DonutChart = ({ percentage }: { percentage: number }) => {
  const sqSize = 120;
  const strokeWidth = 10;
  const radius = (sqSize - strokeWidth) / 2;
  const viewBox = `0 0 ${sqSize} ${sqSize}`;
  const dashArray = radius * Math.PI * 2;
  const spring = useSpring(0, { stiffness: 50, damping: 20 });
  const dashOffset = useTransform(spring, (value) => dashArray - (dashArray * value) / 100);
  useEffect(() => {
    spring.set(percentage);
  }, [spring, percentage]);
  return (
    <div className="relative w-[120px] h-[120px]">
      <svg width={sqSize} height={sqSize} viewBox={viewBox}>
        <defs>
          <linearGradient id="donutGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F38020" />
            <stop offset="100%" stopColor="#E55A1B" />
          </linearGradient>
        </defs>
        <circle
          className="text-gray-200 dark:text-gray-700"
          cx={sqSize / 2}
          cy={sqSize / 2}
          r={radius}
          strokeWidth={`${strokeWidth}px`}
          fill="none"
          stroke="currentColor"
        />
        <motion.circle
          cx={sqSize / 2}
          cy={sqSize / 2}
          r={radius}
          strokeWidth={`${strokeWidth}px`}
          transform={`rotate(-90 ${sqSize / 2} ${sqSize / 2})`}
          fill="none"
          stroke="url(#donutGradient)"
          strokeLinecap="round"
          style={{
            strokeDasharray: dashArray,
            strokeDashoffset: dashOffset,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-foreground">
        <AnimatedCounter value={percentage} />%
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
  const isHighScore = percentage >= 80;
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, type: 'spring' }}
      className="w-full max-w-2xl"
    >
      <Card className="w-full shadow-soft rounded-2xl border">
        <CardHeader className="text-center items-center">
          {isHighScore && (
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.5, type: 'spring', stiffness: 200, damping: 10 }}
            >
              <Award className="w-12 h-12 text-yellow-500 mb-2" />
            </motion.div>
          )}
          <CardTitle className="text-3xl md:text-4xl font-bold">Kuis Selesai!</CardTitle>
          <CardDescription className="text-lg">
            {isHighScore ? "Kerja bagus! Anda menguasai materi ini." : "Berikut adalah hasil Anda:"}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center space-y-8 pt-4">
          <div aria-live="polite" className="sr-only">
            Skor Anda: {score} dari {totalQuestions}. {correctCount} benar, {wrongCount} salah.
          </div>
          <DonutChart percentage={percentage} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center w-full">
            <div className="p-4 bg-secondary rounded-lg">
              <p className="text-sm text-muted-foreground">Skor</p>
              <p className="text-3xl font-bold text-quiz-primary"><AnimatedCounter value={score} /></p>
            </div>
            <div className="p-4 bg-secondary rounded-lg flex flex-col items-center">
              <p className="text-sm text-muted-foreground">Benar</p>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-6 h-6 text-green-500" />
                <p className="text-3xl font-bold"><AnimatedCounter value={correctCount} /></p>
              </div>
            </div>
            <div className="p-4 bg-secondary rounded-lg flex flex-col items-center">
              <p className="text-sm text-muted-foreground">Salah</p>
              <div className="flex items-center gap-2">
                <XCircle className="w-6 h-6 text-red-500" />
                <p className="text-3xl font-bold"><AnimatedCounter value={wrongCount} /></p>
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