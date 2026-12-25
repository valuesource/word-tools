import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { dateInZone } from '@/lib/wordOfTheDay'

function getDayOfYear(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0)
  const diff = date - start
  const oneDay = 1000 * 60 * 60 * 24

  return Math.floor(diff / oneDay)
}

// The word changes every day, so render per request instead of at build time.
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Word Of The Day',
  description:
    'Discover a featured word every day with definition, pronunciation, etymology, Scrabble value, and Wordle suitability.',
}

const SIGNUP_MESSAGES = {
  invalid: 'Please enter a valid email address.',
  signup: 'Sorry, we could not sign you up just now. Please try again later.',
}

export default async function WordOfTheDayPage({ searchParams }) {
  const query = (await searchParams) || {}
  const signupNote = query.subscribed
    ? { ok: true, text: 'You are subscribed. Look out for tomorrow\'s word in your inbox.' }
    : SIGNUP_MESSAGES[query.error]
      ? { ok: false, text: SIGNUP_MESSAGES[query.error] }
      : null

  // Today's scheduled word (America/Chicago); if today's isn't set yet, the latest one before it.
  const { data: scheduled } = await supabase
    .from('word_of_day_schedule')
    .select('feature_date, daily_words(*)')
    .lte('feature_date', dateInZone())
    .order('feature_date', { ascending: false })
    .limit(1)
    .maybeSingle()

  let item = scheduled?.daily_words

  if (!item) {
    // No schedule yet: fall back to the old day-of-year rotation.
    const { data: words } = await supabase.from('daily_words').select('*').order('id')
    if (words?.length) item = words[getDayOfYear() % words.length]
  }

  if (!item) {
    return (
      <main className="page">
        <h1>Word Of The Day</h1>
        <p>Unable to load today’s word.</p>
      </main>
    )
  }

  return (
    <main className="page">
      <section className="card" style={{ textAlign: 'center' }}>
        <p style={{ color: '#6aaa64', fontWeight: 700 }}>
          Today’s Word Of The Day
        </p>

        <h1 style={{ fontSize: 72, margin: '20px 0' }}>
          {item.word.toUpperCase()}
        </h1>

        {item.pronunciation && (
          <p style={{ fontSize: 22 }}>
            Pronunciation: <strong>{item.pronunciation}</strong>
          </p>
        )}

        <p style={{ fontSize: 20, lineHeight: 1.7 }}>
          {item.definition}
        </p>

        <p>
          <Link href="/word-of-the-day/archive">See every past Word of the Day</Link>
        </p>
      </section>

      <section className="card" style={{ marginTop: 40 }}>
        <h2>Word Details</h2>

        <p><strong>Scrabble Value:</strong> {item.scrabble_score} points</p>

        <p>
          <strong>Wordle Suitability:</strong>{' '}
          {item.wordle_suitability || 'Not rated yet.'}
        </p>

        {item.etymology && (
          <p>
            <strong>Etymology:</strong> {item.etymology}
          </p>
        )}

        {item.notes && <p><strong>Notes:</strong> {item.notes}</p>}

        <p style={{ fontSize: 12, color: '#6b7280', marginTop: 24 }}>
          Definitions from WordNet 3.0 (Copyright 2006 by Princeton University) and Wiktionary (CC BY-SA 4.0).
        </p>
      </section>

      <section className="card" style={{ marginTop: 40 }}>
        <h2>Get Word Of The Day by Email</h2>

        {signupNote && (
          <p role="status" style={{ color: signupNote.ok ? '#3f7d4f' : '#b91c1c', fontWeight: 600 }}>
            {signupNote.text}
          </p>
        )}

        <form action="/api/subscribe-word-of-the-day" method="POST">
          <input
            type="email"
            name="email"
            required
            placeholder="Enter your email"
            style={{
              padding: 14,
              fontSize: 18,
              borderRadius: 8,
              border: '1px solid #ddd',
              marginRight: 10,
            }}
          />

          <button
            type="submit"
            style={{
              padding: '14px 20px',
              fontSize: 18,
              borderRadius: 8,
              border: 'none',
              background: '#111',
              color: '#fff',
            }}
          >
            Subscribe
          </button>
        </form>
      </section>

      <section className="card" style={{ marginTop: 40 }}>
        <h2>Explore More</h2>

        <ul>
          <li><Link href="/word-of-the-day/archive">Word of the Day archive: every past word</Link></li>
          <li><Link href="/wordle-solver">Wordle Solver</Link></li>
          <li><Link href="/scrabble-word-finder">Scrabble Word Finder</Link></li>
          <li><Link href="/highest-scoring-words">Highest Scoring Words</Link></li>
          <li><Link href="/guides">Word Game Guides</Link></li>
        </ul>
      </section>
    </main>
  )
}