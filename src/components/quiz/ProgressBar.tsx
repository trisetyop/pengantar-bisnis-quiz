import React from 'react';
import { Progress } from '@/components/ui/progress';
interface ProgressBarProps {
  current: number;
  total: number;
}
export function ProgressBar({ current, total }: ProgressBarProps) {
  const progressPercentage = total > 0 ? (current / total) * 100 : 0;
  return (
    <div className="w-full space-y-2">
      <div className="hidden md:flex justify-between text-sm font-medium text-muted-foreground">
        <p>Pertanyaan {current} dari {total}</p>
        <p>{Math.round(progressPercentage)}% Selesai</p>
      </div>
      <Progress value={progressPercentage} className="w-full h-3" />
    </div>
  );
}