import Link from 'next/link'

export const metadata = {
  title: 'About WordUnscramblr',
  description: 'Learn more about WordUnscramblr, our free word game tools, and where our word lists come from.',
  alternates: { canonical: '/about' },
}

export default function AboutPage() {
  return (
    <main className="page" style={{ maxWidth: 900 }}>
      <h1>About WordUnscramblr</h1>

      <p>
        WordUnscramblr is a free online word finder and word unscrambler tool
        built for Scrabble players, Wordle fans, crossword puzzle solvers,
        Words With Friends players, and anyone who enjoys word games.
      </p>

      <p>
        Our tools help users discover words by length, letter combinations,
        starting letters, ending letters, and common patterns.
      </p>

      <h2>What We Offer</h2>

      <ul>
        <li><Link href="/">Word Unscrambler</Link></li>
        <li><Link href="/wordle-solver">Wordle Solver</Link></li>
        <li><Link href="/crossword">The Daily Grid</Link>, a free daily crossword</li>
        <li><Link href="/word-of-the-day">Word Of The Day</Link>, on the site and by email</li>
        <li><Link href="/word-lists">Word lists</Link> by length, starting letter, ending letter and pattern</li>
        <li><Link href="/guides">Guides</Link> to Wordle and Scrabble strategy</li>
      </ul>

      <p>
        Our goal is to create fast, simple, and useful tools for word game
        players and puzzle enthusiasts.
      </p>

      <h2>Where Our Words Come From</h2>

      <ul>
        <li>
          Word list: <a href="https://github.com/words/an-array-of-english-words">an-array-of-english-words</a>{' '}
          (MIT License), limited to words of 2 to 15 letters.
        </li>
        <li>
          How common each word is: <a href="https://github.com/hermitdave/FrequencyWords">FrequencyWords</a> by
          Hermit Dave, licensed under{' '}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. We use it to list familiar
          words first.
        </li>
        <li>
          Word Of The Day definitions: WordNet 3.0, Copyright 2006 by Princeton University. All rights reserved.
        </li>
      </ul>

      <p>
        Questions or corrections? <Link href="/contact">Contact us</Link>.
      </p>
    </main>
  )
}