import WordleSolverTool from '@/components/pages/WordleSolverTool'

export const metadata = {
  title: 'Wordle Solver',
  description:
    'Enter your Wordle guesses and colors to see every possible answer that is left, ranked by how likely it is.',
  alternates: { canonical: '/wordle-solver' },
}

export default function Page() {
  return <WordleSolverTool />
}
