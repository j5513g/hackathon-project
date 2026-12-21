// Official pages the assistant may read when the site's articles don't cover a
// question and Google Search grounding isn't available. Check them with
// `npm run check:pages`.
export type OutsidePage = { id: string; title: string; url: string }

export const outsidePages: OutsidePage[] = [
  { id: 'roth-ira', title: 'IRS: Roth IRAs', url: 'https://www.irs.gov/retirement-plans/roth-iras' },
  { id: 'ira-limits', title: 'IRS: IRA contribution limits', url: 'https://www.irs.gov/retirement-plans/plan-participant-employee/retirement-topics-ira-contribution-limits' },
  { id: 'free-file', title: 'IRS: Free File, file federal taxes for free', url: 'https://www.irs.gov/e-file-do-your-taxes-for-free' },
  { id: 'need-to-file', title: 'IRS: Check if you need to file a tax return', url: 'https://www.irs.gov/individuals/check-if-you-need-to-file-a-tax-return' },
  { id: 'education-credits', title: 'IRS: Education credits (AOTC and LLC)', url: 'https://www.irs.gov/credits-deductions/individuals/education-credits-aotc-and-llc' },
  { id: 'tax-brackets', title: 'IRS: Federal income tax rates and brackets', url: 'https://www.irs.gov/filing/federal-income-tax-rates-and-brackets' },
  { id: 'stocks', title: 'Investor.gov: Stocks', url: 'https://www.investor.gov/introduction-investing/investing-basics/investment-products/stocks' },
  { id: 'bonds', title: 'Investor.gov: Bonds', url: 'https://www.investor.gov/introduction-investing/investing-basics/investment-products/bonds-or-fixed-income-products/bonds' },
  { id: 'mutual-funds', title: 'Investor.gov: Mutual funds', url: 'https://www.investor.gov/introduction-investing/investing-basics/investment-products/mutual-funds-and-exchange-traded-funds-etfs/mutual-funds' },
  { id: 'cds', title: 'Investor.gov: Certificates of deposit (CDs)', url: 'https://www.investor.gov/introduction-investing/investing-basics/investment-products/certificates-deposit-cds' },
  { id: 'subsidized-loans', title: 'Federal Student Aid: Subsidized and unsubsidized loans', url: 'https://studentaid.gov/understand-aid/types/loans/subsidized-unsubsidized' },
  { id: 'repayment-plans', title: 'Federal Student Aid: Repayment plans', url: 'https://studentaid.gov/manage-loans/repayment/plans' },
  { id: 'work-study', title: 'Federal Student Aid: Work-study', url: 'https://studentaid.gov/understand-aid/types/work-study' },
  { id: 'pell-grants', title: 'Federal Student Aid: Pell Grants', url: 'https://studentaid.gov/understand-aid/types/grants/pell' },
  { id: 'deposit-insurance', title: 'FDIC: Understanding deposit insurance (what happens if a bank fails)', url: 'https://www.fdic.gov/resources/deposit-insurance/understanding-deposit-insurance' },
  { id: 'credit-report', title: 'CFPB: What is a credit report?', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-a-credit-report-en-309/' },
  { id: 'payday-loans', title: 'CFPB: What is a payday loan?', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-a-payday-loan-en-1567/' },
  { id: 'overdraft', title: 'CFPB: What is an overdraft?', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-an-overdraft-en-1035/' },
  { id: 'bank-accounts', title: 'CFPB: Bank accounts and services', url: 'https://www.consumerfinance.gov/consumer-tools/bank-accounts/' },
  { id: 'auto-loans', title: 'CFPB: Auto loans', url: 'https://www.consumerfinance.gov/consumer-tools/auto-loans/' },
  { id: 'free-credit-reports', title: 'FTC: Free credit reports', url: 'https://consumer.ftc.gov/articles/free-credit-reports' },
  { id: 'identity-theft', title: 'FTC: What to know about identity theft', url: 'https://consumer.ftc.gov/articles/what-know-about-identity-theft' },
  { id: 'crypto-scams', title: 'FTC: Cryptocurrency and scams', url: 'https://consumer.ftc.gov/articles/what-know-about-cryptocurrency-scams' },
  { id: 'credit-freeze', title: 'USA.gov: Credit freezes', url: 'https://www.usa.gov/credit-freeze' },
  { id: 'minimum-wage', title: 'Department of Labor: Minimum wage', url: 'https://www.dol.gov/agencies/whd/minimum-wage' },
]
