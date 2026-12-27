// POST /api/teacher-pack/pdf: a clean PDF (no site line) of a word search or word scramble,
// with up to 30 versions, each followed by its answer key. Teacher Pack members only:
// 401 when signed out, 402 when the pack is off.
// Body: { tool, words, level, seed, versions, paper, look, size?, directions?, mixOrder? }

import { requireUser } from '@/lib/teacherPack/server'
import { makeTeacherPdf, readPdfRequest } from '@/lib/teacherPack/pdf'
import { tooMany, withinLimit } from '@/lib/rateLimit'

export const dynamic = 'force-dynamic'

export async function POST(request) {
  const { user, active, response } = await requireUser(request)
  if (response) return response
  if (!active) return Response.json({ error: 'PDF downloads are part of the Teacher Pack.' }, { status: 402 })
  if (!(await withinLimit('pdf', user.id))) {
    return tooMany('You’ve made 30 PDFs in the last hour. Please wait a little before making more.')
  }

  let body
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Bad request.' }, { status: 400 })
  }
  const { options, error } = readPdfRequest(body)
  if (error) return Response.json({ error }, { status: 400 })

  const { bytes, puzzles } = await makeTeacherPdf(options)
  const empty = options.tool === 'search' ? !puzzles[0].placements.length : !puzzles[0].items.length
  if (empty) return Response.json({ error: 'Add some words first.' }, { status: 400 })

  const name =
    (options.look.title || (options.tool === 'search' ? 'word search' : 'word scramble'))
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'worksheet'
  return new Response(bytes, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${name}.pdf"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
