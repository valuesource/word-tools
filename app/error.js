'use client'

import Link from 'next/link'

// Shown when a page fails (for example the word database is unreachable).
// Next.js serves this with a 500 status, so search engines retry later
// instead of indexing an empty page.
export default function Error({ reset }) {
  return (
    <main className="page">
      <section className="card">
        <h1>Something went wrong</h1>
        <p>Our word lists are temporarily unavailable. Please try again in a moment.</p>
        <p>
          <button
            type="button"
            onClick={() => reset()}
            style={{ padding: '10px 18px', fontSize: 16, borderRadius: 8, border: 'none', background: '#111', color: '#fff', cursor: 'pointer' }}
          >
            Try again
          </button>{' '}
          or <Link href="/">go to the home page</Link>.
        </p>
      </section>
    </main>
  )
}
