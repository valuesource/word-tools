// Supabase settings, accepting every variable name the Vercel <-> Supabase
// integration has used. Only public keys are read here; the service key is
// read separately in supabaseAdmin.js and never exposed to the browser.
// The Vercel Supabase integration on this project ("Bad_Ass_Word_Site") adds a
// prefix to every variable it sets, so those names are read first.
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_Bad_Ass_Word_Site_SUPABASE_URL ||
  process.env.Bad_Ass_Word_Site_SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.SUPABASE_URL ||
  ''

export const SUPABASE_PUBLIC_KEY =
  process.env.NEXT_PUBLIC_Bad_Ass_Word_Site_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_Bad_Ass_Word_Site_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  ''

// createClient() throws when given an empty URL, which would crash every page
// that imports it. Use a placeholder instead so queries fail with an error the
// page can handle (and the log says what is missing).
export const PLACEHOLDER_URL = 'https://supabase-not-configured.invalid'

export function warnIfMissing(name, ok) {
  if (!ok) {
    console.error(
      `[supabase] ${name} is not configured. Set NEXT_PUBLIC_SUPABASE_URL and ` +
        'NEXT_PUBLIC_SUPABASE_ANON_KEY (and SUPABASE_SERVICE_ROLE_KEY for the server) in Vercel, then redeploy.'
    )
  }
}
