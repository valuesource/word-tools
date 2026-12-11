import { lettersParam } from '@/lib/wordPages'
import InternalLinks from '@/components/InternalLinks'
import SeoContent from '@/components/SeoContent'
import ListPageTemplate from '@/components/ListPageTemplate'
import { getListData, listMetadata, pageQuery, parsePage } from '@/lib/listPage'

const BASE = '/words-starting-with'

async function resolve({ params, searchParams }) {
  const { letter } = await params
  const page = parsePage((await searchParams)?.page)
  const prefix = lettersParam(letter, BASE, { max: 5, query: pageQuery(page) })
  return {
    prefix,
    path: `${BASE}/${prefix}`,
    title: `Words Starting With ${prefix.toUpperCase()}`,
    data: await getListData('starts', prefix, page),
  }
}

export async function generateMetadata(props) {
  const { prefix, path, title, data } = await resolve(props)
  return listMetadata({
    title,
    description: `Find words that start with ${prefix.toUpperCase()} for Scrabble, Wordle, crosswords and other word games.`,
    path,
    page: data.page,
    pages: data.pages,
  })
}

export default async function Page(props) {
  const { prefix, path, title, data } = await resolve(props)
  return (
    <ListPageTemplate
      title={title}
      intro={`Find words that begin with ${prefix.toUpperCase()}.`}
      path={path}
      data={data}
    >
      <SeoContent type="starts" value={prefix} />
      <InternalLinks letters={prefix} />
    </ListPageTemplate>
  )
}
