export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          city: string;
          job: string;
          bio: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          city: string;
          job: string;
          bio: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          city?: string;
          job?: string;
          bio?: string;
          updated_at?: string;
        };
      };
      wishes: {
        Row: {
          id: string;
          creator_id: string | null;
          content: string;
          wish_code: string;
          status: "active" | "hidden" | "deleted";
          report_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          creator_id?: string | null;
          content: string;
          wish_code: string;
          status?: "active" | "hidden" | "deleted";
          report_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          content?: string;
          status?: "active" | "hidden" | "deleted";
          report_count?: number;
          updated_at?: string;
        };
      };
      pocket_items: {
        Row: {
          id: string;
          user_id: string;
          wish_id: string;
          bucket: "soon" | "later" | "done";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          wish_id: string;
          bucket?: "soon" | "later" | "done";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          bucket?: "soon" | "later" | "done";
          updated_at?: string;
        };
      };
      completion_entries: {
        Row: {
          id: string;
          user_id: string;
          wish_id: string;
          rating: number;
          note: string | null;
          completed_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          wish_id: string;
          rating: number;
          note?: string | null;
          completed_at: string;
          created_at?: string;
        };
        Update: {
          rating?: number;
          note?: string | null;
          completed_at?: string;
        };
      };
      reports: {
        Row: {
          id: string;
          reporter_id: string | null;
          target_id: string;
          reason: "ad" | "contact" | "illegal" | "harassment" | "spam";
          created_at: string;
        };
        Insert: {
          id?: string;
          reporter_id?: string | null;
          target_id: string;
          reason: "ad" | "contact" | "illegal" | "harassment" | "spam";
          created_at?: string;
        };
        Update: never;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
