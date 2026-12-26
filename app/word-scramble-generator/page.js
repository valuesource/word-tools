import Link from 'next/link'
import Breadcrumbs from '@/components/Breadcrumbs'
import JsonLd from '@/components/JsonLd'
import WordScrambleTool from '@/components/puzzles/WordScrambleTool'

const PATH = '/word-scramble-generator'
const SITE_URL = 'https://wordunscramblr.net'

export const metadata = {
  title: 'Free Word Scramble Worksheet Maker',
  description:
    'Make a printable word scramble worksheet from your spelling list, with hints, a word bank and an answer key. Three levels, US Letter and A4. Free.',
  alternates: { canonical: PATH },
  openGraph: {
    title: 'Free Word Scramble Worksheet Maker',
    description: 'Type your words and print a word scramble worksheet with an answer key.',
    url: PATH,
  },
}

export default function WordScrambleGeneratorPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Word Scramble Worksheet Generator',
          url: `${SITE_URL}${PATH}`,
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'Any',
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          description: 'Make a printable word scramble worksheet and answer key from your own word list.',
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
            { '@type': 'ListItem', position: 2, name: 'Worksheets', item: `${SITE_URL}/worksheets` },
            { '@type': 'ListItem', position: 3, name: 'Word Scramble Generator', item: `${SITE_URL}${PATH}` },
          ],
        }}
      />

      <main className="page">
        <Breadcrumbs
          items={[
            { href: '/worksheets', label: 'Worksheets' },
            { href: PATH, label: 'Word Scramble Generator' },
          ]}
        />

        <h1>Word Scramble Generator</h1>

        <p>
          Make a printable word scramble worksheet from any list of words. Each word&apos;s letters are mixed up, and
          your students or children put them back in order. Enter a spelling list or pick a topic, choose who it&apos;s
          for, and print the worksheet with its answer key. The word scramble generator is free and works on a phone,
          tablet or computer.
        </p>

        <WordScrambleTool />

        <section>
          <h2>How to make a word scramble worksheet</h2>
          <ol>
            <li>
              <strong>Enter your words or pick a topic.</strong> One word per line, or separated by commas. Words you used
              in the <Link href="/word-search-generator">word search generator</Link> are already filled in.
            </li>
            <li>
              <strong>Choose who it&apos;s for.</strong> The level sets the hints and the word bank (see below).
            </li>
            <li>
              <strong>Adjust the worksheet.</strong> Change the hint, add or remove the word bank, mix up the order of
              the words, or switch to lowercase letters.
            </li>
            <li>
              <strong>Create and preview.</strong> Press <em>Shuffle again</em> to mix the letters a different way.
            </li>
            <li>
              <strong>Print or download.</strong> Print the worksheet, the answer key or both, or save them as a PDF.
            </li>
          </ol>
        </section>

        <section>
          <h2>Hints for each level</h2>
          <div style={{ overflowX: 'auto' }}>
            <table className="wu-table">
              <thead>
                <tr>
                  <th scope="col"></th>
                  <th scope="col">Young children</th>
                  <th scope="col">Older students</th>
                  <th scope="col">Adults</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Example for PLANET</th>
                  <td>
                    <span className="wu-sample">N A P T L E</span>, with P _ _ _ _ _
                  </td>
                  <td>
                    <span className="wu-sample">N A P T L E</span>, with _ _ _ _ _ _
                  </td>
                  <td>
                    <span className="wu-sample">T E N L A P</span>, with one answer line
                  </td>
                </tr>
                <tr>
                  <th scope="row">Hint</th>
                  <td>First letter filled in, one blank per letter</td>
                  <td>One blank per letter</td>
                  <td>None</td>
                </tr>
                <tr>
                  <th scope="row">Word bank</th>
                  <td>Yes, in a different order</td>
                  <td>No</td>
                  <td>No</td>
                </tr>
                <tr>
                  <th scope="row">Words per sheet</th>
                  <td>Up to 10, 10 letters at most</td>
                  <td>Up to 20</td>
                  <td>Up to 30</td>
                </tr>
                <tr>
                  <th scope="row">How mixed up</th>
                  <td>At least half the letters move</td>
                  <td>At least half the letters move</td>
                  <td>As few letters as possible stay in place</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2>Why word scrambles help with spelling</h2>
          <p>
            To unscramble a word, a child has to know which letters it uses and in what order, which is exactly what a
            spelling test asks. The blanks show how long the word is, and the word bank lets younger children check
            their guess against the real spelling. For older students, leaving out the hints turns the same list into a
            harder puzzle.
          </p>
          <p>
            A good routine is to use the same list in two ways during the week: a{' '}
            <Link href="/word-search-generator">word search</Link> early on to get familiar with the words, then a
            scramble closer to test day.
          </p>
        </section>

        <section>
          <h2>What the generator checks</h2>
          <ul>
            <li>
              <strong>No word is left in order.</strong> Each mixed-up word is different from the real word.
            </li>
            <li>
              <strong>No mix spells another word on your list.</strong> With LISTEN and SILENT on the same sheet, neither
              is shown as the other.
            </li>
            <li>
              <strong>The letters always match.</strong> The answer uses exactly the letters shown, no more and no fewer.
            </li>
            <li>
              <strong>Mixed letters are screened.</strong> A shuffle that happens to spell a rude word is thrown away and
              mixed again.
            </li>
            <li>
              <strong>Words that can&apos;t be mixed are named.</strong> A word like AAA, whose letters are all the same,
              is listed above the worksheet so you know why it&apos;s missing.
            </li>
          </ul>
        </section>

        <section>
          <h2>Common questions</h2>

          <h3>Can I keep the gaps in phrases like &quot;ice cream&quot;?</h3>
          <p>
            Yes. The letters are mixed together, and the blanks are split into two groups, three and five, so the
            answer shows it&apos;s two words.
          </p>

          <h3>Is it free to use?</h3>
          <p>Yes. Make and print as many worksheets as you need, with no account.</p>

          <h3>Are my words stored anywhere?</h3>
          <p>Only in this browser, so you can come back to the same list. Nothing is sent to us.</p>

          <h3>Can I unscramble a word I&apos;m stuck on?</h3>
          <p>
            Yes. Type the letters into the <Link href="/">word unscrambler</Link> on the home page to see every word they
            make.
          </p>
        </section>

        <section>
          <h2>More word activities</h2>
          <ul>
            <li>
              <Link href="/word-search-generator">Word Search Generator</Link>: hide your words in a letter grid, with an
              answer key.
            </li>
            <li>
              <Link href="/worksheets">Printable spelling worksheets</Link>: everything you can make from one word list.
            </li>
            <li>
              <Link href="/word-of-the-day">Word of the Day</Link>: one new word to learn every day.
            </li>
          </ul>
        </section>
      </main>
    </>
  )
}
