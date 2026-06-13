import { describe, expect, it } from 'vitest'
import {
  calculatePayroll,
  canAccessRoute,
  computeSaleTotals,
  getLowStockProducts,
  paymentMethods,
  paymentStatuses,
  nextStockQuantity,
} from './business'

describe('business calculations', () => {
  it('computes sale subtotals, discounts, tax, and grand total', () => {
    const totals = computeSaleTotals(
      [
        { quantity: 2, unitPrice: 25, discount: 5 },
        { quantity: 3, unitPrice: 10, discount: 0 },
      ],
      { orderDiscount: 3, taxRate: 0.06 },
    )

    expect(totals).toEqual({
      subtotal: 80,
      itemDiscount: 5,
      orderDiscount: 3,
      taxableAmount: 72,
      tax: 4.32,
      total: 76.32,
    })
  })

  it('rejects stock out movements that would make inventory negative', () => {
    expect(() => nextStockQuantity(4, { type: 'Out', quantity: 5 })).toThrow(
      'Stock cannot be negative',
    )
  })

  it('calculates payroll from salary, overtime, additions, and deductions', () => {
    const payroll = calculatePayroll({
      baseSalary: 2200,
      overtimeHours: 6,
      overtimeRate: 18,
      additions: 120,
      deductions: 90,
    })

    expect(payroll).toEqual({
      basePay: 2200,
      overtimePay: 108,
      additions: 120,
      deductions: 90,
      grossPay: 2428,
      netPay: 2338,
    })
  })

  it('flags products at or below low-stock threshold', () => {
    const products = getLowStockProducts([
      { id: 'p1', name: 'Coffee Beans', stockQuantity: 8, lowStockThreshold: 10 },
      { id: 'p2', name: 'Milk', stockQuantity: 12, lowStockThreshold: 10 },
      { id: 'p3', name: 'Tea', stockQuantity: 10, lowStockThreshold: 10 },
    ])

    expect(products.map((product) => product.name)).toEqual(['Coffee Beans', 'Tea'])
  })
})

describe('role route access', () => {
  it('allows staff to create sales but blocks admin settings and payroll', () => {
    expect(canAccessRoute('Staff', '/app/sales/new')).toBe(true)
    expect(canAccessRoute('Staff', '/app/attendance')).toBe(true)
    expect(canAccessRoute('Staff', '/app/settings')).toBe(false)
    expect(canAccessRoute('Staff', '/app/payroll')).toBe(false)
    expect(canAccessRoute('Staff', '/app/inventory')).toBe(false)
    expect(canAccessRoute('Staff', '/app/suppliers')).toBe(false)
    expect(canAccessRoute('Staff', '/app/users')).toBe(false)
    expect(canAccessRoute('Staff', '/app/reports')).toBe(false)
  })

  it('allows managers to operate business modules except audit and settings', () => {
    expect(canAccessRoute('Manager', '/app/products')).toBe(true)
    expect(canAccessRoute('Manager', '/app/payroll')).toBe(true)
    expect(canAccessRoute('Manager', '/app/audit-logs')).toBe(false)
    expect(canAccessRoute('Manager', '/app/settings')).toBe(false)
    expect(canAccessRoute('Manager', '/app/users')).toBe(false)
  })

  it('allows admins to access every protected route', () => {
    expect(canAccessRoute('Admin', '/app/settings')).toBe(true)
    expect(canAccessRoute('Admin', '/app/audit-logs')).toBe(true)
    expect(canAccessRoute('Admin', '/app/users')).toBe(true)
  })
})

describe('production payment values', () => {
  it('matches the supported production payment methods', () => {
    expect(paymentMethods).toEqual([
      'Cash',
      'Credit/Debit Card',
      'Bank Transfer',
      'TNG eWallet',
      'DuitNow QR',
      'GrabPay',
      'Other',
    ])
  })

  it('matches the supported production payment statuses', () => {
    expect(paymentStatuses).toEqual(['Pending', 'Paid', 'Failed', 'Refunded', 'Cancelled'])
  })
})
