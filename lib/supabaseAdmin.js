import { createClient } from '@supabase/supabase-js'

// Server only. Uses the Vercel Supabase integration's variables, falling back to .env.local names.
export const supabaseAdmin = createClient(
  process.env.Bad_Ass_Word_Site_SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.Bad_Ass_Word_Site_SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY
)
