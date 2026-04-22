/**
 * Database types for Supabase
 * Generated based on schema defined in architecture.md
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      coaches: {
        Row: {
          id: string
          email: string
          name: string
          preferred_language: string
          preferred_unit: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          name: string
          preferred_language?: string
          preferred_unit?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          preferred_language?: string
          preferred_unit?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      exercises: {
        Row: {
          id: string
          name_en: string
          name_fr: string
          description_en: string | null
          description_fr: string | null
          muscle_group: string
          difficulty: string
          equipment: string
          coach_id: string | null
          video_url: string | null
          thumbnail_url: string | null
          exercise_db_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name_en: string
          name_fr: string
          description_en?: string | null
          description_fr?: string | null
          muscle_group: string
          difficulty: string
          equipment?: string
          coach_id?: string | null
          video_url?: string | null
          thumbnail_url?: string | null
          exercise_db_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name_en?: string
          name_fr?: string
          description_en?: string | null
          description_fr?: string | null
          muscle_group?: string
          difficulty?: string
          equipment?: string
          coach_id?: string | null
          video_url?: string | null
          thumbnail_url?: string | null
          exercise_db_id?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'exercises_coach_id_fkey'
            columns: ['coach_id']
            isOneToOne: false
            referencedRelation: 'coaches'
            referencedColumns: ['id']
          }
        ]
      }
      clients: {
        Row: {
          id: string
          user_id: string | null
          coach_id: string
          email: string
          name: string
          invitation_token: string | null
          invitation_expires_at: string | null
          status: string
          preferred_unit: string
          last_activity_at: string | null
          program_id: string | null
          program_started_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          coach_id: string
          email: string
          name: string
          invitation_token?: string | null
          invitation_expires_at?: string | null
          status?: string
          preferred_unit?: string
          last_activity_at?: string | null
          program_id?: string | null
          program_started_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          coach_id?: string
          email?: string
          name?: string
          invitation_token?: string | null
          invitation_expires_at?: string | null
          status?: string
          preferred_unit?: string
          last_activity_at?: string | null
          program_id?: string | null
          program_started_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'clients_coach_id_fkey'
            columns: ['coach_id']
            isOneToOne: false
            referencedRelation: 'coaches'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'clients_program_id_fkey'
            columns: ['program_id']
            isOneToOne: false
            referencedRelation: 'programs'
            referencedColumns: ['id']
          }
        ]
      }
      programs: {
        Row: {
          id: string
          coach_id: string
          name: string
          description: string | null
          is_deleted: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          coach_id: string
          name: string
          description?: string | null
          is_deleted?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          coach_id?: string
          name?: string
          description?: string | null
          is_deleted?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'programs_coach_id_fkey'
            columns: ['coach_id']
            isOneToOne: false
            referencedRelation: 'coaches'
            referencedColumns: ['id']
          }
        ]
      }
      workout_sessions: {
        Row: {
          id: string
          program_id: string
          name: string
          order_index: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          program_id: string
          name: string
          order_index: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          program_id?: string
          name?: string
          order_index?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'workout_sessions_program_id_fkey'
            columns: ['program_id']
            isOneToOne: false
            referencedRelation: 'programs'
            referencedColumns: ['id']
          }
        ]
      }
      session_exercises: {
        Row: {
          id: string
          session_id: string
          exercise_id: string
          order_index: number
          sets: number
          target_reps: number
          rest_seconds: number
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          session_id: string
          exercise_id: string
          order_index: number
          sets?: number
          target_reps?: number
          rest_seconds?: number
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          exercise_id?: string
          order_index?: number
          sets?: number
          target_reps?: number
          rest_seconds?: number
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'session_exercises_session_id_fkey'
            columns: ['session_id']
            isOneToOne: false
            referencedRelation: 'workout_sessions'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'session_exercises_exercise_id_fkey'
            columns: ['exercise_id']
            isOneToOne: false
            referencedRelation: 'exercises'
            referencedColumns: ['id']
          }
        ]
      }
      performance_logs: {
        Row: {
          id: string
          client_id: string
          session_exercise_id: string
          set_number: number
          weight_kg: number | null
          reps_completed: number
          completed_at: string
          created_at: string
        }
        Insert: {
          id?: string
          client_id: string
          session_exercise_id: string
          set_number: number
          weight_kg?: number | null
          reps_completed: number
          completed_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          session_exercise_id?: string
          set_number?: number
          weight_kg?: number | null
          reps_completed?: number
          completed_at?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'performance_logs_client_id_fkey'
            columns: ['client_id']
            isOneToOne: false
            referencedRelation: 'clients'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'performance_logs_session_exercise_id_fkey'
            columns: ['session_exercise_id']
            isOneToOne: false
            referencedRelation: 'session_exercises'
            referencedColumns: ['id']
          }
        ]
      }
      exercise_reports: {
        Row: {
          id: string
          exercise_id: string
          reporter_id: string
          category: string
          description: string | null
          status: string
          created_at: string
        }
        Insert: {
          id?: string
          exercise_id: string
          reporter_id: string
          category: string
          description?: string | null
          status?: string
          created_at?: string
        }
        Update: {
          id?: string
          exercise_id?: string
          reporter_id?: string
          category?: string
          description?: string | null
          status?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'exercise_reports_exercise_id_fkey'
            columns: ['exercise_id']
            isOneToOne: false
            referencedRelation: 'exercises'
            referencedColumns: ['id']
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Helper types for easier usage
export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row']
export type Insertable<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert']
export type Updatable<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update']

// Entity type aliases for convenience
export type Coach = Tables<'coaches'>
export type Exercise = Tables<'exercises'>
export type Client = Tables<'clients'>
export type Program = Tables<'programs'>
export type WorkoutSession = Tables<'workout_sessions'>
export type SessionExercise = Tables<'session_exercises'>
export type PerformanceLog = Tables<'performance_logs'>
export type ExerciseReport = Tables<'exercise_reports'>

// Report categories
export type ReportCategory = 'unclear_illustration' | 'wrong_name' | 'wrong_description' | 'wrong_muscle_group' | 'other'

// Muscle group enum values
export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'arms'
  | 'core'
  | 'legs'
  | 'full_body'

// Equipment types
export type Equipment =
  | 'body_only'
  | 'kettlebell'
  | 'pull_up_bar'
  | 'resistance_band'
  | 'dumbbell'
  | 'barbell'
  | 'bench'
  | 'rings'
  | 'parallettes'
  | 'jump_rope'
  | 'medicine_ball'
  | 'trx'

// Difficulty levels
export type Difficulty = 'beginner' | 'intermediate' | 'advanced'

// Client status values
export type ClientStatus = 'pending' | 'active' | 'inactive' | 'removed'

// Preferred language options
export type PreferredLanguage = 'en' | 'fr'

// Preferred unit options
export type PreferredUnit = 'kg' | 'lbs'
