export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instanciate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.12 (cd3cf9e)"
  }
  public: {
    Tables: {
      city_coordinates: {
        Row: {
          city_name: string
          created_at: string | null
          id: string
          latitude: number
          longitude: number
          region: string
        }
        Insert: {
          city_name: string
          created_at?: string | null
          id?: string
          latitude: number
          longitude: number
          region: string
        }
        Update: {
          city_name?: string
          created_at?: string | null
          id?: string
          latitude?: number
          longitude?: number
          region?: string
        }
        Relationships: []
      }
      companies: {
        Row: {
          address: string | null
          created_at: string | null
          email: string | null
          id: string
          name: string
          phone: string | null
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          name: string
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          name?: string
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      deliveries: {
        Row: {
          current_location: unknown | null
          id: string
          notes: string | null
          order_id: string
          status: string | null
          timestamp: string | null
        }
        Insert: {
          current_location?: unknown | null
          id?: string
          notes?: string | null
          order_id: string
          status?: string | null
          timestamp?: string | null
        }
        Update: {
          current_location?: unknown | null
          id?: string
          notes?: string | null
          order_id?: string
          status?: string | null
          timestamp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "deliveries_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      distance_cache: {
        Row: {
          calculated_at: string | null
          destination_city: string
          distance_km: number
          id: string
          origin_city: string
          road_factor: number
          straight_line_distance: number
        }
        Insert: {
          calculated_at?: string | null
          destination_city: string
          distance_km: number
          id?: string
          origin_city: string
          road_factor: number
          straight_line_distance: number
        }
        Update: {
          calculated_at?: string | null
          destination_city?: string
          distance_km?: number
          id?: string
          origin_city?: string
          road_factor?: number
          straight_line_distance?: number
        }
        Relationships: []
      }
      distance_calculation_logs: {
        Row: {
          cache_hit: boolean | null
          calculation_time_ms: number | null
          created_at: string | null
          destination_city: string
          distance_km: number
          error_message: string | null
          id: string
          origin_city: string
        }
        Insert: {
          cache_hit?: boolean | null
          calculation_time_ms?: number | null
          created_at?: string | null
          destination_city: string
          distance_km: number
          error_message?: string | null
          id?: string
          origin_city: string
        }
        Update: {
          cache_hit?: boolean | null
          calculation_time_ms?: number | null
          created_at?: string | null
          destination_city?: string
          distance_km?: number
          error_message?: string | null
          id?: string
          origin_city?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          client_id: string
          company_id: string | null
          created_at: string | null
          delivery_address: string
          delivery_date: string | null
          delivery_location: unknown | null
          description: string | null
          driver_id: string | null
          estimated_delivery: string | null
          id: string
          pickup_address: string
          pickup_date: string | null
          pickup_location: unknown | null
          price: number | null
          status: Database["public"]["Enums"]["order_status"]
          updated_at: string | null
          vehicle_id: string | null
          ville_depart: string | null
          ville_destination: string | null
          weight_kg: number | null
        }
        Insert: {
          client_id: string
          company_id?: string | null
          created_at?: string | null
          delivery_address: string
          delivery_date?: string | null
          delivery_location?: unknown | null
          description?: string | null
          driver_id?: string | null
          estimated_delivery?: string | null
          id?: string
          pickup_address: string
          pickup_date?: string | null
          pickup_location?: unknown | null
          price?: number | null
          status?: Database["public"]["Enums"]["order_status"]
          updated_at?: string | null
          vehicle_id?: string | null
          ville_depart?: string | null
          ville_destination?: string | null
          weight_kg?: number | null
        }
        Update: {
          client_id?: string
          company_id?: string | null
          created_at?: string | null
          delivery_address?: string
          delivery_date?: string | null
          delivery_location?: unknown | null
          description?: string | null
          driver_id?: string | null
          estimated_delivery?: string | null
          id?: string
          pickup_address?: string
          pickup_date?: string | null
          pickup_location?: unknown | null
          price?: number | null
          status?: Database["public"]["Enums"]["order_status"]
          updated_at?: string | null
          vehicle_id?: string | null
          ville_depart?: string | null
          ville_destination?: string | null
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          account_status: string | null
          company_id: string | null
          created_at: string | null
          email: string
          full_name: string
          id: string
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          statut_disponibilite: string | null
          updated_at: string | null
          ville_actuelle: string | null
        }
        Insert: {
          account_status?: string | null
          company_id?: string | null
          created_at?: string | null
          email: string
          full_name: string
          id: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          statut_disponibilite?: string | null
          updated_at?: string | null
          ville_actuelle?: string | null
        }
        Update: {
          account_status?: string | null
          company_id?: string | null
          created_at?: string | null
          email?: string
          full_name?: string
          id?: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          statut_disponibilite?: string | null
          updated_at?: string | null
          ville_actuelle?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_profiles_company"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      user_activity_logs: {
        Row: {
          action_type: string
          created_at: string | null
          details: Json | null
          id: string
          ip_address: unknown | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action_type: string
          created_at?: string | null
          details?: Json | null
          id?: string
          ip_address?: unknown | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action_type?: string
          created_at?: string | null
          details?: Json | null
          id?: string
          ip_address?: unknown | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_activity_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_locations: {
        Row: {
          created_at: string | null
          heading: number | null
          id: string
          latitude: number
          longitude: number
          speed_kmh: number | null
          timestamp: string | null
          vehicle_id: string | null
        }
        Insert: {
          created_at?: string | null
          heading?: number | null
          id?: string
          latitude: number
          longitude: number
          speed_kmh?: number | null
          timestamp?: string | null
          vehicle_id?: string | null
        }
        Update: {
          created_at?: string | null
          heading?: number | null
          id?: string
          latitude?: number
          longitude?: number
          speed_kmh?: number | null
          timestamp?: string | null
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_locations_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicles: {
        Row: {
          brand: string
          capacity_kg: number | null
          created_at: string | null
          current_location: unknown | null
          driver_id: string | null
          id: string
          last_maintenance_date: string | null
          mileage: number | null
          model: string
          next_maintenance_date: string | null
          plate_number: string
          status: Database["public"]["Enums"]["vehicle_status"] | null
          updated_at: string | null
          year: number | null
        }
        Insert: {
          brand: string
          capacity_kg?: number | null
          created_at?: string | null
          current_location?: unknown | null
          driver_id?: string | null
          id?: string
          last_maintenance_date?: string | null
          mileage?: number | null
          model: string
          next_maintenance_date?: string | null
          plate_number: string
          status?: Database["public"]["Enums"]["vehicle_status"] | null
          updated_at?: string | null
          year?: number | null
        }
        Update: {
          brand?: string
          capacity_kg?: number | null
          created_at?: string | null
          current_location?: unknown | null
          driver_id?: string | null
          id?: string
          last_maintenance_date?: string | null
          mileage?: number | null
          model?: string
          next_maintenance_date?: string | null
          plate_number?: string
          status?: Database["public"]["Enums"]["vehicle_status"] | null
          updated_at?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicles_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      distance_calculation_dashboard: {
        Row: {
          avg_calculation_time_ms: number | null
          cache_hit_rate: number | null
          cache_hits: number | null
          errors: number | null
          hour_bucket: string | null
          total_calculations: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      cleanup_distance_cache: {
        Args: { days_to_keep?: number }
        Returns: number
      }
      get_cached_distance: {
        Args: { origin_city: string; destination_city: string }
        Returns: {
          distance_km: number
          straight_line_distance: number
          road_factor: number
          cache_hit: boolean
        }[]
      }
      get_current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["user_role"]
      }
      is_user_locked: {
        Args: { user_uuid: string }
        Returns: boolean
      }
      process_orders_batch_with_cursor: {
        Args: { batch_size?: number; max_processing_time_minutes?: number }
        Returns: undefined
      }
    }
    Enums: {
      order_status:
        | "pending"
        | "confirmed"
        | "in_transit"
        | "delivered"
        | "cancelled"
        | "en_attente"
        | "transite"
        | "livree"
      user_role: "client" | "driver" | "admin" | "super_admin" | "chauffeur"
      vehicle_status: "available" | "in_use" | "maintenance" | "out_of_service"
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
      order_status: [
        "pending",
        "confirmed",
        "in_transit",
        "delivered",
        "cancelled",
        "en_attente",
        "transite",
        "livree",
      ],
      user_role: ["client", "driver", "admin", "super_admin", "chauffeur"],
      vehicle_status: ["available", "in_use", "maintenance", "out_of_service"],
    },
  },
} as const
