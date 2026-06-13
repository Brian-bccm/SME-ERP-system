export type ExportRow = Record<string, string | number | boolean | null | undefined>

function downloadBlob(filename: string, content: BlobPart, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function exportCsv(filename: string, rows: ExportRow[]) {
  if (!rows.length) {
    downloadBlob(filename, '', 'text/csv;charset=utf-8')
    return
  }

  const headers = Object.keys(rows[0])
  const csv = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((header) => {
          const value = row[header] ?? ''
          return `"${String(value).replaceAll('"', '""')}"`
        })
        .join(','),
    ),
  ].join('\n')
  downloadBlob(filename, csv, 'text/csv;charset=utf-8')
}

export function exportExcel(filename: string, sheets: Record<string, ExportRow[]>) {
  const sheetHtml = Object.entries(sheets)
    .map(([name, rows]) => {
      const headers = rows[0] ? Object.keys(rows[0]) : ['Report']
      const body = rows.length
        ? rows
            .map(
              (row) =>
                `<tr>${headers.map((header) => `<td>${String(row[header] ?? '')}</td>`).join('')}</tr>`,
            )
            .join('')
        : '<tr><td>No records</td></tr>'

      return `<h2>${name}</h2><table><thead><tr>${headers
        .map((header) => `<th>${header}</th>`)
        .join('')}</tr></thead><tbody>${body}</tbody></table>`
    })
    .join('<br />')

  downloadBlob(
    filename,
    `<!doctype html><html><head><meta charset="utf-8" /></head><body>${sheetHtml}</body></html>`,
    'application/vnd.ms-excel;charset=utf-8',
  )
}

export async function exportPdf(filename: string, title: string, rows: ExportRow[]) {
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ])
  const doc = new jsPDF()
  const headers = rows[0] ? Object.keys(rows[0]) : ['Report']
  const body = rows.length ? rows.map((row) => headers.map((header) => String(row[header] ?? ''))) : [['No records']]

  doc.text(title, 14, 16)
  autoTable(doc, {
    startY: 24,
    head: [headers],
    body,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [15, 118, 110] },
  })
  doc.save(filename)
}
