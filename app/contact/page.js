import ContactForm from '@/components/ContactForm'
import { CONTACT_EMAIL } from '@/lib/contact'

export const metadata = {
  title: 'Contact WordUnscramblr',
  description: 'Send WordUnscramblr a question, word suggestion, bug report or partnership idea.',
  alternates: { canonical: '/contact' },
}

export default function ContactPage() {
  return (
    <main className="page" style={{ maxWidth: 900 }}>
      <h1>Contact WordUnscramblr.net</h1>

      <p>
        Questions, word suggestions, bug reports and partnership ideas are all welcome. Use the form below, or email{' '}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We usually reply within 2 business days.
      </p>

      <ContactForm />
    </main>
  )
}
