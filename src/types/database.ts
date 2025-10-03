export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      products: {
        Row: {
          id: string
          sku: string
          name: string
          category: string | null
          brand: string | null
          unit: string
          price: number
          cost_avg: number
          stock: number
          min_stock: number
          image_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          sku: string
          name: string
          category?: string | null
          brand?: string | null
          unit?: string
          price?: number
          cost_avg?: number
          stock?: number
          min_stock?: number
          image_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          sku?: string
          name?: string
          category?: string | null
          brand?: string | null
          unit?: string
          price?: number
          cost_avg?: number
          stock?: number
          min_stock?: number
          image_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      customers: {
        Row: {
          id: string
          name: string
          document: string | null
          email: string | null
          phone: string | null
          address: Json | null
          credit_limit: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          document?: string | null
          email?: string | null
          phone?: string | null
          address?: Json | null
          credit_limit?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          document?: string | null
          email?: string | null
          phone?: string | null
          address?: Json | null
          credit_limit?: number
          created_at?: string
          updated_at?: string
        }
      }
      suppliers: {
        Row: {
          id: string
          name: string
          document: string | null
          email: string | null
          phone: string | null
          address: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          document?: string | null
          email?: string | null
          phone?: string | null
          address?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          document?: string | null
          email?: string | null
          phone?: string | null
          address?: Json | null
          created_at?: string
          updated_at?: string
        }
      }
      stock_moves: {
        Row: {
          id: string
          product_id: string
          kind: 'in' | 'out' | 'adjust'
          quantity: number
          unit_cost: number | null
          reference: string | null
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          product_id: string
          kind: 'in' | 'out' | 'adjust'
          quantity: number
          unit_cost?: number | null
          reference?: string | null
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          kind?: 'in' | 'out' | 'adjust'
          quantity?: number
          unit_cost?: number | null
          reference?: string | null
          notes?: string | null
          created_at?: string
        }
      }
      ar_invoices: {
        Row: {
          id: string
          customer_id: string
          invoice_number: string
          issue_date: string
          due_date: string
          status: 'open' | 'paid' | 'canceled'
          total_amount: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          customer_id: string
          invoice_number: string
          issue_date: string
          due_date: string
          status?: 'open' | 'paid' | 'canceled'
          total_amount?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          customer_id?: string
          invoice_number?: string
          issue_date?: string
          due_date?: string
          status?: 'open' | 'paid' | 'canceled'
          total_amount?: number
          created_at?: string
          updated_at?: string
        }
      }
      ar_invoice_items: {
        Row: {
          id: string
          invoice_id: string
          product_id: string
          quantity: number
          unit_price: number
          total_price: number
        }
        Insert: {
          id?: string
          invoice_id: string
          product_id: string
          quantity: number
          unit_price: number
        }
        Update: {
          id?: string
          invoice_id?: string
          product_id?: string
          quantity?: number
          unit_price?: number
        }
      }
      ap_bills: {
        Row: {
          id: string
          supplier_id: string
          bill_number: string | null
          issue_date: string
          due_date: string
          status: 'open' | 'paid' | 'canceled'
          total_amount: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          supplier_id: string
          bill_number?: string | null
          issue_date: string
          due_date: string
          status?: 'open' | 'paid' | 'canceled'
          total_amount?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          supplier_id?: string
          bill_number?: string | null
          issue_date?: string
          due_date?: string
          status?: 'open' | 'paid' | 'canceled'
          total_amount?: number
          created_at?: string
          updated_at?: string
        }
      }
      ap_bill_items: {
        Row: {
          id: string
          bill_id: string
          product_id: string
          quantity: number
          unit_cost: number
          total_cost: number
        }
        Insert: {
          id?: string
          bill_id: string
          product_id: string
          quantity: number
          unit_cost: number
        }
        Update: {
          id?: string
          bill_id?: string
          product_id?: string
          quantity?: number
          unit_cost?: number
        }
      }
      ar_receipts: {
        Row: {
          id: string
          invoice_id: string
          amount: number
          receipt_date: string
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          invoice_id: string
          amount: number
          receipt_date: string
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          invoice_id?: string
          amount?: number
          receipt_date?: string
          notes?: string | null
          created_at?: string
        }
      }
      ap_payments: {
        Row: {
          id: string
          bill_id: string
          amount: number
          payment_date: string
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          bill_id: string
          amount: number
          payment_date: string
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          bill_id?: string
          amount?: number
          payment_date?: string
          notes?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      products_view: {
        Row: {
          id: string
          sku: string
          name: string
          category: string | null
          brand: string | null
          unit: string
          price: number
          cost_avg: number
          stock: number
          min_stock: number
          image_url: string | null
          created_at: string
          updated_at: string
          is_low_stock: boolean
          moves_count: number
        }
      }
      ar_invoices_view: {
        Row: {
          id: string
          customer_id: string
          invoice_number: string
          issue_date: string
          due_date: string
          status: 'open' | 'paid' | 'canceled'
          total_amount: number
          created_at: string
          updated_at: string
          customer_name: string | null
          customer_document: string | null
          paid_amount: number
          balance: number
        }
      }
      ap_bills_view: {
        Row: {
          id: string
          supplier_id: string
          bill_number: string | null
          issue_date: string
          due_date: string
          status: 'open' | 'paid' | 'canceled'
          total_amount: number
          created_at: string
          updated_at: string
          supplier_name: string | null
          supplier_document: string | null
          paid_amount: number
          balance: number
        }
      }
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}