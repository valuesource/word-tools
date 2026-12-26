'use client'

// The one line under each worksheet generator.
// - Free visitors: a quiet line linking to /teacher-pack. Nothing is blocked.
// - Teacher Pack on: saved word lists (load / save) and, on the word search and word scramble,
//   a clean PDF download with up to 30 versions.

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { MAX_LIST_NAME, MAX_LISTS, MAX_VERSIONS } from '@/lib/teacherPack/config'
import { downloadPdf, listWordLists, saveWordList, useTeacherPack } from '@/lib/teacherPack/browser'

const VERSION_OPTIONS = [1, 2, 3, 4, 5, 10, 15, 20, 25, 30].filter((n) => n <= MAX_VERSIONS)

/**
 * @param {object} props
 * @param {string} props.id            prefix for element ids
 * @param {string} props.words         the list the worksheet uses now (saved as is)
 * @param {(words: string) => void} props.onLoad  puts a saved list into the tool
 * @param {() => object} [props.pdfRequest]       body for /api/teacher-pack/pdf (search and scramble only)
 * @param {string} [props.pdfName]     file name for the download
 */
export default function TeacherPackBar({ id, words, onLoad, pdfRequest, pdfName = 'worksheet.pdf' }) {
  const pack = useTeacherPack()

  if (!pack.active) {
    return (
      <p className="tp-bar is-free">
        Making worksheets every week? The <Link href="/teacher-pack">Teacher Pack</Link> adds clean PDF downloads,
        saved word lists and a different version for every student.
      </p>
    )
  }
  return <MemberBar id={id} words={words} onLoad={onLoad} pdfRequest={pdfRequest} pdfName={pdfName} />
}

function MemberBar({ id, words, onLoad, pdfRequest, pdfName }) {
  const [lists, setLists] = useState(null)
  const [chosen, setChosen] = useState('')
  const [name, setName] = useState('')
  const [versions, setVersions] = useState('1')
  const [busy, setBusy] = useState('')
  const [message, setMessage] = useState('')

  const load = useCallback(async () => {
    try {
      setLists(await listWordLists())
    } catch (err) {
      setMessage(err.message)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    listWordLists()
      .then((data) => !cancelled && setLists(data))
      .catch((err) => !cancelled && setMessage(err.message))
    return () => {
      cancelled = true
    }
  }, [])

  async function save(e) {
    e.preventDefault()
    if (!name.trim()) return
    setBusy('save')
    setMessage('')
    try {
      await saveWordList(name.trim(), words)
      setMessage(`Saved “${name.trim()}”.`)
      setName('')
      await load()
    } catch (err) {
      setMessage(err.message)
    } finally {
      setBusy('')
    }
  }

  async function pdf() {
    setBusy('pdf')
    setMessage('')
    try {
      await downloadPdf({ ...pdfRequest(), versions: Number(versions) }, pdfName)
      setMessage(Number(versions) > 1 ? `Downloaded ${versions} versions, each with its answer key.` : 'Downloaded.')
    } catch (err) {
      setMessage(err.message)
    } finally {
      setBusy('')
    }
  }

  return (
    <div className="tp-bar is-member" aria-label="Teacher Pack">
      <span className="tp-badge">Teacher Pack</span>

      {pdfRequest && (
        <div className="tp-group">
          <label htmlFor={`${id}-versions`} className="wu-label">
            Versions
          </label>
          <select id={`${id}-versions`} value={versions} onChange={(e) => setVersions(e.target.value)}>
            {VERSION_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n === 1 ? '1 version' : `${n} versions`}
              </option>
            ))}
          </select>
          <button type="button" className="wu-btn is-primary" onClick={pdf} disabled={busy === 'pdf'}>
            {busy === 'pdf' ? 'Making PDF…' : 'Download PDF'}
          </button>
        </div>
      )}

      <div className="tp-group">
        <label htmlFor={`${id}-lists`} className="wu-label">
          Saved lists
        </label>
        <select
          id={`${id}-lists`}
          value={chosen}
          onChange={(e) => {
            const list = lists?.find((l) => l.id === e.target.value)
            setChosen('')
            if (list) {
              onLoad(list.words)
              setMessage(`Loaded “${list.name}”.`)
            }
          }}
        >
          <option value="">{lists === null ? 'Loading…' : lists.length ? 'Load a saved list…' : 'No saved lists yet'}</option>
          {(lists || []).map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </select>
      </div>

      <form className="tp-group" onSubmit={save}>
        <label htmlFor={`${id}-save-name`} className="wu-label">
          Save this list as
        </label>
        <input
          id={`${id}-save-name`}
          type="text"
          value={name}
          maxLength={MAX_LIST_NAME}
          placeholder="e.g. Week 3 spelling"
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit" className="wu-btn" disabled={busy === 'save' || !name.trim() || !words.trim()}>
          Save
        </button>
      </form>

      {message && (
        <p className="tp-message" role="status">
          {message}
        </p>
      )}
      {lists && lists.length >= MAX_LISTS && (
        <p className="tp-message">
          You have {MAX_LISTS} saved lists, the most there&apos;s room for. Delete some on your{' '}
          <Link href="/account">account page</Link>.
        </p>
      )}
    </div>
  )
}
