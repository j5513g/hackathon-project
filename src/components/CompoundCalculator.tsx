import { useId, useState } from 'react'
import { Link } from 'react-router-dom'

const frequencies = [
  { label: 'Monthly', perYear: 12 },
  { label: 'Yearly', perYear: 1 },
  { label: 'Daily', perYear: 365 },
]

const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

function futureValue(principal: number, ratePercent: number, years: number, perYear: number) {
  return principal * (1 + ratePercent / 100 / perYear) ** (perYear * years)
}

function clamp(value: number, min: number, max: number) {
  return Number.isFinite(value) ? Math.min(Math.max(value, min), max) : min
}

// Defaults match the example in "How does investing work?"
export function CompoundCalculator() {
  const id = useId()
  const [principal, setPrincipal] = useState('10000')
  const [rate, setRate] = useState('5')
  const [years, setYears] = useState('10')
  const [perYear, setPerYear] = useState(12)

  const p = clamp(Number(principal), 0, 1e9)
  const r = clamp(Number(rate), 0, 50)
  const y = clamp(Number(years), 0, 80)
  const total = futureValue(p, r, y, perYear)

  return (
    <div className="card calculator" role="group" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>Compound interest calculator</h2>
      <div className="calc-fields">
        <label>
          Starting amount ($)
          <input type="number" min="0" step="100" value={principal} onChange={(e) => setPrincipal(e.target.value)} />
        </label>
        <label>
          Yearly rate (%)
          <input type="number" min="0" max="50" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} />
        </label>
        <label>
          Years
          <input type="number" min="0" max="80" step="1" value={years} onChange={(e) => setYears(e.target.value)} />
        </label>
        <label>
          Compounding
          <select value={perYear} onChange={(e) => setPerYear(Number(e.target.value))}>
            {frequencies.map((f) => (
              <option key={f.perYear} value={f.perYear}>
                {f.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="calc-bar" aria-hidden="true">
        <span className="calc-bar-principal" style={{ flexGrow: p }} />
        <span className="calc-bar-interest" style={{ flexGrow: Math.max(total - p, 0) }} />
      </div>
      <p className="calc-legend meta" aria-hidden="true">
        <span className="swatch swatch-principal" /> Starting amount
        <span className="swatch swatch-interest" /> Interest earned
      </p>
      <p className="calc-result" aria-live="polite">
        After {y} {y === 1 ? 'year' : 'years'}: <strong>{money.format(total)}</strong>
        <span className="meta"> ({money.format(total - p)} in interest)</span>
      </p>
      <p className="meta">
        An illustration, not a promise. Real returns change every year and can be negative. See{' '}
        <Link to="/articles/how-investing-works">how investing works</Link>.
      </p>
    </div>
  )
}
