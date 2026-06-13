import type { PaymentMethod, PaymentStatus, Product, Role, StockMovementType } from '../types'

export interface SaleCalculationItem {
  quantity: number
  unitPrice: number
  discount: number
}

export interface SaleCalculationOptions {
  orderDiscount: number
  taxRate: number
}

export interface SaleTotals {
  subtotal: number
  itemDiscount: number
  orderDiscount: number
  taxableAmount: number
  tax: number
  total: number
}

export interface PayrollInput {
  baseSalary: number
  overtimeHours: number
  overtimeRate: number
  additions: number
  deductions: number
}

export interface PayrollTotals {
  basePay: number
  overtimePay: number
  additions: number
  deductions: number
  grossPay: number
  netPay: number
}

export interface StockMovementInput {
  type: StockMovementType
  quantity: number
}

export const paymentMethods: PaymentMethod[] = [
  'Cash',
  'Credit/Debit Card',
  'Bank Transfer',
  'TNG eWallet',
  'DuitNow QR',
  'GrabPay',
  'Other',
]

export const paymentStatuses: PaymentStatus[] = ['Pending', 'Paid', 'Failed', 'Refunded', 'Cancelled']

const restrictedToAdmin = ['/app/settings', '/app/audit-logs', '/app/users']
const restrictedToAdminAndManager = [
  '/app/inventory',
  '/app/suppliers',
  '/app/employees',
  '/app/payroll',
  '/app/reports',
]

export function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function computeSaleTotals(
  items: SaleCalculationItem[],
  options: SaleCalculationOptions,
): SaleTotals {
  const subtotal = roundMoney(
    items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
  )
  const itemDiscount = roundMoney(items.reduce((sum, item) => sum + item.discount, 0))
  const orderDiscount = roundMoney(options.orderDiscount)
  const taxableAmount = roundMoney(Math.max(subtotal - itemDiscount - orderDiscount, 0))
  const tax = roundMoney(taxableAmount * options.taxRate)

  return {
    subtotal,
    itemDiscount,
    orderDiscount,
    taxableAmount,
    tax,
    total: roundMoney(taxableAmount + tax),
  }
}

export function nextStockQuantity(currentQuantity: number, movement: StockMovementInput) {
  if (movement.quantity <= 0) {
    throw new Error('Movement quantity must be greater than zero')
  }

  const next =
    movement.type === 'In'
      ? currentQuantity + movement.quantity
      : movement.type === 'Out'
        ? currentQuantity - movement.quantity
        : movement.quantity

  if (next < 0) {
    throw new Error('Stock cannot be negative')
  }

  return next
}

export function calculatePayroll(input: PayrollInput): PayrollTotals {
  const basePay = roundMoney(input.baseSalary)
  const overtimePay = roundMoney(input.overtimeHours * input.overtimeRate)
  const additions = roundMoney(input.additions)
  const deductions = roundMoney(input.deductions)
  const grossPay = roundMoney(basePay + overtimePay + additions)

  return {
    basePay,
    overtimePay,
    additions,
    deductions,
    grossPay,
    netPay: roundMoney(grossPay - deductions),
  }
}

export function getLowStockProducts<T extends Pick<Product, 'stockQuantity' | 'lowStockThreshold'>>(
  products: T[],
) {
  return products.filter((product) => product.stockQuantity <= product.lowStockThreshold)
}

export function canAccessRoute(role: Role, pathname: string) {
  if (role === 'Admin') {
    return true
  }

  if (restrictedToAdmin.some((route) => pathname.startsWith(route))) {
    return false
  }

  if (role === 'Manager') {
    return true
  }

  if (restrictedToAdminAndManager.some((route) => pathname.startsWith(route))) {
    return false
  }

  return true
}

export function formatCurrency(value: number, currency = 'MYR') {
  return new Intl.NumberFormat('en-MY', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(value)
}
