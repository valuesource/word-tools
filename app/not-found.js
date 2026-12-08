import Link from 'next/link'

export const metadata = {
  title: 'Page Not Found',
  robots: { index: false },
}

export default function NotFound() {
  return (
    <main className="page">
      <section className="card">
        <h1>Page not found</h1>
        <p>We couldn&apos;t find that page, or there are no words that match it.</p>
        <ul>
          <li><Link href="/">Unscramble your letters</Link></li>
          <li><Link href="/word-lists">Browse word lists</Link></li>
          <li><Link href="/wordle-solver">Wordle solver</Link></li>
          <li><Link href="/crossword">Today&apos;s crossword</Link></li>
        </ul>
      </section>
    </main>
  )
}
