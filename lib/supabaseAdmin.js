import { createClient } from '@supabase/supabase-js'
import { SUPABASE_URL, PLACEHOLDER_URL, warnIfMissing } from './supabaseEnv'

// Server only: bypasses row level security. Never import from a client component.
const SERVICE_KEY =
  process.env.Bad_Ass_Word_Site_SUPABASE_SERVICE_ROLE_KEY ||
  process.env.Bad_Ass_Word_Site_SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || ''

warnIfMissing('Admin client', SUPABASE_URL && SERVICE_KEY)

export const supabaseAdmin = createClient(SUPABASE_URL || PLACEHOLDER_URL, SERVICE_KEY || 'missing-key', {
  auth: { persistSession: false, autoRefreshToken: false },
})
