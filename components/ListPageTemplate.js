import Breadcrumbs from '@/components/Breadcrumbs'
import JsonLd from '@/components/JsonLd'
import WordList from '@/components/WordList'
import { getTip, pageHref } from '@/lib/listPage'
import { SITE_URL } from '@/lib/wordPages'

// Shared layout for the word-list pages. Everything renders on the server:
// the chart is plain inline SVG and every link is a normal <a href>.

const fmt = (n) => Number(n).toLocaleString('en-US')

function jumpHref(path, row, page) {
  // If this length is on the current page, jump within it; otherwise go to the page where it starts.
  const target = row.startPage <= page && page <= row.endPage ? page : row.startPage
  return target === page ? `#len-${row.length}` : pageHref(path, target, `#len-${row.length}`)
}

function AtAGlance({ data }) {
  // On a single-length page the 5-letter count and shortest/longest would just repeat the total.
  const oneLength = data.kind === 'length'
  const items = [
    ['Words', fmt(data.total)],
    !oneLength && ['5-letter words', fmt(data.fiveLetterCount)],
    ['Most common', data.top.length ? data.top.map((w) => w.word.toUpperCase()).join(', ') : '–'],
    [
      'Highest Scrabble score',
      data.best ? `${data.best.word.toUpperCase()} (${data.best.scrabble_score} pts)` : '–',
    ],
    !oneLength && ['Shortest', data.shortest ? `${data.shortest} letters` : '–'],
    !oneLength && ['Longest', data.longest ? `${data.longest} letters` : '–'],
  ].filter(Boolean)

  return (
    <section className="card" aria-labelledby="at-a-glance" style={{ margin: '24px 0', padding: 20 }}>
      <h2 id="at-a-glance" style={{ marginTop: 0, fontSize: 20 }}>At a glance</h2>
      <dl
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '12px 24px',
          margin: 0,
        }}
      >
        {items.map(([label, value]) => (
          <div key={label}>
            <dt style={{ color: 'var(--muted)', fontSize: 13 }}>{label}</dt>
            <dd style={{ margin: '2px 0 0', fontWeight: 700, fontSize: 17 }}>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function chartSpec(data, path) {
  if (data.kind === 'length') {
    return {
      heading: 'Word count by first letter',
      axis: 'first letter',
      rows: data.letterCounts.map((r) => ({
        key: r.letter,
        label: r.letter.toUpperCase(),
        count: r.count,
        tip: `${r.letter.toUpperCase()}: ${fmt(r.count)} words`,
      })),
    }
  }
  return {
    heading: 'Word count by length',
    axis: 'letters',
    rows: data.lengthCounts.map((r) => ({
      key: r.length,
      label: String(r.length),
      count: r.count,
      tip: `${r.length} letters: ${fmt(r.count)} words`,
      href: jumpHref(path, r, data.page),
    })),
  }
}

function CountChart({ data, path, title }) {
  const { heading, axis, rows } = chartSpec(data, path)
  if (!rows.length) return null

  const max = Math.max(...rows.map((r) => r.count))
  const many = rows.length > 15
  const barW = many ? 26 : 36
  const gap = many ? 8 : 12
  const top = 22
  const plotH = 160
  const bottom = 34
  const width = rows.length * (barW + gap) + gap
  const height = top + plotH + bottom
  const summary = rows.map((r) => r.tip).join(', ')

  return (
    <section aria-labelledby="by-length" style={{ margin: '24px 0' }}>
      <h2 id="by-length" style={{ fontSize: 20 }}>{heading}</h2>
      <svg
        role="img"
        aria-labelledby="by-length-title by-length-desc"
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        style={{ maxWidth: '100%', height: 'auto', display: 'block' }}
      >
        <title id="by-length-title">{`${title}: ${heading.toLowerCase()}`}</title>
        <desc id="by-length-desc">{summary}</desc>
        <line x1="0" x2={width} y1={top + plotH} y2={top + plotH} style={{ stroke: 'var(--border)' }} />
        {rows.map((r, i) => {
          const h = Math.max(2, Math.round((r.count / max) * plotH))
          const x = gap + i * (barW + gap)
          const y = top + plotH - h
          const bar = (
            <>
              <rect x={x} y={y} width={barW} height={h} rx="4" style={{ fill: 'var(--green)' }}>
                <title>{r.tip}</title>
              </rect>
              <text
                x={x + barW / 2}
                y={y - 6}
                textAnchor="middle"
                fontSize={many ? 9 : 11}
                style={{ fill: 'var(--dark)' }}
              >
                {fmt(r.count)}
              </text>
              <text
                x={x + barW / 2}
                y={top + plotH + 18}
                textAnchor="middle"
                fontSize="12"
                style={{ fill: 'var(--muted)' }}
              >
                {r.label}
              </text>
            </>
          )
          return r.href ? (
            <a key={r.key} href={r.href}>
              {bar}
            </a>
          ) : (
            <g key={r.key}>{bar}</g>
          )
        })}
        <text x={width / 2} y={height - 2} textAnchor="middle" fontSize="11" style={{ fill: 'var(--muted)' }}>
          {axis}
        </text>
      </svg>
    </section>
  )
}

function JumpLinks({ data, path }) {
  if (data.lengthCounts.length < 2) return null
  return (
    <nav aria-label="Jump to word length" style={{ margin: '16px 0', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <span style={{ color: 'var(--muted)', alignSelf: 'center' }}>Jump to:</span>
      {data.lengthCounts.map((r) => (
        <a
          key={r.length}
          href={jumpHref(path, r, data.page)}
          style={{
            padding: '4px 10px',
            border: '1px solid var(--border)',
            borderRadius: 999,
            textDecoration: 'none',
            fontSize: 14,
            background: 'var(--card)',
          }}
        >
          {r.length} letters
        </a>
      ))}
    </nav>
  )
}

function TopMeanings({ meanings }) {
  if (!meanings?.length) return null
  return (
    <section aria-labelledby="top-meanings" style={{ margin: '32px 0' }}>
      <h2 id="top-meanings" style={{ fontSize: 20 }}>
        Top words and what they mean
      </h2>
      <p style={{ color: 'var(--muted)' }}>The most common words on this list, with their most common meaning.</p>
      <dl style={{ margin: 0 }}>
        {meanings.map(({ word, senses }) => (
          <div key={word} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
            <dt style={{ fontWeight: 700 }}>
              <a href={`/words-from-letters/${word}`}>{word.toUpperCase()}</a>
            </dt>
            {senses.map(({ partOfSpeech, meaning }) => (
              <dd key={partOfSpeech} style={{ margin: '4px 0 0' }}>
                <em style={{ color: 'var(--muted)' }}>{partOfSpeech}</em> {meaning}
              </dd>
            ))}
          </div>
        ))}
      </dl>
      <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 12 }}>
        Meanings from{' '}
        <a href="https://wordnet.princeton.edu/" rel="noopener">
          WordNet 3.0
        </a>
        , &copy; 2006 Princeton University.
      </p>
    </section>
  )
}

function Pagination({ data, path }) {
  if (data.pages < 2) return null
  const { page, pages } = data
  const shown = [...new Set([1, page - 2, page - 1, page, page + 1, page + 2, pages])]
    .filter((p) => p >= 1 && p <= pages)
    .sort((a, b) => a - b)

  const link = { padding: '6px 12px', border: '1px solid var(--border)', borderRadius: 8, textDecoration: 'none' }
  const items = []
  shown.forEach((p, i) => {
    if (i > 0 && p - shown[i - 1] > 1) items.push(<span key={`gap-${p}`}>…</span>)
    items.push(
      p === page ? (
        <span key={p} aria-current="page" style={{ ...link, background: 'var(--dark)', color: '#fff' }}>
          {p}
        </span>
      ) : (
        <a key={p} href={pageHref(path, p)} style={link}>
          {p}
        </a>
      ),
    )
  })

  return (
    <nav aria-label="Pages" style={{ margin: '28px 0', display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
      {page > 1 && (
        <a href={pageHref(path, page - 1)} rel="prev" style={link}>
          ← Previous
        </a>
      )}
      {items}
      {page < pages && (
        <a href={pageHref(path, page + 1)} rel="next" style={link}>
          Next →
        </a>
      )}
    </nav>
  )
}

export default function ListPageTemplate({ title, intro, path, data, children }) {
  const paged = data.pages > 1 ? ` – Page ${data.page} of ${data.pages}` : ''
  const tip = getTip(path)

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: `${title}${paged}`,
          description: intro,
          url: `${SITE_URL}${pageHref(path, data.page)}`,
        }}
      />
      <main className="page">
        <Breadcrumbs items={[{ label: title, href: path }]} />
        <h1>
          {title}
          {paged}
        </h1>
        <p>{intro}</p>
        {tip && (
          <p
            style={{
              borderLeft: '4px solid var(--yellow)',
              background: 'var(--card)',
              padding: '10px 14px',
              borderRadius: 6,
            }}
          >
            <strong>Tip:</strong> {tip}
          </p>
        )}

        <AtAGlance data={data} />
        <CountChart data={data} path={path} title={title} />
        <JumpLinks data={data} path={path} />
        {data.groups.map((g) => (
          <section key={g.length} aria-labelledby={`len-${g.length}`}>
            <h2 id={`len-${g.length}`} style={{ scrollMarginTop: 16 }}>
              {g.length}-Letter Words
              <span style={{ color: 'var(--muted)', fontWeight: 400, fontSize: 16 }}>
                {' '}
                ({fmt(g.total)}
                {g.continued ? ', continued' : ''})
              </span>
            </h2>
            <WordList words={g.words} />
          </section>
        ))}
        <Pagination data={data} path={path} />

        <TopMeanings meanings={data.meanings} />

        {children}
      </main>
    </>
  )
}
