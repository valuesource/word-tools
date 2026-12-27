import Link from 'next/link'
import Breadcrumbs from '@/components/Breadcrumbs'
import JsonLd from '@/components/JsonLd'
import PlanButton from '@/components/teacherPack/PlanButton'
import { MAX_LISTS, MAX_VERSIONS, PRICE_YEARLY_LABEL } from '@/lib/teacherPack/config'

const PATH = '/teacher-pack'
const SITE_URL = 'https://wordunscramblr.net'

export const metadata = {
  title: 'Teacher Pack: Clean PDFs, Saved Lists and Versions',
  description: `Every worksheet generator stays free. The Teacher Pack (${PRICE_YEARLY_LABEL} a year) adds clean PDF downloads, up to ${MAX_VERSIONS} versions per PDF and saved word lists on any device.`,
  alternates: { canonical: PATH },
  openGraph: {
    title: 'WordUnscramblr Teacher Pack',
    description: 'Clean PDF downloads, a different version for every student and saved word lists.',
    url: PATH,
  },
}

const rows = [
  ['Word searches, scrambles and every other worksheet', 'Unlimited', 'Unlimited'],
  ['Answer keys', 'Yes', 'Yes'],
  ['Print from the page', 'Yes, with a small “Made free at wordunscramblr.net” line', 'Yes, with no site line'],
  ['PDF', 'Save as PDF from the print window', 'One clean PDF file, made for you (word search and word scramble)'],
  ['Versions', '-', `Up to ${MAX_VERSIONS} versions in one PDF, each with its answer key`],
  ['Saved word lists', 'Your last list, in this browser', `Up to ${MAX_LISTS} named lists, on any device`],
  ['Classroom use', 'Yes', 'Yes, plus posting the PDFs to your own class page or learning platform'],
]

export default function TeacherPackPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: 'WordUnscramblr Teacher Pack',
          description: 'Clean PDF downloads, multiple versions and saved word lists for the WordUnscramblr worksheet generators.',
          brand: { '@type': 'Brand', name: 'WordUnscramblr' },
          offers: {
            '@type': 'Offer',
            price: '4.99',
            priceCurrency: 'USD',
            url: `${SITE_URL}${PATH}`,
            availability: 'https://schema.org/InStock',
          },
        }}
      />
      <main className="page">
        <Breadcrumbs
          items={[
            { href: '/worksheets', label: 'Worksheets' },
            { href: PATH, label: 'Teacher Pack' },
          ]}
        />

        <h1>The Teacher Pack</h1>
        <p>
          Every worksheet generator on WordUnscramblr is free, with answer keys, and stays that way. The Teacher Pack is
          for teachers who make worksheets every week: clean PDFs to hand out or post, a different version of the same
          puzzle for every student, and your word lists saved for next time, on any device.
        </p>

        <div className="tp-price card">
          <p className="tp-price-amount">
            {PRICE_YEARLY_LABEL} <span>a year</span>
          </p>
          <p>One plan. Cancel any time from your account; it stays on until the end of the year you paid for.</p>
          <PlanButton />
        </div>

        <section>
          <h2>What stays free and what the Teacher Pack adds</h2>
          <div style={{ overflowX: 'auto' }}>
            <table className="wu-table">
              <thead>
                <tr>
                  <th scope="col"></th>
                  <th scope="col">Free (no sign-up)</th>
                  <th scope="col">Teacher Pack</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([what, free, pack]) => (
                  <tr key={what}>
                    <th scope="row">{what}</th>
                    <td>{free}</td>
                    <td>{pack}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2>Why versions help</h2>
          <p>
            When every student gets the same word search, the answers travel around the room. With versions, each student
            gets the same words in a different grid, or the same words scrambled a different way, and you get an answer
            key for each one. Version 1 is always the puzzle you see on the screen, so you can check it before you print.
          </p>
        </section>

        <section>
          <h2>How it works</h2>
          <ol>
            <li>
              <strong>Sign in with your email.</strong> We send you a link and a 6-digit code; either one signs you in.
              There&apos;s no password to remember.
            </li>
            <li>
              <strong>Pay on Stripe&apos;s secure page.</strong> We never see or store your card number.
            </li>
            <li>
              <strong>Use the generators as usual.</strong> Under each one you&apos;ll find <em>Download PDF</em> (word
              search and word scramble) and your saved lists.
            </li>
          </ol>
        </section>

        <section>
          <h2>Common questions</h2>

          <h3>Do I need the Teacher Pack to use the worksheets in class?</h3>
          <p>
            No. Every worksheet can be printed and used in your classroom for free. See our{' '}
            <Link href="/terms">Terms of Use</Link>.
          </p>

          <h3>Can my school pay?</h3>
          <p>
            Yes, with any card. Stripe emails a receipt for every payment, and you can download receipts any time from{' '}
            <em>Manage billing</em> on your account page.
          </p>

          <h3>How do I cancel?</h3>
          <p>
            On your <Link href="/account">account page</Link>, press <em>Manage billing</em> and cancel. Your Teacher Pack
            stays on until the end of the year you paid for, and your saved lists stay readable after that.
          </p>

          <h3>What if something goes wrong with a payment?</h3>
          <p>
            Tell us through the <Link href="/contact">Contact page</Link> within 14 days and we&apos;ll put it right,
            including a refund where it&apos;s fair.
          </p>

          <h3>What do you keep about me?</h3>
          <p>
            Your email address, your Teacher Pack status and the lists you save. Payments are handled by Stripe. See our{' '}
            <Link href="/privacy-policy">Privacy Policy</Link>.
          </p>
        </section>
      </main>
    </>
  )
}
