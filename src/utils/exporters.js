// PDF (jsPDF) and Excel (SheetJS) report exports — both free & client-side.

import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'
import { inr, formatDate } from './format'
import { FY_LABEL, taxInsight } from './taxEngine'

// jsPDF's built-in fonts cannot render ₹ — use "Rs." for PDFs (Excel keeps ₹)
const rs = (n) => `Rs. ${Math.round(Number(n) || 0).toLocaleString('en-IN')}`

function summaryRows(tax) {
  return [
    ['Annual earnings (projected)', rs(tax.gross)],
    ['Annual expenses (projected)', `- ${rs(tax.expenses)}`],
    [tax.use44AD ? 'Presumed income (Sec 44AD @8%)' : 'Net business income', rs(tax.businessIncome)],
    ['Tax — Old regime', rs(tax.old.total)],
    ['Tax — New regime', rs(tax.total ?? tax.new.total)],
    [`Recommended regime`, tax.best.toUpperCase()],
    ['Estimated tax payable', rs(tax.best === 'new' ? tax.new.total : tax.old.total)],
    ['Estimated take-home', rs(tax.takeHome)],
  ]
}

export function exportPDF({ earnings, expenses, tax, userName }) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const margin = 40
  const pageW = doc.internal.pageSize.getWidth()

  // Header
  doc.setFillColor(31, 56, 100)
  doc.rect(0, 0, pageW, 86, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(22)
  doc.text('GigTrack', margin, 42)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text('Earnings & Tax Summary', margin, 60)
  doc.text(`For: ${userName || 'Gig worker'}   |   ${FY_LABEL}   |   Generated: ${formatDate(new Date())}`, margin, 76)

  doc.setTextColor(40, 40, 40)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('Summary', margin, 116)

  autoTable(doc, {
    startY: 126,
    margin: { left: margin, right: margin },
    theme: 'plain',
    styles: { fontSize: 10, cellPadding: 5 },
    columnStyles: { 0: { cellWidth: 240, fontStyle: 'bold' } },
    body: summaryRows(tax),
  })

  let y = doc.lastAutoTable.finalY + 24

  // Earnings by platform
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text('Earnings by platform', margin, y)
  const byPlatform = {}
  earnings.forEach((e) => { byPlatform[e.platform] = (byPlatform[e.platform] || 0) + Number(e.amount) })

  autoTable(doc, {
    startY: y + 10,
    margin: { left: margin, right: margin },
    head: [['Platform', 'Amount']],
    body: Object.entries(byPlatform).map(([p, a]) => [p, rs(a)]),
    theme: 'striped',
    styles: { fontSize: 10 },
    headStyles: { fillColor: [31, 56, 100] },
  })

  y = doc.lastAutoTable.finalY + 24

  // Expenses by category
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text('Expenses by category', margin, y)
  const byCat = {}
  expenses.forEach((e) => { byCat[e.category] = (byCat[e.category] || 0) + Number(e.amount) })
  const catRows = Object.entries(byCat).map(([c, a]) => [c, rs(a)])
  if (!catRows.length) catRows.push(['No expenses recorded', '—'])

  autoTable(doc, {
    startY: y + 10,
    margin: { left: margin, right: margin },
    head: [['Category', 'Amount']],
    body: catRows,
    theme: 'striped',
    styles: { fontSize: 10 },
    headStyles: { fillColor: [31, 56, 100] },
  })

  // Footer note
  const pageH = doc.internal.pageSize.getHeight()
  doc.setFont('helvetica', 'italic')
  doc.setFontSize(8)
  doc.setTextColor(120, 120, 120)
  doc.text(
    'Estimate only — not tax filing advice. Slabs: ' + FY_LABEL + '. Built free by Team PaisaWise.',
    margin,
    pageH - 30
  )

  doc.save('GigTrack_Tax_Summary.pdf')
}

export function exportExcel({ earnings, expenses, tax }) {
  const wb = XLSX.utils.book_new()

  const summary = [
    ['GigTrack — Earnings & Tax Summary'],
    ['Financial year', FY_LABEL],
    ['Gross earnings', tax.gross],
    ['Business expenses', tax.expenses],
    ['Net business income', tax.businessIncome],
    ['Tax — Old regime', tax.old.total],
    ['Tax — New regime', tax.new.total],
    ['Recommended regime', tax.best.toUpperCase()],
    ['Insight', taxInsight(tax)],
    [],
  ]
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(summary), 'Summary')

  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(
      earnings.map((e) => ({ Date: e.date, Platform: e.platform, Description: e.description, Amount: e.amount }))
    ),
    'Earnings'
  )

  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(
      expenses.map((e) => ({ Date: e.date, Category: e.category, Description: e.description, Amount: e.amount }))
    ),
    'Expenses'
  )

  XLSX.writeFile(wb, 'GigTrack_Report.xlsx')
}
