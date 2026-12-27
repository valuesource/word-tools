import Link from 'next/link'
import Breadcrumbs from '@/components/Breadcrumbs'
import JsonLd from '@/components/JsonLd'

const PATH = '/worksheets'
const SITE_URL = 'https://wordunscramblr.net'

export const metadata = {
  title: 'Free Printable Spelling Worksheets',
  description:
    'Turn one spelling or vocabulary list into printable word searches, word scrambles, missing letters, ABC order, handwriting and vocabulary matching worksheets. Free for parents and teachers.',
  alternates: { canonical: PATH },
  openGraph: {
    title: 'Free Printable Spelling Worksheets',
    description: 'Enter one word list and print seven kinds of spelling and vocabulary worksheet.',
    url: PATH,
  },
}

const activities = [
  {
    name: 'Word search',
    gets: 'Find the words hidden in a grid of letters, with a word list and an answer key.',
    href: '/word-search-generator',
  },
  {
    name: 'Word scramble',
    gets: 'Put mixed-up letters back in order to spell each word, with hints, a word bank and an answer key.',
    href: '/word-scramble-generator',
  },
  {
    name: 'Missing letters',
    gets: 'Fill in the gaps to finish each word, such as E L _ P H _ N T, with a word bank and an answer key.',
    href: '/missing-letters-worksheet',
  },
  {
    name: 'Alphabetical order',
    gets: 'Write the words in order from A to Z, or number them, with an answer key.',
    href: '/abc-order-worksheet',
  },
  {
    name: 'Handwriting practice',
    gets: 'Trace or copy each word on handwriting lines.',
    href: '/spelling-practice-worksheet',
  },
  {
    name: 'Spelling practice',
    gets: 'Look, cover, write and check each word.',
    href: '/spelling-practice-worksheet',
  },
  {
    name: 'Vocabulary matching',
    gets: 'Match each word to its meaning: type your own or fill them from the dictionary. With an answer key.',
    href: '/vocabulary-matching-worksheet',
  },
]

const tools = [
  {
    href: '/word-search-generator',
    title: 'Word Search Generator',
    link: 'Make a word search',
    text: 'Your words hidden in a letter grid. Small grids with big letters for young children, diagonal and backward words for adults.',
  },
  {
    href: '/word-scramble-generator',
    title: 'Word Scramble Generator',
    link: 'Make a word scramble',
    text: 'Mixed-up letters to put back in order. First-letter hints and a word bank for young children, no hints for adults.',
  },
  {
    href: '/missing-letters-worksheet',
    title: 'Missing Letters Worksheet',
    link: 'Make a missing letters worksheet',
    text: 'Words with gaps to fill in. Hide just the vowels for young children, or half the letters for a challenge.',
  },
  {
    href: '/abc-order-worksheet',
    title: 'ABC Order Worksheet',
    link: 'Make an ABC order worksheet',
    text: 'Mixed-up words to put in alphabetical order. It tells you whether your list needs the second or third letter.',
  },
  {
    href: '/spelling-practice-worksheet',
    title: 'Spelling and Handwriting Practice',
    link: 'Make a practice sheet',
    text: 'Trace and write or copy each word on handwriting lines, or practice for a test with look, cover, write, check.',
  },
  {
    href: '/vocabulary-matching-worksheet',
    title: 'Vocabulary Matching Worksheet',
    link: 'Make a matching worksheet',
    text: 'Words on one side, meanings on the other. Type your own meanings or fill them in from the dictionary.',
  },
]

export default function WorksheetsPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Printable Spelling Worksheets',
          url: `${SITE_URL}${PATH}`,
          description: 'Free generators that turn a word list into printable spelling activities.',
          hasPart: [
            ...tools.map((t) => ({ '@type': 'WebApplication', name: t.title, url: `${SITE_URL}${t.href}` })),
          ],
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
            { '@type': 'ListItem', position: 2, name: 'Worksheets', item: `${SITE_URL}${PATH}` },
          ],
        }}
      />

      <main className="page">
        <Breadcrumbs items={[{ href: PATH, label: 'Worksheets' }]} />

        <h1>Printable Spelling Worksheets</h1>

        <p>
          Turn your spelling list into printable learning activities. Enter a list once, whether it&apos;s ten spelling
          words, the vocabulary for a science unit or a holiday theme, and make a word search and a word scramble from
          it, then missing letters, ABC order, handwriting, look-cover-write-check and vocabulary matching sheets. The
          worksheets are free, sized for US Letter or A4 paper, and ready in seconds.
        </p>

        <div className="wu-tool-cards">
          {tools.map((t) => (
            <div key={t.href} className="card">
              <span className="wu-tag">Ready to use</span>
              <h2 style={{ marginTop: 10 }}>
                <Link href={t.href}>{t.title}</Link>
              </h2>
              <p>{t.text}</p>
              <p>
                <Link href={t.href}>{t.link}</Link>
              </p>
            </div>
          ))}
        </div>

        <p>
          Making worksheets every week? The <Link href="/teacher-pack">Teacher Pack</Link> adds clean PDF downloads, saved
          word lists and a different version for every student.
        </p>

        <section>
          <h2>One word list, many activities</h2>
          <p>
            Typing the same words into five different websites takes time. Here, the list you enter is remembered in your
            browser, so you can move from one activity to the next and print them all without typing it again.
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table className="wu-table">
              <thead>
                <tr>
                  <th scope="col">Activity</th>
                  <th scope="col">What you get</th>
                </tr>
              </thead>
              <tbody>
                {activities.map((a) => (
                  <tr key={a.name}>
                    <th scope="row">
                      <Link href={a.href}>{a.name}</Link>
                    </th>
                    <td>{a.gets}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2>A week of practice from one spelling list</h2>
          <p>Here&apos;s one way to use a weekly list of 10 to 15 words, with about ten minutes a day:</p>
          <ol>
            <li>
              <strong>Monday: read and say.</strong> Go through the list together. Talk about any word that doesn&apos;t
              sound the way it&apos;s spelled.
            </li>
            <li>
              <strong>Tuesday: word search.</strong> Finding each word letter by letter gets children looking closely at
              its spelling. <Link href="/word-search-generator">Make the word search</Link>.
            </li>
            <li>
              <strong>Wednesday: look, cover, write, check.</strong> Look at a word, cover it, write it from memory, then
              uncover it and check. <Link href="/spelling-practice-worksheet">Make the practice sheet</Link>.
            </li>
            <li>
              <strong>Thursday: word scramble.</strong> Unscrambling means remembering which letters belong and in what
              order. <Link href="/word-scramble-generator">Make the word scramble</Link>, with the word bank on for younger
              children.
            </li>
            <li>
              <strong>Friday: practice test.</strong> Read each word aloud and have your child write it. Any word they
              miss goes on next week&apos;s list.
            </li>
          </ol>
        </section>

        <section>
          <h2>Choosing words for each age</h2>
          <ul>
            <li>
              <strong>Young children:</strong> short, familiar words of three to six letters, and no more than ten or
              twelve at a time. The young levels keep words across and down and use large letters.
            </li>
            <li>
              <strong>Older students:</strong> longer words, subject vocabulary and words that are often misspelled, such
              as <em>separate</em>, <em>because</em> or <em>necessary</em>.
            </li>
            <li>
              <strong>Adults:</strong> anything goes, from themed puzzles for a party to longer words for a challenge. A
              larger letter size helps for easier reading.
            </li>
          </ul>
          <p>
            The ready-made topic lists (animals, Christmas, science, fruit, space and weather) are written for children.
            Words you type yourself aren&apos;t checked for age, so read your list once before handing out a worksheet. The
            generators do screen their own random letters so they don&apos;t spell anything unsuitable by accident.
          </p>
        </section>

        <section>
          <h2>Printing and saving</h2>
          <p>
            Each generator prints only the worksheet, without the website&apos;s menu or ads. Pick US Letter or A4, print at
            100% (&quot;Actual size&quot;), and print the answer key on its own page or straight after the puzzle. To save a
            worksheet, choose <em>Save as PDF</em> in the print window.
          </p>
        </section>

        <section>
          <h2>Need words?</h2>
          <p>
            For word games and challenges, browse our <Link href="/word-lists">word lists</Link> by length, first letter
            or last letter, or learn one new word a day with the <Link href="/word-of-the-day">Word of the Day</Link>.
            These lists come from a general English dictionary, so pick words for children by hand.
          </p>
        </section>
      </main>
    </>
  )
}
