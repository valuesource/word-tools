import Link from 'next/link'
import Breadcrumbs from '@/components/Breadcrumbs'
import JsonLd from '@/components/JsonLd'
import { getFeaturedDays, wordPath, formatDate } from '@/lib/wotdArchive'

const SITE_URL = 'https://wordunscramblr.net'
const PATH = '/word-of-the-day/archive'

// A new word is added every night.
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Word of the Day Archive',
  description:
    'Every past Word of the Day on WordUnscramblr, by month, with its meaning, Scrabble value and Wordle notes.',
  alternates: { canonical: PATH },
}

export default async function WordOfTheDayArchivePage() {
  const days = await getFeaturedDays() // newest first

  // Group by month: [{ month: 'December 2026', days: [...] }]
  const months = []
  for (const day of days) {
    const month = formatDate(day.date, { day: undefined })
    if (months.at(-1)?.month !== month) months.push({ month, days: [] })
    months.at(-1).days.push(day)
  }

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Word of the Day Archive',
          url: `${SITE_URL}${PATH}`,
          description: 'Every past Word of the Day on WordUnscramblr.',
        }}
      />

      <main className="page">
        <Breadcrumbs
          items={[
            { href: '/word-of-the-day', label: 'Word of the Day' },
            { href: PATH, label: 'Archive' },
          ]}
        />

        <h1>Word of the Day Archive</h1>

        <p>
          Every word we have featured, newest first. A new word is chosen each night, often from what people are searching
          for that day. Each page has the meaning, an example where we have one, its Scrabble value and whether it works in
          Wordle. See <Link href="/word-of-the-day">today&apos;s word</Link>, or get it by email from that page.
        </p>

        {months.length === 0 && <p>No past words yet. Check back tomorrow.</p>}

        {months.map(({ month, days: list }) => (
          <section key={month} style={{ marginTop: 32 }}>
            <h2>{month}</h2>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {list.map((day) => {
                const href = wordPath(day.word)
                return (
                  <li key={day.date} style={{ padding: '10px 0', borderBottom: '1px solid #e5e7eb' }}>
                    <span style={{ display: 'inline-block', minWidth: 130, color: '#6b7280' }}>
                      {formatDate(day.date, { year: undefined, weekday: 'short' })}
                    </span>{' '}
                    {href ? (
                      <Link href={href}>
                        <strong>{day.word.toUpperCase()}</strong>
                      </Link>
                    ) : (
                      <strong>{day.word.toUpperCase()}</strong>
                    )}
                    <span>: {day.definition}</span>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}

        <p style={{ fontSize: 12, color: '#6b7280', marginTop: 32 }}>
          Definitions from WordNet 3.0 (Copyright 2006 by Princeton University) and Wiktionary (CC BY-SA 4.0).
        </p>
      </main>
    </>
  )
}
