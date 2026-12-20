const topics = [
  'budgeting and saving',
  'credit and debt',
  'student money',
  'earning and taxes',
  'investing',
  'scams',
]

export function TopicsPage() {
  return (
    <main className="page">
      <p className="kicker">Browse</p>
      <h1>Topics</h1>
      <ul className="topic-list">
        {topics.map((topic) => (
          <li key={topic}>{topic}</li>
        ))}
      </ul>
    </main>
  )
}
