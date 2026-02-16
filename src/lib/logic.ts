import { differenceInDays, parseISO, startOfDay } from 'date-fns';
import { Subject } from '@/types';

export function getTodaySubject(currentDate: Date, startDateStr: string): Subject {
  const start = startOfDay(parseISO(startDateStr));
  const today = startOfDay(currentDate);
  
  const diff = differenceInDays(today, start);
  // Day 1 of rotation is the start date
  const dayNum = diff + 1;
  const cycleVal = ((dayNum % 3) + 3) % 3; // 1, 2, or 0
  
  if (cycleVal === 1) return 'GenAI';
  if (cycleVal === 2) return 'LLD';
  return 'DBMS'; // cycleVal === 0
}

export function getStreak(logs: Record<string, any>): number {
  let streak = 0;
  let today = new Date();
  
  while (true) {
    const dateStr = today.toISOString().split('T')[0];
    const log = logs[dateStr];
    if (log && log.dsa && log.dsa.length > 0) {
      streak++;
      today.setDate(today.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}
