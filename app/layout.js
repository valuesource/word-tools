import './globals.css'
import './puzzles.css'
import './teacher-pack.css'
import Script from 'next/script'
import Header from '@/components/Header'
import Footer from '@/components/Footer'

export const metadata = {
  metadataBase: new URL('https://wordunscramblr.net'),
  title: {
    default: 'WordUnscramblr: Word Unscrambler & Word Finder',
    template: '%s | WordUnscramblr',
  },
  description:
    'Unscramble letters, find words for Scrabble and Wordle, play a free daily crossword, and learn a new word every day.',
  applicationName: 'WordUnscramblr',
  openGraph: {
    type: 'website',
    siteName: 'WordUnscramblr',
    url: '/',
  },
  twitter: { card: 'summary' },
  // Tells Google which AdSense account owns the site (site verification).
  other: { 'google-adsense-account': 'ca-pub-3078298049541588' },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* AdSense as Google gives it: a plain async tag in <head>. next/script adds a
            data-nscript attribute that AdSense warns about. It also loads Google's
            consent message (Privacy & messaging) for EEA, UK and Swiss visitors. */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3078298049541588"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-Y2S27B0Z0Y" strategy="afterInteractive" />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-Y2S27B0Z0Y');
          `}
        </Script>
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "wnnu98cxqk");
          `}
        </Script>

        <Header />

        {children}

        <Footer />
      </body>
    </html>
  )
}
