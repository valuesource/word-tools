import { cache } from 'react'
import { notFound } from 'next/navigation'
import { wordSelect, applyBestWordOrder } from '@/lib/wordQueries'
import { fetchWords, lettersParam, SITE_URL } from '@/lib/wordPages'
import JsonLd from '@/components/JsonLd'
import Breadcrumbs from '@/components/Breadcrumbs'
import WordList from '@/components/WordList'
import InternalLinks from '@/components/InternalLinks'
import { supabase } from '@/lib/supabase'
import SeoContent from '@/components/SeoContent'

const BASE = '/words-starting-with'

const getWords = cache((prefix) => {
  let query = supabase.from('words').select(wordSelect())
  query = prefix.length === 1 ? query.eq('starts_with', prefix) : query.like('word', `${prefix}%`)
  return fetchWords(applyBestWordOrder(query).limit(300))
})

export async function generateMetadata({ params }) {
  const { letter } = await params
  const prefix = lettersParam(letter, BASE, { max: 5 })
  const up = prefix.toUpperCase()

  return {
    title: `Words Starting With ${up}`,
    description: `Find words that start with ${up} for Scrabble, Wordle, crosswords and other word games.`,
    alternates: { canonical: `${BASE}/${prefix}` },
  }
}

export default async function Page({ params }) {
  const { letter } = await params
  const prefix = lettersParam(letter, BASE, { max: 5 })
  const up = prefix.toUpperCase()

  const words = await getWords(prefix)
  if (!words.length) notFound()

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: `Words Starting With ${up}`,
          description: `Find words starting with ${up} for word games and puzzles.`,
          url: `${SITE_URL}${BASE}/${prefix}`,
        }}
      />
      <main className="page">
        <Breadcrumbs items={[{ label: `Words Starting With ${up}`, href: `${BASE}/${prefix}` }]} />
        <h1>Words Starting With {up}</h1>
        <p>Find words that begin with {up}.</p>

        <WordList words={words} />
        <SeoContent type="starts" value={prefix} />
        <InternalLinks letters={prefix} />
      </main>
    </>
  )
}
