import HomeTool from '@/components/pages/HomeTool'

export const metadata = {
  title: { absolute: 'Word Unscrambler: Unscramble Letters & Find Words | WordUnscramblr' },
  description:
    'Free word unscrambler. Enter your letters to find every word you can make, for Scrabble, Words With Friends, Wordle and crosswords.',
  alternates: { canonical: '/' },
}

export default function Page() {
  return <HomeTool />
}
