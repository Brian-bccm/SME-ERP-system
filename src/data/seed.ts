import type {
  AuditLog,
  AttendanceRecord,
  BusinessSettings,
  Customer,
  Employee,
  LeaveRequest,
  PayrollRecord,
  Product,
  SaleRecord,
  StockMovement,
  Supplier,
} from '../types'

export const businessSettingsSeed: BusinessSettings = {
  businessName: 'Project 2 SME Trading',
  registrationNumber: '202606130001',
  phone: '+60 3-2202 2202',
  email: 'accounts@sme-lite.local',
  address: '12 Jalan Niaga, Kuala Lumpur, Malaysia',
  currency: 'MYR',
  timezone: 'Asia/Kuala_Lumpur',
  taxRate: 0.06,
}

export const suppliersSeed: Supplier[] = [
  {
    id: 'sup-001',
    companyName: 'Klang Valley Wholesale',
    contactName: 'Amira Tan',
    phone: '+60 12-400 1234',
    email: 'amira@kvwholesale.local',
    address: 'Lot 8, Shah Alam Industrial Park',
    notes: 'Weekly grocery and dry goods delivery.',
    isActive: true,
  },
  {
    id: 'sup-002',
    companyName: 'Penang Packaging Co',
    contactName: 'Jason Lim',
    phone: '+60 16-800 4521',
    email: 'sales@penangpack.local',
    address: 'No 4, Bayan Lepas, Penang',
    notes: 'Paper bags, labels, boxes, and disposable items.',
    isActive: true,
  },
]

export const productsSeed: Product[] = [
  {
    id: 'prd-001',
    sku: 'BEAN-1KG',
    name: 'Arabica Beans 1kg',
    category: 'Raw Materials',
    supplierId: 'sup-001',
    supplierName: 'Klang Valley Wholesale',
    costPrice: 42,
    salePrice: 68,
    stockQuantity: 8,
    lowStockThreshold: 10,
    isActive: true,
  },
  {
    id: 'prd-002',
    sku: 'CUP-12OZ',
    name: '12oz Paper Cups',
    category: 'Packaging',
    supplierId: 'sup-002',
    supplierName: 'Penang Packaging Co',
    costPrice: 0.18,
    salePrice: 0.35,
    stockQuantity: 600,
    lowStockThreshold: 250,
    isActive: true,
  },
  {
    id: 'prd-003',
    sku: 'MILK-2L',
    name: 'Fresh Milk 2L',
    category: 'Raw Materials',
    supplierId: 'sup-001',
    supplierName: 'Klang Valley Wholesale',
    costPrice: 9.5,
    salePrice: 14,
    stockQuantity: 10,
    lowStockThreshold: 10,
    isActive: true,
  },
]

export const customersSeed: Customer[] = [
  {
    id: 'cus-001',
    name: 'Nora Catering',
    phone: '+60 17-700 9000',
    email: 'orders@nora.local',
    address: 'Damansara Utama, Petaling Jaya',
    notes: 'Corporate breakfast orders twice per month.',
  },
  {
    id: 'cus-002',
    name: 'Walk-in Customer',
    phone: '',
    email: '',
    address: '',
    notes: 'Default customer for cash counter sales.',
  },
]

export const employeesSeed: Employee[] = [
  {
    id: 'emp-001',
    profileId: null,
    fullName: 'Siti Rahman',
    email: 'siti@sme-lite.local',
    phone: '+60 11-2222 1100',
    jobTitle: 'Store Manager',
    employmentType: 'Full-time',
    baseSalary: 3600,
    hourlyRate: 22,
    hireDate: '2025-01-15',
    status: 'Active',
  },
  {
    id: 'emp-002',
    profileId: null,
    fullName: 'Daniel Wong',
    email: 'daniel@sme-lite.local',
    phone: '+60 13-3333 2200',
    jobTitle: 'Sales Associate',
    employmentType: 'Full-time',
    baseSalary: 2400,
    hourlyRate: 16,
    hireDate: '2025-06-01',
    status: 'Active',
  },
]

export const salesSeed: SaleRecord[] = [
  {
    id: 'sal-001',
    invoiceNumber: 'INV-2026-0001',
    customerId: 'cus-001',
    customerName: 'Nora Catering',
    createdBy: 'Siti Rahman',
    saleDate: '2026-06-13',
    subtotal: 272,
    itemDiscount: 0,
    orderDiscount: 10,
    tax: 15.72,
    totalAmount: 277.72,
    paymentStatus: 'Paid',
    saleStatus: 'Completed',
    items: [
      {
        id: 'sit-001',
        productId: 'prd-001',
        productName: 'Arabica Beans 1kg',
        quantity: 4,
        unitPrice: 68,
        discount: 0,
        lineTotal: 272,
      },
    ],
    payments: [
      {
        id: 'pay-001',
        saleId: 'sal-001',
        method: 'DuitNow QR',
        status: 'Paid',
        amount: 277.72,
        reference: 'DN-10001',
        paidAt: '2026-06-13T09:30:00+08:00',
      },
    ],
  },
]

export const stockMovementsSeed: StockMovement[] = [
  {
    id: 'stm-001',
    productId: 'prd-001',
    productName: 'Arabica Beans 1kg',
    type: 'Out',
    quantity: 4,
    reason: 'Sale INV-2026-0001',
    createdAt: '2026-06-13T09:30:00+08:00',
  },
]

export const attendanceSeed: AttendanceRecord[] = [
  {
    id: 'att-001',
    employeeId: 'emp-001',
    employeeName: 'Siti Rahman',
    workDate: '2026-06-13',
    clockIn: '08:55',
    clockOut: '17:35',
    hoursWorked: 8.67,
    status: 'Present',
  },
  {
    id: 'att-002',
    employeeId: 'emp-002',
    employeeName: 'Daniel Wong',
    workDate: '2026-06-13',
    clockIn: '09:18',
    clockOut: null,
    hoursWorked: 0,
    status: 'Late',
  },
]

export const leaveRequestsSeed: LeaveRequest[] = [
  {
    id: 'lev-001',
    employeeId: 'emp-002',
    employeeName: 'Daniel Wong',
    leaveType: 'Annual',
    startDate: '2026-06-20',
    endDate: '2026-06-21',
    days: 2,
    status: 'Pending',
  },
]

export const payrollSeed: PayrollRecord[] = [
  {
    id: 'payroll-001',
    employeeId: 'emp-001',
    employeeName: 'Siti Rahman',
    periodStart: '2026-06-01',
    periodEnd: '2026-06-30',
    basePay: 3600,
    overtimePay: 132,
    additions: 100,
    deductions: 80,
    grossPay: 3832,
    netPay: 3752,
    status: 'Approved',
  },
]

export const auditLogsSeed: AuditLog[] = [
  {
    id: 'aud-001',
    actorName: 'System',
    action: 'seeded',
    tableName: 'business_settings',
    rowId: 'singleton',
    createdAt: '2026-06-13T08:00:00+08:00',
  },
]
