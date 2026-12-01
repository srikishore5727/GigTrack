// Verifies the REAL shipped parser in src/utils/gmail.js
// run: node test-gmail-parser.mjs
import { parseEarningEmail } from './src/utils/gmail.js'

const cases = [
  {
    name: 'Swiggy weekly payout',
    expect: 'Swiggy 8420',
    msg: {
      from: 'Swiggy Partner <no-reply@partner.swiggy.com>',
      subject: 'Your weekly payout summary — 24 Nov to 30 Nov',
      body: `Hi Partner, Here is your payout summary. Total earnings this week: ₹8,420. Delivery incentives: ₹1,200. Distance covered: 142 km. Amount credited to your bank account ending 4321 on 30/11/2026.`,
      internalDate: '1796100000000',
    },
  },
  {
    name: 'Uber partner statement',
    expect: 'Uber 12350',
    msg: {
      from: 'Uber <partners@uber.com>',
      subject: 'Uber Partner Earnings Statement — Week of Nov 24',
      body: `Your earnings for this week: ₹12,350.00. Trip fares ₹10,800, promotions ₹1,550. Net pay credited: ₹12,350.00.`,
      internalDate: '1796100000000',
    },
  },
  {
    name: 'Zomato payout advice',
    expect: 'Zomato 6175',
    msg: {
      from: 'Zomato Food Delivery <orders@zomato.com>',
      subject: 'Zomato weekly payment advice',
      body: `Payment advice for week ending 29/11/2026. Your payout of ₹6,175 has been credited to your registered bank account.`,
      internalDate: '1796100000000',
    },
  },
  {
    name: 'Blinkit earnings',
    expect: 'Blinkit 4980',
    msg: {
      from: 'Blinkit Partner <partner@blinkit.com>',
      subject: 'Blinkit partner earnings — Nov 2026',
      body: `Total you earned this week: ₹4,980. Credited on 30/11/2026.`,
      internalDate: '1796100000000',
    },
  },
  { name: 'not a platform email → null', expect: null, msg: { from: 'Amazon <no-reply@amazon.in>', subject: 'Your order has shipped', body: '₹999 charged', internalDate: '1' } },
  { name: 'platform, no amount → null', expect: null, msg: { from: 'Swiggy <no-reply@swiggy.com>', subject: 'New feature launched', body: 'Check out our new in-app features.', internalDate: '1' } },
  { name: 'platform only in body → null', expect: null, msg: { from: 'MyBank <alerts@bank.com>', subject: 'UPI alert ₹500 credited', body: 'SWIGGY payment ₹500', internalDate: '1' } },
]

let pass = 0
for (const c of cases) {
  const r = parseEarningEmail(c.msg)
  const actual = r ? `${r.platform} ${r.amount}` : null
  const ok = actual === c.expect
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${c.name}  → ${actual}${r ? ` (${r.date})` : ''}`)
  if (ok) pass++
}
console.log(`\n${pass}/${cases.length} passed`)
