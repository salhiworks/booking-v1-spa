import { addDays, addMinutes, isBefore } from 'date-fns'
import type { BlockedDate, BookedSlot, BusinessHours, Service, SpaSettings } from '@/types/database'
import {
  combineDateAndMinutes,
  formatTimeLabel,
  minutesToTimeString,
  timeStringToMinutes,
  toDateString,
} from './utils'

export interface TimeSlot {
  start: Date
  end: Date
  label: string
}

interface AvailabilityArgs {
  date: Date
  service: Service
  businessHours: BusinessHours[]
  blockedDates: BlockedDate[]
  // Busy times from get_booked_slots (pending and confirmed only).
  appointments: BookedSlot[]
  settings: SpaSettings | null
  now?: Date
}

/**
 * Generate available time slots for a given date and service.
 * Respects: business_hours, blocked_dates, slot_interval, booking_notice, existing appointments.
 */
export function generateTimeSlots({
  date,
  service,
  businessHours,
  blockedDates,
  appointments,
  settings,
  now = new Date(),
}: AvailabilityArgs): TimeSlot[] {
  if (!service) return []

  const dateString = toDateString(date)

  // Blocked date check
  if (blockedDates.some((b) => b.blocked_date === dateString)) return []

  const weekday = date.getDay()
  const hours = businessHours.find((h) => h.weekday === weekday)
  if (!hours || !hours.is_open) return []

  const interval = settings?.slot_interval_minutes ?? 30
  const noticeHours = settings?.booking_notice_hours ?? 2
  const earliestAllowed = addMinutes(now, noticeHours * 60)

  const openMins = timeStringToMinutes(hours.start_time)
  const closeMins = timeStringToMinutes(hours.end_time)
  const duration = service.duration_minutes

  // Busy times for the date (get_booked_slots never returns cancelled rows)
  const sameDay = appointments.filter((a) => a.appointment_date === dateString)

  const slots: TimeSlot[] = []
  for (let m = openMins; m + duration <= closeMins; m += interval) {
    const start = combineDateAndMinutes(date, m)
    const end = combineDateAndMinutes(date, m + duration)

    // Past / inside notice window
    if (isBefore(start, earliestAllowed)) continue

    // Overlap rule: new_start < existing_end AND new_end > existing_start
    const overlaps = sameDay.some((a) => {
      const aStart = combineDateAndMinutes(date, timeStringToMinutes(a.start_time))
      const aEnd = combineDateAndMinutes(date, timeStringToMinutes(a.end_time))
      return start < aEnd && end > aStart
    })
    if (overlaps) continue

    slots.push({ start, end, label: formatTimeLabel(start) })
  }
  return slots
}

/**
 * Returns the next N dates that have at least one open weekday and are not blocked.
 * Useful for the booking date carousel.
 */
export function getSelectableDates(
  businessHours: BusinessHours[],
  blockedDates: BlockedDate[],
  count = 21,
  startFrom: Date = new Date()
): Date[] {
  const result: Date[] = []
  const start = new Date(startFrom)
  start.setHours(0, 0, 0, 0)
  for (let i = 0; result.length < count && i < count * 2 + 14; i++) {
    const d = addDays(start, i)
    const weekday = d.getDay()
    const hours = businessHours.find((h) => h.weekday === weekday)
    const blocked = blockedDates.some((b) => b.blocked_date === toDateString(d))
    if (hours?.is_open && !blocked) result.push(d)
  }
  return result
}

export function dbTime(minutes: number) {
  return minutesToTimeString(minutes)
}
