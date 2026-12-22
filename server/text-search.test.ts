import assert from 'node:assert/strict'
import { test } from 'node:test'
import { queryTerms, searchText } from '../src/content/textSearch.ts'

const items = [
  { title: 'Budget', summary: 'Plan your money.', text: 'List income and expenses. Build an emergency fund.' },
  { title: 'Credit', summary: 'Scores and debt.', text: 'A credit score estimates how likely you are to repay.' },
  { title: 'Loans', summary: 'Borrowing for school.', text: 'Federal loans usually need no credit check.' },
  { title: 'Taxes', summary: 'Your paycheck.', text: 'Fill out Form W-4 when you start a job.' },
]

test('only articles containing the phrase or one of its words are returned', () => {
  assert.deepEqual(searchText(items, 'credit score').map((r) => r.item.title), ['Credit', 'Loans'])
})

test('the whole phrase ranks first', () => {
  const [first] = searchText(items, 'credit score')
  assert.equal(first.phraseHit, true)
  assert.match(first.snippet, /credit score/)
})

test('stop words alone match nothing, and word endings still match', () => {
  assert.deepEqual(searchText(items, 'how do I'), [])
  assert.deepEqual(queryTerms('How do I fill out a W-4?'), ['fill', 'out', 'w-4'])
  assert.deepEqual(searchText(items, 'W-4').map((r) => r.item.title), ['Taxes'])
  assert.deepEqual(searchText(items, 'expense').map((r) => r.item.title), ['Budget'])
})
