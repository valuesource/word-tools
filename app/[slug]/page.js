import { notFound } from 'next/navigation'
import InternalLinks from '@/components/InternalLinks'
import SeoContent from '@/components/SeoContent'
import ListPageTemplate from '@/components/ListPageTemplate'
import { getListData, listMetadata, parsePage } from '@/lib/listPage'

function lengthFromSlug(slug) {
  const match = /^(\d{1,2})-letter-words$/.exec(slug || '')
  const length = match ? Number(match[1]) : 0
  return length >= 2 && length <= 15 ? length : 0
}

async function resolve({ params, searchParams }) {
  const { slug } = await params
  const length = lengthFromSlug(slug)
  if (!length) notFound()

  const page = parsePage((await searchParams)?.page)
  return {
    length,
    path: `/${length}-letter-words`,
    title: `${length} Letter Words`,
    data: await getListData('length', length, page),
  }
}

export async function generateMetadata({ params, searchParams }) {
  const { slug } = await params
  if (!lengthFromSlug(slug)) return { title: 'Page Not Found', robots: { index: false } }

  const { length, path, title, data } = await resolve({ params, searchParams })
  return listMetadata({
    title,
    description: `Browse ${length} letter words for Wordle, Scrabble, crosswords and other word games, ranked by how common they are and their Scrabble score.`,
    path,
    page: data.page,
    pages: data.pages,
  })
}

export default async function Page(props) {
  const { length, path, title, data } = await resolve(props)
  return (
    <ListPageTemplate
      title={title}
      intro={`Browse ${length} letter words for Wordle, Scrabble, and other word games.`}
      path={path}
      data={data}
    >
      <SeoContent type="length" length={length} />
      <InternalLinks length={length} />
    </ListPageTemplate>
  )
}
