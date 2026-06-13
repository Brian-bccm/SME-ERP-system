import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Field, Money, PageHeader, Section } from '../components/Ui'
import { useBusinessData } from '../context/BusinessDataContext'
import type { Customer, Supplier } from '../types'

const blankCustomer: Customer = {
  id: '',
  name: '',
  phone: '',
  email: '',
  address: '',
  notes: '',
}

const blankSupplier: Supplier = {
  id: '',
  companyName: '',
  contactName: '',
  phone: '',
  email: '',
  address: '',
  notes: '',
  isActive: true,
}

export function CustomersPage() {
  const { id } = useParams()
  const { customers, sales, saveCustomer } = useBusinessData()
  const selected = customers.find((customer) => customer.id === id)
  const [draft, setDraft] = useState<Customer>(selected ?? blankCustomer)
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const purchaseHistory = sales.filter((sale) => sale.customerId === (selected?.id ?? draft.id))

  function update<K extends keyof Customer>(key: K, value: Customer[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsSaving(true)
    try {
      await saveCustomer(draft)
      setDraft(blankCustomer)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Customer could not be saved')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Customers" description="Customer records, contact details, notes, and purchase history." />
      <div className="two-column">
        <Section title={draft.id ? 'Edit Customer' : 'New Customer'}>
          <form onSubmit={submit} className="form-grid compact">
            <Field label="Name"><input value={draft.name} onChange={(event) => update('name', event.target.value)} required /></Field>
            <Field label="Phone"><input value={draft.phone} onChange={(event) => update('phone', event.target.value)} /></Field>
            <Field label="Email"><input type="email" value={draft.email} onChange={(event) => update('email', event.target.value)} /></Field>
            <Field label="Address"><textarea value={draft.address} onChange={(event) => update('address', event.target.value)} /></Field>
            <Field label="Notes"><textarea value={draft.notes} onChange={(event) => update('notes', event.target.value)} /></Field>
            {error ? <div className="form-error">{error}</div> : null}
            <button type="submit" className="primary-button" disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save customer'}
            </button>
          </form>
        </Section>
        <Section title="Customer List">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Phone</th><th>Email</th><th></th></tr></thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id}>
                    <td>{customer.name}</td>
                    <td>{customer.phone || '-'}</td>
                    <td>{customer.email || '-'}</td>
                    <td className="actions-cell"><button type="button" onClick={() => setDraft(customer)}>Edit</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      </div>
      <Section title="Purchase History">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Invoice</th><th>Date</th><th>Status</th><th className="numeric">Total</th></tr></thead>
            <tbody>
              {purchaseHistory.map((sale) => (
                <tr key={sale.id}>
                  <td>{sale.invoiceNumber}</td>
                  <td>{sale.saleDate}</td>
                  <td>{sale.paymentStatus}</td>
                  <td className="numeric"><Money value={sale.totalAmount} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  )
}

export function SuppliersPage() {
  const { id } = useParams()
  const { suppliers, products, saveSupplier } = useBusinessData()
  const selected = suppliers.find((supplier) => supplier.id === id)
  const [draft, setDraft] = useState<Supplier>(selected ?? blankSupplier)
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const supplierProducts = products.filter((product) => product.supplierId === (selected?.id ?? draft.id))

  function update<K extends keyof Supplier>(key: K, value: Supplier[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsSaving(true)
    try {
      await saveSupplier(draft)
      setDraft(blankSupplier)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Supplier could not be saved')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Suppliers" description="Supplier contacts, product links, notes, and active status." />
      <div className="two-column">
        <Section title={draft.id ? 'Edit Supplier' : 'New Supplier'}>
          <form onSubmit={submit} className="form-grid compact">
            <Field label="Company"><input value={draft.companyName} onChange={(event) => update('companyName', event.target.value)} required /></Field>
            <Field label="Contact"><input value={draft.contactName} onChange={(event) => update('contactName', event.target.value)} /></Field>
            <Field label="Phone"><input value={draft.phone} onChange={(event) => update('phone', event.target.value)} /></Field>
            <Field label="Email"><input type="email" value={draft.email} onChange={(event) => update('email', event.target.value)} /></Field>
            <Field label="Address"><textarea value={draft.address} onChange={(event) => update('address', event.target.value)} /></Field>
            <Field label="Notes"><textarea value={draft.notes} onChange={(event) => update('notes', event.target.value)} /></Field>
            <label className="checkbox-row">
              <input type="checkbox" checked={draft.isActive} onChange={(event) => update('isActive', event.target.checked)} />
              Active supplier
            </label>
            {error ? <div className="form-error">{error}</div> : null}
            <button type="submit" className="primary-button" disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save supplier'}
            </button>
          </form>
        </Section>
        <Section title="Supplier List">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Company</th><th>Contact</th><th>Phone</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {suppliers.map((supplier) => (
                  <tr key={supplier.id}>
                    <td>{supplier.companyName}</td>
                    <td>{supplier.contactName}</td>
                    <td>{supplier.phone}</td>
                    <td>{supplier.isActive ? 'Active' : 'Inactive'}</td>
                    <td className="actions-cell"><button type="button" onClick={() => setDraft(supplier)}>Edit</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      </div>
      <Section title="Supplier Product List">
        <div className="table-wrap">
          <table>
            <thead><tr><th>SKU</th><th>Product</th><th className="numeric">Stock</th><th className="numeric">Cost</th></tr></thead>
            <tbody>
              {supplierProducts.map((product) => (
                <tr key={product.id}>
                  <td>{product.sku}</td>
                  <td>{product.name}</td>
                  <td className="numeric">{product.stockQuantity}</td>
                  <td className="numeric"><Money value={product.costPrice} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  )
}
