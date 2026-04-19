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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      announcements: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          message_en: string
          message_th: string
          updated_at: string
          variant: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          message_en: string
          message_th: string
          updated_at?: string
          variant?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          message_en?: string
          message_th?: string
          updated_at?: string
          variant?: string
        }
        Relationships: []
      }
      inventory: {
        Row: {
          created_at: string
          id: string
          item_label: string
          item_type: string
          metadata: Json | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          item_label: string
          item_type: string
          metadata?: Json | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          item_label?: string
          item_type?: string
          metadata?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          email: string | null
          gold_tickets: number
          id: string
          is_onboarded: boolean
          last_silver_spin_at: string | null
          platinum_tickets: number
          points: number
          silver_tickets: number
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          gold_tickets?: number
          id: string
          is_onboarded?: boolean
          last_silver_spin_at?: string | null
          platinum_tickets?: number
          points?: number
          silver_tickets?: number
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          gold_tickets?: number
          id?: string
          is_onboarded?: boolean
          last_silver_spin_at?: string | null
          platinum_tickets?: number
          points?: number
          silver_tickets?: number
          updated_at?: string
        }
        Relationships: []
      }
      sites: {
        Row: {
          created_at: string
          description: string | null
          files: Json | null
          html: string
          id: string
          is_public: boolean
          mode: Database["public"]["Enums"]["builder_mode"]
          published_at: string | null
          thumbnail_url: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          files?: Json | null
          html: string
          id?: string
          is_public?: boolean
          mode?: Database["public"]["Enums"]["builder_mode"]
          published_at?: string | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          files?: Json | null
          html?: string
          id?: string
          is_public?: boolean
          mode?: Database["public"]["Enums"]["builder_mode"]
          published_at?: string | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      slip_hashes: {
        Row: {
          amount_thb: number | null
          created_at: string
          hash: string
          id: string
          topup_request_id: string | null
          user_id: string
        }
        Insert: {
          amount_thb?: number | null
          created_at?: string
          hash: string
          id?: string
          topup_request_id?: string | null
          user_id: string
        }
        Update: {
          amount_thb?: number | null
          created_at?: string
          hash?: string
          id?: string
          topup_request_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      topup_requests: {
        Row: {
          admin_note: string | null
          ai_verification: Json | null
          amount_thb: number
          auto_credited: boolean
          created_at: string
          gold_tickets_awarded: number
          id: string
          package_id: string
          platinum_tickets_awarded: number
          points_awarded: number
          reviewed_at: string | null
          reviewed_by: string | null
          slip_hash: string | null
          slip_url: string | null
          status: Database["public"]["Enums"]["topup_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          admin_note?: string | null
          ai_verification?: Json | null
          amount_thb: number
          auto_credited?: boolean
          created_at?: string
          gold_tickets_awarded?: number
          id?: string
          package_id: string
          platinum_tickets_awarded?: number
          points_awarded?: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          slip_hash?: string | null
          slip_url?: string | null
          status?: Database["public"]["Enums"]["topup_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_note?: string | null
          ai_verification?: Json | null
          amount_thb?: number
          auto_credited?: boolean
          created_at?: string
          gold_tickets_awarded?: number
          id?: string
          package_id?: string
          platinum_tickets_awarded?: number
          points_awarded?: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          slip_hash?: string | null
          slip_url?: string | null
          status?: Database["public"]["Enums"]["topup_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wheel_prizes: {
        Row: {
          color: string
          created_at: string
          gold_tickets_awarded: number
          id: string
          is_jackpot: boolean
          label: string
          platinum_tickets_awarded: number
          points_awarded: number
          silver_tickets_awarded: number
          sort_order: number
          updated_at: string
          weight: number
          wheel: Database["public"]["Enums"]["wheel_type"]
        }
        Insert: {
          color?: string
          created_at?: string
          gold_tickets_awarded?: number
          id?: string
          is_jackpot?: boolean
          label: string
          platinum_tickets_awarded?: number
          points_awarded?: number
          silver_tickets_awarded?: number
          sort_order?: number
          updated_at?: string
          weight?: number
          wheel: Database["public"]["Enums"]["wheel_type"]
        }
        Update: {
          color?: string
          created_at?: string
          gold_tickets_awarded?: number
          id?: string
          is_jackpot?: boolean
          label?: string
          platinum_tickets_awarded?: number
          points_awarded?: number
          silver_tickets_awarded?: number
          sort_order?: number
          updated_at?: string
          weight?: number
          wheel?: Database["public"]["Enums"]["wheel_type"]
        }
        Relationships: []
      }
      wheel_spins: {
        Row: {
          created_at: string
          gold_tickets_awarded: number
          id: string
          platinum_tickets_awarded: number
          points_awarded: number
          prize_label: string
          silver_tickets_awarded: number
          user_id: string
          wheel: Database["public"]["Enums"]["wheel_type"]
        }
        Insert: {
          created_at?: string
          gold_tickets_awarded?: number
          id?: string
          platinum_tickets_awarded?: number
          points_awarded?: number
          prize_label: string
          silver_tickets_awarded?: number
          user_id: string
          wheel: Database["public"]["Enums"]["wheel_type"]
        }
        Update: {
          created_at?: string
          gold_tickets_awarded?: number
          id?: string
          platinum_tickets_awarded?: number
          points_awarded?: number
          prize_label?: string
          silver_tickets_awarded?: number
          user_id?: string
          wheel?: Database["public"]["Enums"]["wheel_type"]
        }
        Relationships: []
      }
      winners_feed: {
        Row: {
          created_at: string
          display_name: string
          id: string
          prize_label: string
          wheel: Database["public"]["Enums"]["wheel_type"]
        }
        Insert: {
          created_at?: string
          display_name: string
          id?: string
          prize_label: string
          wheel: Database["public"]["Enums"]["wheel_type"]
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          prize_label?: string
          wheel?: Database["public"]["Enums"]["wheel_type"]
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      deduct_builder_points: {
        Args: {
          p_amount: number
        }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
      builder_mode: "chat" | "vision"
      topup_status: "pending" | "ai_verified" | "approved" | "rejected"
      wheel_type: "silver" | "gold" | "platinum"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
      builder_mode: ["chat", "vision"],
      topup_status: ["pending", "ai_verified", "approved", "rejected"],
      wheel_type: ["silver", "gold", "platinum"],
    },
  },
} as const
