'use client'

// Vocabulary matching: numbered words on the left, lettered meanings on the right.
// The meanings are typed by the visitor, or filled in from the dictionary (/api/word-meanings,
// WordNet) and then edited. They're remembered in this browser under MEANINGS_KEY, keyed by the
// word's letters, next to the shared word list (STORAGE_KEY in PuzzleKit).

import { useMemo, useState, useSyncExternalStore } from 'react'
import { parseWordList } from '@/lib/puzzles/clean'
import { makeMatching } from '@/lib/puzzles/matching'
import { MATCHING_LEVELS, MAX_MEANING } from '@/lib/puzzles/levels'
import { randomSeed } from '@/lib/puzzles/random'
import {
  Actions,
  CheckField,
  LEVEL_OPTIONS,
  PAPER_OPTIONS,
  PrintRoot,
  Problems,
  SelectField,
  SheetHeader,
  TextField,
  WordEntry,
  cased,
  usePrinter,
  useSavedWords,
} from './PuzzleKit'
import TeacherPackBar from '@/components/teacherPack/TeacherPackBar'

export const MEANINGS_KEY = 'wordunscramblr:puzzle-meanings'

// A short sample with meanings written for children, so the first sheet is a real one.
const SAMPLE_WORDS = ['ENERGY', 'GRAVITY', 'MAGNET', 'PLANET', 'OXYGEN', 'LIQUID']
const SAMPLE_MEANINGS = {
  ENERGY: 'The power to make things move, heat up or change',
  GRAVITY: 'The pull that makes things fall to the ground',
  MAGNET: 'A piece of metal that pulls iron and steel toward it',
  PLANET: 'A large round object that travels around a star',
  OXYGEN: 'A gas in the air that people and animals need to breathe',
  LIQUID: 'Something that flows and takes the shape of its container, like water',
}

const FORMATS = [
  ['lines', 'Draw a line to the meaning'],
  ['letters', 'Write the letter of the meaning'],
]

function defaultInstructions(format) {
  return format === 'lines'
    ? 'Draw a line from each word to its meaning.'
    : 'Write the letter of the correct meaning in the box next to each word.'
}

function readMeanings() {
  try {
    return window.localStorage.getItem(MEANINGS_KEY) || ''
  } catch {
    return ''
  }
}
function subscribeStorage(onChange) {
  window.addEventListener('storage', onChange)
  return () => window.removeEventListener('storage', onChange)
}
function parseMeanings(raw) {
  try {
    const value = JSON.parse(raw)
    return value && typeof value === 'object' ? value : {}
  } catch {
    return {}
  }
}

export function MatchingSheet({ sheet, look, isKey = false }) {
  const { items, meanings } = sheet
  const instructions = look.instructions.trim() || defaultInstructions(look.format)

  return (
    <section className={`wu-sheet wu-matching ${isKey ? 'is-key' : 'is-puzzle'} is-${look.format}`}>
      <SheetHeader title={look.title || 'Vocabulary Matching'} nameLine={look.nameLine} instructions={instructions} isKey={isKey} />

      <div className="wu-match-grid">
        {items.map((item, i) => (
          <div key={item.letters} className="wu-match-row">
            <div className="wu-match-word">
              <span className="wu-match-num">{item.number}.</span>
              <strong>{cased(item.display, look.lowercase)}</strong>
              {look.format === 'letters' || isKey ? (
                <span className="wu-abc-box">{isKey ? item.answer : ''}</span>
              ) : (
                <span className="wu-match-dot" aria-hidden="true" />
              )}
            </div>
            <div className="wu-match-meaning">
              {look.format === 'lines' && <span className="wu-match-dot" aria-hidden="true" />}
              <span className="wu-match-label">{meanings[i].label}.</span>
              <span>{meanings[i].meaning}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default function VocabMatchingTool() {
  const { text, setText, committed, commit } = useSavedWords(SAMPLE_WORDS.join('\n'))
  const savedRaw = useSyncExternalStore(subscribeStorage, readMeanings, () => '')
  const [edits, setEdits] = useState({})

  const [level, setLevel] = useState('older')
  const [format, setFormat] = useState(MATCHING_LEVELS.older.format)
  const [mixOrder, setMixOrder] = useState(false)
  const [lowercase, setLowercase] = useState(false)
  const [nameLine, setNameLine] = useState(true)
  const [title, setTitle] = useState('Vocabulary Matching')
  const [instructions, setInstructions] = useState('')
  const [paper, setPaper] = useState('letter')
  const [seed, setSeed] = useState(1)
  const [lookup, setLookup] = useState({ state: 'idle', message: '' })

  const print = usePrinter(paper)

  const meanings = useMemo(() => ({ ...SAMPLE_MEANINGS, ...parseMeanings(savedRaw), ...edits }), [savedRaw, edits])
  const parsed = useMemo(() => parseWordList(committed), [committed])

  const sheet = useMemo(() => {
    const result = makeMatching({ words: parsed.words, meanings, level, mixOrder, seed })
    return { ...result, problems: [...parsed.problems, ...result.problems] }
  }, [parsed, meanings, level, mixOrder, seed])

  const look = { title, nameLine, instructions, lowercase, format }
  const hasWords = sheet.items.length > 1

  function saveMeaning(letters, value) {
    const next = { ...edits, [letters]: value }
    setEdits(next)
    try {
      window.localStorage.setItem(MEANINGS_KEY, JSON.stringify({ ...parseMeanings(savedRaw), ...next }))
    } catch {
      // Not saved; the sheet still works.
    }
  }

  async function fillFromDictionary() {
    const empty = parsed.words.filter((w) => !String(meanings[w.letters] || '').trim())
    const single = empty.filter((w) => !w.display.includes(' '))
    if (!empty.length) {
      setLookup({ state: 'done', message: 'Every word already has a meaning.' })
      return
    }
    if (!single.length) {
      setLookup({ state: 'done', message: 'The dictionary only has single words, so phrases need a meaning typed in.' })
      return
    }
    setLookup({ state: 'loading', message: 'Looking up meanings…' })
    try {
      const res = await fetch(`/api/word-meanings?words=${encodeURIComponent(single.map((w) => w.letters.toLowerCase()).join(','))}`)
      if (res.status === 429) {
        const body = await res.json().catch(() => ({}))
        setLookup({ state: 'error', message: body.error || 'Too many lookups for now. Please try again later.' })
        return
      }
      if (!res.ok) throw new Error(String(res.status))
      const { meanings: found } = await res.json()
      const next = { ...edits }
      let filled = 0
      for (const w of single) {
        const hit = found[w.letters.toLowerCase()]
        if (hit) {
          next[w.letters] = hit.meaning.length > MAX_MEANING ? `${hit.meaning.slice(0, MAX_MEANING - 1).trimEnd()}…` : hit.meaning
          filled++
        }
      }
      setEdits(next)
      try {
        window.localStorage.setItem(MEANINGS_KEY, JSON.stringify({ ...parseMeanings(savedRaw), ...next }))
      } catch {
        // Not saved.
      }
      const missed = empty.length - filled
      setLookup({
        state: 'done',
        message: `Filled in ${filled} ${filled === 1 ? 'meaning' : 'meanings'}${
          missed ? `; ${missed} still need one typed in` : ''
        }. Dictionary meanings are written for adults, so read them and reword any for younger children.`,
      })
    } catch {
      setLookup({ state: 'error', message: 'The dictionary couldn’t be reached. Type the meanings in, or try again.' })
    }
  }

  return (
    <div className="wu-tool card">
      <div className="wu-form">
        <WordEntry
          id="vm"
          text={text}
          setText={setText}
          onTopic={(topic) => {
            const value = topic.words.join('\n')
            setText(value)
            commit(value)
            setTitle(`${topic.label} Vocabulary Matching`)
            setSeed(randomSeed())
          }}
        />

        <div className="wu-settings">
          <SelectField
            id="vm-level"
            label="Who it's for"
            value={level}
            onChange={(v) => {
              setLevel(v)
              setFormat(MATCHING_LEVELS[v].format)
            }}
            options={LEVEL_OPTIONS}
          />
          <SelectField id="vm-format" label="Activity" value={format} onChange={setFormat} options={FORMATS} />
          <SelectField id="vm-paper" label="Paper" value={paper} onChange={setPaper} options={PAPER_OPTIONS} />

          <fieldset className="wu-fieldset">
            <legend className="wu-label">Sheet</legend>
            <CheckField label="Mix up the order of the words" checked={mixOrder} onChange={setMixOrder} />
            <CheckField label="Name and date line" checked={nameLine} onChange={setNameLine} />
            <CheckField label="Lowercase words" checked={lowercase} onChange={setLowercase} />
          </fieldset>

          <TextField id="vm-title" label="Title" value={title} onChange={setTitle} />
          <TextField
            id="vm-instructions"
            label="Instructions (optional)"
            value={instructions}
            onChange={setInstructions}
            placeholder={defaultInstructions(format)}
          />
        </div>
      </div>

      <div className="wu-meanings">
        <h2 className="wu-label" style={{ fontSize: 16 }}>
          Meanings
        </h2>
        <p className="wu-help">
          Type a short meaning for each word (press Create worksheet first if you&apos;ve changed the list), or fill the
          empty ones from the dictionary and edit them.
        </p>
        {parsed.words.map((w) => (
          <div key={w.letters} className="wu-meaning-field">
            <label htmlFor={`vm-m-${w.letters}`} className="wu-label">
              {w.display}
            </label>
            <input
              id={`vm-m-${w.letters}`}
              type="text"
              maxLength={MAX_MEANING}
              value={meanings[w.letters] || ''}
              onChange={(e) => saveMeaning(w.letters, e.target.value)}
            />
          </div>
        ))}
        <p>
          <button type="button" className="wu-btn" onClick={fillFromDictionary} disabled={lookup.state === 'loading'}>
            Fill empty meanings from the dictionary
          </button>
        </p>
        {lookup.message && (
          <p className="wu-help" role="status">
            {lookup.message}
          </p>
        )}
      </div>

      <Actions
        createLabel="Create worksheet"
        puzzleLabel="Print worksheet"
        onCreate={() => {
          commit(text)
          setSeed(randomSeed())
        }}
        onShuffle={() => setSeed(randomSeed())}
        print={print}
        canPrint={hasWords}
      />

      <TeacherPackBar
        id="vm-tp"
        words={committed}
        onLoad={(value) => {
          setText(value)
          commit(value)
        }}
      />

      <Problems problems={sheet.problems} />

      {hasWords ? (
        <div className="wu-preview" aria-label="Preview">
          <MatchingSheet sheet={sheet} look={look} />
          <details className="wu-key-preview">
            <summary>Show the answer key</summary>
            <MatchingSheet sheet={sheet} look={look} isKey />
          </details>
        </div>
      ) : (
        <p className="notice">Add at least two words, each with a meaning, then press Create worksheet.</p>
      )}

      {hasWords && (
        <PrintRoot>
          <MatchingSheet sheet={sheet} look={look} />
          <MatchingSheet sheet={sheet} look={look} isKey />
        </PrintRoot>
      )}
    </div>
  )
}
