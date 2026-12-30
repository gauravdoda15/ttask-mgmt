import {
  format,
  isToday,
  isTomorrow,
  isYesterday,
  isBefore,
  isAfter,
  startOfDay,
  addDays,
  parseISO,
  isValid,
  differenceInCalendarDays,
  formatDistanceToNow,
} from 'date-fns';
import type { DateFormatOption, Task } from '../types';

export function todayISO(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function offsetISO(daysFromToday: number): string {
  return format(addDays(new Date(), daysFromToday), 'yyyy-MM-dd');
}

export function parseDateSafe(value: string): Date | null {
  if (!value) return null;
  const parsed = parseISO(value);
  return isValid(parsed) ? parsed : null;
}

export function isTaskOverdue(task: Task): boolean {
  if (task.status === 'completed' || !task.dueDate) return false;
  const date = parseDateSafe(task.dueDate);
  if (!date) return false;
  return isBefore(startOfDay(date), startOfDay(new Date()));
}

export function isTaskDueToday(task: Task): boolean {
  if (!task.dueDate) return false;
  const date = parseDateSafe(task.dueDate);
  if (!date) return false;
  return isToday(date);
}

export function isTaskInNextDays(task: Task, days: number): boolean {
  if (!task.dueDate) return false;
  const date = parseDateSafe(task.dueDate);
  if (!date) return false;
  const start = startOfDay(new Date());
  const target = startOfDay(date);
  const limit = addDays(start, days);
  return !isBefore(target, start) && !isAfter(target, limit);
}

export function formatDueDate(dateStr: string, dateFormat: DateFormatOption = 'MMM d, yyyy'): string {
  if (!dateStr) return 'No due date';
  const date = parseDateSafe(dateStr);
  if (!date) return dateStr;
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  if (isYesterday(date)) return 'Yesterday';
  return format(date, dateFormat);
}

export function formatExactDate(dateStr: string, dateFormat: DateFormatOption = 'MMM d, yyyy'): string {
  if (!dateStr) return '—';
  const date = parseDateSafe(dateStr);
  if (!date) return dateStr;
  return format(date, dateFormat);
}

export function formatRelativeTime(isoString: string): string {
  const date = parseDateSafe(isoString);
  if (!date) return '';
  return formatDistanceToNow(date, { addSuffix: true });
}

export function getDayLabel(dateStr: string, dateFormat: DateFormatOption): string {
  const date = parseDateSafe(dateStr);
  if (!date) return dateStr;
  const diff = differenceInCalendarDays(startOfDay(date), startOfDay(new Date()));
  if (diff === 0) return `Today · ${format(date, 'EEEE, MMM d')}`;
  if (diff === 1) return `Tomorrow · ${format(date, 'EEEE, MMM d')}`;
  if (diff === -1) return `Yesterday · ${format(date, 'EEEE, MMM d')}`;
  if (diff > 1 && diff <= 6) return format(date, 'EEEE · MMM d');
  return format(date, dateFormat);
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
