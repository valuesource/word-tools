'use client'

import { useMemo, useState } from 'react'
import { parseWordList } from '@/lib/puzzles/clean'
import { makeWordSearch } from '@/lib/puzzles/wordsearch'
import { DIRECTION_OPTIONS, MAX_GRID, MIN_GRID, SEARCH_LEVELS, describeDirections, directionName } from '@/lib/puzzles/levels'
import { randomSeed } from '@/lib/puzzles/random'
import { TOPICS } from '@/lib/puzzles/topics'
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

const SAMPLE = TOPICS.animals
const SIZE_OPTIONS = Array.from({ length: MAX_GRID - MIN_GRID + 1 }, (_, i) => {
  const n = MIN_GRID + i
  return [String(n), `${n} by ${n}`]
})
const LETTER_SIZES = [
  ['large', 'Large'],
  ['normal', 'Normal'],
  ['small', 'Small'],
]

export function WordSearchSheet({ puzzle, look, isKey = false }) {
  const n = puzzle.size
  const words = puzzle.placements
  const instructions =
    look.instructions.trim() || `Find each word in the grid. Words go ${describeDirections(puzzle.directions)}.`

  return (
    <section className={`wu-sheet wu-search ${isKey ? 'is-key' : 'is-puzzle'} wu-letters-${look.letterSize}`}>
      <SheetHeader title={look.title || 'Word Search'} nameLine={look.nameLine} instructions={instructions} isKey={isKey} />

      <div className="wu-grid-wrap" style={{ '--n': n }}>
        <div className="wu-grid" role="img" aria-label={`Word search grid, ${n} by ${n} letters`}>
          {puzzle.grid.flat().map((ch, i) => (
            <span key={i}>{cased(ch, look.lowercase)}</span>
          ))}
        </div>
        {isKey && (
          <svg className="wu-key-lines" viewBox={`0 0 ${n} ${n}`} aria-hidden="true">
            {words.map((p) => (
              <line
                key={p.letters}
                x1={p.col + 0.5}
                y1={p.row + 0.5}
                x2={p.col + p.dc * (p.letters.length - 1) + 0.5}
                y2={p.row + p.dr * (p.letters.length - 1) + 0.5}
              />
            ))}
          </svg>
        )}
      </div>

      {isKey ? (
        <ol className="wu-key-list">
          {[...words]
            .sort((a, b) => a.display.localeCompare(b.display))
            .map((p) => (
              <li key={p.letters}>
                <strong>{cased(p.display, look.lowercase)}</strong>: row {p.row + 1}, column {p.col + 1},{' '}
                {directionName(p.dr, p.dc)}
              </li>
            ))}
        </ol>
      ) : (
        <ul className={`wu-word-bank-list ${words.length > 20 ? 'is-crowded' : words.length > 16 ? 'is-many' : ''}`}>
          {words.map((p) => (
            <li key={p.letters}>{cased(p.display, look.lowercase)}</li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default function WordSearchTool() {
  const sampleText = SAMPLE.words.join('\n')
  const { text, setText, committed, commit } = useSavedWords(sampleText)

  const [level, setLevel] = useState('older')
  const [size, setSize] = useState(SEARCH_LEVELS.older.size)
  const [directions, setDirections] = useState(SEARCH_LEVELS.older.directions)
  const [letterSize, setLetterSize] = useState(SEARCH_LEVELS.older.letterSize)
  const [lowercase, setLowercase] = useState(false)
  const [nameLine, setNameLine] = useState(true)
  const [title, setTitle] = useState('Word Search')
  const [instructions, setInstructions] = useState('')
  const [paper, setPaper] = useState('letter')
  const [seed, setSeed] = useState(1) // fixed first seed: same sample puzzle on the server and in the browser

  const print = usePrinter(paper)

  const puzzle = useMemo(() => {
    const { words, problems } = parseWordList(committed)
    const result = makeWordSearch({ words, level, size, directions, seed })
    return { ...result, problems: [...problems, ...result.problems] }
  }, [committed, level, size, directions, seed])

  const look = { title, nameLine, instructions, lowercase, letterSize }
  const hasWords = puzzle.placements.length > 0

  function chooseLevel(value) {
    const s = SEARCH_LEVELS[value]
    setLevel(value)
    setSize(s.size)
    setDirections(s.directions)
    setLetterSize(s.letterSize)
  }

  function toggleDirection(id, on) {
    const next = DIRECTION_OPTIONS.map((d) => d.id).filter((d) => (d === id ? on : directions.includes(d)))
    // Keep at least one way for words to run.
    setDirections(next.some((d) => d !== 'backward') ? next : ['across', ...next])
  }

  return (
    <div className="wu-tool card">
      <div className="wu-form">
        <WordEntry
          id="ws"
          text={text}
          setText={setText}
          onTopic={(topic) => {
            const value = topic.words.join('\n')
            setText(value)
            commit(value)
            setTitle(`${topic.label} Word Search`)
            setSeed(randomSeed())
          }}
        />

        <div className="wu-settings">
          <SelectField id="ws-level" label="Who it's for" value={level} onChange={chooseLevel} options={LEVEL_OPTIONS} />
          <SelectField
            id="ws-size"
            label="Grid size"
            value={String(size)}
            onChange={(v) => setSize(Number(v))}
            options={SIZE_OPTIONS}
          />
          <SelectField id="ws-letters" label="Letter size" value={letterSize} onChange={setLetterSize} options={LETTER_SIZES} />
          <SelectField id="ws-paper" label="Paper" value={paper} onChange={setPaper} options={PAPER_OPTIONS} />

          <fieldset className="wu-fieldset">
            <legend className="wu-label">Words can run</legend>
            {DIRECTION_OPTIONS.map((d) => (
              <CheckField
                key={d.id}
                label={d.label}
                checked={directions.includes(d.id)}
                onChange={(on) => toggleDirection(d.id, on)}
              />
            ))}
          </fieldset>

          <fieldset className="wu-fieldset">
            <legend className="wu-label">Sheet</legend>
            <CheckField label="Name and date line" checked={nameLine} onChange={setNameLine} />
            <CheckField label="Lowercase letters" checked={lowercase} onChange={setLowercase} />
          </fieldset>

          <TextField id="ws-title" label="Title" value={title} onChange={setTitle} />
          <TextField
            id="ws-instructions"
            label="Instructions (optional)"
            value={instructions}
            onChange={setInstructions}
            placeholder={`Find each word in the grid. Words go ${describeDirections(directions)}.`}
          />
        </div>
      </div>

      <Actions
        createLabel="Create puzzle"
        onCreate={() => {
          commit(text)
          setSeed(randomSeed())
        }}
        onShuffle={() => setSeed(randomSeed())}
        print={print}
        canPrint={hasWords}
      />

      <TeacherPackBar
        id="ws-tp"
        words={committed}
        onLoad={(value) => {
          setText(value)
          commit(value)
        }}
        pdfRequest={() => ({
          tool: 'search',
          words: committed,
          level,
          seed,
          paper,
          size,
          directions,
          look: { title, nameLine, instructions, lowercase, letterSize },
        })}
        pdfName={`${(title || 'word search').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`}
      />

      <Problems problems={puzzle.problems} />
      {puzzle.size > puzzle.requestedSize && hasWords && (
        <p className="wu-help">
          The grid grew to {puzzle.size} by {puzzle.size} to fit your longest word.
        </p>
      )}

      {hasWords ? (
        <div className="wu-preview" aria-label="Preview">
          <WordSearchSheet puzzle={puzzle} look={look} />
          <details className="wu-key-preview">
            <summary>Show the answer key</summary>
            <WordSearchSheet puzzle={puzzle} look={look} isKey />
          </details>
        </div>
      ) : (
        <p className="notice">Add at least one word with two or more letters, then press Create puzzle.</p>
      )}

      {hasWords && (
        <PrintRoot>
          <WordSearchSheet puzzle={puzzle} look={look} />
          <WordSearchSheet puzzle={puzzle} look={look} isKey />
        </PrintRoot>
      )}
    </div>
  )
}
