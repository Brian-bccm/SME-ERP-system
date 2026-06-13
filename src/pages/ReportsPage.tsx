import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { PageHeader, Section, StatCard } from '../components/Ui'
import { useBusinessData } from '../context/BusinessDataContext'
import { exportCsv, exportExcel, exportPdf, type ExportRow } from '../lib/exporters'
import { formatCurrency } from '../lib/business'

function groupSalesByMonth(rows: { saleDate: string; totalAmount: number }[]) {
  const grouped = new Map<string, number>()
  rows.forEach((sale) => {
    const key = sale.saleDate.slice(0, 7)
    grouped.set(key, (grouped.get(key) ?? 0) + sale.totalAmount)
  })
  return Array.from(grouped.entries()).map(([period, revenue]) => ({ period, revenue }))
}

export function ReportsPage() {
  const { sales, products, payroll } = useBusinessData()
  const monthlySales = groupSalesByMonth(sales)
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.totalAmount, 0)
  const payrollTotal = payroll.reduce((sum, record) => sum + record.netPay, 0)
  const topProducts = products
    .map((product) => ({
      product: product.name,
      quantity: sales.reduce(
        (sum, sale) =>
          sum + sale.items.filter((item) => item.productId === product.id).reduce((lineSum, item) => lineSum + item.quantity, 0),
        0,
      ),
      revenue: sales.reduce(
        (sum, sale) =>
          sum + sale.items.filter((item) => item.productId === product.id).reduce((lineSum, item) => lineSum + item.lineTotal, 0),
        0,
      ),
    }))
    .sort((a, b) => b.revenue - a.revenue)

  const salesRows: ExportRow[] = sales.map((sale) => ({
    invoice: sale.invoiceNumber,
    date: sale.saleDate,
    customer: sale.customerName,
    status: sale.paymentStatus,
    total: sale.totalAmount,
  }))
  const inventoryRows: ExportRow[] = products.map((product) => ({
    sku: product.sku,
    product: product.name,
    supplier: product.supplierName,
    stock: product.stockQuantity,
    threshold: product.lowStockThreshold,
    value: product.stockQuantity * product.costPrice,
  }))
  const payrollRows: ExportRow[] = payroll.map((record) => ({
    employee: record.employeeName,
    period: `${record.periodStart} to ${record.periodEnd}`,
    gross: record.grossPay,
    net: record.netPay,
    status: record.status,
  }))

  return (
    <>
      <PageHeader title="Reports" description="Sales periods, inventory value, payroll cost, top products, charts, and exports." />
      <div className="stat-grid">
        <StatCard label="Total revenue" value={formatCurrency(totalRevenue)} detail="All recorded invoices" />
        <StatCard label="Payroll net pay" value={formatCurrency(payrollTotal)} detail="Current payroll records" />
        <StatCard label="Inventory SKUs" value={products.length} detail="Product master records" />
        <StatCard label="Top product" value={topProducts[0]?.product ?? '-'} detail={formatCurrency(topProducts[0]?.revenue ?? 0)} />
      </div>

      <Section
        title="Revenue Chart"
        actions={
          <div className="button-row">
            <button type="button" onClick={() => exportCsv('sales-report.csv', salesRows)}>CSV</button>
            <button type="button" onClick={() => void exportPdf('sales-report.pdf', 'Sales Report', salesRows)}>PDF</button>
            <button type="button" onClick={() => exportExcel('sme-erp-reports.xls', { Sales: salesRows, Inventory: inventoryRows, Payroll: payrollRows })}>Excel</button>
          </div>
        }
      >
        <div className="chart-panel">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlySales.length ? monthlySales : [{ period: 'No sales', revenue: 0 }]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="period" />
              <YAxis />
              <Tooltip formatter={(value) => formatCurrency(Number(value))} />
              <Legend />
              <Bar dataKey="revenue" fill="#0f766e" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Section>

      <div className="dashboard-grid">
        <Section title="Top Products">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Product</th><th className="numeric">Qty sold</th><th className="numeric">Revenue</th></tr></thead>
              <tbody>
                {topProducts.map((product) => (
                  <tr key={product.product}>
                    <td>{product.product}</td>
                    <td className="numeric">{product.quantity}</td>
                    <td className="numeric">{formatCurrency(product.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="Inventory Report">
          <div className="table-wrap">
            <table>
              <thead><tr><th>SKU</th><th>Product</th><th className="numeric">Stock</th><th className="numeric">Value</th></tr></thead>
              <tbody>
                {inventoryRows.map((row) => (
                  <tr key={String(row.sku)}>
                    <td>{row.sku}</td>
                    <td>{row.product}</td>
                    <td className="numeric">{row.stock}</td>
                    <td className="numeric">{formatCurrency(Number(row.value))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      </div>
    </>
  )
}
