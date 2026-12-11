import { supabase } from '@/lib/supabase'
import WordList from '@/components/WordList'
import InternalLinks from '@/components/InternalLinks'
import { wordSelect } from '@/lib/wordQueries'
import { fetchWords } from '@/lib/wordPages'

// Render per request: the list comes from the database, not the build.
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Highest Scoring Words',
  description: 'Find high scoring words for Scrabble and word games.',
  alternates: { canonical: '/highest-scoring-words' },
}

export default async function Page() {
  const words = await fetchWords(
    supabase
    .from('words')
    .select(wordSelect())
    .order('scrabble_score', { ascending: false })
    .order('frequency', { ascending: false })
    .order('word')
    .limit(500)
  )

  return (
    <main className="page">
      <h1>Highest Scoring Words</h1>

      <p>
        Browse high scoring words for Scrabble, Words With Friends, and other word games.
      </p>

      <WordList words={words} />

      <InternalLinks />
    </main>
  )
}