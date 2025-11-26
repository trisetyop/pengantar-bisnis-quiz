import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Skeleton } from '@/components/ui/skeleton';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Question } from '@shared/types';
interface QuizCardProps {
  question?: Question;
  questionNumber: number;
  totalQuestions: number;
  selectedOption: string | null;
  onSelectOption: (option: string) => void;
  isReviewMode: boolean;
  explanation?: string;
}
const difficultyColorMap = {
  Easy: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-800',
  Medium: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-300 dark:border-yellow-800',
  Hard: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/50 dark:text-red-300 dark:border-red-800',
};
const drawParticles = (canvas: HTMLCanvasElement) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const particles: { x: number; y: number; size: number; speedX: number; speedY: number; color: string }[] = [];
  const colors = ['#F38020', '#E55A1B', '#ff6b35', '#f093fb'];
  for (let i = 0; i < 20; i++) {
    particles.push({
      x: canvas.width / 2,
      y: canvas.height / 2,
      size: Math.random() * 5 + 2,
      speedX: Math.random() * 3 - 1.5,
      speedY: Math.random() * 3 - 1.5,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
  }
  let frame = 0;
  function animate() {
    if (frame > 60) return;
    ctx!.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.x += p.speedX;
      p.y += p.speedY;
      p.size *= 0.97;
      if (p.size > 0.2) {
        ctx!.fillStyle = p.color;
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx!.fill();
      }
    });
    frame++;
    requestAnimationFrame(animate);
  }
  animate();
};
export function QuizCard({
  question,
  questionNumber,
  totalQuestions,
  selectedOption,
  onSelectOption,
  isReviewMode,
  explanation,
}: QuizCardProps) {
  const confettiCanvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (isReviewMode && selectedOption === question?.answer && confettiCanvasRef.current) {
      drawParticles(confettiCanvasRef.current);
    }
  }, [isReviewMode, selectedOption, question]);
  if (!question) {
    return (
      <Card className="w-full shadow-soft rounded-2xl border">
        <CardHeader>
          <Skeleton className="h-6 w-1/3 mb-4" />
          <Skeleton className="h-10 w-full" />
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </CardContent>
      </Card>
    );
  }
  const hasMadeSelection = selectedOption !== null;
  const isSelectionCorrect = hasMadeSelection && selectedOption === question.answer;
  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="w-full"
    >
      <Card className="w-full shadow-soft hover:shadow-glow transition-shadow duration-300 rounded-2xl border overflow-hidden">
        <CardHeader>
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm font-medium text-muted-foreground">
              Pertanyaan {questionNumber} dari {totalQuestions}
            </p>
            <Badge variant="outline" className={cn("font-semibold", difficultyColorMap[question.difficulty])}>
              {question.difficulty}
            </Badge>
          </div>
          <CardTitle className="text-2xl md:text-3xl font-semibold leading-tight text-pretty">
            {question.question}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div role="radiogroup" className="flex flex-col space-y-3 relative">
            <canvas ref={confettiCanvasRef} className="absolute inset-0 pointer-events-none" width="500" height="300" />
            {question.options.map((option, index) => {
              const isSelected = selectedOption === option;
              const isCorrectAnswer = option === question.answer;
              // Review Mode Logic
              const isCorrectInReview = isReviewMode && isCorrectAnswer;
              const isIncorrectInReview = isReviewMode && isSelected && !isCorrectAnswer;
              // Playing Mode Feedback Logic
              const showFeedback = !isReviewMode && hasMadeSelection;
              const isCorrectSelection = showFeedback && isSelected && isCorrectAnswer;
              const isIncorrectSelection = showFeedback && isSelected && !isCorrectAnswer;
              const showCorrectAnswerHighlight = showFeedback && isCorrectAnswer && !isSelectionCorrect;
              return (
                <motion.button
                  key={index}
                  variants={{ hover: { scale: 1.02, transition: { duration: 0.2 } } }}
                  whileHover={!isReviewMode ? 'hover' : undefined}
                  role="radio"
                  aria-checked={isSelected}
                  aria-invalid={isIncorrectSelection || undefined}
                  className={cn(
                    'relative h-auto min-h-[56px] w-full justify-start p-4 text-left whitespace-normal transition-all duration-200 text-base rounded-lg border-2',
                    'flex items-center',
                    isReviewMode ? 'cursor-default' : 'cursor-pointer',
                    // Default state (playing, no selection)
                    !hasMadeSelection && !isReviewMode && 'border-border bg-transparent hover:bg-accent hover:text-accent-foreground',
                    // Default state (playing, selected, no feedback yet)
                    isSelected && !showFeedback && 'border-quiz-primary bg-quiz-primary/10',
                    // Review mode states
                    isCorrectInReview && 'border-green-500 bg-green-100 text-green-900 dark:bg-green-900/50 dark:border-green-700 dark:text-green-200',
                    isIncorrectInReview && 'border-red-500 bg-red-100 text-red-900 dark:bg-red-900/50 dark:border-red-700 dark:text-red-200',
                    // Playing mode feedback states
                    isCorrectSelection && 'border-green-500 bg-green-100 text-green-900 dark:bg-green-900/50 dark:border-green-700 dark:text-green-200',
                    isIncorrectSelection && 'border-red-500 bg-red-100 text-red-900 dark:bg-red-900/50 dark:border-red-700 dark:text-red-200',
                    showCorrectAnswerHighlight && 'border-green-500 bg-green-100/50 dark:bg-green-900/30'
                  )}
                  onClick={() => !isReviewMode && onSelectOption(option)}
                >
                  <span className="mr-4 font-bold text-quiz-primary">{String.fromCharCode(65 + index)}.</span>
                  <span className="flex-1">{option}</span>
                  <AnimatePresence>
                    {isCorrectSelection && (
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                        <Check className="h-6 w-6 text-green-600" />
                      </motion.div>
                    )}
                    {isIncorrectSelection && (
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                        <X className="h-6 w-6 text-red-600" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}
          </div>
          <AnimatePresence>
            {!isReviewMode && hasMadeSelection && !isSelectionCorrect && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="mt-4 p-3 bg-green-100 border-l-4 border-green-500 text-green-900 dark:bg-green-900/50 dark:text-green-200 rounded-md"
              >
                <p className="font-semibold">Jawaban yang benar adalah: <span className="font-bold">{question.answer}</span></p>
              </motion.div>
            )}
          </AnimatePresence>
          {isReviewMode && explanation && (
            <div className="mt-6">
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="explanation">
                  <AccordionTrigger className="text-lg font-semibold">Penjelasan</AccordionTrigger>
                  <AccordionContent className="text-base text-muted-foreground pt-2">
                    {explanation}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}