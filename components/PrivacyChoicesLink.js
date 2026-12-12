'use client'

// Reopens Google's consent message (AdSense Privacy & messaging), using the
// call from Google's AdSense help: googlefc.callbackQueue.push(googlefc.showRevocationMessage).
// The queue is created here if Google's script hasn't loaded yet, so the click
// runs as soon as it does. The message itself only appears for visitors in
// the EEA, UK and Switzerland.
export default function PrivacyChoicesLink() {
  function openChoices(event) {
    event.preventDefault()
    window.googlefc = window.googlefc || {}
    window.googlefc.callbackQueue = window.googlefc.callbackQueue || []
    window.googlefc.callbackQueue.push(() => window.googlefc.showRevocationMessage?.())
  }

  return (
    <a href="#" onClick={openChoices}>
      Privacy choices
    </a>
  )
}
