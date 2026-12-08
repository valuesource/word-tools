import { createClient } from '@supabase/supabase-js'
import { SUPABASE_URL, SUPABASE_PUBLIC_KEY, PLACEHOLDER_URL, warnIfMissing } from './supabaseEnv'

warnIfMissing('Public client', SUPABASE_URL && SUPABASE_PUBLIC_KEY)

export const supabase = createClient(SUPABASE_URL || PLACEHOLDER_URL, SUPABASE_PUBLIC_KEY || 'missing-key', {
  auth: { persistSession: false },
})
