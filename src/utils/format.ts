import { format, formatDistanceToNow, parseISO } from 'date-fns';

export function formatDate(dateStr: string): string {
  return format(parseISO(dateStr), 'MMM dd, yyyy');
}

export function formatDateTime(dateStr: string): string {
  return format(parseISO(dateStr), 'MMM dd, yyyy HH:mm');
}

export function formatDateTimeShort(dateStr: string): string {
  return format(parseISO(dateStr), 'dd MMM HH:mm');
}

export function formatRelativeTime(dateStr: string): string {
  return formatDistanceToNow(parseISO(dateStr), { addSuffix: true });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function generateTicketId(type: 'SR' | 'CR' | 'IN', counter: number): string {
  const prefix = type === 'IN' ? 'IN-5' : type === 'CR' ? 'CR-1' : 'SR-1';
  return `${prefix}${String(counter).padStart(2, '0')}`;
}

export function truncate(str: string, len: number): string {
  return str.length > len ? str.slice(0, len) + '…' : str;
}
