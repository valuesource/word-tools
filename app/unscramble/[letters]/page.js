import { cache } from 'react'
import { supabase } from '@/lib/supabase'
import { fetchWords, lettersParam, resultRobots, SITE_URL } from '@/lib/wordPages'
import WordList from '@/components/WordList'
import InternalLinks from '@/components/InternalLinks'
import JsonLd from '@/components/JsonLd'

const BASE = '/unscramble'

const sortLetters = (value) => value.split('').sort().join('')

const getWords = cache((letters) =>
  fetchWords(
    supabase
      .from('words')
      .select('word, scrabble_score, frequency, length')
      .eq('sorted', sortLetters(letters))
      .order('frequency', { ascending: false })
      .order('scrabble_score', { ascending: false })
      .order('word')
  )
)

export async function generateMetadata({ params }) {
  const { letters: raw } = await params
  const letters = lettersParam(raw, BASE, { min: 2 })
  const up = letters.toUpperCase()
  const words = await getWords(letters)

  return {
    title: `Unscramble ${up}`,
    description: words.length
      ? `${up} unscrambles to ${words.length} word${words.length === 1 ? '' : 's'}: ${words
          .slice(0, 5)
          .map((w) => w.word.toUpperCase())
          .join(', ')}.`
      : `No exact anagrams found for the letters ${up}.`,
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
          name: `Unscramble ${up}`,
          description: `Find anagrams and words made from the letters ${up}.`,
          url: `${SITE_URL}${BASE}/${letters}`,
        }}
      />

      <main className="page">
        <h1>Unscramble {up}</h1>

        <p>
          Exact anagrams that use every one of these letters: <strong>{up}</strong>. To also see shorter words, try{' '}
          <a href={`/words-from-letters/${letters}`}>words made from {up}</a>.
        </p>

        <WordList words={words} />

        <InternalLinks letters={letters} length={letters.length} />
      </main>
    </>
  )
}
