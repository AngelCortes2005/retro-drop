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
            users: {
                Row: {
                    id: string
                    role: 'admin' | 'tienda'
                    full_name: string | null
                    phone: string | null
                    created_at: string
                }
                Insert: {
                    id: string
                    role?: 'admin' | 'tienda'
                    full_name?: string | null
                    phone?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    role?: 'admin' | 'tienda'
                    full_name?: string | null
                    phone?: string | null
                    created_at?: string
                }
                Relationships: []
            }
            stores: {
                Row: {
                    id: string
                    user_id: string
                    name: string
                    slug: string
                    description: string | null
                    instagram: string | null
                    whatsapp: string
                    logo_url: string | null
                    city: string | null
                    plan: 'free' | 'premium'
                    status: 'pending' | 'approved' | 'suspended'
                    created_at: string
                    approved_at: string | null
                }
                Insert: {
                    id?: string
                    user_id: string
                    name: string
                    slug: string
                    description?: string | null
                    instagram?: string | null
                    whatsapp: string
                    logo_url?: string | null
                    city?: string | null
                    plan?: 'free' | 'premium'
                    status?: 'pending' | 'approved' | 'suspended'
                    created_at?: string
                    approved_at?: string | null
                }
                Update: {
                    id?: string
                    user_id?: string
                    name?: string
                    slug?: string
                    description?: string | null
                    instagram?: string | null
                    whatsapp?: string
                    logo_url?: string | null
                    city?: string | null
                    plan?: 'free' | 'premium'
                    status?: 'pending' | 'approved' | 'suspended'
                    created_at?: string
                    approved_at?: string | null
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
            drops: {
                Row: {
                    id: string
                    store_id: string
                    title: string
                    slug: string
                    description: string | null
                    cover_url: string | null
                    status: 'draft' | 'scheduled' | 'active' | 'finished'
                    scheduled_at: string | null
                    expires_at: string | null
                    featured_until: string | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    store_id: string
                    title: string
                    slug: string
                    description?: string | null
                    cover_url?: string | null
                    status?: 'draft' | 'scheduled' | 'active' | 'finished'
                    scheduled_at?: string | null
                    expires_at?: string | null
                    featured_until?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    store_id?: string
                    title?: string
                    slug?: string
                    description?: string | null
                    cover_url?: string | null
                    status?: 'draft' | 'scheduled' | 'active' | 'finished'
                    scheduled_at?: string | null
                    expires_at?: string | null
                    featured_until?: string | null
                    created_at?: string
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
                    id: string
                    drop_id: string
                    name: string
                    description: string | null
                    price: number
                    size: string | null
                    brand: string | null
                    condition: 'excellent' | 'good' | 'fair' | null
                    image_urls: string[]
                    status: 'available' | 'sold'
                    created_at: string
                }
                Insert: {
                    id?: string
                    drop_id: string
                    name: string
                    description?: string | null
                    price: number
                    size?: string | null
                    brand?: string | null
                    condition?: 'excellent' | 'good' | 'fair' | null
                    image_urls?: string[]
                    status?: 'available' | 'sold'
                    created_at?: string
                }
                Update: {
                    id?: string
                    drop_id?: string
                    name?: string
                    description?: string | null
                    price?: number
                    size?: string | null
                    brand?: string | null
                    condition?: 'excellent' | 'good' | 'fair' | null
                    image_urls?: string[]
                    status?: 'available' | 'sold'
                    created_at?: string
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
            whatsapp_clicks: {
                Row: {
                    id: string
                    product_id: string | null
                    drop_id: string | null
                    store_id: string | null
                    clicked_at: string
                    user_agent: string | null
                    referrer: string | null
                }
                Insert: {
                    id?: string
                    product_id?: string | null
                    drop_id?: string | null
                    store_id?: string | null
                    clicked_at?: string
                    user_agent?: string | null
                    referrer?: string | null
                }
                Update: {
                    id?: string
                    product_id?: string | null
                    drop_id?: string | null
                    store_id?: string | null
                    clicked_at?: string
                    user_agent?: string | null
                    referrer?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "whatsapp_clicks_product_id_fkey"
                        columns: ["product_id"]
                        isOneToOne: false
                        referencedRelation: "products"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "whatsapp_clicks_drop_id_fkey"
                        columns: ["drop_id"]
                        isOneToOne: false
                        referencedRelation: "drops"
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
            store_subscriptions: {
                Row: {
                    id: string
                    store_id: string
                    plan: 'free' | 'premium'
                    started_at: string
                    expires_at: string | null
                    notes: string | null
                    created_by: string | null
                }
                Insert: {
                    id?: string
                    store_id: string
                    plan: 'free' | 'premium'
                    started_at?: string
                    expires_at?: string | null
                    notes?: string | null
                    created_by?: string | null
                }
                Update: {
                    id?: string
                    store_id?: string
                    plan?: 'free' | 'premium'
                    started_at?: string
                    expires_at?: string | null
                    notes?: string | null
                    created_by?: string | null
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
            admin_logs: {
                Row: {
                    id: string
                    admin_id: string
                    action: string
                    target_type: string | null
                    target_id: string | null
                    metadata: Json | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    admin_id: string
                    action: string
                    target_type?: string | null
                    target_id?: string | null
                    metadata?: Json | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    admin_id?: string
                    action?: string
                    target_type?: string | null
                    target_id?: string | null
                    metadata?: Json | null
                    created_at?: string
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

// Helper types used in the codebase
export type Tables<T extends keyof Database['public']['Tables']> =
    Database['public']['Tables'][T]['Row']

export type TablesInsert<T extends keyof Database['public']['Tables']> =
    Database['public']['Tables'][T]['Insert']

export type TablesUpdate<T extends keyof Database['public']['Tables']> =
    Database['public']['Tables'][T]['Update']
