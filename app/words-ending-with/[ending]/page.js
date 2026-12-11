import { lettersParam } from '@/lib/wordPages'
import InternalLinks from '@/components/InternalLinks'
import SeoContent from '@/components/SeoContent'
import ListPageTemplate from '@/components/ListPageTemplate'
import { getListData, listMetadata, pageQuery, parsePage } from '@/lib/listPage'

const BASE = '/words-ending-with'

async function resolve({ params, searchParams }) {
  const { ending: raw } = await params
  const page = parsePage((await searchParams)?.page)
  const ending = lettersParam(raw, BASE, { max: 6, query: pageQuery(page) })
  return {
    ending,
    path: `${BASE}/${ending}`,
    title: `Words Ending With ${ending.toUpperCase()}`,
    data: await getListData('ends', ending, page),
  }
}

export async function generateMetadata(props) {
  const { ending, path, title, data } = await resolve(props)
  return listMetadata({
    title,
    description: `Find words that end with ${ending.toUpperCase()} for Scrabble, Wordle, crosswords and other word games.`,
    path,
    page: data.page,
    pages: data.pages,
  })
}

export default async function Page(props) {
  const { ending, path, title, data } = await resolve(props)
  return (
    <ListPageTemplate
      title={title}
      intro={`Find words that end with ${ending.toUpperCase()}.`}
      path={path}
      data={data}
    >
      <SeoContent type="ends" value={ending} />
      <InternalLinks letters={ending} />
    </ListPageTemplate>
  )
}
