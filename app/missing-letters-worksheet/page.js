import Link from 'next/link'
import Breadcrumbs from '@/components/Breadcrumbs'
import JsonLd from '@/components/JsonLd'
import MissingLettersTool from '@/components/puzzles/MissingLettersTool'

const PATH = '/missing-letters-worksheet'
const SITE_URL = 'https://wordunscramblr.net'

export const metadata = {
  title: 'Free Missing Letters Worksheet Maker',
  description:
    'Make a printable missing letters worksheet from your spelling list: hide vowels or any letters, add a word bank and print an answer key. Free, US Letter and A4.',
  alternates: { canonical: PATH },
  openGraph: {
    title: 'Free Missing Letters Worksheet Maker',
    description: 'Type your words and print a fill-in-the-missing-letters worksheet with an answer key.',
    url: PATH,
  },
}

export default function MissingLettersPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Missing Letters Worksheet Generator',
          url: `${SITE_URL}${PATH}`,
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'Any',
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          description: 'Make a printable missing letters worksheet and answer key from your own word list.',
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
            { '@type': 'ListItem', position: 2, name: 'Worksheets', item: `${SITE_URL}/worksheets` },
            { '@type': 'ListItem', position: 3, name: 'Missing Letters Worksheet', item: `${SITE_URL}${PATH}` },
          ],
        }}
      />

      <main className="page">
        <Breadcrumbs
          items={[
            { href: '/worksheets', label: 'Worksheets' },
            { href: PATH, label: 'Missing Letters Worksheet' },
          ]}
        />

        <h1>Missing Letters Worksheet Generator</h1>

        <p>
          Make a printable missing letters worksheet from any list of words. Some letters in each word are left blank,
          like E L _ P H _ N T, and your students or children fill them in. Hide just the vowels for young children, or
          half the letters for a real challenge, then print the worksheet with its answer key. It&apos;s free and works
          on a phone, tablet or computer.
        </p>

        <MissingLettersTool />

        <section>
          <h2>How to make a missing letters worksheet</h2>
          <ol>
            <li>
              <strong>Enter your words or pick a topic.</strong> One word per line, or separated by commas. A list you
              used in another of our <Link href="/worksheets">worksheet generators</Link> is already filled in.
            </li>
            <li>
              <strong>Choose who it&apos;s for.</strong> The level sets which letters are hidden, how many, and whether
              there&apos;s a word bank.
            </li>
            <li>
              <strong>Adjust the worksheet.</strong> Hide vowels or any letters, choose how many, and keep or hide the
              first letter.
            </li>
            <li>
              <strong>Create and preview.</strong> Press <em>Shuffle again</em> to hide different letters.
            </li>
            <li>
              <strong>Print or download.</strong> Print the worksheet, the answer key or both, or save them as a PDF.
            </li>
          </ol>
        </section>

        <section>
          <h2>Settings for each level</h2>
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
                  <th scope="row">Example for ELEPHANT</th>
                  <td>
                    <span className="wu-sample">E L _ P H _ N T</span>
                  </td>
                  <td>
                    <span className="wu-sample">E L _ P _ A N _</span>
                  </td>
                  <td>
                    <span className="wu-sample">_ L E _ H _ N _</span>
                  </td>
                </tr>
                <tr>
                  <th scope="row">Letters hidden</th>
                  <td>A few, vowels only</td>
                  <td>About a third, any letter</td>
                  <td>About half, any letter</td>
                </tr>
                <tr>
                  <th scope="row">First letter</th>
                  <td>Always shown</td>
                  <td>Always shown</td>
                  <td>Can be hidden</td>
                </tr>
                <tr>
                  <th scope="row">Word bank</th>
                  <td>Yes</td>
                  <td>No</td>
                  <td>No</td>
                </tr>
                <tr>
                  <th scope="row">Words per sheet</th>
                  <td>Up to 12, 10 letters at most</td>
                  <td>Up to 20</td>
                  <td>Up to 30</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2>Why missing letters help with spelling</h2>
          <p>
            Most spelling mistakes are in the middle of a word, not at the start. Children usually get the first letter
            right and then guess at the vowels, the double letters or the silent letters. A missing letters worksheet
            points their attention at exactly those spots, while the letters that are shown keep the word recognizable.
          </p>
          <p>
            Hiding only the vowels is a good first step, because vowel sounds are the hardest to match to letters in
            English (the same sound is spelled differently in <em>rain</em>, <em>play</em> and <em>eight</em>). Once a
            child can do that, switch to <em>Any letters</em> so consonant patterns like <em>ck</em>, <em>ph</em> and
            double letters are tested too.
          </p>
        </section>

        <section>
          <h2>What the generator checks</h2>
          <ul>
            <li>
              <strong>Every word keeps at least one letter.</strong> At least one letter is hidden and at least one is
              shown, so no line is blank or already finished.
            </li>
            <li>
              <strong>No word looks like another on your list.</strong> With CAT and CUT on the same sheet, C _ T is
              never shown, because it could be either. A letter that tells them apart is put back.
            </li>
            <li>
              <strong>Gaps are spread out.</strong> Where it can, the generator avoids hiding two letters side by side,
              which makes a word much harder to recognize.
            </li>
            <li>
              <strong>Words that can&apos;t be used are named.</strong> A word that&apos;s too short or too long for the
              level is listed above the worksheet with the reason.
            </li>
          </ul>
        </section>

        <section>
          <h2>Common questions</h2>

          <h3>Can I hide the same letters every time?</h3>
          <p>
            The letters are picked at random for each sheet, but the preview shows exactly what will print. Press{' '}
            <em>Shuffle again</em> until you get a version you like.
          </p>

          <h3>What happens with words like GYM that have no vowels?</h3>
          <p>
            When vowels are chosen but a word has none (Y isn&apos;t counted as a vowel), the generator hides another
            letter instead, so every word still has a gap.
          </p>

          <h3>Is it free to use?</h3>
          <p>Yes. Make and print as many worksheets as you need, with no account.</p>

          <h3>Are my words stored anywhere?</h3>
          <p>Only in this browser, so you can come back to the same list. Nothing is sent to us.</p>
        </section>

        <section>
          <h2>More word activities</h2>
          <ul>
            <li>
              <Link href="/word-scramble-generator">Word Scramble Generator</Link>: mix up each word&apos;s letters to put
              back in order.
            </li>
            <li>
              <Link href="/spelling-practice-worksheet">Spelling and Handwriting Practice</Link>: trace and copy each word,
              or look, cover, write and check.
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
