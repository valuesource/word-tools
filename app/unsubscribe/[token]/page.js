import Link from 'next/link'

export const metadata = {
  title: 'Unsubscribe',
  robots: { index: false, follow: false },
}

export default async function UnsubscribePage({ params, searchParams }) {
  const { token } = await params
  const query = (await searchParams) || {}

  let heading = 'Unsubscribe from Word Of The Day?'
  let text = 'Press the button below and we will stop sending you Word Of The Day emails.'
  if (query.done) {
    heading = 'You have been unsubscribed'
    text = 'You will no longer receive Word Of The Day emails.'
  } else if (query.error) {
    heading = 'Unsubscribe Error'
    text = 'We could not process your unsubscribe request. Please try again, or email contact@wordunscramblr.net.'
  }

  return (
    <main className="page">
      <section className="card">
        <h1>{heading}</h1>
        <p>{text}</p>

        {!query.done && (
          <form action={`/api/unsubscribe/${encodeURIComponent(token)}`} method="POST">
            <button
              type="submit"
              style={{ padding: '12px 20px', fontSize: 16, borderRadius: 8, border: 'none', background: '#111', color: '#fff', cursor: 'pointer' }}
            >
              Unsubscribe
            </button>
          </form>
        )}

        <p style={{ marginTop: 24 }}>
          <Link href="/">Return to WordUnscramblr</Link>
        </p>
      </section>
    </main>
  )
}
