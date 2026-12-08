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

const BASE = '/words-ending-with'

const getWords = cache((ending) => {
  let query = supabase.from('words').select(wordSelect())
  query = ending.length === 1 ? query.eq('ends_with', ending) : query.like('word', `%${ending}`)
  return fetchWords(applyBestWordOrder(query).limit(500))
})

export async function generateMetadata({ params }) {
  const { ending: raw } = await params
  const ending = lettersParam(raw, BASE, { max: 6 })
  const up = ending.toUpperCase()

  return {
    title: `Words Ending With ${up}`,
    description: `Find words that end with ${up} for Scrabble, Wordle, crosswords and other word games.`,
    alternates: { canonical: `${BASE}/${ending}` },
  }
}

export default async function Page({ params }) {
  const { ending: raw } = await params
  const ending = lettersParam(raw, BASE, { max: 6 })
  const up = ending.toUpperCase()

  const words = await getWords(ending)
  if (!words.length) notFound()

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: `Words Ending With ${up}`,
          description: `Find words ending with ${up} for word games and puzzles.`,
          url: `${SITE_URL}${BASE}/${ending}`,
        }}
      />
      <main className="page">
        <Breadcrumbs items={[{ label: `Words Ending With ${up}`, href: `${BASE}/${ending}` }]} />
        <h1>Words Ending With {up}</h1>
        <p>Find words that end with {up}.</p>

        <WordList words={words} />
        <SeoContent type="ends" value={ending} />
        <InternalLinks letters={ending} />
      </main>
    </>
  )
}
