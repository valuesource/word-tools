'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { sendContactMessage } from '@/app/contact/actions'
import { TOPICS } from '@/lib/contact'

const field = {
  display: 'block',
  width: '100%',
  marginTop: 6,
  padding: '10px 12px',
  font: 'inherit',
  border: '1px solid var(--border)',
  borderRadius: 10,
  background: '#fff',
  boxSizing: 'border-box',
}
const label = { display: 'block', fontWeight: 600, marginBottom: 16 }

export default function ContactForm() {
  const [state, formAction, pending] = useActionState(sendContactMessage, {})
  // Time the form was shown; the server rejects anything sent back too fast.
  const [startedAt] = useState(() => Date.now())

  if (state.ok) {
    return (
      <div className="card" role="status" style={{ borderLeft: '4px solid #16a34a' }}>
        <h2 style={{ marginTop: 0 }}>Thank you!</h2>
        <p style={{ marginBottom: 0 }}>
          Your message has been sent. We usually reply within 2 business days.
        </p>
      </div>
    )
  }

  const v = state.values || {}
  return (
    <form action={formAction} className="card" style={{ maxWidth: 640, position: 'relative' }}>
      <label style={label}>
        Name
        <input name="name" type="text" required maxLength={100} autoComplete="name" defaultValue={v.name} style={field} />
      </label>

      <label style={label}>
        Email
        <input name="email" type="email" required maxLength={200} autoComplete="email" defaultValue={v.email} style={field} />
      </label>

      <label style={label}>
        Topic
        <select name="topic" required defaultValue={v.topic || ''} style={field}>
          <option value="" disabled>Choose a topic</option>
          {TOPICS.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </label>

      <label style={label}>
        Message
        <textarea name="message" required minLength={10} maxLength={5000} rows={7} defaultValue={v.message} style={field} />
      </label>

      {/* Honeypot: hidden from people and screen readers; bots fill it in. */}
      <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input type="hidden" name="started_at" value={startedAt} />

      {state.error && (
        <p role="alert" style={{ color: '#b91c1c', marginTop: 0 }}>
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        style={{
          padding: '10px 22px',
          font: 'inherit',
          fontWeight: 600,
          color: '#fff',
          background: pending ? '#6b7280' : '#2563eb',
          border: 0,
          borderRadius: 10,
          cursor: pending ? 'default' : 'pointer',
        }}
      >
        {pending ? 'Sending…' : 'Send'}
      </button>

      <p style={{ fontSize: 14, color: '#555', marginBottom: 0 }}>
        We only use your email to reply to you. See our <Link href="/privacy-policy">Privacy Policy</Link>.
      </p>
    </form>
  )
}
