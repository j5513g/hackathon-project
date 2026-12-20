const allowlist = [
  '.gov',
  '.edu',
  'consumerfinance.gov',
  'studentaid.gov',
  'investor.gov',
]

export function SourcesPage() {
  return (
    <main className="page">
      <p className="kicker">Trust</p>
      <h1>Sources</h1>
      <p className="lede">
        When an answer leaves the articles on this site, it stays inside this
        allowlist.
      </p>
      <ul className="source-list">
        {allowlist.map((source) => (
          <li key={source}>{source}</li>
        ))}
      </ul>
      <section className="disclaimer" id="disclaimer">
        <h2>Disclaimer</h2>
        <p>
          This site is general information, not personal financial, tax or
          investment advice. Your situation is different from anyone else's.
          Check your own terms, or talk to a licensed professional about your
          money.
        </p>
      </section>
    </main>
  )
}
