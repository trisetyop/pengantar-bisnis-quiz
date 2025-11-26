import React, { useState, useEffect, useMemo } from 'react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Trash2, BarChart, Info, Search } from 'lucide-react';
import { toast } from 'sonner';
import * as db from '@/lib/indexedDB';
import { quizQuestions } from '@/data/quizQuestions';
import type { QuizResult } from '@shared/types';
const DifficultyBar = ({ label, count, total, colorClass }: { label: string; count: number; total: number; colorClass: string }) => {
  const percentage = total > 0 ? (count / total) * 100 : 0;
  return (
    <div className="w-full">
      <div className="flex justify-between text-xs mb-1">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">{count}/{total}</span>
      </div>
      <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
        <motion.div
          className={colorClass + " h-2 rounded-full"}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
};
const ResultDetails = ({ result }: { result: QuizResult }) => {
  const questionsById = useMemo(() => new Map(quizQuestions.map(q => [q.id, q])), []);
  return (
    <DialogContent className="max-w-3xl">
      <DialogHeader>
        <DialogTitle>Detail Hasil Kuis - {format(new Date(result.timestamp), "d MMMM yyyy 'pukul' HH:mm", { locale: id })}</DialogTitle>
      </DialogHeader>
      <ScrollArea className="max-h-[70vh] pr-4">
        <div className="space-y-4">
          {Object.entries(result.answers).map(([qIndex, userAnswer]) => {
            const question = questionsById.get(quizQuestions[parseInt(qIndex)].id);
            if (!question) return null;
            const isCorrect = userAnswer === question.answer;
            return (
              <Card key={qIndex}>
                <CardHeader>
                  <CardTitle className="text-lg">{parseInt(qIndex) + 1}. {question.question}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>Jawaban Anda: <span className={isCorrect ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>{userAnswer}</span></p>
                  {!isCorrect && <p>Jawaban Benar: <span className="text-green-600 font-semibold">{question.answer}</span></p>}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </ScrollArea>
    </DialogContent>
  );
};
export function HistoryList({ refreshTrigger }: { refreshTrigger: number }) {
  const [results, setResults] = useState<QuizResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      try {
        const data = await db.listResults();
        setResults(data);
      } catch (error) {
        toast.error("Gagal memuat riwayat kuis.");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [refreshTrigger]);
  const filteredResults = useMemo(() => {
    if (!searchTerm) return results;
    return results.filter(result =>
      format(new Date(result.timestamp), 'd MMMM yyyy', { locale: id }).toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [results, searchTerm]);
  const handleDelete = async (resultId?: number) => {
    if (typeof resultId !== 'number') return;
    try {
      await db.deleteResult(resultId);
      setResults(prev => prev.filter(r => r.id !== resultId));
      toast.success("Hasil kuis berhasil dihapus.");
    } catch (error) {
      toast.error("Gagal menghapus hasil kuis.");
      console.error(error);
    }
  };
  const getDifficultyAnalytics = (result: QuizResult) => {
    const analytics = {
      easy: { correct: 0, total: 0 },
      medium: { correct: 0, total: 0 },
      hard: { correct: 0, total: 0 },
    };
    Object.entries(result.answers).forEach(([qIndex, userAnswer]) => {
      const question = quizQuestions[parseInt(qIndex)];
      if (!question) return;
      const difficulty = question.difficulty.toLowerCase() as keyof typeof analytics;
      if (analytics[difficulty]) {
        analytics[difficulty].total++;
        if (userAnswer === question.answer) {
          analytics[difficulty].correct++;
        }
      }
    });
    return analytics;
  };
  if (loading) {
    return <p>Memuat riwayat...</p>;
  }
  if (results.length === 0) {
    return (
      <Alert>
        <Info className="h-4 w-4" />
        <AlertTitle>Riwayat Kosong</AlertTitle>
        <AlertDescription>
          Anda belum menyelesaikan kuis apapun. Selesaikan kuis untuk melihat riwayat Anda di sini.
        </AlertDescription>
      </Alert>
    );
  }
  return (
    <div className="flex flex-col h-[85vh]">
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Cari berdasarkan tanggal..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9"
        />
      </div>
      <ScrollArea className="flex-grow">
        <motion.ul role="list" className="grid gap-4 p-1" variants={{ visible: { transition: { staggerChildren: 0.05 } } }} initial="hidden" animate="visible">
          <AnimatePresence>
            {filteredResults.map(result => {
              const analytics = getDifficultyAnalytics(result);
              return (
                <motion.li key={result.id} layout variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} exit={{ opacity: 0, scale: 0.9 }}>
                  <Card className="flex flex-col h-full">
                    <CardHeader>
                      <CardTitle>{format(new Date(result.timestamp), 'd MMMM yyyy', { locale: id })}</CardTitle>
                      <CardDescription>{format(new Date(result.timestamp), 'HH:mm', { locale: id })}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow space-y-4">
                      <div className="flex justify-around text-center">
                        <div>
                          <p className="text-xs text-muted-foreground">Skor</p>
                          <p className="text-2xl font-bold text-quiz-primary">{result.score}/{result.totalQuestions}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Durasi</p>
                          <p className="text-2xl font-bold">{Math.floor(result.duration / 60)}m {result.duration % 60}d</p>
                        </div>
                      </div>
                      <div className="space-y-2 pt-2">
                        <h4 className="font-semibold text-sm">Akurasi per Kesulitan</h4>
                        <DifficultyBar label="Mudah" count={analytics.easy.correct} total={analytics.easy.total} colorClass="bg-green-500" />
                        <DifficultyBar label="Sedang" count={analytics.medium.correct} total={analytics.medium.total} colorClass="bg-yellow-500" />
                        <DifficultyBar label="Sulit" count={analytics.hard.correct} total={analytics.hard.total} colorClass="bg-red-500" />
                      </div>
                    </CardContent>
                    <div className="flex items-center p-4 border-t mt-auto">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="sm" className="flex-1 justify-start">
                            <BarChart className="mr-2 h-4 w-4" />
                            Lihat Detail
                          </Button>
                        </DialogTrigger>
                        <ResultDetails result={result} />
                      </Dialog>
                      <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-red-500" onClick={() => handleDelete(result.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </Card>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </motion.ul>
      </ScrollArea>
    </div>
  );
}