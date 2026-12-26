import Link from 'next/link'

export const metadata = {
  title: 'About WordUnscramblr',
  description:
    'WordUnscramblr is a free word finder for Scrabble, Wordle, Words With Friends and crossword players, run by Winged Markets, LLC.',
  alternates: { canonical: '/about' },
}

export default function AboutPage() {
  return (
    <main className="page" style={{ maxWidth: 900 }}>
      <h1>About WordUnscramblr</h1>

      <p>
        WordUnscramblr is a free word finder for Scrabble, Wordle, Words With Friends and crossword players. Type in
        your letters and it shows every word you can make, with familiar words first.
      </p>

      <h2>Who runs it</h2>
      <p>WordUnscramblr.net is an asset fully built, owned, and run by Winged Markets, LLC.</p>
      <p>
        The founder of Winged Markets, LLC was searching for a way to have easy access to words and meanings readily
        available as he wrote content for the various websites and products Winged Markets published. He thought it
        would be like &ldquo;Click, Click, Boom&rdquo;, but it turned out to be a major task that at first was
        discouraging enough to make him consider abandoning the task.
      </p>
      <p>
        However, upon considering how intricate the task was led him to think that it would be a journey worth taking
        because of what he could learn about the most basic asset of the internet... words.
      </p>
      <p>
        Intentionally wordless pages are estimated to make up well under 0.01% of the active web, and most of those are
        gag or joke sites, exploitive art, or wordless or visual experiments. There probably would not be an internet if we
        could not post or communicate with words.
      </p>

      <h2>What you can do here</h2>
      <ul>
        <li>
          <Link href="/">Unscramble letters</Link> and find every word they make.
        </li>
        <li>
          Read our <Link href="/guides">strategy guides</Link> for Wordle and Scrabble.
        </li>
        <li>
          Solve Wordle with the <Link href="/wordle-solver">Wordle Solver</Link>, using the letters and positions you
          know to find those you don&apos;t know.
        </li>
        <li>
          Browse <Link href="/word-lists">word lists</Link> by length, first letter, last letter or letter pattern,
          each with an at-a-glance summary and a chart.
        </li>
        <li>
          Play <Link href="/crossword">The Daily Grid</Link>, a free daily crossword with an archive.
        </li>
        <li>
          If you don&apos;t want to or can&apos;t visit WordUnscramblr.net every day, you can get the{' '}
          <Link href="/word-of-the-day">Word of the Day</Link> by email, with its definition, Scrabble value, Wordle
          suitability, and possibly other notes on why it is the word of the day.
        </li>
      </ul>

      <h2>How we score words</h2>
      <p>
        Points use the standard Scrabble tile values, so Q and Z are worth 10 and E is worth 1. Bonus squares
        aren&apos;t counted, so your real score on the board can be higher.
      </p>

      <h2>Where our words come from</h2>
      <p>
        Our word lists come from{' '}
        <a href="https://github.com/words/an-array-of-english-words">an-array-of-english-words</a> (MIT License) and
        cover words of 2 to 15 letters. <a href="https://github.com/hermitdave/FrequencyWords">FrequencyWords</a> by
        Hermit Dave (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>) puts familiar words
        first. Meanings for Word of the Day and the word-list pages come from WordNet 3.0, &copy; 2006 Princeton
        University. Some words on our site
        may not be in every game&apos;s official dictionary, so check your game&apos;s rules if a play is challenged.
      </p>

      <h2>Get in touch</h2>
      <p>
        Found a missing word or a bug, or have an idea? Send us a note on the <Link href="/contact">Contact page</Link>.
        We usually reply within 2 days.
      </p>
    </main>
  )
}
