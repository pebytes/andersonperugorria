import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Cliente Supabase.
 * Crie um projeto em supabase.com, copie a URL e a chave anônima (anon key)
 * e coloque em um arquivo `.env` local (ver `.env.example`).
 *
 * A tabela `contatos` é criada pela migration `supabase/migration.sql`.
 */
const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY as
  | string
  | undefined

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null

export const SUPABASE_CONFIGURED = supabase !== null
