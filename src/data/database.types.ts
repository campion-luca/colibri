export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      budget_entries: {
        Row: {
          amount: number
          first_month: string
          id: string
          kind: string
          last_month: string | null
          name: string
          position: number
          user_id: string
        }
        Insert: {
          amount: number
          first_month: string
          id?: string
          kind: string
          last_month?: string | null
          name: string
          position?: number
          user_id?: string
        }
        Update: {
          amount?: number
          first_month?: string
          id?: string
          kind?: string
          last_month?: string | null
          name?: string
          position?: number
          user_id?: string
        }
        Relationships: []
      }
      day_history: {
        Row: {
          created: number
          day: string
          deleted: number
          done: number
          gained: number
          lost: number
          net: number
          paused: boolean
          prom: number
          prom_kept: number
          reps: number
          reps_done: number
          undone: number
          user_id: string
        }
        Insert: {
          created?: number
          day: string
          deleted?: number
          done?: number
          gained?: number
          lost?: number
          net?: number
          paused?: boolean
          prom?: number
          prom_kept?: number
          reps?: number
          reps_done?: number
          undone?: number
          user_id?: string
        }
        Update: {
          created?: number
          day?: string
          deleted?: number
          done?: number
          gained?: number
          lost?: number
          net?: number
          paused?: boolean
          prom?: number
          prom_kept?: number
          reps?: number
          reps_done?: number
          undone?: number
          user_id?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          day: string
          id: string
          item_id: string | null
          kind: string | null
          meta: Json | null
          title: string | null
          ts: string
          type: string
          user_id: string
          xp: number
        }
        Insert: {
          day: string
          id: string
          item_id?: string | null
          kind?: string | null
          meta?: Json | null
          title?: string | null
          ts?: string
          type: string
          user_id?: string
          xp?: number
        }
        Update: {
          day?: string
          id?: string
          item_id?: string | null
          kind?: string | null
          meta?: Json | null
          title?: string | null
          ts?: string
          type?: string
          user_id?: string
          xp?: number
        }
        Relationships: []
      }
      ideas: {
        Row: {
          created_on: string
          deleted_at: string | null
          id: string
          position: number
          text: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_on: string
          deleted_at?: string | null
          id?: string
          position?: number
          text: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_on?: string
          deleted_at?: string | null
          id?: string
          position?: number
          text?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      items: {
        Row: {
          created_on: string
          deleted_at: string | null
          done: boolean
          done_count: number
          done_on: string | null
          due: string | null
          due_time: string | null
          due_penalized: string | null
          effort: number
          gain: number | null
          id: string
          kind: string
          note: string | null
          penalized_on: string | null
          position: number
          promise_date: string | null
          recur: Json
          times: number
          title: string
          updated_at: string
          user_id: string
          window_from: string | null
          window_to: string | null
        }
        Insert: {
          created_on: string
          deleted_at?: string | null
          done?: boolean
          done_count?: number
          done_on?: string | null
          due?: string | null
          due_time?: string | null
          due_penalized?: string | null
          effort?: number
          gain?: number | null
          id?: string
          kind: string
          note?: string | null
          penalized_on?: string | null
          position?: number
          promise_date?: string | null
          recur?: Json
          times?: number
          title: string
          updated_at?: string
          user_id?: string
          window_from?: string | null
          window_to?: string | null
        }
        Update: {
          created_on?: string
          deleted_at?: string | null
          done?: boolean
          done_count?: number
          done_on?: string | null
          due?: string | null
          due_time?: string | null
          due_penalized?: string | null
          effort?: number
          gain?: number | null
          id?: string
          kind?: string
          note?: string | null
          penalized_on?: string | null
          position?: number
          promise_date?: string | null
          recur?: Json
          times?: number
          title?: string
          updated_at?: string
          user_id?: string
          window_from?: string | null
          window_to?: string | null
        }
        Relationships: []
      }
      notif_sent: {
        Row: {
          day: string
          key: string
          user_id: string
        }
        Insert: {
          day: string
          key: string
          user_id: string
        }
        Update: {
          day?: string
          key?: string
          user_id?: string
        }
        Relationships: []
      }
      pauses: {
        Row: {
          from_day: string
          id: string
          reason: string
          until_day: string | null
          user_id: string
        }
        Insert: {
          from_day: string
          id?: string
          reason: string
          until_day?: string | null
          user_id?: string
        }
        Update: {
          from_day?: string
          id?: string
          reason?: string
          until_day?: string | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          hide_done_after_days: number | null
          id: string
          last_date: string | null
          notif: Json
          timezone: string
          xp: number
        }
        Insert: {
          created_at?: string
          hide_done_after_days?: number | null
          id: string
          last_date?: string | null
          notif?: Json
          timezone?: string
          xp?: number
        }
        Update: {
          created_at?: string
          hide_done_after_days?: number | null
          id?: string
          last_date?: string | null
          notif?: Json
          timezone?: string
          xp?: number
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          user_id: string
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          user_id?: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          user_id?: string
        }
        Relationships: []
      }
      routines: {
        Row: {
          every_days: number
          id: string
          last_done: string | null
          name: string
          topic_id: string | null
          user_id: string
        }
        Insert: {
          every_days: number
          id?: string
          last_done?: string | null
          name: string
          topic_id?: string | null
          user_id?: string
        }
        Update: {
          every_days?: number
          id?: string
          last_done?: string | null
          name?: string
          topic_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "routines_topic_id_user_id_fkey"
            columns: ["topic_id", "user_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      supplies: {
        Row: {
          daily_use: number
          id: string
          left_on: string
          left_qty: number
          name: string
          pack_size: number
          topic_id: string | null
          unit: string
          user_id: string
        }
        Insert: {
          daily_use: number
          id?: string
          left_on: string
          left_qty: number
          name: string
          pack_size: number
          topic_id?: string | null
          unit: string
          user_id?: string
        }
        Update: {
          daily_use?: number
          id?: string
          left_on?: string
          left_qty?: number
          name?: string
          pack_size?: number
          topic_id?: string | null
          unit?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplies_topic_id_user_id_fkey"
            columns: ["topic_id", "user_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      timing_set_items: {
        Row: {
          set_id: string
          timing_id: string
          user_id: string
        }
        Insert: {
          set_id: string
          timing_id: string
          user_id?: string
        }
        Update: {
          set_id?: string
          timing_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "timing_set_items_set_id_user_id_fkey"
            columns: ["set_id", "user_id"]
            isOneToOne: false
            referencedRelation: "timing_sets"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "timing_set_items_timing_id_user_id_fkey"
            columns: ["timing_id", "user_id"]
            isOneToOne: false
            referencedRelation: "timings"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      timing_sets: {
        Row: {
          id: string
          name: string
          position: number
          user_id: string
        }
        Insert: {
          id?: string
          name: string
          position?: number
          user_id?: string
        }
        Update: {
          id?: string
          name?: string
          position?: number
          user_id?: string
        }
        Relationships: []
      }
      timings: {
        Row: {
          id: string
          minutes: number
          name: string
          position: number
          user_id: string
        }
        Insert: {
          id?: string
          minutes: number
          name: string
          position?: number
          user_id?: string
        }
        Update: {
          id?: string
          minutes?: number
          name?: string
          position?: number
          user_id?: string
        }
        Relationships: []
      }
      todos: {
        Row: {
          created_at: string
          done_on: string | null
          due: string | null
          id: string
          list: string
          price: number | null
          title: string
          urgency: string
          user_id: string
        }
        Insert: {
          created_at?: string
          done_on?: string | null
          due?: string | null
          id?: string
          list: string
          price?: number | null
          title: string
          urgency: string
          user_id?: string
        }
        Update: {
          created_at?: string
          done_on?: string | null
          due?: string | null
          id?: string
          list?: string
          price?: number | null
          title?: string
          urgency?: string
          user_id?: string
        }
        Relationships: []
      }
      topics: {
        Row: {
          color: string
          id: string
          name: string
          position: number
          user_id: string
        }
        Insert: {
          color: string
          id?: string
          name: string
          position?: number
          user_id?: string
        }
        Update: {
          color?: string
          id?: string
          name?: string
          position?: number
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_xp: { Args: { evs: Json }; Returns: number }
      commit_rollover: {
        Args: {
          p_events: Json
          p_from: string
          p_history: Json
          p_items: Json
          p_today: string
        }
        Returns: Json
      }
      save_budget: {
        Args: { p_deleted?: string[]; p_rows: Json }
        Returns: undefined
      }
      save_routines: {
        Args: { p_deleted?: string[]; p_rows: Json }
        Returns: undefined
      }
      save_supplies: {
        Args: { p_deleted?: string[]; p_rows: Json }
        Returns: undefined
      }
      save_timings: {
        Args: {
          p_deleted_sets?: string[]
          p_deleted_timings?: string[]
          p_sets: Json
          p_timings: Json
        }
        Returns: undefined
      }
      save_topics: {
        Args: { p_deleted?: string[]; p_rows: Json }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
