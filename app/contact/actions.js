'use server'

import { headers } from 'next/headers'
import { Resend } from 'resend'
import { CONTACT_EMAIL, TOPICS } from '@/lib/contact'

// Spam guards (no paid services):
// 1. Honeypot: a hidden "website" field people never see. Bots fill it; we
//    pretend it worked and send nothing.
// 2. Time trap: the form carries the time it was rendered. Anything sent back
//    within 3 seconds is a bot.
// 3. Rate limit: per IP and in total, kept in memory. Vercel reuses a function
//    instance for many requests, so this stops floods, though a cold start
//    resets the counts.
const PER_IP = { max: 3, windowMs: 10 * 60 * 1000 }
const TOTAL = { max: 30, windowMs: 60 * 60 * 1000 }
const hits = new Map() // key -> array of timestamps

function overLimit(key, { max, windowMs }) {
  const now = Date.now()
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs)
  if (recent.length >= max) {
    hits.set(key, recent)
    return true
  }
  recent.push(now)
  hits.set(key, recent)
  if (hits.size > 5000) hits.clear() // never let the map grow without bound
  return false
}

const clean = (value, max) => String(value ?? '').trim().slice(0, max)
const oneLine = (value) => value.replace(/[\r\n]+/g, ' ')
const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

export async function sendContactMessage(_prev, formData) {
  const values = {
    name: clean(formData.get('name'), 100),
    email: clean(formData.get('email'), 200),
    topic: clean(formData.get('topic'), 50),
    message: clean(formData.get('message'), 5000),
  }

  // Honeypot or too fast: look successful so bots learn nothing.
  const startedAt = Number(formData.get('started_at'))
  if (clean(formData.get('website'), 200) || !startedAt || Date.now() - startedAt < 3000) {
    return { ok: true }
  }

  if (!values.name) return { error: 'Please enter your name.', values }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) return { error: 'Please enter a valid email address.', values }
  if (!TOPICS.includes(values.topic)) return { error: 'Please choose a topic.', values }
  if (values.message.length < 10) return { error: 'Please write a little more in your message.', values }
  if ((values.message.match(/https?:\/\//gi) || []).length > 3) {
    return { error: 'Please include no more than 3 links.', values }
  }

  const h = await headers()
  const ip = h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'
  if (overLimit(`ip:${ip}`, PER_IP) || overLimit('total', TOTAL)) {
    return {
      error: `Too many messages right now. Please try again later or email ${CONTACT_EMAIL}.`,
      values,
    }
  }

  if (!process.env.RESEND_API_KEY) {
    console.error('Contact form: RESEND_API_KEY is not set')
    return { error: `Sorry, the form isn't working right now. Please email ${CONTACT_EMAIL}.`, values }
  }

  const subject = oneLine(`[Contact] ${values.topic} from ${values.name}`)
  // Some inboxes (AgentMail's Reply button among them) answer the From address
  // (word@) and ignore Reply-To, so put the visitor's address first, as a link.
  const replyLink = `mailto:${encodeURIComponent(values.email)}?subject=${encodeURIComponent(`Re: ${subject}`)}`
  const footer = `Sent from the contact form on wordunscramblr.net. To answer, write to ${values.email}, not word@.`

  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: 'WordUnscramblr Contact Form <word@wordunscramblr.net>',
    to: process.env.CONTACT_TO_EMAIL || CONTACT_EMAIL,
    replyTo: values.email,
    subject,
    text: [
      `Reply to: ${values.email}`,
      '',
      `Name: ${values.name}`,
      `Topic: ${values.topic}`,
      '',
      values.message,
      '',
      `-- ${footer}`,
    ].join('\n'),
    html: [
      `<p style="font-size:16px"><strong>Reply to:</strong> <a href="${escapeHtml(replyLink)}">${escapeHtml(values.email)}</a></p>`,
      `<p><strong>Name:</strong> ${escapeHtml(values.name)}<br><strong>Topic:</strong> ${escapeHtml(values.topic)}</p>`,
      `<p style="white-space:pre-wrap">${escapeHtml(values.message)}</p>`,
      `<p style="color:#666;font-size:12px">${escapeHtml(footer)}</p>`,
    ].join('\n'),
  })

  if (error) {
    console.error('Contact form: Resend error', error.name, error.message)
    return { error: `Sorry, your message didn't send. Please try again or email ${CONTACT_EMAIL}.`, values }
  }

  return { ok: true }
}
