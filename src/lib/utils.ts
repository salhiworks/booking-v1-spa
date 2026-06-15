import { format, parse } from 'date-fns'

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ')
}

export function formatPrice(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const remainder = minutes % 60
  if (remainder === 0) return `${hours} hr`
  return `${hours} hr ${remainder} min`
}

/** Parses a HH:mm or HH:mm:ss string to total minutes from midnight */
export function timeStringToMinutes(timeStr: string): number {
  if (!timeStr) return 0
  const [h, m] = timeStr.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

/** Formats minutes-from-midnight into HH:mm:ss for Supabase time fields */
export function minutesToTimeString(minutes: number): string {
  const h = Math.floor(minutes / 60).toString().padStart(2, '0')
  const m = (minutes % 60).toString().padStart(2, '0')
  return `${h}:${m}:00`
}

/** Combines a Date and a HH:mm minute count into a real Date */
export function combineDateAndMinutes(date: Date, minutes: number): Date {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  d.setMinutes(minutes)
  return d
}

/** Format Date -> "yyyy-MM-dd" for Supabase date fields */
export function toDateString(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

/** "yyyy-MM-dd" -> Date (local midnight) */
export function fromDateString(value: string): Date {
  return parse(value, 'yyyy-MM-dd', new Date())
}

export function formatTimeLabel(date: Date): string {
  return format(date, 'h:mm a')
}

export function formatDateLong(date: Date): string {
  return format(date, 'EEEE, MMMM d, yyyy')
}

export function formatDateShort(date: Date): string {
  return format(date, 'MMM d, yyyy')
}

export function formatStatus(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

export const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const
