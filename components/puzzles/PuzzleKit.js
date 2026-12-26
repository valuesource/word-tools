'use client'

// Shared parts of the puzzle generators: the word box, form fields, printing and sheet headers.
//
// Printing: the sheets are also rendered into a hidden <div class="wu-print-root"> placed directly
// in <body>. While printing, app/puzzles.css hides everything else in <body> (menu, footer, ads),
// and body[data-wu-print] picks the sheets: "puzzle", "key" or "both". Pressing Ctrl+P / Cmd+P
// on a generator page prints both sheets too.

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { TOPICS } from '@/lib/puzzles/topics'

export const STORAGE_KEY = 'wordunscramblr:puzzle-words'

/**
 * The word list, remembered in this browser only (localStorage), so the word search and the
 * word scramble share it. `text` is what's in the box; `committed` is what the puzzle uses.
 * The first render always uses `fallback`, so the server and the browser draw the same page.
 */
export function useSavedWords(fallback) {
  // null on the server and during hydration; the saved list (if any) once in the browser.
  const saved = useSyncExternalStore(subscribeStorage, readSavedWords, () => null)
  const [draft, setText] = useState(null)
  const [chosen, setChosen] = useState(null)

  const commit = useCallback((value) => {
    setChosen(value)
    try {
      window.localStorage.setItem(STORAGE_KEY, value)
    } catch {
      // Not saved; the puzzle still works.
    }
  }, [])

  return { text: draft ?? saved ?? fallback, setText, committed: chosen ?? saved ?? fallback, commit }
}

function readSavedWords() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY)
    return value && value.trim() ? value : null
  } catch {
    return null // storage blocked (private window, settings): the sample list stays
  }
}

function subscribeStorage(onChange) {
  window.addEventListener('storage', onChange) // another tab changed the list
  return () => window.removeEventListener('storage', onChange)
}

const subscribeNothing = () => () => {}

export function WordEntry({ id, text, setText, onTopic }) {
  return (
    <div className="wu-word-entry">
      <label htmlFor={`${id}-words`} className="wu-label">
        Your words
      </label>
      <textarea
        id={`${id}-words`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={8}
        spellCheck
        aria-describedby={`${id}-words-help`}
      />
      <p id={`${id}-words-help`} className="wu-help">
        One word per line, or separate them with commas. Phrases like &quot;polar bear&quot; are fine.
      </p>
      <label htmlFor={`${id}-topic`} className="wu-label">
        Or start from a topic
      </label>
      <select
        id={`${id}-topic`}
        value=""
        onChange={(e) => {
          const topic = TOPICS[e.target.value]
          if (topic) onTopic(topic)
        }}
      >
        <option value="">Choose a topic…</option>
        {Object.entries(TOPICS).map(([key, t]) => (
          <option key={key} value={key}>
            {t.label}
          </option>
        ))}
      </select>
    </div>
  )
}

export function SelectField({ id, label, value, onChange, options }) {
  return (
    <div className="wu-field">
      <label htmlFor={id} className="wu-label">
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
    </div>
  )
}

export function CheckField({ label, checked, onChange }) {
  return (
    <label className="wu-check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /> {label}
    </label>
  )
}

export function TextField({ id, label, value, onChange, placeholder }) {
  return (
    <div className="wu-field">
      <label htmlFor={id} className="wu-label">
        {label}
      </label>
      <input id={id} type="text" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

export const LEVEL_OPTIONS = [
  ['young', 'Young children'],
  ['older', 'Older students'],
  ['adults', 'Adults'],
]

export const PAPER_OPTIONS = [
  ['letter', 'US Letter'],
  ['a4', 'A4'],
]

function setPageSize(paper) {
  let el = document.getElementById('wu-page-size')
  if (!el) {
    el = document.createElement('style')
    el.id = 'wu-page-size'
    document.head.appendChild(el)
  }
  el.textContent = `@page { size: ${paper === 'a4' ? 'A4' : 'letter'} portrait; margin: 0.5in; }`
}

function clearPrint() {
  delete document.body.dataset.wuPrint
  document.getElementById('wu-page-size')?.remove()
}

/** Returns print(mode) for the buttons, and makes Ctrl+P on this page print both sheets. */
export function usePrinter(paper) {
  const paperRef = useRef(paper)
  useEffect(() => {
    paperRef.current = paper
  }, [paper])

  useEffect(() => {
    const before = () => {
      if (!document.body.dataset.wuPrint) document.body.dataset.wuPrint = 'both'
      setPageSize(paperRef.current)
    }
    window.addEventListener('beforeprint', before)
    window.addEventListener('afterprint', clearPrint)
    return () => {
      window.removeEventListener('beforeprint', before)
      window.removeEventListener('afterprint', clearPrint)
      clearPrint()
    }
  }, [])

  return useCallback((mode) => {
    document.body.dataset.wuPrint = mode
    setPageSize(paperRef.current)
    window.print()
  }, [])
}

/** The hidden copy of the sheets that gets printed (see the note at the top). */
export function PrintRoot({ children }) {
  const inBrowser = useSyncExternalStore(subscribeNothing, () => true, () => false)
  return inBrowser ? createPortal(<div className="wu-print-root">{children}</div>, document.body) : null
}

export function SheetHeader({ title, nameLine, instructions, isKey }) {
  return (
    <div className="wu-sheet-head">
      <p className="wu-sheet-title">
        {title}
        {isKey ? ': answer key' : ''}
      </p>
      {nameLine && !isKey && (
        <p className="wu-name-line">
          <span>
            Name: <span className="wu-blank" />
          </span>
          <span>
            Date: <span className="wu-blank is-short" />
          </span>
        </p>
      )}
      {instructions && !isKey && <p className="wu-instructions">{instructions}</p>}
    </div>
  )
}

export function Problems({ problems }) {
  if (!problems.length) return null
  return (
    <div className="notice wu-problems" role="status">
      <strong>
        {problems.length === 1 ? '1 word is' : `${problems.length} words are`} not on the sheet:
      </strong>
      <ul>
        {problems.map((p, i) => (
          <li key={`${p.word}-${i}`}>
            <strong>{p.word}</strong> {p.reason}.
          </li>
        ))}
      </ul>
    </div>
  )
}

/** hasKey={false} (spelling practice) leaves out the answer-key buttons; onShuffle is optional. */
export function Actions({ onCreate, onShuffle, print, canPrint, createLabel, hasKey = true, puzzleLabel = 'Print puzzle' }) {
  return (
    <div className="wu-actions">
      <button type="button" className="wu-btn is-primary" onClick={onCreate}>
        {createLabel}
      </button>
      {onShuffle && (
        <button type="button" className="wu-btn" onClick={onShuffle}>
          Shuffle again
        </button>
      )}
      <span className="wu-actions-gap" />
      <button type="button" className="wu-btn" onClick={() => print('puzzle')} disabled={!canPrint}>
        {hasKey ? puzzleLabel : 'Print worksheet'}
      </button>
      {hasKey && (
        <>
          <button type="button" className="wu-btn" onClick={() => print('key')} disabled={!canPrint}>
            Print answer key
          </button>
          <button type="button" className="wu-btn" onClick={() => print('both')} disabled={!canPrint}>
            Print both
          </button>
        </>
      )}
    </div>
  )
}

/** One blank per hidden letter, the letter itself where it's shown; a gap between the words of a phrase. */
export function LetterCells({ letters, groups, shown, lowercase, isKey = false }) {
  let index = 0
  return (
    <span className="wu-blanks" aria-label={`${letters.length} letters`}>
      {groups.map((len, g) => (
        <span key={g} className="wu-blank-group">
          {Array.from({ length: len }, () => {
            const i = index++
            const given = shown(i)
            const ch = given || isKey ? cased(letters[i], lowercase) : ' '
            const cls = given ? 'wu-blank-cell is-given' : isKey ? 'wu-blank-cell is-filled' : 'wu-blank-cell'
            return (
              <span key={i} className={cls}>
                {ch}
              </span>
            )
          })}
        </span>
      ))}
    </span>
  )
}

export const cased = (text, lowercase) => (lowercase ? text.toLowerCase() : text)
