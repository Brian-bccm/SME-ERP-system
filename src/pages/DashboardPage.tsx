import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAuth } from '../context/AuthContext'
import { useBusinessData } from '../context/BusinessDataContext'
import { formatCurrency, getLowStockProducts } from '../lib/business'
import { Money, PageHeader, Section, StatCard, StatusPill } from '../components/Ui'

export function DashboardPage() {
  const { profile } = useAuth()
  const { sales, products, customers, employees, attendance, leaveRequests, stockMovements, auditLogs } = useBusinessData()
  const isStaff = profile?.role === 'Staff'
  const revenue = sales.reduce((sum, sale) => sum + sale.totalAmount, 0)
  const lowStock = getLowStockProducts(products)
  const stockValue = products.reduce((sum, product) => sum + product.stockQuantity * product.costPrice, 0)
  const chartData = sales
    .slice()
    .reverse()
    .map((sale) => ({
      date: sale.saleDate.slice(5),
      revenue: sale.totalAmount,
    }))

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Live operating picture for revenue, inventory, customers, employees, and activity."
      />
      {isStaff ? (
        <div className="stat-grid">
          <StatCard label="Products" value={products.length} detail="Active product catalogue" />
          <StatCard label="Customers" value={customers.length} detail="Customer records" />
          <StatCard label="My attendance" value={attendance.length} detail="Visible attendance records" />
          <StatCard label="My leave" value={leaveRequests.length} detail="Visible leave requests" />
          <StatCard label="Low stock" value={lowStock.length} detail="Products at or below threshold" />
        </div>
      ) : (
        <div className="stat-grid">
          <StatCard label="Revenue" value={<Money value={revenue} />} detail={`${sales.length} sales recorded`} />
          <StatCard label="Stock value" value={<Money value={stockValue} />} detail={`${products.length} SKUs tracked`} />
          <StatCard label="Customers" value={customers.length} detail="Active customer records" />
          <StatCard label="Employees" value={employees.length} detail="People and payroll records" />
          <StatCard label="Low stock" value={lowStock.length} detail="At or below threshold" />
        </div>
      )}

      {!isStaff ? <div className="dashboard-grid">
        <Section title="Revenue Trend">
          <div className="chart-panel">
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={chartData.length ? chartData : [{ date: 'Today', revenue: 0 }]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis tickFormatter={(value) => formatCurrency(Number(value)).replace('MYR', 'RM')} />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Area type="monotone" dataKey="revenue" stroke="#0f766e" fill="#99f6e4" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Section>

        <Section title="Low-Stock Alerts">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Threshold</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map((product) => (
                  <tr key={product.id}>
                    <td>{product.sku}</td>
                    <td>{product.name}</td>
                    <td>{product.stockQuantity}</td>
                    <td>{product.lowStockThreshold}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      </div> : null}

      <div className="dashboard-grid">
        <Section title="Recent Sales">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Customer</th>
                  <th>Status</th>
                  <th className="numeric">Total</th>
                </tr>
              </thead>
              <tbody>
                {sales.slice(0, 6).map((sale) => (
                  <tr key={sale.id}>
                    <td>{sale.invoiceNumber}</td>
                    <td>{sale.customerName}</td>
                    <td>
                      <StatusPill value={sale.paymentStatus} />
                    </td>
                    <td className="numeric">
                      <Money value={sale.totalAmount} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section title="Recent Activity">
          <div className="activity-list">
            {[...auditLogs.slice(0, 4), ...stockMovements.slice(0, 2).map((movement) => ({
              id: movement.id,
              action: `${movement.type} ${movement.quantity} ${movement.productName}`,
              tableName: 'stock_movements',
              actorName: 'Inventory',
              rowId: movement.productId,
              createdAt: movement.createdAt,
            }))].map((item) => (
              <div key={`${item.tableName}-${item.id}`} className="activity-item">
                <strong>{item.action}</strong>
                <span>{item.tableName} by {item.actorName}</span>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </>
  )
}
