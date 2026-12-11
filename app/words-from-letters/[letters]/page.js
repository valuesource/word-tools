import { cache } from 'react'
import { supabase } from '@/lib/supabase'
import { fetchWords, lettersParam, resultRobots, SITE_URL } from '@/lib/wordPages'
import WordList from '@/components/WordList'
import InternalLinks from '@/components/InternalLinks'
import JsonLd from '@/components/JsonLd'

const BASE = '/words-from-letters'
const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('')

const getWords = cache((letters) => {
  const counts = Object.fromEntries(alphabet.map((l) => [l, 0]))
  for (const l of letters) counts[l] += 1

  let query = supabase
    .from('words')
    .select('word, scrabble_score, frequency, length')
    .lte('length', letters.length)
  for (const l of alphabet) query = query.lte(`${l}_count`, counts[l])

  return fetchWords(
    query
      .order('length', { ascending: false })
      .order('frequency', { ascending: false })
      .order('scrabble_score', { ascending: false })
      .limit(500)
  )
})

export async function generateMetadata({ params }) {
  const { letters: raw } = await params
  const letters = lettersParam(raw, BASE, { min: 2 })
  const up = letters.toUpperCase()
  const words = await getWords(letters)

  return {
    title: `Words From Letters ${up}`,
    description: words.length
      ? `${words.length === 500 ? '500+' : words.length} words can be made from ${up}, longest first.`
      : `No words can be made from the letters ${up}.`,
    alternates: { canonical: `${BASE}/${letters}` },
    robots: resultRobots(words),
  }
}

export default async function Page({ params }) {
  const { letters: raw } = await params
  const letters = lettersParam(raw, BASE, { min: 2 })
  const up = letters.toUpperCase()
  const words = await getWords(letters)

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: `Words From Letters ${up}`,
          description: `Find words that can be made from the letters ${up}.`,
          url: `${SITE_URL}${BASE}/${letters}`,
        }}
      />

      <main className="page">
        <h1>Words From Letters {up}</h1>

        <p>
          Words you can make using some or all of these letters: <strong>{up}</strong>
        </p>

        <WordList words={words} />

        <InternalLinks letters={letters} length={letters.length} />
      </main>
    </>
  )
}
