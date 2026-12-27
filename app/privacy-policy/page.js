import Link from 'next/link'

export const metadata = {
  title: 'Privacy Policy',
  description: 'How WordUnscramblr uses cookies, analytics, advertising, and the information you give us.',
  alternates: { canonical: '/privacy-policy' },
}

const UPDATED = 'December 26, 2026'

export default function PrivacyPolicyPage() {
  return (
    <main className="page" style={{ maxWidth: 900 }}>
      <h1>Privacy Policy</h1>
      <p><em>Last updated: {UPDATED}</em></p>

      <p>
        This policy explains what information WordUnscramblr (wordunscramblr.net) collects, how it is used, and the
        choices you have. You can use the word tools without creating an account.
      </p>

      <h2>Information you give us</h2>
      <ul>
        <li>
          <strong>Word Of The Day emails.</strong> If you subscribe, we store your email address and the date you
          subscribed so we can send you one email a day. We use{' '}
          <a href="https://resend.com/legal/privacy-policy">Resend</a> to deliver these emails. Every email has an
          unsubscribe link, and you can unsubscribe at any time.
        </li>
        <li>
          <strong>Contact messages.</strong> If you use our <Link href="/contact">contact form</Link> or email us,
          we receive your name, email address, topic and message. Form messages are delivered by{' '}
          <a href="https://resend.com/legal/privacy-policy">Resend</a>, and all messages to our contact address are
          kept in our inbox at <a href="https://www.agentmail.to/legal/privacy">AgentMail</a>. We use them only to reply
          to you.
        </li>
        <li>
          <strong>Teacher Pack account.</strong> If you sign in, we store your email address, whether your Teacher Pack
          is on and until when, and the word lists you choose to save. Sign-in is handled by{' '}
          <a href="https://supabase.com/privacy">Supabase</a>, which emails you a sign-in link and code (sent through{' '}
          <a href="https://resend.com/legal/privacy-policy">Resend</a>).
        </li>
        <li>
          <strong>Payments.</strong> Teacher Pack payments are made on{' '}
          <a href="https://stripe.com/privacy">Stripe</a>&apos;s page. Stripe collects your card details and billing
          information; we never see or store your card number. Stripe tells us whether the payment went through and
          when your Teacher Pack renews or ends.
        </li>
        <li>
          <strong>Crossword progress.</strong> The Daily Grid saves your progress so you can come back to a puzzle.
          It is stored under a random ID kept in your browser (or under your account if you are signed in). It does
          not include your name or email address.
        </li>
        <li>
          <strong>Letters you search for</strong> are used to show results. They are part of the page address, so
          they may appear in our analytics and server logs.
        </li>
        <li>
          <strong>Usage limits.</strong> To stop automated overuse, we count how often each visitor uses the dictionary
          lookup on our worksheets and how often each Teacher Pack account makes a PDF. Visitors are counted by a
          scrambled (hashed) form of their IP address, never the address itself, and the counts are deleted within
          about a day. Printing and making worksheets in your browser is never counted.
        </li>
      </ul>
      <p>
        This information is stored with our database provider, <a href="https://supabase.com/privacy">Supabase</a>,
        and our website host, <a href="https://vercel.com/legal/privacy-policy">Vercel</a>. We do not sell it.
      </p>

      <h2>Analytics</h2>
      <p>
        We use <a href="https://policies.google.com/privacy">Google Analytics</a> and{' '}
        <a href="https://privacy.microsoft.com/privacystatement">Microsoft Clarity</a> to understand how visitors use
        the site, such as which pages are visited, how long visits last, and what device and browser are used.
        Microsoft Clarity may record how you move and click on a page to help us improve its design. These services
        use cookies and similar technologies. You can opt out of Google Analytics with the{' '}
        <a href="https://tools.google.com/dlpage/gaoptout">Google Analytics opt-out browser add-on</a>.
      </p>

      <h2 id="advertising">Advertising</h2>
      <p>We show ads through Google AdSense.</p>
      <ul>
        <li>Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites.</li>
        <li>
          Google&apos;s use of advertising cookies enables it and its partners to serve ads to you based on your visits to
          this site and/or other sites on the Internet.
        </li>
        <li>
          You may opt out of personalized advertising by visiting{' '}
          <a href="https://adssettings.google.com">Google Ads Settings</a>. You can also opt out of some third-party
          vendors&apos; use of cookies for personalized advertising at{' '}
          <a href="https://www.aboutads.info/choices/">www.aboutads.info/choices</a>.
        </li>
        <li>
          Learn more about <a href="https://policies.google.com/technologies/partner-sites">how Google uses information from sites that use its services</a>.
        </li>
      </ul>
      <p>
        Visitors in the European Economic Area, the UK and Switzerland see a consent message from Google before
        personalized ads are shown, and can change their choice at any time with the Privacy choices link at the bottom
        of every page.
      </p>
      <h2>Cookies</h2>
      <p>
        Cookies are small files stored by your browser. Besides the analytics and advertising cookies above, the site
        uses your browser&apos;s local storage to remember crossword progress, the last word list (and meanings) you
        used in the worksheet generators, and, if you sign in, to keep you signed in. You can block or delete cookies in your
        browser settings; the word tools will keep working.
      </p>

      <h2>Children</h2>
      <p>
        WordUnscramblr is a general-audience site and is not directed to children under 13. We do not knowingly collect
        personal information from children under 13. If you believe a child has subscribed to our emails, contact us
        and we will delete the address.
      </p>

      <h2>Your choices and rights</h2>
      <p>
        You can ask us to show, correct or delete the information we hold about you, such as your email address, by
        emailing <a href="mailto:contact@wordunscramblr.net">contact@wordunscramblr.net</a>. Depending on where you
        live (for example the EU, UK or California), you may have additional rights, which we will honor.
      </p>

      <h2>Changes to this policy</h2>
      <p>We may update this policy. The date at the top shows when it last changed.</p>

      <h2>Contact</h2>
      <p>
        Questions about this policy? Email <a href="mailto:contact@wordunscramblr.net">contact@wordunscramblr.net</a> or
        use our <Link href="/contact">contact page</Link>.
      </p>
    </main>
  )
}
