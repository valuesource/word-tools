'use client'

// The "Get the Teacher Pack" button on /teacher-pack.
// Signed out: goes to /account to sign in first (and comes back to checkout from there).
// Signed in: opens Stripe Checkout. Already on: links to the account page.

import Link from 'next/link'
import { useState } from 'react'
import { PRICE_YEARLY_LABEL } from '@/lib/teacherPack/config'
import { goTo, useTeacherPack } from '@/lib/teacherPack/browser'

export default function PlanButton() {
  const pack = useTeacherPack()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (pack.active) {
    return (
      <p className="tp-plan-note">
        Your Teacher Pack is on. <Link href="/account">Go to your account</Link>.
      </p>
    )
  }

  if (!pack.signedIn) {
    return (
      <div>
        <Link className="wu-btn is-primary tp-cta" href="/account?next=checkout">
          Get the Teacher Pack, {PRICE_YEARLY_LABEL} a year
        </Link>
        <p className="tp-plan-note">You&apos;ll sign in with your email first. No password.</p>
      </div>
    )
  }

  return (
    <div>
      <button
        type="button"
        className="wu-btn is-primary tp-cta"
        disabled={busy}
        onClick={async () => {
          setBusy(true)
          setError('')
          try {
            await goTo('/api/teacher-pack/checkout')
          } catch (err) {
            setError(err.message)
            setBusy(false)
          }
        }}
      >
        {busy ? 'Opening checkout…' : `Get the Teacher Pack, ${PRICE_YEARLY_LABEL} a year`}
      </button>
      <p className="tp-plan-note">Signed in as {pack.email}. Payment is on Stripe&apos;s secure page.</p>
      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
