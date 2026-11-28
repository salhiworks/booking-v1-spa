export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed'

export interface Service {
  id: string
  name: string
  description: string | null
  duration_minutes: number
  price: number
  is_active: boolean
  created_at: string
}

export interface Appointment {
  id: string
  full_name: string
  email: string
  phone: string
  service_id: string
  appointment_date: string
  start_time: string
  end_time: string
  status: AppointmentStatus
  notes: string | null
  created_at: string
}

export interface BusinessHours {
  id: string
  weekday: number
  is_open: boolean
  start_time: string
  end_time: string
}

export interface BlockedDate {
  id: string
  blocked_date: string
  reason: string | null
  created_at: string
}

export interface SpaSettings {
  id: string
  spa_name: string
  spa_email: string
  spa_phone: string
  spa_address: string
  slot_interval_minutes: number
  booking_notice_hours: number
  time_zone?: string
  created_at: string
}

// A busy time returned by get_booked_slots (no status, id or client details).
export type BookedSlot = Pick<Appointment, 'appointment_date' | 'start_time' | 'end_time'>

export interface AdminUser {
  id: string
  user_id: string
  created_at: string
}

export type Database = {
  public: {
    Tables: {
      services: {
        Row: Service
        Insert: Omit<Service, 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Omit<Service, 'id' | 'created_at'>>
        Relationships: []
      }
      appointments: {
        Row: Appointment
        Insert: Omit<Appointment, 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Omit<Appointment, 'id' | 'created_at'>>
        Relationships: []
      }
      business_hours: {
        Row: BusinessHours
        Insert: Omit<BusinessHours, 'id'> & { id?: string }
        Update: Partial<Omit<BusinessHours, 'id'>>
        Relationships: []
      }
      blocked_dates: {
        Row: BlockedDate
        Insert: Omit<BlockedDate, 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Omit<BlockedDate, 'id' | 'created_at'>>
        Relationships: []
      }
      spa_settings: {
        Row: SpaSettings
        Insert: Omit<SpaSettings, 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Omit<SpaSettings, 'id' | 'created_at'>>
        Relationships: []
      }
      admin_users: {
        Row: AdminUser
        Insert: Omit<AdminUser, 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Omit<AdminUser, 'id' | 'created_at'>>
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
