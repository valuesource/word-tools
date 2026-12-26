import Link from 'next/link'
import Breadcrumbs from '@/components/Breadcrumbs'
import JsonLd from '@/components/JsonLd'
import VocabMatchingTool from '@/components/puzzles/VocabMatchingTool'

const PATH = '/vocabulary-matching-worksheet'
const SITE_URL = 'https://wordunscramblr.net'

export const metadata = {
  title: 'Free Vocabulary Matching Worksheet Maker',
  description:
    'Make a printable vocabulary matching worksheet: words on one side, meanings on the other, with an answer key. Type your own meanings or fill them from the dictionary. Free.',
  alternates: { canonical: PATH },
  openGraph: {
    title: 'Free Vocabulary Matching Worksheet Maker',
    description: 'Match each word to its meaning. Print the worksheet and answer key from your own word list.',
    url: PATH,
  },
}

export default function VocabMatchingPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Vocabulary Matching Worksheet Generator',
          url: `${SITE_URL}${PATH}`,
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'Any',
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          description: 'Make a printable word-to-meaning matching worksheet and answer key from your own word list.',
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
            { '@type': 'ListItem', position: 2, name: 'Worksheets', item: `${SITE_URL}/worksheets` },
            { '@type': 'ListItem', position: 3, name: 'Vocabulary Matching Worksheet', item: `${SITE_URL}${PATH}` },
          ],
        }}
      />

      <main className="page">
        <Breadcrumbs
          items={[
            { href: '/worksheets', label: 'Worksheets' },
            { href: PATH, label: 'Vocabulary Matching Worksheet' },
          ]}
        />

        <h1>Vocabulary Matching Worksheet Generator</h1>

        <p>
          Make a printable vocabulary matching worksheet: your words on the left, their meanings mixed up on the right.
          Students draw a line from each word to its meaning, or write the meaning&apos;s letter in a box. Type the
          meanings yourself in words your class will understand, or fill them in from the dictionary and edit them, then
          print the worksheet with its answer key. It&apos;s free and works on a phone, tablet or computer.
        </p>

        <VocabMatchingTool />

        <section>
          <h2>How to make a vocabulary matching worksheet</h2>
          <ol>
            <li>
              <strong>Enter your words.</strong> One word per line, or separated by commas. A list you used in another of
              our <Link href="/worksheets">worksheet generators</Link> is already filled in.
            </li>
            <li>
              <strong>Add a meaning for each word.</strong> Type a short meaning in the box next to each word, or press{' '}
              <em>Fill empty meanings from the dictionary</em> and reword any that are too hard.
            </li>
            <li>
              <strong>Choose who it&apos;s for and the activity.</strong> Drawing lines suits young children and short
              lists; writing letters works better for longer lists.
            </li>
            <li>
              <strong>Create and preview.</strong> Press <em>Shuffle again</em> to mix the meanings a different way.
            </li>
            <li>
              <strong>Print or download.</strong> Print the worksheet, the answer key or both, or save them as a PDF.
            </li>
          </ol>
        </section>

        <section>
          <h2>Writing good meanings</h2>
          <ul>
            <li>
              <strong>Keep them short.</strong> One line is best. The sheet takes meanings of up to 160 characters.
            </li>
            <li>
              <strong>Use easier words than the word itself.</strong> &quot;The pull that makes things fall&quot; teaches{' '}
              <em>gravity</em>; &quot;the force of attraction between masses&quot; only works for older students.
            </li>
            <li>
              <strong>Don&apos;t give the word away.</strong> A meaning for <em>magnet</em> that says &quot;magnetic&quot;
              can be matched without knowing anything.
            </li>
            <li>
              <strong>Make each meaning different.</strong> If two meanings could fit the same word, students can&apos;t
              be sure of the answer. The generator won&apos;t print two meanings that are exactly the same.
            </li>
          </ul>
        </section>

        <section>
          <h2>About the dictionary meanings</h2>
          <p>
            The dictionary button fills in the most common meaning of each word from WordNet, a large English dictionary
            made at Princeton University. Its meanings are written for adults, so read them before printing and reword
            any your students won&apos;t understand. Phrases like &quot;polar bear&quot; aren&apos;t looked up, so type
            those meanings yourself.
          </p>
        </section>

        <section>
          <h2>What the generator checks</h2>
          <ul>
            <li>
              <strong>No meaning sits next to its own word.</strong> The meanings are shuffled so that none is on the same
              row as its word.
            </li>
            <li>
              <strong>Missing meanings are named.</strong> A word without a meaning is listed above the worksheet instead
              of being left out quietly.
            </li>
            <li>
              <strong>The answer key matches the sheet.</strong> It shows the letter for every word, in the same order as
              the worksheet.
            </li>
          </ul>
        </section>

        <section>
          <h2>Common questions</h2>

          <h3>How many words can I use?</h3>
          <p>
            Up to 8 for young children, 12 for older students and 15 for adults. More than that is hard to fit on one page
            and hard to match.
          </p>

          <h3>Are my words and meanings stored anywhere?</h3>
          <p>
            Only in this browser, so you can come back to the same list. When you use the dictionary button, the words
            (not your meanings) are sent to our server to look them up.
          </p>

          <h3>Is it free to use?</h3>
          <p>Yes. Make and print as many worksheets as you need, with no account.</p>
        </section>

        <section>
          <h2>More word activities</h2>
          <ul>
            <li>
              <Link href="/word-of-the-day">Word of the Day</Link>: one new word and its meaning every day.
            </li>
            <li>
              <Link href="/spelling-practice-worksheet">Spelling and Handwriting Practice</Link>: trace, copy, or look,
              cover, write and check.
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
