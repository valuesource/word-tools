'use client'

// Spelling and handwriting practice: one page, three activities from the same word list.
// - Trace and write: each word in pale letters on handwriting lines to write over, then empty lines.
// - Copy and write:  each word in dark letters, then empty lines to copy it onto.
// - Look, cover, write, check: a table with a column to fold over and columns for each try.
// There is no answer key, so only one sheet prints. Long lists run onto more than one page.

import { Andika } from 'next/font/google'
import { useMemo, useState } from 'react'
import { parseWordList } from '@/lib/puzzles/clean'
import { PRACTICE_LEVELS } from '@/lib/puzzles/levels'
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

// A font made for children learning to read and write: single-storey a and g, clear l and I.
const andika = Andika({ weight: '400', subsets: ['latin'], display: 'swap' })

const SAMPLE = TOPICS.animals
const ACTIVITIES = [
  ['trace', 'Trace and write'],
  ['copy', 'Copy and write'],
  ['lcwc', 'Look, cover, write, check'],
]
const LINE_SIZES = [
  ['large', 'Large'],
  ['normal', 'Medium'],
  ['small', 'Small'],
]
const LINE_COUNTS = [
  ['1', '1 line'],
  ['2', '2 lines'],
  ['3', '3 lines'],
]
const TRIES = [
  ['2', '2 tries'],
  ['3', '3 tries'],
]

function defaultInstructions(activity) {
  if (activity === 'trace') return 'Trace each word, then write it on the lines below.'
  if (activity === 'copy') return 'Copy each word onto the lines below it.'
  return 'Look at the word and say it. Fold over or cover the first column, write the word, then uncover it and check. Tick it if it’s right.'
}

function HandRow({ word, kind }) {
  return (
    <div className={`wu-hw-row is-${kind}`}>
      <span>{word || ' '}</span>
    </div>
  )
}

export function SpellingPracticeSheet({ words, look }) {
  const instructions = look.instructions.trim() || defaultInstructions(look.activity)

  return (
    <section className={`wu-sheet wu-practice is-puzzle is-long wu-hw-${look.lineSize}`}>
      <SheetHeader
        title={look.title || 'Spelling Practice'}
        nameLine={look.nameLine}
        instructions={instructions}
        isKey={false}
      />

      {look.activity === 'lcwc' ? (
        <table className="wu-lcwc">
          <colgroup>
            <col className="wu-lcwc-col-word" />
            {Array.from({ length: look.tries }, (_, t) => [
              <col key={`w${t}`} />,
              <col key={`c${t}`} className="wu-lcwc-col-check" />,
            ])}
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Look and say</th>
              {Array.from({ length: look.tries }, (_, t) => (
                <th key={t} scope="col" colSpan={2}>
                  {t === 0 ? 'Cover and write' : 'Try again'}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {words.map((w) => (
              <tr key={w.letters}>
                <th scope="row" className={andika.className}>
                  {cased(w.display, look.lowercase)}
                </th>
                {Array.from({ length: look.tries }, (_, t) => [
                  <td key={`w${t}`} className="wu-lcwc-write" />,
                  <td key={`c${t}`} className="wu-lcwc-check" aria-label="Check" />,
                ])}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className={`wu-hw ${andika.className}`}>
          {words.map((w) => (
            <div key={w.letters} className="wu-hw-word">
              <HandRow word={cased(w.display, look.lowercase)} kind={look.activity === 'trace' ? 'trace' : 'model'} />
              {Array.from({ length: look.lines }, (_, i) => (
                <HandRow key={i} kind="blank" />
              ))}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default function SpellingPracticeTool({ initialActivity = 'trace' }) {
  const { text, setText, committed, commit } = useSavedWords(SAMPLE.words.join('\n'))

  const [level, setLevel] = useState('older')
  const [activity, setActivity] = useState(initialActivity)
  const [lineSize, setLineSize] = useState(PRACTICE_LEVELS.older.lineSize)
  const [lines, setLines] = useState(String(PRACTICE_LEVELS.older.lines))
  const [tries, setTries] = useState('3')
  const [lowercase, setLowercase] = useState(PRACTICE_LEVELS.older.lowercase)
  const [nameLine, setNameLine] = useState(true)
  const [title, setTitle] = useState('Spelling Practice')
  const [instructions, setInstructions] = useState('')
  const [paper, setPaper] = useState('letter')

  const print = usePrinter(paper)
  const settings = PRACTICE_LEVELS[level]

  const sheet = useMemo(() => {
    const { words, problems } = parseWordList(committed)
    const list = words.slice(0, settings.maxWords)
    const over = words.slice(settings.maxWords).map((w) => ({
      word: w.display,
      reason: `is over the ${settings.label} limit of ${settings.maxWords} words`,
    }))
    return { words: list, problems: [...problems, ...over] }
  }, [committed, settings])

  const look = {
    title,
    nameLine,
    instructions,
    lowercase,
    activity,
    lineSize,
    lines: Number(lines),
    tries: Number(tries),
  }
  const hasWords = sheet.words.length > 0

  function chooseLevel(value) {
    const s = PRACTICE_LEVELS[value]
    setLevel(value)
    setLineSize(s.lineSize)
    setLines(String(s.lines))
    setLowercase(s.lowercase)
  }

  return (
    <div className="wu-tool card">
      <div className="wu-form">
        <WordEntry
          id="sp"
          text={text}
          setText={setText}
          onTopic={(topic) => {
            const value = topic.words.join('\n')
            setText(value)
            commit(value)
            setTitle(`${topic.label} Spelling Practice`)
          }}
        />

        <div className="wu-settings">
          <SelectField id="sp-activity" label="Activity" value={activity} onChange={setActivity} options={ACTIVITIES} />
          <SelectField id="sp-level" label="Who it's for" value={level} onChange={chooseLevel} options={LEVEL_OPTIONS} />
          {activity === 'lcwc' ? (
            <SelectField id="sp-tries" label="Tries per word" value={tries} onChange={setTries} options={TRIES} />
          ) : (
            <>
              <SelectField id="sp-size" label="Line size" value={lineSize} onChange={setLineSize} options={LINE_SIZES} />
              <SelectField id="sp-lines" label="Practice lines per word" value={lines} onChange={setLines} options={LINE_COUNTS} />
            </>
          )}
          <SelectField id="sp-paper" label="Paper" value={paper} onChange={setPaper} options={PAPER_OPTIONS} />

          <fieldset className="wu-fieldset">
            <legend className="wu-label">Sheet</legend>
            <CheckField label="Name and date line" checked={nameLine} onChange={setNameLine} />
            <CheckField label="Lowercase letters" checked={lowercase} onChange={setLowercase} />
          </fieldset>

          <TextField id="sp-title" label="Title" value={title} onChange={setTitle} />
          <TextField
            id="sp-instructions"
            label="Instructions (optional)"
            value={instructions}
            onChange={setInstructions}
            placeholder={defaultInstructions(activity)}
          />
        </div>
      </div>

      <Actions createLabel="Create worksheet" onCreate={() => commit(text)} print={print} canPrint={hasWords} hasKey={false} />

      <TeacherPackBar
        id="sp-tp"
        words={committed}
        onLoad={(value) => {
          setText(value)
          commit(value)
        }}
      />

      <Problems problems={sheet.problems} />

      {hasWords ? (
        <div className="wu-preview" aria-label="Preview">
          <SpellingPracticeSheet words={sheet.words} look={look} />
        </div>
      ) : (
        <p className="notice">Add at least one word with two or more letters, then press Create worksheet.</p>
      )}

      {hasWords && (
        <PrintRoot>
          <SpellingPracticeSheet words={sheet.words} look={look} />
        </PrintRoot>
      )}
    </div>
  )
}
