import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Question } from '@shared/types';
interface QuizCardProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  selectedOption: string | null;
  onSelectOption: (option: string) => void;
  isReviewMode: boolean;
}
const difficultyColorMap = {
  Easy: 'bg-green-100 text-green-800 border-green-200',
  Medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  Hard: 'bg-red-100 text-red-800 border-red-200',
};
export function QuizCard({
  question,
  questionNumber,
  totalQuestions,
  selectedOption,
  onSelectOption,
  isReviewMode,
}: QuizCardProps) {
  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="w-full"
    >
      <Card className="w-full shadow-soft hover:shadow-glow transition-shadow duration-300 rounded-2xl border">
        <CardHeader>
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm font-medium text-quiz-primary">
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
          <div className="flex flex-col space-y-3">
            {question.options.map((option, index) => {
              const isSelected = selectedOption === option;
              const isCorrect = isReviewMode && option === question.answer;
              const isIncorrect = isReviewMode && isSelected && option !== question.answer;
              return (
                <Button
                  key={index}
                  variant={isSelected && !isReviewMode ? 'default' : 'outline'}
                  className={cn(
                    'h-auto min-h-[56px] w-full justify-start p-4 text-left whitespace-normal transition-all duration-200 text-base',
                    isReviewMode && 'cursor-default',
                    isCorrect && 'bg-green-100 border-green-500 text-green-900 hover:bg-green-200',
                    isIncorrect && 'bg-red-100 border-red-500 text-red-900 hover:bg-red-200',
                    !isSelected && !isReviewMode && 'hover:bg-accent hover:text-accent-foreground'
                  )}
                  onClick={() => !isReviewMode && onSelectOption(option)}
                  aria-pressed={isSelected}
                >
                  <span className="mr-4 font-bold text-quiz-primary">{String.fromCharCode(65 + index)}.</span>
                  <span>{option}</span>
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}