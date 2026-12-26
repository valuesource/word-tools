import Link from 'next/link'
import Breadcrumbs from '@/components/Breadcrumbs'
import JsonLd from '@/components/JsonLd'
import SpellingPracticeTool from '@/components/puzzles/SpellingPracticeTool'

const PATH = '/spelling-practice-worksheet'
const SITE_URL = 'https://wordunscramblr.net'

export const metadata = {
  title: 'Free Spelling and Handwriting Practice Worksheets',
  description:
    'Make printable spelling practice from your word list: trace and write on handwriting lines, copy each word, or look, cover, write, check. Free, US Letter and A4.',
  alternates: { canonical: PATH },
  openGraph: {
    title: 'Free Spelling and Handwriting Practice Worksheets',
    description: 'Trace-and-write handwriting sheets and look, cover, write, check sheets from your own words.',
    url: PATH,
  },
}

export default function SpellingPracticePage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Spelling and Handwriting Practice Worksheet Generator',
          url: `${SITE_URL}${PATH}`,
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'Any',
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          description:
            'Make printable handwriting (trace and copy) and look, cover, write, check worksheets from your own word list.',
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
            { '@type': 'ListItem', position: 2, name: 'Worksheets', item: `${SITE_URL}/worksheets` },
            { '@type': 'ListItem', position: 3, name: 'Spelling and Handwriting Practice', item: `${SITE_URL}${PATH}` },
          ],
        }}
      />

      <main className="page">
        <Breadcrumbs
          items={[
            { href: '/worksheets', label: 'Worksheets' },
            { href: PATH, label: 'Spelling and Handwriting Practice' },
          ]}
        />

        <h1>Spelling and Handwriting Practice Worksheets</h1>

        <p>
          Turn your spelling list into writing practice. Choose <strong>Trace and write</strong> for pale letters to
          write over on handwriting lines, <strong>Copy and write</strong> to copy each word from a model, or{' '}
          <strong>Look, cover, write, check</strong> for the classic spelling routine. All three use the same list, so
          you can print a handwriting sheet on Monday and a look-cover-write-check sheet on Wednesday without typing the
          words again. Free, and ready to print on US Letter or A4.
        </p>

        <SpellingPracticeTool />

        <section>
          <h2>The three activities</h2>
          <div style={{ overflowX: 'auto' }}>
            <table className="wu-table">
              <thead>
                <tr>
                  <th scope="col">Activity</th>
                  <th scope="col">What&apos;s on the sheet</th>
                  <th scope="col">Best for</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Trace and write</th>
                  <td>Each word in pale gray letters on handwriting lines, then empty lines below it</td>
                  <td>Children learning letter shapes, sizes and spacing</td>
                </tr>
                <tr>
                  <th scope="row">Copy and write</th>
                  <td>Each word in dark letters, then empty lines to copy it onto</td>
                  <td>Children who can form letters but need practice with whole words</td>
                </tr>
                <tr>
                  <th scope="row">Look, cover, write, check</th>
                  <td>A table: the word, then two or three columns to write it from memory, each with a box to tick</td>
                  <td>Learning to spell the words for a test</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2>How look, cover, write, check works</h2>
          <ol>
            <li>
              <strong>Look</strong> at the word in the first column and say it out loud. Notice any tricky part, such as a
              double letter or a silent letter.
            </li>
            <li>
              <strong>Cover</strong> it. Fold the paper along the dashed line, or put a hand or a card over the column.
            </li>
            <li>
              <strong>Write</strong> the word from memory in the next column.
            </li>
            <li>
              <strong>Check</strong> it against the original. Tick the box if it&apos;s right; if not, look again at the
              part that went wrong and use the next column to try again.
            </li>
          </ol>
          <p>
            Remembering a word and writing it without looking is what fixes the spelling in memory, which copying alone
            doesn&apos;t do. That&apos;s why this routine is used so widely in schools.
          </p>
        </section>

        <section>
          <h2>About the handwriting lines</h2>
          <p>
            Each row has a solid top line, a dashed middle line and a solid baseline. Tall letters like <em>b</em>,{' '}
            <em>d</em>, <em>h</em> and <em>l</em> reach the top line, small letters like <em>a</em>, <em>e</em> and{' '}
            <em>o</em> reach the dashed line, and letters like <em>g</em>, <em>p</em> and <em>y</em> drop below the
            baseline. The lines are drawn to fit the printed letters exactly, so tracing and writing match.
          </p>
          <p>
            The letters use Andika, a free typeface designed for children learning to read and write: <em>a</em> and{' '}
            <em>g</em> are drawn the way children are taught to write them, and capital I and small l look different.
            Young children usually learn lowercase letters first, so the sheets start in lowercase; switch it off for
            capitals.
          </p>
        </section>

        <section>
          <h2>Common questions</h2>

          <h3>Which line size should I pick?</h3>
          <p>
            Large lines suit children who are just starting to write, medium suits most elementary school children, and
            small suits older children and adults practicing neater handwriting.
          </p>

          <h3>What if my list doesn&apos;t fit on one page?</h3>
          <p>
            The sheet continues onto a second page, and a word&apos;s lines are never split between pages. Set fewer
            practice lines per word to fit more words on a page.
          </p>

          <h3>Is there an answer key?</h3>
          <p>No answer key is needed: the words are on the sheet, so you print just one page or set of pages.</p>

          <h3>Is it free to use?</h3>
          <p>Yes. Make and print as many worksheets as you need, with no account. Your words stay in this browser.</p>
        </section>

        <section>
          <h2>More word activities</h2>
          <ul>
            <li>
              <Link href="/missing-letters-worksheet">Missing Letters Worksheet</Link>: fill in the gaps to finish each
              word.
            </li>
            <li>
              <Link href="/word-scramble-generator">Word Scramble Generator</Link>: put mixed-up letters back in order.
            </li>
            <li>
              <Link href="/worksheets">Printable spelling worksheets</Link>: everything you can make from one word list.
            </li>
          </ul>
        </section>
      </main>
    </>
  )
}
