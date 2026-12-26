import Link from 'next/link'
import { notFound } from 'next/navigation'
import Breadcrumbs from '@/components/Breadcrumbs'
import JsonLd from '@/components/JsonLd'
import { getFeaturedDays, wordPath, formatDate, parseNotes } from '@/lib/wotdArchive'

const SITE_URL = 'https://wordunscramblr.net'

// New words are added every night, so build these on request.
export const dynamic = 'force-dynamic'

async function getWord(raw) {
  const word = String(raw || '').toLowerCase()
  if (!/^[a-z]+$/.test(word)) return null

  const days = await getFeaturedDays() // newest first
  const index = days.findIndex((d) => d.word.toLowerCase() === word)
  if (index === -1) return null

  return {
    item: days[index],
    dates: days.filter((d) => d.word.toLowerCase() === word).map((d) => d.date),
    newer: days.slice(0, index).reverse().find((d) => d.word.toLowerCase() !== word && wordPath(d.word)) || null,
    older: days.slice(index + 1).find((d) => d.word.toLowerCase() !== word && wordPath(d.word)) || null,
  }
}

export async function generateMetadata({ params }) {
  const { word } = await params
  const found = await getWord(word)
  if (!found) return { title: 'Word Of The Day', robots: { index: false, follow: true } }

  const { item, dates } = found
  const up = item.word.toUpperCase()
  return {
    title: `${up}: Word of the Day for ${formatDate(dates[0])}`,
    description: `${up} means: ${item.definition} Meaning, Scrabble value (${item.scrabble_score} points) and Wordle notes for our Word of the Day.`,
    alternates: { canonical: wordPath(item.word) },
  }
}

export default async function PastWordPage({ params }) {
  const { word } = await params
  const found = await getWord(word)
  if (!found) notFound()

  const { item, dates, newer, older } = found
  const w = item.word.toLowerCase()
  const up = item.word.toUpperCase()
  const { partOfSpeech, example, other } = parseNotes(item.notes)
  const path = wordPath(item.word)

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'DefinedTerm',
          name: up,
          description: item.definition,
          url: `${SITE_URL}${path}`,
          inDefinedTermSet: `${SITE_URL}/word-of-the-day/archive`,
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
            { '@type': 'ListItem', position: 2, name: 'Word of the Day', item: `${SITE_URL}/word-of-the-day` },
            { '@type': 'ListItem', position: 3, name: 'Archive', item: `${SITE_URL}/word-of-the-day/archive` },
            { '@type': 'ListItem', position: 4, name: up, item: `${SITE_URL}${path}` },
          ],
        }}
      />

      <main className="page">
        <Breadcrumbs
          items={[
            { href: '/word-of-the-day', label: 'Word of the Day' },
            { href: '/word-of-the-day/archive', label: 'Archive' },
            { href: path, label: up },
          ]}
        />

        <section className="card" style={{ textAlign: 'center' }}>
          <p style={{ color: '#6aaa64', fontWeight: 700 }}>
            Word of the Day for {dates.map((d) => formatDate(d)).join(' and ')}
          </p>

          <h1 style={{ fontSize: 64, margin: '20px 0', overflowWrap: 'anywhere' }}>{up}</h1>

          {item.pronunciation && (
            <p style={{ fontSize: 22 }}>
              Pronunciation: <strong>{item.pronunciation}</strong>
            </p>
          )}

          {partOfSpeech && (
            <p>
              <em>{partOfSpeech}</em>
            </p>
          )}

          <p style={{ fontSize: 20, lineHeight: 1.7 }}>{item.definition}</p>

          {example && <p style={{ fontStyle: 'italic' }}>&ldquo;{example}&rdquo;</p>}
        </section>

        <section className="card" style={{ marginTop: 40 }}>
          <h2>Word details</h2>
          <p>
            <strong>Letters:</strong> {w.length}
          </p>
          <p>
            <strong>Scrabble value:</strong> {item.scrabble_score} points, using standard tile values without bonus
            squares.
          </p>
          <p>
            <strong>Wordle:</strong> {item.wordle_suitability || 'Not rated yet.'}
          </p>
          {item.etymology && (
            <p>
              <strong>Etymology:</strong> {item.etymology}
            </p>
          )}
          {other && (
            <p>
              <strong>Notes:</strong> {other}
            </p>
          )}
          <p style={{ fontSize: 12, color: '#6b7280', marginTop: 24 }}>
            Definitions from WordNet 3.0 (Copyright 2006 by Princeton University) and Wiktionary (CC BY-SA 4.0).
          </p>
        </section>

        <section className="card" style={{ marginTop: 40 }}>
          <h2>Play with {up}</h2>
          <ul>
            <li>
              <Link href={`/words-from-letters/${w}`}>Anagrams and words made from {up}</Link>
            </li>
            <li>
              <Link href={`/words-starting-with/${w[0]}`}>Words starting with {w[0].toUpperCase()}</Link>
            </li>
            <li>
              <Link href={`/words-ending-with/${w[w.length - 1]}`}>Words ending with {w[w.length - 1].toUpperCase()}</Link>
            </li>
            {w.length >= 2 && w.length <= 15 && (
              <li>
                <Link href={`/${w.length}-letter-words`}>{w.length}-letter words</Link>
              </li>
            )}
          </ul>
        </section>

        <nav aria-label="More words of the day" className="card" style={{ marginTop: 40 }}>
          <h2>More words of the day</h2>
          <ul>
            {older && (
              <li>
                Before: <Link href={wordPath(older.word)}>{older.word.toUpperCase()}</Link> ({formatDate(older.date)})
              </li>
            )}
            {newer && (
              <li>
                After: <Link href={wordPath(newer.word)}>{newer.word.toUpperCase()}</Link> ({formatDate(newer.date)})
              </li>
            )}
            <li>
              <Link href="/word-of-the-day">Today&apos;s Word of the Day</Link>
            </li>
            <li>
              <Link href="/word-of-the-day/archive">All past words, by month</Link>
            </li>
          </ul>
        </nav>
      </main>
    </>
  )
}
