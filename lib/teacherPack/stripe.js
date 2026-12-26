// Stripe client for the Teacher Pack (server only). Keys come from Vercel's environment:
// STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, STRIPE_PRICE_YEARLY (test-mode values for Preview
// and Development, live values for Production).

import Stripe from 'stripe'

let client = null

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) throw new Error('STRIPE_SECRET_KEY is not set')
  if (!client) client = new Stripe(key)
  return client
}

export function stripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_YEARLY)
}

export const yearlyPriceId = () => process.env.STRIPE_PRICE_YEARLY || ''
export const webhookSecret = () => process.env.STRIPE_WEBHOOK_SECRET || ''
