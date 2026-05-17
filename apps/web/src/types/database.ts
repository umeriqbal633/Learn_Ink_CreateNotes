export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          updated_at?: string
        }
      }
      projects: {
        Row: {
          id: string
          user_id: string
          title: string
          source_platform: string
          original_chat: string
          markdown_notes: string
          revision_sheet: Json | null
          flashcards_json: Json
          quiz_json: Json
          pdf_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          source_platform: string
          original_chat: string
          markdown_notes: string
          revision_sheet?: Json | null
          flashcards_json?: Json
          quiz_json?: Json
          pdf_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          title?: string
          markdown_notes?: string
          revision_sheet?: Json | null
          flashcards_json?: Json
          quiz_json?: Json
          pdf_url?: string | null
          updated_at?: string
        }
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          stripe_customer_id: string
          stripe_subscription_id: string
          status: 'active' | 'canceled' | 'past_due' | 'trialing' | 'incomplete'
          plan: 'free' | 'pro'
          current_period_end: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          stripe_customer_id: string
          stripe_subscription_id: string
          status: 'active' | 'canceled' | 'past_due' | 'trialing' | 'incomplete'
          plan: 'free' | 'pro'
          current_period_end: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          status?: 'active' | 'canceled' | 'past_due' | 'trialing' | 'incomplete'
          plan?: 'free' | 'pro'
          current_period_end?: string
          updated_at?: string
        }
      }
      usage_logs: {
        Row: {
          id: string
          user_id: string
          tokens_used: number
          notes_generated: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          tokens_used: number
          notes_generated: number
          created_at?: string
        }
        Update: never
      }
    }
    Views: Record<string, never>
    Functions: {
      get_monthly_usage: {
        Args: { p_user_id: string }
        Returns: { notes_generated: number; tokens_used: number }
      }
    }
    Enums: Record<string, never>
  }
}
