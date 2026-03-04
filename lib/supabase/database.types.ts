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
            admin_logs: {
                Row: {
                    action: string
                    admin_id: string
                    created_at: string
                    id: string
                    metadata: Json | null
                    target_id: string | null
                    target_type: string | null
                }
                Insert: {
                    action: string
                    admin_id: string
                    created_at?: string
                    id?: string
                    metadata?: Json | null
                    target_id?: string | null
                    target_type?: string | null
                }
                Update: {
                    action?: string
                    admin_id?: string
                    created_at?: string
                    id?: string
                    metadata?: Json | null
                    target_id?: string | null
                    target_type?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "admin_logs_admin_id_fkey"
                        columns: ["admin_id"]
                        isOneToOne: false
                        referencedRelation: "users"
                        referencedColumns: ["id"]
                    }
                ]
            }
            drops: {
                Row: {
                    cover_url: string | null
                    created_at: string
                    description: string | null
                    expires_at: string | null
                    featured_until: string | null
                    id: string
                    scheduled_at: string | null
                    slug: string
                    status: "draft" | "scheduled" | "active" | "finished"
                    store_id: string
                    title: string
                }
                Insert: {
                    cover_url?: string | null
                    created_at?: string
                    description?: string | null
                    expires_at?: string | null
                    featured_until?: string | null
                    id?: string
                    scheduled_at?: string | null
                    slug: string
                    status?: "draft" | "scheduled" | "active" | "finished"
                    store_id: string
                    title: string
                }
                Update: {
                    cover_url?: string | null
                    created_at?: string
                    description?: string | null
                    expires_at?: string | null
                    featured_until?: string | null
                    id?: string
                    scheduled_at?: string | null
                    slug?: string
                    status?: "draft" | "scheduled" | "active" | "finished"
                    store_id?: string
                    title?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "drops_store_id_fkey"
                        columns: ["store_id"]
                        isOneToOne: false
                        referencedRelation: "stores"
                        referencedColumns: ["id"]
                    }
                ]
            }
            products: {
                Row: {
                    brand: string | null
                    condition: "excellent" | "good" | "fair" | null
                    created_at: string
                    description: string | null
                    drop_id: string
                    id: string
                    image_urls: string[]
                    name: string
                    price: number
                    size: string | null
                    status: "available" | "sold"
                }
                Insert: {
                    brand?: string | null
                    condition?: "excellent" | "good" | "fair" | null
                    created_at?: string
                    description?: string | null
                    drop_id: string
                    id?: string
                    image_urls?: string[]
                    name: string
                    price: number
                    size?: string | null
                    status?: "available" | "sold"
                }
                Update: {
                    brand?: string | null
                    condition?: "excellent" | "good" | "fair" | null
                    created_at?: string
                    description?: string | null
                    drop_id?: string
                    id?: string
                    image_urls?: string[]
                    name?: string
                    price?: number
                    size?: string | null
                    status?: "available" | "sold"
                }
                Relationships: [
                    {
                        foreignKeyName: "products_drop_id_fkey"
                        columns: ["drop_id"]
                        isOneToOne: false
                        referencedRelation: "drops"
                        referencedColumns: ["id"]
                    }
                ]
            }
            store_subscriptions: {
                Row: {
                    created_by: string | null
                    expires_at: string | null
                    id: string
                    notes: string | null
                    plan: "free" | "premium"
                    started_at: string
                    store_id: string
                }
                Insert: {
                    created_by?: string | null
                    expires_at?: string | null
                    id?: string
                    notes?: string | null
                    plan: "free" | "premium"
                    started_at?: string
                    store_id: string
                }
                Update: {
                    created_by?: string | null
                    expires_at?: string | null
                    id?: string
                    notes?: string | null
                    plan?: "free" | "premium"
                    started_at?: string
                    store_id?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "store_subscriptions_store_id_fkey"
                        columns: ["store_id"]
                        isOneToOne: false
                        referencedRelation: "stores"
                        referencedColumns: ["id"]
                    }
                ]
            }
            stores: {
                Row: {
                    approved_at: string | null
                    city: string | null
                    created_at: string
                    description: string | null
                    id: string
                    instagram: string | null
                    logo_url: string | null
                    name: string
                    plan: "free" | "premium"
                    slug: string
                    status: "pending" | "approved" | "suspended"
                    user_id: string
                    whatsapp: string
                }
                Insert: {
                    approved_at?: string | null
                    city?: string | null
                    created_at?: string
                    description?: string | null
                    id?: string
                    instagram?: string | null
                    logo_url?: string | null
                    name: string
                    plan?: "free" | "premium"
                    slug: string
                    status?: "pending" | "approved" | "suspended"
                    user_id: string
                    whatsapp: string
                }
                Update: {
                    approved_at?: string | null
                    city?: string | null
                    created_at?: string
                    description?: string | null
                    id?: string
                    instagram?: string | null
                    logo_url?: string | null
                    name?: string
                    plan?: "free" | "premium"
                    slug?: string
                    status?: "pending" | "approved" | "suspended"
                    user_id?: string
                    whatsapp?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "stores_user_id_fkey"
                        columns: ["user_id"]
                        isOneToOne: false
                        referencedRelation: "users"
                        referencedColumns: ["id"]
                    }
                ]
            }
            users: {
                Row: {
                    created_at: string
                    full_name: string | null
                    id: string
                    phone: string | null
                    role: "admin" | "tienda"
                }
                Insert: {
                    created_at?: string
                    full_name?: string | null
                    id: string
                    phone?: string | null
                    role?: "admin" | "tienda"
                }
                Update: {
                    created_at?: string
                    full_name?: string | null
                    id?: string
                    phone?: string | null
                    role?: "admin" | "tienda"
                }
                Relationships: []
            }
            whatsapp_clicks: {
                Row: {
                    clicked_at: string
                    drop_id: string | null
                    id: string
                    product_id: string | null
                    referrer: string | null
                    store_id: string | null
                    user_agent: string | null
                }
                Insert: {
                    clicked_at?: string
                    drop_id?: string | null
                    id?: string
                    product_id?: string | null
                    referrer?: string | null
                    store_id?: string | null
                    user_agent?: string | null
                }
                Update: {
                    clicked_at?: string
                    drop_id?: string | null
                    id?: string
                    product_id?: string | null
                    referrer?: string | null
                    store_id?: string | null
                    user_agent?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "whatsapp_clicks_drop_id_fkey"
                        columns: ["drop_id"]
                        isOneToOne: false
                        referencedRelation: "drops"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "whatsapp_clicks_product_id_fkey"
                        columns: ["product_id"]
                        isOneToOne: false
                        referencedRelation: "products"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "whatsapp_clicks_store_id_fkey"
                        columns: ["store_id"]
                        isOneToOne: false
                        referencedRelation: "stores"
                        referencedColumns: ["id"]
                    }
                ]
            }
        }
        Views: {
            [_ in never]: never
        }
        Functions: {
            get_store_stats: {
                Args: { p_store_id: string }
                Returns: Json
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
