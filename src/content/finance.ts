/** Balance after compounding, with no extra deposits. */
export function futureValue(principal: number, ratePercent: number, years: number, perYear: number) {
  return principal * (1 + ratePercent / 100 / perYear) ** (perYear * years)
}

/** Monthly payment on a fixed-rate loan paid in equal installments. */
export function monthlyPayment(amount: number, aprPercent: number, months: number) {
  if (months <= 0) return 0
  const r = aprPercent / 100 / 12
  return r === 0 ? amount / months : (amount * r) / (1 - (1 + r) ** -months)
}
