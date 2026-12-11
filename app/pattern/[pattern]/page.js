import { cache } from 'react'
import { notFound, permanentRedirect } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import WordList from '@/components/WordList'
import InternalLinks from '@/components/InternalLinks'
import { wordSelect, applyBestWordOrder } from '@/lib/wordQueries'
import { fetchWords, resultRobots } from '@/lib/wordPages'

const BASE = '/pattern'

// Letters plus "*" or "_" for an unknown letter, e.g. "c*t" or "cr_ne".
function patternParam(raw) {
  let text = String(raw || '')
  try {
    text = decodeURIComponent(text)
  } catch {}
  const clean = text.toLowerCase().replace(/_/g, '*').replace(/[^a-z*]/g, '')
  if (clean.length < 2 || clean.length > 15 || !/[a-z]/.test(clean)) notFound()
  if (clean !== String(raw)) permanentRedirect(`${BASE}/${clean}`)
  return clean
}

const getWords = cache((pattern) =>
  fetchWords(
    applyBestWordOrder(supabase.from('words').select(wordSelect()).like('word', pattern.replace(/\*/g, '_'))).limit(200)
  )
)

export async function generateMetadata({ params }) {
  const { pattern: raw } = await params
  const pattern = patternParam(raw)
  const words = await getWords(pattern)

  return {
    title: `Words Matching ${pattern.toUpperCase()}`,
    description: `Find words matching the pattern ${pattern.toUpperCase()}, where * stands for any one letter.`,
    alternates: { canonical: `${BASE}/${pattern}` },
    robots: resultRobots(words),
  }
}

export default async function Page({ params }) {
  const { pattern: raw } = await params
  const pattern = patternParam(raw)
  const words = await getWords(pattern)

  return (
    <main className="page">
      <h1>Words Matching {pattern.toUpperCase()}</h1>

      <p>Words matching the pattern {pattern.toUpperCase()}. Each * stands for exactly one unknown letter.</p>

      <WordList words={words} />

      <InternalLinks />
    </main>
  )
}
