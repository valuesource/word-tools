import { cache } from 'react'
import { wordSelect, applyBestWordOrder } from '@/lib/wordQueries'
import { fetchWords, lettersParam, resultRobots, SITE_URL } from '@/lib/wordPages'
import JsonLd from '@/components/JsonLd'
import Breadcrumbs from '@/components/Breadcrumbs'
import WordList from '@/components/WordList'
import InternalLinks from '@/components/InternalLinks'
import { supabase } from '@/lib/supabase'
import SeoContent from '@/components/SeoContent'

const BASE = '/words-with-letters'

const getWords = cache((letters) => {
  let query = supabase.from('words').select(wordSelect())
  for (const char of new Set(letters)) query = query.like('word', `%${char}%`)
  return fetchWords(applyBestWordOrder(query).limit(500))
})

export async function generateMetadata({ params }) {
  const { letters: raw } = await params
  const letters = lettersParam(raw, BASE, { max: 10 })
  const up = letters.toUpperCase()
  const words = await getWords(letters)

  return {
    title: `Words With Letters ${up}`,
    description: `Find words that contain all of the letters ${up}, for Scrabble, Wordle, and word games.`,
    alternates: { canonical: `${BASE}/${letters}` },
    robots: resultRobots(words),
  }
}

export default async function Page({ params }) {
  const { letters: raw } = await params
  const letters = lettersParam(raw, BASE, { max: 10 })
  const up = letters.toUpperCase()
  const words = await getWords(letters)

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: `Words With Letters ${up}`,
          description: `Find words with the letters ${up} for word games and puzzles.`,
          url: `${SITE_URL}${BASE}/${letters}`,
        }}
      />
      <main className="page">
        <Breadcrumbs items={[{ label: `Words With Letters ${up}`, href: `${BASE}/${letters}` }]} />
        <h1>Words With Letters {up}</h1>

        <p>Words that contain every one of these letters, in any order: {up}</p>

        <WordList words={words} />
        <SeoContent type="letters" letters={letters} />
        <InternalLinks letters={letters} length={letters.length} />
      </main>
    </>
  )
}
