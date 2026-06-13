import { useMemo, useState } from 'react'
import { Plus, Save } from 'lucide-react'
import { Field, Money, PageHeader, Section, StatusPill } from '../components/Ui'
import { useAuth } from '../context/AuthContext'
import { useBusinessData } from '../context/BusinessDataContext'
import { getLowStockProducts } from '../lib/business'
import type { Product, StockMovementType } from '../types'

const blankProduct: Product = {
  id: '',
  sku: '',
  name: '',
  category: '',
  supplierId: null,
  supplierName: '',
  costPrice: 0,
  salePrice: 0,
  stockQuantity: 0,
  lowStockThreshold: 5,
  isActive: true,
}

export function ProductsPage() {
  const { products, suppliers, saveProduct } = useBusinessData()
  const { profile } = useAuth()
  const [draft, setDraft] = useState<Product>(blankProduct)
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const canManageProducts = profile?.role !== 'Staff'

  function update<K extends keyof Product>(key: K, value: Product[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canManageProducts) {
      return
    }
    setError('')
    setIsSaving(true)
    try {
      await saveProduct(draft)
      setDraft(blankProduct)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Product could not be saved')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Products" description="Product master data, pricing, suppliers, stock levels, and status." />
      <div className="two-column">
        {canManageProducts ? (
        <Section title={draft.id ? 'Edit Product' : 'New Product'}>
          <form onSubmit={submit} className="form-grid compact">
            <Field label="SKU">
              <input value={draft.sku} onChange={(event) => update('sku', event.target.value)} required />
            </Field>
            <Field label="Name">
              <input value={draft.name} onChange={(event) => update('name', event.target.value)} required />
            </Field>
            <Field label="Category">
              <input value={draft.category} onChange={(event) => update('category', event.target.value)} />
            </Field>
            <Field label="Supplier">
              <select
                value={draft.supplierId ?? ''}
                onChange={(event) => update('supplierId', event.target.value || null)}
              >
                <option value="">No supplier</option>
                {suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.companyName}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Cost price">
              <input
                type="number"
                step="0.01"
                value={draft.costPrice}
                onChange={(event) => update('costPrice', Number(event.target.value))}
              />
            </Field>
            <Field label="Sale price">
              <input
                type="number"
                step="0.01"
                value={draft.salePrice}
                onChange={(event) => update('salePrice', Number(event.target.value))}
              />
            </Field>
            <Field label="Stock quantity">
              <input
                type="number"
                value={draft.stockQuantity}
                onChange={(event) => update('stockQuantity', Number(event.target.value))}
              />
            </Field>
            <Field label="Low-stock threshold">
              <input
                type="number"
                value={draft.lowStockThreshold}
                onChange={(event) => update('lowStockThreshold', Number(event.target.value))}
              />
            </Field>
            <label className="checkbox-row">
              <input type="checkbox" checked={draft.isActive} onChange={(event) => update('isActive', event.target.checked)} />
              Active product
            </label>
            <div className="button-row">
              {error ? <div className="form-error">{error}</div> : null}
              <button type="submit" className="primary-button" disabled={isSaving}>
                <Save size={16} aria-hidden="true" />
                {isSaving ? 'Saving...' : 'Save product'}
              </button>
              <button type="button" onClick={() => setDraft(blankProduct)}>
                <Plus size={16} aria-hidden="true" />
                New
              </button>
            </div>
          </form>
        </Section>
        ) : null}

        <Section title="Product List">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Name</th>
                  <th>Supplier</th>
                  <th className="numeric">Stock</th>
                  <th className="numeric">Price</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.sku}</td>
                    <td>{product.name}</td>
                    <td>{product.supplierName || '-'}</td>
                    <td className="numeric">{product.stockQuantity}</td>
                    <td className="numeric">
                      <Money value={product.salePrice} />
                    </td>
                    <td>
                      <StatusPill value={product.isActive ? 'Active' : 'Inactive'} />
                    </td>
                    <td className="actions-cell">
                      {canManageProducts ? (
                        <button type="button" onClick={() => setDraft(product)}>
                          Edit
                        </button>
                      ) : (
                        <span className="muted">Read only</span>
                      )}
                    </td>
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

export function InventoryPage() {
  const { products, stockMovements, recordStockMovement } = useBusinessData()
  const lowStock = useMemo(() => getLowStockProducts(products), [products])
  const [productId, setProductId] = useState(products[0]?.id ?? '')
  const [type, setType] = useState<StockMovementType>('In')
  const [quantity, setQuantity] = useState(1)
  const [reason, setReason] = useState('Stock count')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const selectedProductId = productId || products[0]?.id || ''

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsSaving(true)
    try {
      await recordStockMovement(selectedProductId, type, quantity, reason)
      setQuantity(1)
      setReason('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Stock movement failed')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Inventory" description="Stock in, stock out, adjustments, low-stock alerts, and movement history." />
      <div className="two-column">
        <Section title="Record Movement">
          <form onSubmit={submit} className="form-grid compact">
            <Field label="Product">
              <select value={selectedProductId} onChange={(event) => setProductId(event.target.value)} required>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.sku} - {product.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Movement type">
              <select value={type} onChange={(event) => setType(event.target.value as StockMovementType)}>
                <option value="In">Stock in</option>
                <option value="Out">Stock out</option>
                <option value="Adjustment">Set exact quantity</option>
              </select>
            </Field>
            <Field label="Quantity">
              <input type="number" min="1" value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} />
            </Field>
            <Field label="Reason">
              <input value={reason} onChange={(event) => setReason(event.target.value)} required />
            </Field>
            {error ? <div className="form-error">{error}</div> : null}
            <button type="submit" className="primary-button" disabled={isSaving || !selectedProductId}>
              {isSaving ? 'Saving...' : 'Save movement'}
            </button>
          </form>
        </Section>

        <Section title="Low-Stock Items">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th className="numeric">Stock</th>
                  <th className="numeric">Threshold</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map((product) => (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td className="numeric">{product.stockQuantity}</td>
                    <td className="numeric">{product.lowStockThreshold}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      </div>

      <Section title="Movement History">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Product</th>
                <th>Type</th>
                <th className="numeric">Qty</th>
                <th>Reason</th>
              </tr>
            </thead>
            <tbody>
              {stockMovements.map((movement) => (
                <tr key={movement.id}>
                  <td>{new Date(movement.createdAt).toLocaleString('en-MY')}</td>
                  <td>{movement.productName}</td>
                  <td>{movement.type}</td>
                  <td className="numeric">{movement.quantity}</td>
                  <td>{movement.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  )
}
