import React, { useRef } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetClose,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import * as db from '@/lib/indexedDB';
import type { QuizResult } from '@shared/types';
interface SettingsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  questionCount: string;
  setQuestionCount: (count: string) => void;
  onDataImported: () => void;
}
export function SettingsSheet({
  isOpen,
  onClose,
  questionCount,
  setQuestionCount,
  onDataImported,
}: SettingsSheetProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleResetProgress = async () => {
    try {
      await db.clearProgress();
      toast.success('Progres kuis berhasil direset.', {
        description: 'Anda bisa memulai kuis baru dari awal.',
      });
      onClose();
      setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      toast.error('Gagal mereset progres.');
      console.error(error);
    }
  };
  const handleClearHistory = async () => {
    try {
      await db.clearResults();
      toast.success('Riwayat kuis berhasil dihapus.');
      onDataImported(); // To refresh history list if open
    } catch (error) {
      toast.error('Gagal menghapus riwayat.');
      console.error(error);
    }
  };
  const handleExport = async () => {
    try {
      const results = await db.listResults();
      if (results.length === 0) {
        toast.info('Tidak ada riwayat untuk diekspor.');
        return;
      }
      const dataStr = JSON.stringify(results, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `kuisbisnis_results_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success('Riwayat berhasil diekspor.');
    } catch (error) {
      toast.error('Gagal mengekspor riwayat.');
      console.error(error);
    }
  };
  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const text = e.target?.result;
        if (typeof text !== 'string') throw new Error('File content is not readable');
        const results = JSON.parse(text) as QuizResult[];
        // Basic validation
        if (!Array.isArray(results) || results.some(r => typeof r.score === 'undefined')) {
            throw new Error('Invalid JSON format for quiz results.');
        }
        await Promise.all(results.map(result => {
            const { id, ...resultData } = result; // remove id to allow auto-increment
            return db.saveResult(resultData);
        }));
        toast.success(`${results.length} hasil berhasil diimpor.`);
        onDataImported();
      } catch (error) {
        toast.error('Gagal mengimpor file.', {
          description: error instanceof Error ? error.message : 'Pastikan file JSON valid.',
        });
        console.error(error);
      }
    };
    reader.readAsText(file);
  };
  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Pengaturan Kuis</SheetTitle>
          <SheetDescription>
            Atur preferensi kuis Anda dan kelola data riwayat.
          </SheetDescription>
        </SheetHeader>
        <div className="grid gap-6 py-6">
          <div className="grid grid-cols-3 items-center gap-4">
            <Label htmlFor="question-count" className="text-left">Jumlah Soal</Label>
            <Select value={questionCount} onValueChange={setQuestionCount}>
              <SelectTrigger id="question-count" className="col-span-2">
                <SelectValue placeholder="Pilih jumlah soal" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10 Soal</SelectItem>
                <SelectItem value="20">20 Soal</SelectItem>
                <SelectItem value="all">Semua Soal</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Manajemen Data</h3>
            <Button variant="outline" className="w-full" onClick={handleResetProgress}>
              Reset Progres Kuis Saat Ini
            </Button>
            <Button variant="destructive" className="w-full" onClick={handleClearHistory}>
              Hapus Semua Riwayat Kuis
            </Button>
          </div>
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Impor & Ekspor</h3>
            <Button variant="outline" className="w-full" onClick={handleExport}>
              Ekspor Riwayat (JSON)
            </Button>
            <Button variant="outline" className="w-full" onClick={() => fileInputRef.current?.click()}>
              Impor Riwayat (JSON)
            </Button>
            <Input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept=".json"
              onChange={handleImport}
            />
          </div>
        </div>
        <SheetFooter>
          <SheetClose asChild>
            <Button>Tutup</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}