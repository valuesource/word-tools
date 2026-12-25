'use client'

import Link from 'next/link'

// "Privacy choices" in the footer.
// Google's consent tool (AdSense Privacy & messaging) only loads for visitors in
// the EEA, UK and Switzerland. When it is running, the click reopens its message,
// using the call from Google's AdSense help:
// googlefc.callbackQueue.push(googlefc.showRevocationMessage).
// Everywhere else (and without JavaScript) the link goes to the Advertising
// section of the privacy policy, which has the ad opt-out links.
export default function PrivacyChoicesLink() {
  function openChoices(event) {
    const consentToolRunning =
      typeof window.__tcfapi === 'function' || typeof window.googlefc?.showRevocationMessage === 'function'
    if (!consentToolRunning) return // follow the href
    event.preventDefault()
    window.googlefc = window.googlefc || {}
    window.googlefc.callbackQueue = window.googlefc.callbackQueue || []
    window.googlefc.callbackQueue.push(() => window.googlefc.showRevocationMessage?.())
  }

  return (
    <Link href="/privacy-policy#advertising" onClick={openChoices}>
      Privacy choices
    </Link>
  )
}
