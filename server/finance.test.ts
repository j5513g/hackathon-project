import assert from 'node:assert/strict'
import { test } from 'node:test'
import { futureValue, monthlyPayment } from '../src/content/finance.ts'

test('compound interest matches the investing article example', () => {
  assert.equal(Math.round(futureValue(10_000, 5, 10, 12)), 16_470)
  assert.equal(Math.round(futureValue(10_000, 5, 20, 12)), 27_126)
})

test('loan payment matches the standard amortization formula', () => {
  assert.equal(monthlyPayment(10_000, 6, 120).toFixed(2), '111.02')
  assert.equal(monthlyPayment(1_200, 0, 12), 100)
  assert.equal(monthlyPayment(1_000, 5, 0), 0)
})
