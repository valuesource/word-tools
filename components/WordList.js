export default function WordList({ words = [] }) {
  if (!words.length) {
    return <p className="notice">No words found for these letters. Try different letters or a shorter pattern.</p>
  }

  return (
    <ul className="word-list">
      {words.map((item) => (
        <li key={item.word}>
          <strong>{item.word}</strong>
          {typeof item.scrabble_score === 'number' && <span className="pts">{item.scrabble_score} pts</span>}
        </li>
      ))}
    </ul>
  )
}
