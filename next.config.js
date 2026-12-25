/** @type {import('next').NextConfig} */

// The browser bundle (the crossword) only sees NEXT_PUBLIC_* variables. If
// Vercel's Supabase integration provided other names, expose those public
// values under the names the code reads. The service key is never mapped.
const publicUrl =
  process.env.NEXT_PUBLIC_Bad_Ass_Word_Site_SUPABASE_URL ||
  process.env.Bad_Ass_Word_Site_SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.SUPABASE_URL
const publicKey =
  process.env.NEXT_PUBLIC_Bad_Ass_Word_Site_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_Bad_Ass_Word_Site_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  process.env.SUPABASE_PUBLISHABLE_KEY

const env = {}
if (publicUrl) env.NEXT_PUBLIC_SUPABASE_URL = publicUrl
if (publicKey) env.NEXT_PUBLIC_SUPABASE_ANON_KEY = publicKey

const nextConfig = {
  env,
  // The old "Unscramble X" pages showed a subset of "Words From Letters X".
  // One page per letter set now: the unscramble addresses move there for good
  // (permanent redirect), so Google sees one page instead of two near-copies.
  async redirects() {
    return [
      {
        source: '/unscramble/:letters',
        destination: '/words-from-letters/:letters',
        permanent: true,
      },
    ]
  },
  // Send other sites the referring origin only, never the full page address.
  // AdSense and analytics rely on it. Set explicitly so no default or later
  // change can turn it into no-referrer.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [{ key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }],
      },
    ]
  },
}

module.exports = nextConfig
