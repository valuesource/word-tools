import { createClient } from '@supabase/supabase-js'

// The Vercel Supabase integration ("Bad_Ass_Word_Site") provides these on Vercel;
// the plain names are the fallback for local .env.local.
const supabaseUrl =
  process.env.NEXT_PUBLIC_Bad_Ass_Word_Site_SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey =
  process.env.NEXT_PUBLIC_Bad_Ass_Word_Site_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)
