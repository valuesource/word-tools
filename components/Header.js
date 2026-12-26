import Link from 'next/link'

const links = [
  {
    href: '/',
    label: 'Home',
  },
  {
    href: '/wordle-solver',
    label: 'Wordle Solver',
  },
  {
    href: '/word-lists',
    label: 'Word Lists',
  },
  {
    href: '/worksheets',
    label: 'Worksheets',
  },
  {
    href: '/guides',
    label: 'Guides',
  },
  {
  href: '/word-of-the-day',
  label: 'Word Of The Day',
},
 {
  href: '/crossword',
  label: 'The Daily Grid',
},
]

export default function Header() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="site-logo">
          Word<span>Unscramblr</span>
        </Link>

        <nav className="site-nav" aria-label="Main">
          {links.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
