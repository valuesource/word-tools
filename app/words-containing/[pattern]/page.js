import { cache } from 'react'
import { notFound } from 'next/navigation'
import { wordSelect, applyBestWordOrder } from '@/lib/wordQueries'
import { fetchWords, lettersParam, SITE_URL } from '@/lib/wordPages'
import JsonLd from '@/components/JsonLd'
import Breadcrumbs from '@/components/Breadcrumbs'
import { supabase } from '@/lib/supabase'
import InternalLinks from '@/components/InternalLinks'
import SeoContent from '@/components/SeoContent'
import WordList from '@/components/WordList'

const BASE = '/words-containing'

const getWords = cache((pattern) =>
  fetchWords(applyBestWordOrder(supabase.from('words').select(wordSelect()).like('word', `%${pattern}%`)).limit(500))
)

export async function generateMetadata({ params }) {
  const { pattern: raw } = await params
  const pattern = lettersParam(raw, BASE, { max: 10 })
  const up = pattern.toUpperCase()

  return {
    title: `Words Containing ${up}`,
    description: `Find words that contain ${up} for Wordle, Scrabble, crossword puzzles, and word games.`,
    alternates: { canonical: `${BASE}/${pattern}` },
  }
}

export default async function Page({ params }) {
  const { pattern: raw } = await params
  const pattern = lettersParam(raw, BASE, { max: 10 })
  const up = pattern.toUpperCase()

  const words = await getWords(pattern)
  if (!words.length) notFound()

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: `Words Containing ${up}`,
          description: `Find words containing ${up} for word games and puzzles.`,
          url: `${SITE_URL}${BASE}/${pattern}`,
        }}
      />
      <main className="page">
        <Breadcrumbs items={[{ label: `Words Containing ${up}`, href: `${BASE}/${pattern}` }]} />
        <h1>Words Containing {up}</h1>

        <p>
          Browse words that contain the letters <strong>{up}</strong>.
        </p>

        <WordList words={words} />

        <SeoContent type="letters" letters={pattern} />

        <InternalLinks letters={pattern} />
      </main>
    </>
  )
}
