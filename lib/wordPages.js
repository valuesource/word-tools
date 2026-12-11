import { notFound, permanentRedirect } from 'next/navigation'

export const SITE_URL = 'https://wordunscramblr.net'

// Letters only, lower case. Anything else in a URL (%, _, digits) is dropped so
// it can never act as a database wildcard.
export function onlyLetters(value) {
  let text = String(value || '')
  try {
    text = decodeURIComponent(text)
  } catch {
    // malformed escape such as a lone "%": just strip it below
  }
  return text
    .toLowerCase()
    .replace(/[^a-z]/g, '')
}

// Read a letters-only URL segment. Redirects messy URLs (UPPER case, spaces,
// symbols) to their clean form so Google sees one address per page, and
// returns 404 for empty or over-long input. `query` (e.g. "?page=2") is kept on
// the redirect so paginated lists land on the same page.
export function lettersParam(raw, basePath, { min = 1, max = 15, query = '' } = {}) {
  const clean = onlyLetters(raw)
  if (clean.length < min || clean.length > max) notFound()
  if (clean !== String(raw)) permanentRedirect(`${basePath}/${clean}${query}`)
  return clean
}

// Run a Supabase query. A database failure throws, so visitors get the error
// page and Google gets a 500 (it retries later) instead of an empty page.
export async function fetchWords(query) {
  const { data, error } = await query
  if (error) throw new Error(`Word lookup failed: ${error.message}`)
  return data || []
}

// Search-style result pages are only worth indexing when they found words.
export function resultRobots(words) {
  return words.length ? undefined : { index: false, follow: true }
}
