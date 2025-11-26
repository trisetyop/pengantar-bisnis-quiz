import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, BookOpen, Sparkles, Settings, History } from 'lucide-react';
import { useHotkeys } from 'react-hotkeys-hook';
import { AppLayout } from '@/components/layout/AppLayout';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Toaster, toast } from '@/components/ui/sonner';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { quizQuestions as allQuizQuestions } from '@/data/quizQuestions';
import { ProgressBar } from '@/components/quiz/ProgressBar';
import { QuizCard } from '@/components/quiz/QuizCard';
import { QuizSummary } from '@/components/quiz/QuizSummary';
import { SettingsSheet } from '@/components/quiz/SettingsSheet';
import { HistoryList } from '@/components/quiz/HistoryList';
import * as db from '@/lib/indexedDB';
import type { Question, QuizProgress, QuizResult } from '@shared/types';
type GameState = 'idle' | 'playing' | 'reviewing' | 'finished';
// Use a slightly faster debounce for a more responsive feel while still preventing DB spam.
const debouncedSaveProgress = db.debounce(db.setProgress, 300);
export function HomePage() {
  const [isLoading, setIsLoading] = useState(true);
  const [gameState, setGameState] = useState<GameState>('idle');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [startTime, setStartTime] = useState<number>(0);
  const [lastResult, setLastResult] = useState<QuizResult | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historyRefreshTrigger, setHistoryRefreshTrigger] = useState(0);
  const [questionCount, setQuestionCount] = useState<string>(() => localStorage.getItem('questionCount') || 'all');
  const questions: Question[] = useMemo(() => {
    const shuffled = [...allQuizQuestions].sort(() => 0.5 - Math.random());
    if (questionCount === 'all') return shuffled;
    return shuffled.slice(0, Number(questionCount));
  }, [questionCount]);
  const totalQuestions = questions.length;
  useEffect(() => {
    localStorage.setItem('questionCount', questionCount);
  }, [questionCount]);
  useEffect(() => {
    const loadProgress = async () => {
      try {
        const savedProgress = await db.getProgress();
        if (savedProgress) {
          const answerKeys = Object.keys(savedProgress.selectedAnswers).map(Number);
          if (answerKeys.some(key => key >= allQuizQuestions.length)) {
            await db.clearProgress();
            toast.warning('Progres tidak valid.', { description: 'Progres kuis sebelumnya tidak cocok dengan soal saat ini dan telah dihapus.' });
          } else {
            setCurrentIndex(savedProgress.currentIndex);
            setSelectedAnswers(savedProgress.selectedAnswers);
            setStartTime(savedProgress.startTime);
            setGameState('playing');
            toast.info('Kuis dilanjutkan!', { description: 'Progres Anda sebelumnya telah dimuat.' });
          }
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
    // Debounced save is still good practice here to handle rapid changes without blocking the UI thread.
    debouncedSaveProgress(progress);
  };
  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };
  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev + 1);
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
      setHistoryRefreshTrigger(Date.now());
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
  const getMockExplanation = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy':
        return 'Ini adalah konsep dasar dalam pengantar bisnis yang penting untuk dipahami sebagai fondasi.';
      case 'Medium':
        return 'Pertanyaan ini menguji pemahaman tentang penerapan konsep bisnis dalam skenario yang lebih spesifik.';
      case 'Hard':
        return 'Jawaban ini memerlukan analisis mendalam dan menghubungkan beberapa konsep bisnis yang kompleks.';
      default:
        return 'Setiap pilihan jawaban memiliki nuansa tersendiri yang perlu dipertimbangkan dengan cermat.';
    }
  };
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="w-full max-w-2xl 2xl:max-w-4xl space-y-8">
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
    return (
      <AnimatePresence mode="wait">
        {gameState === 'idle' && (
          <motion.div key="idle" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="text-center space-y-8 relative z-10">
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
            <Button size="lg" onClick={handleStartQuiz} className="btn-gradient px-10 py-6 text-xl font-semibold hover:-translate-y-0.5 transition-all duration-200">
              <Sparkles className="mr-2 h-5 w-5" />
              Mulai Kuis
            </Button>
          </motion.div>
        )}
        {(gameState === 'playing' || gameState === 'reviewing') && (
          <motion.div key="playing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full max-w-2xl 2xl:max-w-4xl flex flex-col items-center space-y-8">
            <ProgressBar current={currentIndex + 1} total={totalQuestions} />
            <QuizCard
              question={questions[currentIndex]}
              questionNumber={currentIndex + 1}
              totalQuestions={totalQuestions}
              selectedOption={selectedAnswers[currentIndex] || null}
              onSelectOption={handleSelectOption}
              isReviewMode={gameState === 'reviewing'}
              explanation={getMockExplanation(questions[currentIndex]?.difficulty)}
            />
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
          </motion.div>
        )}
        {gameState === 'finished' && lastResult && (
          <motion.div key="finished" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <QuizSummary
              score={lastResult.score}
              correctCount={lastResult.correctCount}
              wrongCount={lastResult.wrongCount}
              totalQuestions={lastResult.totalQuestions}
              onRetry={handleRetry}
              onReview={handleReview}
            />
          </motion.div>
        )}
      </AnimatePresence>
    );
  };
  return (
    <AppLayout container={false}>
      <div className="min-h-screen flex flex-col bg-background text-foreground overflow-hidden relative">
        <div className="absolute top-4 right-4 z-50 flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => setIsHistoryOpen(true)} aria-label="Buka Riwayat">
                <History className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setIsSettingsOpen(true)} aria-label="Buka Pengaturan">
                <Settings className="h-5 w-5" />
            </Button>
            <ThemeToggle className="static" />
        </div>
        <div className="absolute inset-0 bg-gradient-rainbow opacity-5 dark:opacity-10 pointer-events-none" />
        <main role="main" aria-label="Quiz Interface" className="flex-1 flex flex-col items-center justify-center">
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
        <SettingsSheet
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          questionCount={questionCount}
          setQuestionCount={setQuestionCount}
          onDataImported={() => setHistoryRefreshTrigger(Date.now())}
        />
        <Sheet open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
            <SheetContent className="w-full sm:max-w-lg">
                <SheetHeader>
                    <SheetTitle>Riwayat Kuis</SheetTitle>
                    <SheetDescription>Lihat hasil kuis Anda sebelumnya.</SheetDescription>
                </SheetHeader>
                <div className="py-4">
                    <HistoryList refreshTrigger={historyRefreshTrigger} />
                </div>
            </SheetContent>
        </Sheet>
      </div>
    </AppLayout>
  );
}