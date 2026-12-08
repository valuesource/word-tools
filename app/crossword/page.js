import DailyGrid from '@/components/pages/DailyGrid'

export const metadata = {
  title: 'The Daily Grid: Free Daily Crossword Puzzle',
  description:
    'A free interlocking crossword every day. Solve on any device, get an unscramble hint when you are stuck, and replay any past day from the archive.',
  alternates: { canonical: '/crossword' },
}

export default function Page() {
  return (
    <main className="dg-page">
      <DailyGrid />
    </main>
  )
}
