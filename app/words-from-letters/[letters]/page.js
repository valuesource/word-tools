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

// Exact anagrams use every letter once: with the letter counts already capped
// by the query, any word as long as the input is one.
const exactAnagrams = (words, letters) => words.filter((w) => w.length === letters.length)

export async function generateMetadata({ params }) {
  const { letters: raw } = await params
  const letters = lettersParam(raw, BASE, { min: 2 })
  const up = letters.toUpperCase()
  const words = await getWords(letters)

  const anagrams = exactAnagrams(words, letters)

  return {
    title: `Unscramble ${up}: Anagrams and Words From Letters ${up}`,
    description: words.length
      ? `${up} unscrambles to ${anagrams.length} exact anagram${anagrams.length === 1 ? '' : 's'}${
          anagrams.length ? ` (${anagrams.slice(0, 4).map((w) => w.word.toUpperCase()).join(', ')})` : ''
        } and ${words.length === 500 ? '500+' : words.length} words in all, longest first.`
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
  const anagrams = exactAnagrams(words, letters)
  const shorter = words.filter((w) => w.length < letters.length)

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
          Unscramble <strong>{up}</strong>: exact anagrams that use all {letters.length} letters come first, then every
          shorter word you can make from some of them, longest first. Point values are standard Scrabble tile values,
          without bonus squares.
        </p>

        <h2>
          Exact anagrams of {up} ({anagrams.length})
        </h2>
        {anagrams.length ? (
          <WordList words={anagrams} />
        ) : (
          <p className="notice">No word uses all of these letters. The shorter words below use some of them.</p>
        )}

        <h2>
          Shorter words from {up} ({words.length === 500 ? `${shorter.length}+` : shorter.length})
        </h2>
        <WordList words={shorter} />

        <InternalLinks letters={letters} length={letters.length} />
      </main>
    </>
  )
}
