import Link from 'next/link'

// Author and "Updated" line under each guide's heading.
// `updated` is an ISO date (YYYY-MM-DD) of the last real change to the guide's content.
export default function GuideByline({ updated }) {
  const label = new Date(`${updated}T12:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  })

  return (
    <p style={{ marginTop: -8, fontSize: 14, color: '#666' }}>
      By the <Link href="/about">WordUnscramblr team</Link> at Winged Markets, LLC · Updated{' '}
      <time dateTime={updated}>{label}</time>
    </p>
  )
}
