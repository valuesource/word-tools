import { cache } from 'react'
import { notFound } from 'next/navigation'
import { wordSelect, applyBestWordOrder } from '@/lib/wordQueries'
import { fetchWords, SITE_URL } from '@/lib/wordPages'
import JsonLd from '@/components/JsonLd'
import Breadcrumbs from '@/components/Breadcrumbs'
import { supabase } from '@/lib/supabase'
import InternalLinks from '@/components/InternalLinks'
import SeoContent from '@/components/SeoContent'
import WordList from '@/components/WordList'

function lengthFromSlug(slug) {
  const match = /^(\d{1,2})-letter-words$/.exec(slug || '')
  const length = match ? Number(match[1]) : 0
  return length >= 2 && length <= 15 ? length : 0
}

const getWords = cache((length) =>
  fetchWords(applyBestWordOrder(supabase.from('words').select(wordSelect()).eq('length', length)).limit(500))
)

export async function generateMetadata({ params }) {
  const { slug } = await params
  const length = lengthFromSlug(slug)
  if (!length) return { title: 'Page Not Found', robots: { index: false } }

  return {
    title: `${length} Letter Words`,
    description: `Browse ${length} letter words for Wordle, Scrabble, crosswords and other word games, ranked by how common they are and their Scrabble score.`,
    alternates: { canonical: `/${length}-letter-words` },
  }
}

export default async function Page({ params }) {
  const { slug } = await params
  const length = lengthFromSlug(slug)
  if (!length) notFound()

  const words = await getWords(length)
  if (!words.length) notFound()

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: `${length} Letter Words`,
          description: `Find ${length} letter words for word games and puzzles.`,
          url: `${SITE_URL}/${length}-letter-words`,
        }}
      />
      <main className="page">
        <Breadcrumbs items={[{ label: `${length} Letter Words`, href: `/${length}-letter-words` }]} />
        <h1>{length} Letter Words</h1>
        <p>Browse {length} letter words for Wordle, Scrabble, and other word games.</p>

        <WordList words={words} />

        <SeoContent type="length" length={length} />

        <InternalLinks length={length} />
      </main>
    </>
  )
}
