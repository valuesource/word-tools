'use client'

import { useMemo, useState } from 'react'
import { parseWordList } from '@/lib/puzzles/clean'
import { makeAbcOrder } from '@/lib/puzzles/abc'
import { ABC_LEVELS } from '@/lib/puzzles/levels'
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
const FORMATS = [
  ['write', 'Write the words in order'],
  ['number', 'Number the words 1, 2, 3…'],
]

function defaultInstructions(format) {
  return format === 'number'
    ? 'Write a number in each box to show the ABC order. The word that comes first gets 1.'
    : 'Write the words in alphabetical (ABC) order.'
}

const ordinalDepth = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth']

export function AbcOrderSheet({ sheet, look, isKey = false }) {
  const { items, sorted } = sheet
  const instructions = look.instructions.trim() || defaultInstructions(look.format)
  const cols = items.length > 20 ? 3 : items.length > 8 ? 2 : 1

  return (
    <section className={`wu-sheet wu-abc ${isKey ? 'is-key' : 'is-puzzle'}`}>
      <SheetHeader title={look.title || 'ABC Order'} nameLine={look.nameLine} instructions={instructions} isKey={isKey} />

      {look.format === 'number' ? (
        <ul className={`wu-abc-number wu-cols-${cols}`}>
          {items.map((item) => (
            <li key={item.letters}>
              <span className="wu-abc-box">{isKey ? item.answer : ''}</span>
              <span className="wu-abc-word">{cased(item.display, look.lowercase)}</span>
            </li>
          ))}
        </ul>
      ) : isKey ? (
        <ol className={`wu-abc-lines wu-cols-${cols}`}>
          {sorted.map((d) => (
            <li key={d}>
              <strong>{cased(d, look.lowercase)}</strong>
            </li>
          ))}
        </ol>
      ) : (
        <>
          <div className="wu-bank">
            <p className="wu-bank-title">Words</p>
            <ul>
              {items.map((item) => (
                <li key={item.letters}>{cased(item.display, look.lowercase)}</li>
              ))}
            </ul>
          </div>
          <ol className={`wu-abc-lines wu-cols-${cols}`}>
            {items.map((item) => (
              <li key={item.letters}>
                <span className="wu-line" />
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  )
}

export default function AbcOrderTool() {
  const { text, setText, committed, commit } = useSavedWords(SAMPLE.words.join('\n'))

  const [level, setLevel] = useState('older')
  const [format, setFormat] = useState(ABC_LEVELS.older.format)
  const [lowercase, setLowercase] = useState(false)
  const [nameLine, setNameLine] = useState(true)
  const [title, setTitle] = useState('ABC Order')
  const [instructions, setInstructions] = useState('')
  const [paper, setPaper] = useState('letter')
  const [seed, setSeed] = useState(1)

  const print = usePrinter(paper)

  const sheet = useMemo(() => {
    const { words, problems } = parseWordList(committed)
    const result = makeAbcOrder({ words, level, seed })
    return { ...result, problems: [...problems, ...result.problems] }
  }, [committed, level, seed])

  const look = { title, nameLine, instructions, lowercase, format }
  const hasWords = sheet.items.length > 1

  function chooseLevel(value) {
    setLevel(value)
    setFormat(ABC_LEVELS[value].format)
  }

  return (
    <div className="wu-tool card">
      <div className="wu-form">
        <WordEntry
          id="abc"
          text={text}
          setText={setText}
          onTopic={(topic) => {
            const value = topic.words.join('\n')
            setText(value)
            commit(value)
            setTitle(`${topic.label} ABC Order`)
            setSeed(randomSeed())
          }}
        />

        <div className="wu-settings">
          <SelectField id="abc-level" label="Who it's for" value={level} onChange={chooseLevel} options={LEVEL_OPTIONS} />
          <SelectField id="abc-format" label="Activity" value={format} onChange={setFormat} options={FORMATS} />
          <SelectField id="abc-paper" label="Paper" value={paper} onChange={setPaper} options={PAPER_OPTIONS} />

          <fieldset className="wu-fieldset">
            <legend className="wu-label">Sheet</legend>
            <CheckField label="Name and date line" checked={nameLine} onChange={setNameLine} />
            <CheckField label="Lowercase letters" checked={lowercase} onChange={setLowercase} />
          </fieldset>

          <TextField id="abc-title" label="Title" value={title} onChange={setTitle} />
          <TextField
            id="abc-instructions"
            label="Instructions (optional)"
            value={instructions}
            onChange={setInstructions}
            placeholder={defaultInstructions(format)}
          />
        </div>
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
        id="abc-tp"
        words={committed}
        onLoad={(value) => {
          setText(value)
          commit(value)
        }}
      />

      <Problems problems={sheet.problems} />

      {hasWords && (
        <p className="wu-help" role="status">
          {sheet.depth === 1
            ? 'Every word starts with a different letter, so the first letter is all that’s needed.'
            : `Some words start the same way (${sheet.sharedStarts
                .slice(0, 3)
                .map(([a, b]) => `${a} and ${b}`)
                .join('; ')}), so this list needs looking as far as the ${
                ordinalDepth[sheet.depth] || `${sheet.depth}th`
              } letter.`}
        </p>
      )}

      {hasWords ? (
        <div className="wu-preview" aria-label="Preview">
          <AbcOrderSheet sheet={sheet} look={look} />
          <details className="wu-key-preview">
            <summary>Show the answer key</summary>
            <AbcOrderSheet sheet={sheet} look={look} isKey />
          </details>
        </div>
      ) : (
        <p className="notice">Add at least two words, then press Create worksheet.</p>
      )}

      {hasWords && (
        <PrintRoot>
          <AbcOrderSheet sheet={sheet} look={look} />
          <AbcOrderSheet sheet={sheet} look={look} isKey />
        </PrintRoot>
      )}
    </div>
  )
}
