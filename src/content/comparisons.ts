import type { Comparison } from '../components/ComparisonTable.tsx'

// Each row restates a point from the linked article(s). Keep them in sync.
export const comparisons: Comparison[] = [
  {
    title: 'Credit card vs debit card',
    columns: ['Credit card', 'Debit card'],
    rows: [
      { label: 'Whose money', values: ['Borrowed from the card issuer; you pay it back', 'Yours, straight from your bank account'] },
      { label: 'Interest', values: ['Charged on balances you carry past the due date', 'None, because you are not borrowing'] },
      { label: 'Credit history', values: ['On-time payments can help build it', 'Does not build credit history'] },
      { label: 'Main risk', values: ['Debt grows if you only pay the minimum', 'Spending money you need for bills'] },
    ],
    articles: [{ slug: 'how-credit-works', label: 'How credit works' }],
  },
  {
    title: 'Federal vs private student loan',
    columns: ['Federal loan', 'Private loan'],
    rows: [
      { label: 'Lender', values: ['U.S. government', 'Banks, credit unions, online lenders'] },
      { label: 'Interest rate', values: ['Usually fixed', 'Fixed or variable; variable can rise'] },
      { label: 'Credit check or cosigner', values: ['Usually not required', 'Set by the lender'] },
      { label: 'Repayment options', values: ['Often more options', 'Fewer, set by the lender'] },
      { label: 'How to start', values: ['FAFSA, every school year', 'Apply with the lender'] },
    ],
    articles: [{ slug: 'student-loans', label: 'Student loans' }],
  },
  {
    title: 'Saving vs investing',
    columns: ['Saving', 'Investing'],
    rows: [
      { label: 'What it is', values: ['Setting money aside, often in a bank account', 'Buying assets such as stocks, bonds or funds'] },
      { label: 'Risk', values: ['Low; the balance does not follow the market', 'Can lose value, sometimes quickly'] },
      { label: 'Growth', values: ['Interest, if the account pays it', 'Can grow more over many years, not guaranteed'] },
      { label: 'Good for', values: ['Emergency fund, money needed within 1–2 years', 'Money you will not touch for years'] },
    ],
    articles: [
      { slug: 'what-is-a-budget', label: 'What is a budget' },
      { slug: 'how-investing-works', label: 'How investing works' },
    ],
  },
]
