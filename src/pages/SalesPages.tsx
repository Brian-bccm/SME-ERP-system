import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Printer, Plus, Trash2 } from 'lucide-react'
import { Field, Money, PageHeader, Section, StatusPill } from '../components/Ui'
import { useBusinessData } from '../context/BusinessDataContext'
import { computeSaleTotals, paymentMethods, paymentStatuses } from '../lib/business'
import type { PaymentMethod, PaymentStatus, SaleItemDraft } from '../types'

export function SalesPage() {
  const { sales } = useBusinessData()

  return (
    <>
      <PageHeader
        title="Sales & Payments"
        description="Invoices, payment collection, payment status, and receipt printing."
        actions={<Link className="primary-button" to="/app/sales/new"><Plus size={16} aria-hidden="true" /> New sale</Link>}
      />
      <Section title="Invoices">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Payment</th>
                <th className="numeric">Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale) => (
                <tr key={sale.id}>
                  <td>{sale.invoiceNumber}</td>
                  <td>{sale.saleDate}</td>
                  <td>{sale.customerName}</td>
                  <td><StatusPill value={sale.saleStatus} /></td>
                  <td><StatusPill value={sale.paymentStatus} /></td>
                  <td className="numeric"><Money value={sale.totalAmount} /></td>
                  <td className="actions-cell">
                    <Link to={`/app/sales/${sale.id}`}>Open</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  )
}

export function NewSalePage() {
  const { customers, products, settings, createSale } = useBusinessData()
  const navigate = useNavigate()
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? '')
  const [items, setItems] = useState<SaleItemDraft[]>([])
  const [productId, setProductId] = useState(products[0]?.id ?? '')
  const [quantity, setQuantity] = useState(1)
  const [orderDiscount, setOrderDiscount] = useState(0)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash')
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('Paid')
  const [paymentReference, setPaymentReference] = useState('')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const selectedCustomerId = customerId || customers[0]?.id || ''
  const selectedProductId = productId || products[0]?.id || ''
  const totals = useMemo(
    () => computeSaleTotals(items, { orderDiscount, taxRate: settings.taxRate }),
    [items, orderDiscount, settings.taxRate],
  )

  function addItem() {
    const product = products.find((entry) => entry.id === selectedProductId)
    if (!product) {
      return
    }
    setItems((current) => [
      ...current,
      {
        productId: product.id,
        productName: product.name,
        quantity,
        unitPrice: product.salePrice,
        discount: 0,
      },
    ])
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsSaving(true)
    try {
      const saleId = await createSale({
        customerId: selectedCustomerId,
        items,
        orderDiscount,
        paymentMethod,
        paymentStatus,
        paymentReference,
      })
      navigate(`/app/sales/${saleId}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sale could not be created')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="New Sale" description="Create an invoice, capture payment, and deduct stock atomically." />
      <form onSubmit={submit} className="sale-builder">
        <Section title="Invoice Details">
          <div className="form-grid three">
            <Field label="Customer">
              <select value={selectedCustomerId} onChange={(event) => setCustomerId(event.target.value)} required>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>{customer.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Payment method">
              <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value as PaymentMethod)}>
                {paymentMethods.map((method) => <option key={method} value={method}>{method}</option>)}
              </select>
            </Field>
            <Field label="Payment status">
              <select value={paymentStatus} onChange={(event) => setPaymentStatus(event.target.value as PaymentStatus)}>
                {paymentStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </Field>
            <Field label="Reference">
              <input value={paymentReference} onChange={(event) => setPaymentReference(event.target.value)} />
            </Field>
            <Field label="Order discount">
              <input type="number" step="0.01" value={orderDiscount} onChange={(event) => setOrderDiscount(Number(event.target.value))} />
            </Field>
          </div>
        </Section>

        <Section title="Sale Items">
          <div className="inline-form">
            <select value={selectedProductId} onChange={(event) => setProductId(event.target.value)}>
              {products.filter((product) => product.isActive).map((product) => (
                <option key={product.id} value={product.id}>
                  {product.sku} - {product.name} ({product.stockQuantity} available)
                </option>
              ))}
            </select>
            <input type="number" min="1" value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} />
            <button type="button" onClick={addItem}>
              <Plus size={16} aria-hidden="true" />
              Add item
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th className="numeric">Qty</th>
                  <th className="numeric">Unit</th>
                  <th className="numeric">Discount</th>
                  <th className="numeric">Line</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={`${item.productId}-${index}`}>
                    <td>{item.productName}</td>
                    <td className="numeric">{item.quantity}</td>
                    <td className="numeric"><Money value={item.unitPrice} /></td>
                    <td className="numeric">
                      <input
                        className="mini-input"
                        type="number"
                        step="0.01"
                        value={item.discount}
                        onChange={(event) =>
                          setItems((current) =>
                            current.map((entry, entryIndex) =>
                              entryIndex === index ? { ...entry, discount: Number(event.target.value) } : entry,
                            ),
                          )
                        }
                      />
                    </td>
                    <td className="numeric"><Money value={item.quantity * item.unitPrice - item.discount} /></td>
                    <td className="actions-cell">
                      <button type="button" onClick={() => setItems((current) => current.filter((_, i) => i !== index))}>
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section title="Totals">
          <div className="totals-grid">
            <span>Subtotal <strong><Money value={totals.subtotal} /></strong></span>
            <span>Discount <strong><Money value={totals.itemDiscount + totals.orderDiscount} /></strong></span>
            <span>Tax <strong><Money value={totals.tax} /></strong></span>
            <span>Total <strong><Money value={totals.total} /></strong></span>
          </div>
          {error ? <div className="form-error">{error}</div> : null}
          <button type="submit" className="primary-button" disabled={!items.length || !selectedCustomerId || isSaving}>
            {isSaving ? 'Creating...' : 'Create invoice'}
          </button>
        </Section>
      </form>
    </>
  )
}

export function SaleDetailPage() {
  const { id } = useParams()
  const { sales, settings } = useBusinessData()
  const sale = sales.find((entry) => entry.id === id)

  if (!sale) {
    return <PageHeader title="Sale not found" />
  }

  return (
    <>
      <PageHeader
        title={sale.invoiceNumber}
        description={`${sale.customerName} - ${sale.saleDate}`}
        actions={<button type="button" className="primary-button" onClick={() => window.print()}><Printer size={16} aria-hidden="true" /> Print</button>}
      />
      <section className="invoice-page">
        <div className="invoice-header">
          <div>
            <h2>{settings.businessName}</h2>
            <p>{settings.address}</p>
            <p>{settings.phone} · {settings.email}</p>
          </div>
          <div>
            <strong>{sale.invoiceNumber}</strong>
            <span>{sale.paymentStatus}</span>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th className="numeric">Qty</th>
                <th className="numeric">Unit</th>
                <th className="numeric">Discount</th>
                <th className="numeric">Line</th>
              </tr>
            </thead>
            <tbody>
              {sale.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.productName}</td>
                  <td className="numeric">{item.quantity}</td>
                  <td className="numeric"><Money value={item.unitPrice} /></td>
                  <td className="numeric"><Money value={item.discount} /></td>
                  <td className="numeric"><Money value={item.lineTotal} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="invoice-total">
          <span>Subtotal <strong><Money value={sale.subtotal} /></strong></span>
          <span>Tax <strong><Money value={sale.tax} /></strong></span>
          <span>Grand total <strong><Money value={sale.totalAmount} /></strong></span>
        </div>
      </section>
    </>
  )
}
