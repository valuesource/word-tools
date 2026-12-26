import Link from 'next/link'
import Breadcrumbs from '@/components/Breadcrumbs'
import JsonLd from '@/components/JsonLd'
import AbcOrderTool from '@/components/puzzles/AbcOrderTool'

const PATH = '/abc-order-worksheet'
const SITE_URL = 'https://wordunscramblr.net'

export const metadata = {
  title: 'Free ABC Order Worksheet Maker',
  description:
    'Make a printable alphabetical order (ABC order) worksheet from your spelling list, with an answer key. Write the words in order or number them. Free, US Letter and A4.',
  alternates: { canonical: PATH },
  openGraph: {
    title: 'Free ABC Order Worksheet Maker',
    description: 'Type your words and print an alphabetical order worksheet with an answer key.',
    url: PATH,
  },
}

export default function AbcOrderPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'ABC Order Worksheet Generator',
          url: `${SITE_URL}${PATH}`,
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'Any',
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          description: 'Make a printable alphabetical order worksheet and answer key from your own word list.',
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
            { '@type': 'ListItem', position: 2, name: 'Worksheets', item: `${SITE_URL}/worksheets` },
            { '@type': 'ListItem', position: 3, name: 'ABC Order Worksheet', item: `${SITE_URL}${PATH}` },
          ],
        }}
      />

      <main className="page">
        <Breadcrumbs
          items={[
            { href: '/worksheets', label: 'Worksheets' },
            { href: PATH, label: 'ABC Order Worksheet' },
          ]}
        />

        <h1>ABC Order Worksheet Generator</h1>

        <p>
          Make a printable alphabetical order worksheet from any list of words. The words are shown mixed up, and your
          students or children write them in ABC order or number them 1, 2, 3. Use this week&apos;s spelling words, or
          pick a topic, and print the worksheet with its answer key. It&apos;s free and works on a phone, tablet or
          computer.
        </p>

        <AbcOrderTool />

        <section>
          <h2>How to make an ABC order worksheet</h2>
          <ol>
            <li>
              <strong>Enter your words or pick a topic.</strong> One word per line, or separated by commas. A list you
              used in another of our <Link href="/worksheets">worksheet generators</Link> is already filled in.
            </li>
            <li>
              <strong>Choose who it&apos;s for and the activity.</strong> Writing the words out in order is good spelling
              practice too; numbering them is quicker for long lists.
            </li>
            <li>
              <strong>Check the note under the buttons.</strong> It tells you whether the first letter is enough or
              whether the list needs the second or third letter (see below).
            </li>
            <li>
              <strong>Create and preview.</strong> Press <em>Shuffle again</em> to mix the words a different way.
            </li>
            <li>
              <strong>Print or download.</strong> Print the worksheet, the answer key or both, or save them as a PDF.
            </li>
          </ol>
        </section>

        <section>
          <h2>Making it easier or harder</h2>
          <p>
            What makes ABC order hard isn&apos;t how many words there are but how alike they start. Choose the words with
            that in mind:
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table className="wu-table">
              <thead>
                <tr>
                  <th scope="col">Step</th>
                  <th scope="col">Example words</th>
                  <th scope="col">What children compare</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">1. Different first letters</th>
                  <td>cat, dog, lion, zebra</td>
                  <td>The first letter only</td>
                </tr>
                <tr>
                  <th scope="row">2. Some first letters the same</th>
                  <td>panda, penguin, pig, tiger</td>
                  <td>The second letter when the first is the same</td>
                </tr>
                <tr>
                  <th scope="row">3. Same start</th>
                  <td>star, stamp, stack, step</td>
                  <td>The third or fourth letter</td>
                </tr>
                <tr>
                  <th scope="row">4. One word inside another</th>
                  <td>car, card, care, cart</td>
                  <td>That a shorter word comes first (car before card)</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Young children usually start at step 1 with up to ten words. The generator works out which step your list is
            at and says so under the buttons, so you know before printing.
          </p>
        </section>

        <section>
          <h2>Why practice alphabetical order</h2>
          <p>
            Putting words in ABC order is how children learn to find a word in a dictionary, a glossary or an index. It
            also makes them look at each word letter by letter, which is good for spelling: to place <em>penguin</em>{' '}
            after <em>panda</em>, a child has to notice the E. Writing the words out in order adds one more round of
            spelling practice with the same list.
          </p>
        </section>

        <section>
          <h2>Common questions</h2>

          <h3>How are phrases like &quot;polar bear&quot; sorted?</h3>
          <p>
            Letter by letter, ignoring the space, the way most dictionaries do it. So <em>iceberg</em> comes before{' '}
            <em>ice cream</em>, because B comes before C.
          </p>

          <h3>Can the words ever be shown already in order?</h3>
          <p>No. The mixed-up list is always different from the answer, and the first word shown is never the first answer.</p>

          <h3>Is it free to use?</h3>
          <p>Yes. Make and print as many worksheets as you need, with no account.</p>

          <h3>Are my words stored anywhere?</h3>
          <p>Only in this browser, so you can come back to the same list. Nothing is sent to us.</p>
        </section>

        <section>
          <h2>More word activities</h2>
          <ul>
            <li>
              <Link href="/missing-letters-worksheet">Missing Letters Worksheet</Link>: fill in the gaps to finish each
              word.
            </li>
            <li>
              <Link href="/word-search-generator">Word Search Generator</Link>: hide your words in a letter grid.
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
