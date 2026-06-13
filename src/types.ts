export type Role = 'Admin' | 'Manager' | 'Staff'

export type PaymentMethod =
  | 'Cash'
  | 'Credit/Debit Card'
  | 'Bank Transfer'
  | 'TNG eWallet'
  | 'DuitNow QR'
  | 'GrabPay'
  | 'Other'

export type PaymentStatus = 'Pending' | 'Paid' | 'Failed' | 'Refunded' | 'Cancelled'

export type SaleStatus = 'Draft' | 'Completed' | 'Cancelled' | 'Refunded'

export type StockMovementType = 'In' | 'Out' | 'Adjustment'

export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected'

export type PayrollStatus = 'Draft' | 'Approved' | 'Paid'

export interface Profile {
  id: string
  email: string
  fullName: string
  role: Role
  isActive: boolean
  createdAt?: string
  updatedAt?: string
}

export interface Supplier {
  id: string
  companyName: string
  contactName: string
  phone: string
  email: string
  address: string
  notes: string
  isActive: boolean
}

export interface Product {
  id: string
  sku: string
  name: string
  category: string
  supplierId: string | null
  supplierName?: string
  costPrice: number
  salePrice: number
  stockQuantity: number
  lowStockThreshold: number
  isActive: boolean
}

export interface Customer {
  id: string
  name: string
  phone: string
  email: string
  address: string
  notes: string
}

export interface Employee {
  id: string
  profileId: string | null
  fullName: string
  email: string
  phone: string
  jobTitle: string
  employmentType: 'Full-time' | 'Part-time' | 'Contract'
  baseSalary: number
  hourlyRate: number
  hireDate: string
  status: 'Active' | 'Inactive'
}

export interface SaleItemDraft {
  productId: string
  productName: string
  quantity: number
  unitPrice: number
  discount: number
}

export interface SaleSummary {
  id: string
  invoiceNumber: string
  customerName: string
  saleDate: string
  totalAmount: number
  paymentStatus: PaymentStatus
  saleStatus: SaleStatus
}

export interface SaleItemRecord extends SaleItemDraft {
  id: string
  lineTotal: number
}

export interface PaymentRecord {
  id: string
  saleId: string
  method: PaymentMethod
  status: PaymentStatus
  amount: number
  reference: string
  paidAt: string | null
}

export interface SaleRecord extends SaleSummary {
  customerId: string
  createdBy: string
  subtotal: number
  itemDiscount: number
  orderDiscount: number
  tax: number
  items: SaleItemRecord[]
  payments: PaymentRecord[]
}

export interface StockMovement {
  id: string
  productId: string
  productName: string
  type: StockMovementType
  quantity: number
  reason: string
  createdAt: string
}

export interface AttendanceRecord {
  id: string
  employeeId: string
  employeeName: string
  workDate: string
  clockIn: string
  clockOut: string | null
  hoursWorked: number
  status: 'Present' | 'Late' | 'Absent'
}

export interface LeaveRequest {
  id: string
  employeeId: string
  employeeName: string
  leaveType: 'Annual' | 'Medical' | 'Emergency' | 'Unpaid'
  startDate: string
  endDate: string
  days: number
  status: LeaveStatus
}

export interface PayrollRecord {
  id: string
  employeeId: string
  employeeName: string
  periodStart: string
  periodEnd: string
  basePay: number
  overtimePay: number
  additions: number
  deductions: number
  grossPay: number
  netPay: number
  status: PayrollStatus
}

export interface AuditLog {
  id: string
  actorName?: string
  actorId?: string | null
  action: string
  tableName: string
  rowId: string | null
  createdAt: string
}

export interface BusinessSettings {
  businessName: string
  registrationNumber: string
  phone: string
  email: string
  address: string
  currency: 'MYR'
  timezone: 'Asia/Kuala_Lumpur'
  taxRate: number
}
