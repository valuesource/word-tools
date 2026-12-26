'use client'

// /account: sign in by email (a link, or the 6-digit code from the same email, for teachers
// whose email is on another device), see the Teacher Pack, manage billing, saved lists.
// ?next=checkout  came from "Get the Teacher Pack" while signed out: offer checkout after sign-in.
// ?welcome=1      back from Stripe Checkout: wait for the webhook to switch the pack on.

import Link from 'next/link'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { PRICE_YEARLY_LABEL } from '@/lib/teacherPack/config'
import {
  deleteWordList,
  goTo,
  listWordLists,
  refreshStatus,
  sendSignInEmail,
  signOut,
  useTeacherPack,
  verifyCode,
} from '@/lib/teacherPack/browser'
import PlanButton from './PlanButton'

const subscribeNothing = () => () => {}
function useQuery() {
  const search = useSyncExternalStore(subscribeNothing, () => window.location.search, () => '')
  return new URLSearchParams(search)
}

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

export default function AccountPanel() {
  const pack = useTeacherPack()
  const query = useQuery()

  if (!pack.ready) return <p className="tp-panel">Checking whether you&apos;re signed in…</p>
  if (!pack.signedIn) return <SignIn next={query.get('next')} />
  return <Account pack={pack} welcome={query.get('welcome') === '1'} next={query.get('next')} />
}

function SignIn({ next }) {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function send(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await sendSignInEmail(email.trim())
      setSent(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function check(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await verifyCode(email.trim(), code)
    } catch {
      setError('That code didn’t work. Check it, or send a new email.')
      setBusy(false)
    }
  }

  return (
    <div className="tp-panel card">
      <h2>Sign in</h2>
      {next === 'checkout' && (
        <p>Sign in first, then you&apos;ll go on to pay for the Teacher Pack. There&apos;s no password to remember.</p>
      )}
      {!sent ? (
        <form onSubmit={send} className="tp-form">
          <label htmlFor="tp-email" className="wu-label">
            Your email
          </label>
          <input
            id="tp-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button type="submit" className="wu-btn is-primary" disabled={busy}>
            {busy ? 'Sending…' : 'Email me a sign-in link'}
          </button>
          <p className="wu-help">We&apos;ll email you a link and a 6-digit code. Either one signs you in.</p>
        </form>
      ) : (
        <form onSubmit={check} className="tp-form">
          <p>
            We sent an email to <strong>{email}</strong>. Click the link in it, or type the code here (handy if the
            email is on your phone):
          </p>
          <label htmlFor="tp-code" className="wu-label">
            Code
          </label>
          <input
            id="tp-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6,10}"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
          />
          <button type="submit" className="wu-btn is-primary" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
          <p className="wu-help">
            No email after a few minutes? Check your spam folder, or{' '}
            <button type="button" className="tp-link" onClick={() => setSent(false)}>
              try again
            </button>
            .
          </p>
        </form>
      )}
      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

function Account({ pack, welcome, next }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const waiting = welcome && !pack.active

  // Back from Stripe: the webhook usually switches the pack on within a few seconds.
  useEffect(() => {
    if (!waiting) return
    let tries = 0
    const timer = setInterval(() => {
      tries++
      refreshStatus()
      if (tries >= 20) clearInterval(timer)
    }, 2000)
    return () => clearInterval(timer)
  }, [waiting])

  return (
    <>
      <div className="tp-panel card">
        <h2>Your Teacher Pack</h2>
        <p>
          Signed in as <strong>{pack.email}</strong>.
        </p>

        {pack.active ? (
          <>
            <p className="tp-status is-on">
              Your Teacher Pack is on
              {pack.currentPeriodEnd &&
                (pack.cancelAtPeriodEnd
                  ? ` until ${formatDate(pack.currentPeriodEnd)}. It won’t renew.`
                  : `. It renews on ${formatDate(pack.currentPeriodEnd)}.`)}
            </p>
            {welcome && <p>Thank you! Your worksheets now print without the site line, and PDFs and saved lists are ready.</p>}
            {pack.status === 'past_due' && (
              <p className="notice">Your last payment didn&apos;t go through. Please update your card in Manage billing.</p>
            )}
            <p>
              Open the <Link href="/word-search-generator">word search</Link> or{' '}
              <Link href="/word-scramble-generator">word scramble</Link> generator to download PDFs, or any of the{' '}
              <Link href="/worksheets">worksheets</Link> to save and load word lists.
            </p>
          </>
        ) : waiting ? (
          <p className="tp-status" role="status">
            Thank you! Switching your Teacher Pack on… This usually takes a few seconds.
          </p>
        ) : (
          <>
            <p className="tp-status">
              {pack.status === 'canceled' && pack.currentPeriodEnd
                ? `Your Teacher Pack ended on ${formatDate(pack.currentPeriodEnd)}.`
                : 'You don’t have the Teacher Pack.'}{' '}
              The free worksheets are all still yours to use.
            </p>
            {next === 'checkout' || pack.status ? <PlanButton /> : (
              <p>
                <Link href="/teacher-pack">See what the Teacher Pack adds</Link> ({PRICE_YEARLY_LABEL} a year).
              </p>
            )}
          </>
        )}

        <div className="wu-actions">
          {pack.hasBilling && (
            <button
              type="button"
              className="wu-btn"
              disabled={busy}
              onClick={async () => {
                setBusy(true)
                setError('')
                try {
                  await goTo('/api/teacher-pack/portal')
                } catch (err) {
                  setError(err.message)
                  setBusy(false)
                }
              }}
            >
              Manage billing
            </button>
          )}
          <button type="button" className="wu-btn" onClick={signOut}>
            Sign out
          </button>
        </div>
        {pack.hasBilling && (
          <p className="wu-help">Manage billing opens Stripe&apos;s page to cancel, change your card or get receipts.</p>
        )}
        {error && (
          <p className="notice" role="alert">
            {error}
          </p>
        )}
      </div>

      <SavedLists />
    </>
  )
}

function SavedLists() {
  const [lists, setLists] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    listWordLists()
      .then((data) => !cancelled && setLists(data))
      .catch((err) => !cancelled && setError(err.message))
    return () => {
      cancelled = true
    }
  }, [])

  if (error) return <p className="notice">{error}</p>
  if (!lists?.length) return null

  return (
    <div className="tp-panel card">
      <h2>Saved word lists ({lists.length})</h2>
      <ul className="tp-lists">
        {lists.map((l) => (
          <li key={l.id}>
            <span>
              <strong>{l.name}</strong>{' '}
              <span className="wu-help">
                {l.words.split(/[\n,;]+/).filter((w) => w.trim()).length} words, saved {formatDate(l.updated_at)}
              </span>
            </span>
            <button
              type="button"
              className="wu-btn"
              onClick={async () => {
                try {
                  await deleteWordList(l.id)
                  setLists((all) => all.filter((x) => x.id !== l.id))
                } catch (err) {
                  setError(err.message)
                }
              }}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
      <p className="wu-help">Load a list from the Saved lists menu under any worksheet generator.</p>
    </div>
  )
}
