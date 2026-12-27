'use client'

import { useMemo, useState } from 'react'
import { parseWordList } from '@/lib/puzzles/clean'
import { makeScramble } from '@/lib/puzzles/scramble'
import { SCRAMBLE_LEVELS } from '@/lib/puzzles/levels'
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
const HINTS = [
  ['first', 'First letter and blanks'],
  ['blanks', 'Blanks for each letter'],
  ['none', 'No hint (one answer line)'],
]

const spaced = (s) => [...s].join(' ')

function defaultInstructions(hint, wordBank) {
  let text = 'Unscramble the letters to spell each word.'
  if (hint === 'first') text += ' The first letter is filled in for you.'
  if (wordBank) text += ' Check your answers against the word bank.'
  return text
}

/** The blanks under each word: one per letter, a gap between the words of a phrase. */
function Blanks({ item, hint, lowercase }) {
  let index = 0
  return (
    <span className="wu-blanks" aria-label={`${item.letters.length} letters`}>
      {item.groups.map((len, g) => (
        <span key={g} className="wu-blank-group">
          {Array.from({ length: len }, () => {
            const i = index++
            const ch = hint === 'first' && i === 0 ? cased(item.letters[0], lowercase) : '_'
            return (
              <span key={i} className={ch === '_' ? 'wu-blank-cell' : 'wu-blank-cell is-given'}>
                {ch === '_' ? ' ' : ch}
              </span>
            )
          })}
        </span>
      ))}
    </span>
  )
}

export function WordScrambleSheet({ sheet, look, isKey = false }) {
  const { items, bank } = sheet
  const instructions = look.instructions.trim() || defaultInstructions(look.hint, look.wordBank)

  return (
    <section className={`wu-sheet wu-scramble ${isKey ? 'is-key' : 'is-puzzle'}`}>
      <SheetHeader title={look.title || 'Word Scramble'} nameLine={look.nameLine} instructions={instructions} isKey={isKey} />

      <ol className={`wu-scramble-list wu-cols-${items.length > 20 ? 3 : items.length > 8 ? 2 : 1}`}>
        {items.map((item) => (
          <li key={item.letters}>
            <span className="wu-scrambled">{spaced(cased(item.scrambled, look.lowercase))}</span>
            <span className="wu-answer">
              {isKey ? (
                <strong>{cased(item.display, look.lowercase)}</strong>
              ) : look.hint === 'none' ? (
                <span className="wu-line" />
              ) : (
                <Blanks item={item} hint={look.hint} lowercase={look.lowercase} />
              )}
            </span>
          </li>
        ))}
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

export default function WordScrambleTool() {
  const { text, setText, committed, commit } = useSavedWords(SAMPLE.words.join('\n'))

  const [level, setLevel] = useState('older')
  const [hint, setHint] = useState(SCRAMBLE_LEVELS.older.hint)
  const [wordBank, setWordBank] = useState(SCRAMBLE_LEVELS.older.wordBank)
  const [mixOrder, setMixOrder] = useState(false)
  const [lowercase, setLowercase] = useState(false)
  const [nameLine, setNameLine] = useState(true)
  const [title, setTitle] = useState('Word Scramble')
  const [instructions, setInstructions] = useState('')
  const [paper, setPaper] = useState('letter')
  const [seed, setSeed] = useState(1)

  const print = usePrinter(paper)

  const sheet = useMemo(() => {
    const { words, problems } = parseWordList(committed)
    const result = makeScramble({ words, level, mixOrder, seed })
    return { ...result, problems: [...problems, ...result.problems] }
  }, [committed, level, mixOrder, seed])

  const look = { title, nameLine, instructions, lowercase, hint, wordBank }
  const hasWords = sheet.items.length > 0

  function chooseLevel(value) {
    setLevel(value)
    setHint(SCRAMBLE_LEVELS[value].hint)
    setWordBank(SCRAMBLE_LEVELS[value].wordBank)
  }

  return (
    <div className="wu-tool card">
      <div className="wu-form">
        <WordEntry
          id="sc"
          text={text}
          setText={setText}
          onTopic={(topic) => {
            const value = topic.words.join('\n')
            setText(value)
            commit(value)
            setTitle(`${topic.label} Word Scramble`)
            setSeed(randomSeed())
          }}
        />

        <div className="wu-settings">
          <SelectField id="sc-level" label="Who it's for" value={level} onChange={chooseLevel} options={LEVEL_OPTIONS} />
          <SelectField id="sc-hint" label="Hint" value={hint} onChange={setHint} options={HINTS} />
          <SelectField id="sc-paper" label="Paper" value={paper} onChange={setPaper} options={PAPER_OPTIONS} />

          <fieldset className="wu-fieldset">
            <legend className="wu-label">Sheet</legend>
            <CheckField label="Word bank" checked={wordBank} onChange={setWordBank} />
            <CheckField label="Mix up the order of the words" checked={mixOrder} onChange={setMixOrder} />
            <CheckField label="Name and date line" checked={nameLine} onChange={setNameLine} />
            <CheckField label="Lowercase letters" checked={lowercase} onChange={setLowercase} />
          </fieldset>

          <TextField id="sc-title" label="Title" value={title} onChange={setTitle} />
          <TextField
            id="sc-instructions"
            label="Instructions (optional)"
            value={instructions}
            onChange={setInstructions}
            placeholder={defaultInstructions(hint, wordBank)}
          />
        </div>
      </div>

      <Actions
        createLabel="Create worksheet"
        onCreate={() => {
          commit(text)
          setSeed(randomSeed())
        }}
        onShuffle={() => setSeed(randomSeed())}
        print={print}
        canPrint={hasWords}
      />

      <TeacherPackBar
        id="sc-tp"
        words={committed}
        onLoad={(value) => {
          setText(value)
          commit(value)
        }}
        pdfRequest={() => ({
          tool: 'scramble',
          words: committed,
          level,
          seed,
          paper,
          mixOrder,
          look: { title, nameLine, instructions, lowercase, hint, wordBank },
        })}
        pdfName={`${(title || 'word scramble').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`}
      />

      <Problems problems={sheet.problems} />

      {hasWords ? (
        <div className="wu-preview" aria-label="Preview">
          <WordScrambleSheet sheet={sheet} look={look} />
          <details className="wu-key-preview">
            <summary>Show the answer key</summary>
            <WordScrambleSheet sheet={sheet} look={look} isKey />
          </details>
        </div>
      ) : (
        <p className="notice">Add at least one word with two or more letters, then press Create worksheet.</p>
      )}

      {hasWords && (
        <PrintRoot>
          <WordScrambleSheet sheet={sheet} look={look} />
          <WordScrambleSheet sheet={sheet} look={look} isKey />
        </PrintRoot>
      )}
    </div>
  )
}
