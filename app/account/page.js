import AccountPanel from '@/components/teacherPack/AccountPanel'

export const metadata = {
  title: 'Your Account',
  description: 'Sign in to your WordUnscramblr Teacher Pack.',
  alternates: { canonical: '/account' },
  robots: { index: false, follow: false },
}

export default function AccountPage() {
  return (
    <main className="page" style={{ maxWidth: 760 }}>
      <h1>Your account</h1>
      <AccountPanel />
    </main>
  )
}
