export type Topic = {
  id: string
  name: string
  blurb: string
}

// Order matches the corpus table in README.md.
export const topics: Topic[] = [
  { id: 'budgeting-and-saving', name: 'budgeting and saving', blurb: 'Plan where your money goes each month.' },
  { id: 'credit-and-debt', name: 'credit and debt', blurb: 'Scores, interest and paying debt down.' },
  { id: 'student-money', name: 'student money', blurb: 'Loans, grants and how much to borrow.' },
  { id: 'earning-and-taxes', name: 'earning and taxes', blurb: 'Paychecks, withholding and filing.' },
  { id: 'investing', name: 'investing', blurb: 'Compound interest, funds and time.' },
  { id: 'scams', name: 'scams', blurb: 'Spot the red flags and report fraud.' },
]

export function topicByName(name: string) {
  return topics.find((t) => t.name === name)
}

export function topicById(id: string) {
  return topics.find((t) => t.id === id)
}
