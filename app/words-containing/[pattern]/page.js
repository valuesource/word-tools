import { lettersParam } from '@/lib/wordPages'
import InternalLinks from '@/components/InternalLinks'
import SeoContent from '@/components/SeoContent'
import ListPageTemplate from '@/components/ListPageTemplate'
import { getListData, listMetadata, pageQuery, parsePage } from '@/lib/listPage'

const BASE = '/words-containing'

async function resolve({ params, searchParams }) {
  const { pattern: raw } = await params
  const page = parsePage((await searchParams)?.page)
  const pattern = lettersParam(raw, BASE, { max: 10, query: pageQuery(page) })
  return {
    pattern,
    path: `${BASE}/${pattern}`,
    title: `Words Containing ${pattern.toUpperCase()}`,
    data: await getListData('contains', pattern, page),
  }
}

export async function generateMetadata(props) {
  const { pattern, path, title, data } = await resolve(props)
  return listMetadata({
    title,
    description: `Find words that contain ${pattern.toUpperCase()} for Wordle, Scrabble, crossword puzzles, and word games.`,
    path,
    page: data.page,
    pages: data.pages,
  })
}

export default async function Page(props) {
  const { pattern, path, title, data } = await resolve(props)
  return (
    <ListPageTemplate
      title={title}
      intro={`Browse words that contain the letters ${pattern.toUpperCase()}.`}
      path={path}
      data={data}
    >
      <SeoContent type="letters" letters={pattern} />
      <InternalLinks letters={pattern} />
    </ListPageTemplate>
  )
}
