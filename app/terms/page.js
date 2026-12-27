import Link from 'next/link'

export const metadata = {
  title: 'Terms of Use',
  description:
    'The terms for using WordUnscramblr, its word tools, worksheets, crossword, Word of the Day emails and the Teacher Pack.',
  alternates: { canonical: '/terms' },
}

const UPDATED = 'December 26, 2026'

export default function TermsPage() {
  return (
    <main className="page" style={{ maxWidth: 900 }}>
      <h1>Terms of Use</h1>
      <p><em>Last updated: {UPDATED}</em></p>

      <ul style={{ display: 'grid', gap: 12 }}>
        <li>
          <strong>Free to use:</strong> the tools, lists, guides, crossword and Word of the Day are free for personal
          use.
        </li>
        <li>
          <strong>Worksheets in class:</strong> worksheets you make with our generators are free to print, copy and hand
          out to your own students, at home or in a classroom. Please don&apos;t sell them or publish them on a public
          website.
        </li>
        <li>
          <strong>Teacher Pack:</strong> the Teacher Pack costs $4.99 a year and renews each year until you cancel. You
          can cancel any time with <em>Manage billing</em> on your <Link href="/account">account page</Link>; it stays on
          until the end of the year you paid for. With the Teacher Pack you may also post the PDFs you make to your own
          class page or learning platform for your students. One Teacher Pack is for one teacher, so please keep your
          sign-in to yourself.
        </li>
        <li>
          <strong>Payments and refunds:</strong> payments are taken by Stripe. If something goes wrong with a charge,
          tell us through our <Link href="/contact">Contact page</Link> within 14 days and we&apos;ll put it right,
          including a refund where it&apos;s fair. Prices may change, but never in the middle of a year you&apos;ve paid
          for, and we&apos;ll email you before a renewal at a new price.
        </li>
        <li>
          <strong>No guarantees:</strong> our word lists come from public sources, so they may include words a game
          doesn&apos;t accept or miss some it does. The site is provided as is and may sometimes be unavailable.
        </li>
        <li>
          <strong>Fair use:</strong> please don&apos;t scrape or copy the site in bulk, flood it with automated requests
          or try to get around its security.
        </li>
        <li>
          <strong>Third-party data:</strong> word data from an-array-of-english-words, FrequencyWords and WordNet stays
          under its own license, credited on our <Link href="/about">About page</Link>.
        </li>
        <li>
          <strong>Ads and links:</strong> the site shows ads through Google AdSense, other advertising agencies, and/or
          links to other sites. We&apos;re not responsible for other sites&apos; content.
        </li>
        <li>
          <strong>Email:</strong> Word of the Day emails are optional, and every email has an unsubscribe link.
        </li>
        <li>
          <strong>Your messages:</strong> if you send us a suggestion, we may use it to improve the site.
        </li>
        <li>
          <strong>Liability:</strong> as far as the law allows, Winged Markets, LLC isn&apos;t liable for losses from
          using the site.
        </li>
        <li>
          <strong>Changes:</strong> we may update these terms, and the date above shows the latest version.
        </li>
        <li>
          <strong>Governing law:</strong> these terms are governed by the laws of Alabama where Winged Markets, LLC was
          formed.
        </li>
        <li>
          <strong>Contact:</strong> questions about these terms can go through our <Link href="/contact">Contact page</Link>.
        </li>
      </ul>
    </main>
  )
}
