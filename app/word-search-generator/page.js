import Link from 'next/link'
import Breadcrumbs from '@/components/Breadcrumbs'
import JsonLd from '@/components/JsonLd'
import WordSearchTool from '@/components/puzzles/WordSearchTool'

const PATH = '/word-search-generator'
const SITE_URL = 'https://wordunscramblr.net'

export const metadata = {
  title: 'Free Word Search Generator With Answer Key',
  description:
    'Turn your spelling list or any words into a printable word search with an answer key. Three difficulty levels, US Letter and A4. Free, no sign-up.',
  alternates: { canonical: PATH },
  openGraph: {
    title: 'Free Word Search Generator With Answer Key',
    description: 'Type your words, choose who it is for, and print a word search and its answer key.',
    url: PATH,
  },
}

export default function WordSearchGeneratorPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Word Search Generator',
          url: `${SITE_URL}${PATH}`,
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'Any',
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          description: 'Make a printable word search and answer key from your own word list.',
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
            { '@type': 'ListItem', position: 2, name: 'Worksheets', item: `${SITE_URL}/worksheets` },
            { '@type': 'ListItem', position: 3, name: 'Word Search Generator', item: `${SITE_URL}${PATH}` },
          ],
        }}
      />

      <main className="page">
        <Breadcrumbs
          items={[
            { href: '/worksheets', label: 'Worksheets' },
            { href: PATH, label: 'Word Search Generator' },
          ]}
        />

        <h1>Word Search Generator</h1>

        <p>
          Turn any list of words into a printable word search with an answer key. Type your own words, such as this
          week&apos;s spelling list, or start from a topic like animals, science or Christmas. Choose who the puzzle is
          for, and the word search generator builds the grid, places every word, fills the empty squares and checks
          its own work before you print. It&apos;s free, and there&apos;s nothing to sign up for.
        </p>

        <WordSearchTool />

        <section>
          <h2>How to make a word search</h2>
          <ol>
            <li>
              <strong>Enter your words or pick a topic.</strong> Put one word on each line, or separate them with commas.
              A spelling list, vocabulary words for a science unit, names for a party or a holiday theme all work.
            </li>
            <li>
              <strong>Choose who it&apos;s for.</strong> Young children, older students or adults. The choice changes the
              puzzle itself, not just a label (see the table below).
            </li>
            <li>
              <strong>Adjust it if you like.</strong> Change the grid size, the letter size, lowercase or capital letters,
              and which directions the words can run, including diagonal and backward.
            </li>
            <li>
              <strong>Create and preview.</strong> The generator places your words, fills the rest with letters and shows
              the puzzle as it will print. Press <em>Shuffle again</em> for a different layout of the same words.
            </li>
            <li>
              <strong>Print or download.</strong> Print the puzzle, the answer key or both. To keep a copy, choose
              <em> Save as PDF</em> in the print window.
            </li>
          </ol>
        </section>

        <section>
          <h2>How the three levels differ</h2>
          <p>
            A puzzle that suits a six-year-old would bore an adult, and an adult puzzle would frustrate a child. Each
            level sets the grid, the letters and the directions to match.
          </p>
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
                  <th scope="row">Grid</th>
                  <td>10 by 10</td>
                  <td>13 by 13</td>
                  <td>16 by 16</td>
                </tr>
                <tr>
                  <th scope="row">Letters</th>
                  <td>Large</td>
                  <td>Normal</td>
                  <td>Normal</td>
                </tr>
                <tr>
                  <th scope="row">Words run</th>
                  <td>Across and down only</td>
                  <td>Across, down and diagonally</td>
                  <td>All 8 directions, including backward</td>
                </tr>
                <tr>
                  <th scope="row">Words per puzzle</th>
                  <td>Up to 12</td>
                  <td>Up to 20</td>
                  <td>Up to 30</td>
                </tr>
                <tr>
                  <th scope="row">Filler letters</th>
                  <td>Random</td>
                  <td>Some borrowed from your words</td>
                  <td>Half borrowed from your words, so there are more false starts</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            If a word is longer than the grid, the grid grows to fit it, up to 20 by 20, the largest size that still
            prints clearly on one page.
          </p>
        </section>

        <section>
          <h2>Ideas for teachers and parents</h2>
          <ul>
            <li>
              <strong>This week&apos;s spelling list.</strong> Hunting for a word letter by letter makes children look
              closely at how it&apos;s spelled. Make the word search on Monday and a{' '}
              <Link href="/word-scramble-generator">word scramble</Link> from the same list on Wednesday. Your list is
              remembered in this browser, so you don&apos;t have to type it twice.
            </li>
            <li>
              <strong>Vocabulary review.</strong> Use the key terms from a science, history or language unit, then ask
              students to write a sentence with each word they find.
            </li>
            <li>
              <strong>Early finishers and quiet time.</strong> Keep a few printed puzzles ready for the end of a lesson,
              a rainy afternoon or a long car ride.
            </li>
            <li>
              <strong>Parties and holidays.</strong> Guest names, a birthday theme or holiday words make a puzzle that
              feels made for the day.
            </li>
            <li>
              <strong>Easier reading for adults.</strong> Choose the Adults level and set the letter size to Large, or pick
              a smaller grid, for puzzles that are easier on the eyes.
            </li>
          </ul>
          <p>
            The topic lists on this page are written for children. Any words you add yourself are yours to check, so
            read your list once before printing a puzzle for a class.
          </p>
        </section>

        <section>
          <h2>Printing tips</h2>
          <ul>
            <li>
              Pick <strong>US Letter</strong> or <strong>A4</strong> to match your paper. The sheet is sized to fit on one
              page either way.
            </li>
            <li>
              Print at <strong>100%</strong> or <strong>Actual size</strong>. &quot;Fit to page&quot; can shrink the letters.
            </li>
            <li>Only the puzzle prints. The site&apos;s menu, the form and ads are left off the page.</li>
            <li>
              The answer key marks each word with a gray line and lists where it starts, so it reads well in black and
              white.
            </li>
          </ul>
        </section>

        <section>
          <h2>What the generator checks before you print</h2>
          <p>Every puzzle is checked by the same code that builds it, so the answer key always matches the puzzle:</p>
          <ul>
            <li>
              <strong>Every word is in the puzzle.</strong> If a word can&apos;t be placed, for example because it&apos;s
              longer than 20 letters, the page names it and says why, instead of leaving it out quietly.
            </li>
            <li>
              <strong>The answer key matches.</strong> Each word is read back from the grid at the spot the key gives.
            </li>
            <li>
              <strong>Each word appears once.</strong> If the filler letters spell a word from your list a second time,
              those letters are drawn again. A short word inside a longer one, such as CAT inside CATS, is allowed.
            </li>
            <li>
              <strong>Filler letters are screened.</strong> Random letters can spell rude words by accident. The generator
              looks along every row, column and diagonal, both ways, and replaces the letters involved. Your own words are
              never changed.
            </li>
          </ul>
        </section>

        <section>
          <h2>Common questions</h2>

          <h3>Is the word search generator free?</h3>
          <p>Yes. You can make and print as many puzzles as you like, with no account.</p>

          <h3>Can I use words with spaces, like &quot;polar bear&quot;?</h3>
          <p>
            Yes. The puzzle hides POLARBEAR as one word, and the list under the puzzle shows POLAR BEAR. Numbers and
            punctuation are left out, and accents are dropped, so CAFÉ becomes CAFE.
          </p>

          <h3>Why is one of my words not in the puzzle?</h3>
          <p>
            The message above the puzzle says why. Usually the list has more words than the level allows, a word was typed
            twice, or the words don&apos;t all fit in a small grid. Choosing the next level up gives a bigger grid.
          </p>

          <h3>Are my words saved?</h3>
          <p>
            Your last list is kept in this browser only, so it&apos;s still there when you come back or switch to the word
            scramble. It isn&apos;t sent to us. Clearing your browser data removes it.
          </p>

          <h3>Can I get the same puzzle again later?</h3>
          <p>
            Each press of <em>Create puzzle</em> or <em>Shuffle again</em> makes a new layout. To keep one, save it as a PDF
            from the print window.
          </p>
        </section>

        <section>
          <h2>More word activities</h2>
          <ul>
            <li>
              <Link href="/word-scramble-generator">Word Scramble Generator</Link>: mixed-up letters to unscramble, with an
              answer key.
            </li>
            <li>
              <Link href="/worksheets">Printable spelling worksheets</Link>: everything you can make from one word list.
            </li>
            <li>
              <Link href="/word-lists">Word lists</Link>: browse words by length and letter when you need ideas.
            </li>
          </ul>
        </section>
      </main>
    </>
  )
}
