'use client'

import { useMemo, useState } from 'react'
import { parseWordList } from '@/lib/puzzles/clean'
import { makeMissingLetters } from '@/lib/puzzles/missing'
import { MISSING_LEVELS } from '@/lib/puzzles/levels'
import { randomSeed } from '@/lib/puzzles/random'
import { TOPICS } from '@/lib/puzzles/topics'
import {
  Actions,
  CheckField,
  LEVEL_OPTIONS,
  LetterCells,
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
const WHICH = [
  ['vowels', 'Vowels (A, E, I, O, U)'],
  ['any', 'Any letters'],
]
const SHARES = [
  ['few', 'A few letters'],
  ['some', 'About a third'],
  ['many', 'About half'],
]

function defaultInstructions(wordBank) {
  let text = 'Fill in the missing letters to spell each word.'
  if (wordBank) text += ' The words are in the word bank.'
  return text
}

export function MissingLettersSheet({ sheet, look, isKey = false }) {
  const { items, bank } = sheet
  const instructions = look.instructions.trim() || defaultInstructions(look.wordBank)

  return (
    <section className={`wu-sheet wu-missing ${isKey ? 'is-key' : 'is-puzzle'}`}>
      <SheetHeader title={look.title || 'Missing Letters'} nameLine={look.nameLine} instructions={instructions} isKey={isKey} />

      <ol className={`wu-scramble-list wu-cols-${items.length > 20 ? 3 : items.length > 8 ? 2 : 1}`}>
        {items.map((item) => {
          const hidden = new Set(item.hidden)
          return (
            <li key={item.letters}>
              <LetterCells
                letters={item.letters}
                groups={item.groups}
                shown={(i) => !hidden.has(i)}
                lowercase={look.lowercase}
                isKey={isKey}
              />
            </li>
          )
        })}
      </ol>

      {look.wordBank && !isKey && (
        <div className="wu-bank">
          <p className="wu-bank-title">Word bank</p>
          <ul>
            {bank.map((d) => (
              <li key={d}>{cased(d, look.lowercase)}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

export default function MissingLettersTool() {
  const { text, setText, committed, commit } = useSavedWords(SAMPLE.words.join('\n'))

  const [level, setLevel] = useState('older')
  const [which, setWhich] = useState(MISSING_LEVELS.older.which)
  const [share, setShare] = useState(MISSING_LEVELS.older.share)
  const [keepFirst, setKeepFirst] = useState(MISSING_LEVELS.older.keepFirst)
  const [wordBank, setWordBank] = useState(MISSING_LEVELS.older.wordBank)
  const [mixOrder, setMixOrder] = useState(false)
  const [lowercase, setLowercase] = useState(false)
  const [nameLine, setNameLine] = useState(true)
  const [title, setTitle] = useState('Missing Letters')
  const [instructions, setInstructions] = useState('')
  const [paper, setPaper] = useState('letter')
  const [seed, setSeed] = useState(1)

  const print = usePrinter(paper)

  const sheet = useMemo(() => {
    const { words, problems } = parseWordList(committed)
    const result = makeMissingLetters({ words, level, share, which, keepFirst, mixOrder, seed })
    return { ...result, problems: [...problems, ...result.problems] }
  }, [committed, level, share, which, keepFirst, mixOrder, seed])

  const look = { title, nameLine, instructions, lowercase, wordBank }
  const hasWords = sheet.items.length > 0

  function chooseLevel(value) {
    const s = MISSING_LEVELS[value]
    setLevel(value)
    setWhich(s.which)
    setShare(s.share)
    setKeepFirst(s.keepFirst)
    setWordBank(s.wordBank)
  }

  return (
    <div className="wu-tool card">
      <div className="wu-form">
        <WordEntry
          id="ml"
          text={text}
          setText={setText}
          onTopic={(topic) => {
            const value = topic.words.join('\n')
            setText(value)
            commit(value)
            setTitle(`${topic.label} Missing Letters`)
            setSeed(randomSeed())
          }}
        />

        <div className="wu-settings">
          <SelectField id="ml-level" label="Who it's for" value={level} onChange={chooseLevel} options={LEVEL_OPTIONS} />
          <SelectField id="ml-which" label="Letters to hide" value={which} onChange={setWhich} options={WHICH} />
          <SelectField id="ml-share" label="How many" value={share} onChange={setShare} options={SHARES} />
          <SelectField id="ml-paper" label="Paper" value={paper} onChange={setPaper} options={PAPER_OPTIONS} />

          <fieldset className="wu-fieldset">
            <legend className="wu-label">Sheet</legend>
            <CheckField label="Always show the first letter" checked={keepFirst} onChange={setKeepFirst} />
            <CheckField label="Word bank" checked={wordBank} onChange={setWordBank} />
            <CheckField label="Mix up the order of the words" checked={mixOrder} onChange={setMixOrder} />
            <CheckField label="Name and date line" checked={nameLine} onChange={setNameLine} />
            <CheckField label="Lowercase letters" checked={lowercase} onChange={setLowercase} />
          </fieldset>

          <TextField id="ml-title" label="Title" value={title} onChange={setTitle} />
          <TextField
            id="ml-instructions"
            label="Instructions (optional)"
            value={instructions}
            onChange={setInstructions}
            placeholder={defaultInstructions(wordBank)}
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
        id="ml-tp"
        words={committed}
        onLoad={(value) => {
          setText(value)
          commit(value)
        }}
      />

      <Problems problems={sheet.problems} />

      {hasWords ? (
        <div className="wu-preview" aria-label="Preview">
          <MissingLettersSheet sheet={sheet} look={look} />
          <details className="wu-key-preview">
            <summary>Show the answer key</summary>
            <MissingLettersSheet sheet={sheet} look={look} isKey />
          </details>
        </div>
      ) : (
        <p className="notice">Add at least one word with three or more letters, then press Create worksheet.</p>
      )}

      {hasWords && (
        <PrintRoot>
          <MissingLettersSheet sheet={sheet} look={look} />
          <MissingLettersSheet sheet={sheet} look={look} isKey />
        </PrintRoot>
      )}
    </div>
  )
}
