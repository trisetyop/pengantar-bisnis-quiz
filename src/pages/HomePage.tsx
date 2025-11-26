import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Loader2, BookOpen, Sparkles } from 'lucide-react';
import { useHotkeys } from 'react-hotkeys-hook';
import { AppLayout } from '@/components/layout/AppLayout';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Toaster, toast } from '@/components/ui/sonner';
import { quizQuestions } from '@/data/quizQuestions';
import { ProgressBar } from '@/components/quiz/ProgressBar';
import { QuizCard } from '@/components/quiz/QuizCard';
import { QuizSummary } from '@/components/quiz/QuizSummary';
import * as db from '@/lib/indexedDB';
import type { Question, QuizProgress, QuizResult } from '@shared/types';
type GameState = 'idle' | 'playing' | 'reviewing' | 'finished';
export function HomePage() {
  const [isLoading, setIsLoading] = useState(true);
  const [gameState, setGameState] = useState<GameState>('idle');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [startTime, setStartTime] = useState<number>(0);
  const [lastResult, setLastResult] = useState<QuizResult | null>(null);
  const questions: Question[] = useMemo(() => quizQuestions, []);
  const totalQuestions = questions.length;
  const debouncedSaveProgress = useCallback(db.debounce(db.setProgress, 500), []);
  useEffect(() => {
    const loadProgress = async () => {
      try {
        const savedProgress = await db.getProgress();
        if (savedProgress) {
          setCurrentIndex(savedProgress.currentIndex);
          setSelectedAnswers(savedProgress.selectedAnswers);
          setStartTime(savedProgress.startTime);
          setGameState('playing');
          toast.info('Kuis dilanjutkan!', { description: 'Progres Anda sebelumnya telah dimuat.' });
        }
      } catch (error) {
        console.error("Failed to load progress from IndexedDB", error);
        toast.error('Gagal memuat progres.');
      } finally {
        setIsLoading(false);
      }
    };
    loadProgress();
  }, []);
  const handleStartQuiz = () => {
    const now = Date.now();
    setCurrentIndex(0);
    setSelectedAnswers({});
    setStartTime(now);
    setGameState('playing');
    const initialProgress: QuizProgress = { id: 'current', currentIndex: 0, selectedAnswers: {}, startTime: now };
    db.setProgress(initialProgress).catch(err => console.error("Failed to save initial progress", err));
  };
  const handleSelectOption = (option: string) => {
    const newAnswers = { ...selectedAnswers, [currentIndex]: option };
    setSelectedAnswers(newAnswers);
    const progress: QuizProgress = { id: 'current', currentIndex, selectedAnswers: newAnswers, startTime };
    debouncedSaveProgress(progress);
  };
  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };
  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };
  const handleSubmit = async () => {
    const endTime = Date.now();
    let correctCount = 0;
    questions.forEach((q, index) => {
      if (selectedAnswers[index] === q.answer) {
        correctCount++;
      }
    });
    const result: Omit<QuizResult, 'id'> = {
      timestamp: endTime,
      score: correctCount,
      correctCount,
      wrongCount: totalQuestions - correctCount,
      totalQuestions,
      duration: Math.round((endTime - startTime) / 1000),
      answers: selectedAnswers,
    };
    setLastResult({ ...result, id: Date.now() });
    setGameState('finished');
    try {
      await db.saveResult(result);
      await db.clearProgress();
      toast.success('Hasil kuis berhasil disimpan!');
    } catch (error) {
      console.error("Failed to save result or clear progress", error);
      toast.error('Gagal menyimpan hasil kuis.');
    }
  };
  const handleRetry = () => {
    setLastResult(null);
    handleStartQuiz();
  };
  const handleReview = () => {
    setGameState('reviewing');
    setCurrentIndex(0);
  };
  const handleExitReview = () => {
    setGameState('finished');
  };
  useHotkeys('1,2,3,4', (_, handler) => {
    if (gameState === 'playing' && questions[currentIndex]) {
      const optionIndex = parseInt(handler.keys?.join('') || '0', 10) - 1;
      if (optionIndex >= 0 && optionIndex < questions[currentIndex].options.length) {
        handleSelectOption(questions[currentIndex].options[optionIndex]);
      }
    }
  }, { enableOnFormTags: true }, [gameState, currentIndex, questions]);
  useHotkeys('arrowright', handleNext, { enableOnFormTags: true }, [currentIndex, totalQuestions]);
  useHotkeys('arrowleft', handlePrev, { enableOnFormTags: true }, [currentIndex]);
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="w-full max-w-2xl space-y-8">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-12 w-full" />
          <div className="space-y-4">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        </div>
      );
    }
    switch (gameState) {
      case 'idle':
        return (
          <div className="text-center space-y-8 relative z-10 animate-fade-in">
            <div className="flex justify-center">
              <div className="w-20 h-20 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-primary floating">
                <BookOpen className="w-10 h-10 text-white" />
              </div>
            </div>
            <h1 className="text-5xl md:text-7xl font-display font-bold text-balance leading-tight">
              Kuis <span className="text-gradient">Pengantar Bisnis</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
              Uji pemahaman Anda tentang konsep-konsep fundamental dalam dunia bisnis. Siap untuk memulai?
            </p>
            <Button
              size="lg"
              onClick={handleStartQuiz}
              className="btn-gradient px-10 py-6 text-xl font-semibold hover:-translate-y-0.5 transition-all duration-200"
            >
              <Sparkles className="mr-2 h-5 w-5" />
              Mulai Kuis
            </Button>
          </div>
        );
      case 'playing':
      case 'reviewing':
        const currentQuestion = questions[currentIndex];
        return (
          <div className="w-full max-w-2xl flex flex-col items-center space-y-8">
            <ProgressBar current={currentIndex + 1} total={totalQuestions} />
            <AnimatePresence mode="wait">
              <QuizCard
                key={currentQuestion.id}
                question={currentQuestion}
                questionNumber={currentIndex + 1}
                totalQuestions={totalQuestions}
                selectedOption={selectedAnswers[currentIndex] || null}
                onSelectOption={handleSelectOption}
                isReviewMode={gameState === 'reviewing'}
              />
            </AnimatePresence>
            <div className="flex justify-between w-full pt-4">
              <Button variant="outline" onClick={handlePrev} disabled={currentIndex === 0}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Sebelumnya
              </Button>
              {gameState === 'reviewing' ? (
                currentIndex === totalQuestions - 1 ? (
                  <Button onClick={handleExitReview}>
                    Kembali ke Hasil <Check className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button onClick={handleNext}>
                    Selanjutnya <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                )
              ) : currentIndex === totalQuestions - 1 ? (
                <Button onClick={handleSubmit} className="btn-gradient">
                  Selesai <Check className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button onClick={handleNext}>
                  Selanjutnya <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        );
      case 'finished':
        if (!lastResult) return null;
        return (
          <QuizSummary
            score={lastResult.score}
            correctCount={lastResult.correctCount}
            wrongCount={lastResult.wrongCount}
            totalQuestions={lastResult.totalQuestions}
            onRetry={handleRetry}
            onReview={handleReview}
          />
        );
    }
  };
  return (
    <AppLayout container={false}>
      <div className="min-h-screen flex flex-col bg-background text-foreground overflow-hidden relative">
        <ThemeToggle />
        <div className="absolute inset-0 bg-gradient-rainbow opacity-5 dark:opacity-10 pointer-events-none" />
        <main className="flex-1 flex flex-col items-center justify-center">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                <div className="py-8 md:py-10 lg:py-12 flex justify-center">
                    {renderContent()}
                </div>
            </div>
        </main>
        <footer className="text-center p-4 text-sm text-muted-foreground/80">
          <p>Built with ❤️ at Cloudflare</p>
        </footer>
        <Toaster richColors closeButton />
      </div>
    </AppLayout>
  );
}