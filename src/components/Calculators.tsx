import { useId, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { futureValue, monthlyPayment } from '../content/finance.ts'

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

function clamp(value: number, min: number, max: number) {
  return Number.isFinite(value) ? Math.min(Math.max(value, min), max) : min
}

const calculators = [
  { id: 'compound', label: 'Compound interest' },
  { id: 'loan', label: 'Loan payments' },
] as const

type CalculatorId = (typeof calculators)[number]['id']

export function Calculators() {
  const [active, setActive] = useState<CalculatorId>('compound')
  return (
    <div className="card calculator">
      <div className="calc-head">
        <h3>{calculators.find((c) => c.id === active)!.label}</h3>
        <div className="chips" role="group" aria-label="Choose a calculator">
          {calculators.map((c) => (
            <button key={c.id} type="button" className="chip" aria-pressed={active === c.id} onClick={() => setActive(c.id)}>
              {c.label}
            </button>
          ))}
        </div>
      </div>
      {active === 'compound' ? <CompoundCalculator /> : <LoanCalculator />}
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label>
      {label}
      {children}
    </label>
  )
}

function SplitBar({ first, second, labels }: { first: number; second: number; labels: [string, string] }) {
  const total = first + Math.max(second, 0)
  const share = total > 0 ? first / total : 1
  return (
    <>
      <div className="calc-bar" aria-hidden="true">
        <span className="calc-bar-principal" style={{ transform: `scaleX(${share})` }} />
      </div>
      <p className="calc-legend meta" aria-hidden="true">
        <span className="swatch swatch-principal" /> {labels[0]}
        <span className="swatch swatch-interest" /> {labels[1]}
      </p>
    </>
  )
}

const frequencies = [
  { label: 'Monthly', perYear: 12 },
  { label: 'Yearly', perYear: 1 },
  { label: 'Daily', perYear: 365 },
]

// Defaults match the example in "How does investing work?"
function CompoundCalculator() {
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
    <div role="group" aria-labelledby={`${id}-desc`}>
      <p id={`${id}-desc`} className="meta">
        How money grows when interest earns interest.
      </p>
      <div className="calc-fields">
        <Field label="Starting amount ($)">
          <input type="number" min="0" step="100" value={principal} onChange={(e) => setPrincipal(e.target.value)} />
        </Field>
        <Field label="Yearly rate (%)">
          <input type="number" min="0" max="50" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} />
        </Field>
        <Field label="Years">
          <input type="number" min="0" max="80" step="1" value={years} onChange={(e) => setYears(e.target.value)} />
        </Field>
        <Field label="Compounding">
          <select value={perYear} onChange={(e) => setPerYear(Number(e.target.value))}>
            {frequencies.map((f) => (
              <option key={f.perYear} value={f.perYear}>
                {f.label}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <SplitBar first={p} second={total - p} labels={['Starting amount', 'Interest earned']} />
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

function LoanCalculator() {
  const id = useId()
  const [amount, setAmount] = useState('10000')
  const [apr, setApr] = useState('6')
  const [years, setYears] = useState('10')

  const a = clamp(Number(amount), 0, 1e8)
  const r = clamp(Number(apr), 0, 40)
  const y = clamp(Number(years), 0, 40)
  const payment = monthlyPayment(a, r, Math.round(y * 12))
  const totalPaid = payment * Math.round(y * 12)

  return (
    <div role="group" aria-labelledby={`${id}-desc`}>
      <p id={`${id}-desc`} className="meta">
        What a fixed-rate loan, like a student or car loan, costs each month and in total.
      </p>
      <div className="calc-fields">
        <Field label="Loan amount ($)">
          <input type="number" min="0" step="500" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </Field>
        <Field label="APR (%)">
          <input type="number" min="0" max="40" step="0.1" value={apr} onChange={(e) => setApr(e.target.value)} />
        </Field>
        <Field label="Years to repay">
          <input type="number" min="0" max="40" step="1" value={years} onChange={(e) => setYears(e.target.value)} />
        </Field>
      </div>
      <SplitBar first={a} second={totalPaid - a} labels={['Amount borrowed', 'Interest paid']} />
      <p className="calc-result" aria-live="polite">
        Monthly payment: <strong>{money.format(payment)}</strong>
        <span className="meta">
          {' '}
          ({money.format(totalPaid)} total, {money.format(Math.max(totalPaid - a, 0))} in interest)
        </span>
      </p>
      <p className="meta">
        An estimate. Real loans can have fees, changing rates or interest that builds up while you’re in school. See{' '}
        <Link to="/articles/student-loans">how student loans work</Link>.
      </p>
    </div>
  )
}
