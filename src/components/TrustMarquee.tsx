import { Link } from 'react-router-dom'

const items = [
  'Every article cites a .gov source',
  'Outside answers use only official sources',
  'Written for students',
  'No accounts',
  'General info, not personal advice',
]

// One group is repeated so the track is wider than any screen, then the
// whole group is doubled so the loop has no seam.
const group = [...items, ...items]

export function TrustMarquee() {
  return (
    <aside className="marquee" aria-label="Why trust this site">
      <ul className="visually-hidden">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
        <li>
          <Link to="/sources">Our sources and disclaimer</Link>
        </li>
      </ul>
      <div className="marquee-track" aria-hidden="true">
        {[0, 1].map((copy) => (
          <ul key={copy} className="marquee-group">
            {group.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        ))}
      </div>
    </aside>
  )
}
