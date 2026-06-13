/* eslint-disable @typescript-eslint/no-explicit-any */
import { supabase } from './supabase'
import type {
  AuditLog,
  AttendanceRecord,
  BusinessSettings,
  Customer,
  Employee,
  LeaveRequest,
  PaymentMethod,
  PaymentStatus,
  PayrollRecord,
  Product,
  Profile,
  Role,
  SaleItemDraft,
  SaleRecord,
  StockMovement,
  StockMovementType,
  Supplier,
} from '../types'

export interface BusinessState {
  settings: BusinessSettings
  suppliers: Supplier[]
  products: Product[]
  customers: Customer[]
  employees: Employee[]
  sales: SaleRecord[]
  stockMovements: StockMovement[]
  attendance: AttendanceRecord[]
  leaveRequests: LeaveRequest[]
  payroll: PayrollRecord[]
  auditLogs: AuditLog[]
  profiles: Profile[]
}

export type ProductInput = Omit<Product, 'supplierName'>
export type SupplierInput = Supplier
export type CustomerInput = Customer
export type EmployeeInput = Employee

const emptySettings: BusinessSettings = {
  businessName: '',
  registrationNumber: '',
  phone: '',
  email: '',
  address: '',
  currency: 'MYR',
  timezone: 'Asia/Kuala_Lumpur',
  taxRate: 0,
}

function throwIfError(error: unknown) {
  if (error) {
    throw error
  }
}

function maybeId(id: string) {
  return id.trim() ? id : undefined
}

function mapProfile(row: any): Profile {
  return {
    id: row.id,
    email: row.email ?? '',
    fullName: row.full_name ?? row.email ?? 'User',
    role: row.role as Role,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at ?? undefined,
    updatedAt: row.updated_at ?? undefined,
  }
}

function mapSupplier(row: any): Supplier {
  return {
    id: row.id,
    companyName: row.company_name,
    contactName: row.contact_name ?? '',
    phone: row.phone ?? '',
    email: row.email ?? '',
    address: row.address ?? '',
    notes: row.notes ?? '',
    isActive: Boolean(row.is_active),
  }
}

function mapProduct(row: any): Product {
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    category: row.category ?? '',
    supplierId: row.supplier_id,
    supplierName: row.suppliers?.company_name ?? '',
    costPrice: Number(row.cost_price ?? 0),
    salePrice: Number(row.sale_price ?? 0),
    stockQuantity: Number(row.stock_quantity ?? 0),
    lowStockThreshold: Number(row.low_stock_threshold ?? 0),
    isActive: Boolean(row.is_active),
  }
}

function mapCustomer(row: any): Customer {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone ?? '',
    email: row.email ?? '',
    address: row.address ?? '',
    notes: row.notes ?? '',
  }
}

function mapEmployee(row: any): Employee {
  return {
    id: row.id,
    profileId: row.profile_id,
    fullName: row.full_name,
    email: row.email ?? '',
    phone: row.phone ?? '',
    jobTitle: row.job_title ?? '',
    employmentType: row.employment_type ?? 'Full-time',
    baseSalary: Number(row.base_salary ?? 0),
    hourlyRate: Number(row.hourly_rate ?? 0),
    hireDate: row.hire_date,
    status: row.status ?? 'Active',
  }
}

function mapSale(row: any): SaleRecord {
  const payments = (row.payments ?? []).map((payment: any) => ({
    id: payment.id,
    saleId: payment.sale_id,
    method: payment.method as PaymentMethod,
    status: payment.status as PaymentStatus,
    amount: Number(payment.amount ?? 0),
    reference: payment.reference ?? '',
    paidAt: payment.paid_at,
  }))

  return {
    id: row.id,
    invoiceNumber: row.invoice_number,
    customerId: row.customer_id,
    customerName: row.customers?.name ?? 'Unknown customer',
    createdBy: row.profiles?.full_name ?? '',
    saleDate: row.sale_date,
    subtotal: Number(row.subtotal ?? 0),
    itemDiscount: Number(row.item_discount ?? 0),
    orderDiscount: Number(row.order_discount ?? 0),
    tax: Number(row.tax ?? 0),
    totalAmount: Number(row.total_amount ?? 0),
    paymentStatus: (payments[0]?.status ?? 'Pending') as PaymentStatus,
    saleStatus: row.sale_status,
    items: (row.sale_items ?? []).map((item: any) => ({
      id: item.id,
      productId: item.product_id,
      productName: item.products?.name ?? 'Unknown product',
      quantity: Number(item.quantity ?? 0),
      unitPrice: Number(item.unit_price ?? 0),
      discount: Number(item.discount ?? 0),
      lineTotal: Number(item.line_total ?? 0),
    })),
    payments,
  }
}

function mapStockMovement(row: any): StockMovement {
  return {
    id: row.id,
    productId: row.product_id,
    productName: row.products?.name ?? 'Unknown product',
    type: row.movement_type,
    quantity: Number(row.quantity ?? 0),
    reason: row.reason ?? '',
    createdAt: row.created_at,
  }
}

function mapAttendance(row: any): AttendanceRecord {
  return {
    id: row.id,
    employeeId: row.employee_id,
    employeeName: row.employees?.full_name ?? 'Unknown employee',
    workDate: row.work_date,
    clockIn: row.clock_in ?? '',
    clockOut: row.clock_out,
    hoursWorked: Number(row.hours_worked ?? 0),
    status: row.status ?? 'Present',
  }
}

function mapLeaveRequest(row: any): LeaveRequest {
  return {
    id: row.id,
    employeeId: row.employee_id,
    employeeName: row.employees?.full_name ?? 'Unknown employee',
    leaveType: row.leave_type,
    startDate: row.start_date,
    endDate: row.end_date,
    days: Number(row.days ?? 0),
    status: row.status,
  }
}

function mapPayroll(row: any): PayrollRecord {
  return {
    id: row.id,
    employeeId: row.employee_id,
    employeeName: row.employees?.full_name ?? 'Unknown employee',
    periodStart: row.period_start,
    periodEnd: row.period_end,
    basePay: Number(row.base_pay ?? 0),
    overtimePay: Number(row.overtime_pay ?? 0),
    additions: Number(row.additions ?? 0),
    deductions: Number(row.deductions ?? 0),
    grossPay: Number(row.gross_pay ?? 0),
    netPay: Number(row.net_pay ?? 0),
    status: row.status,
  }
}

function mapAuditLog(row: any): AuditLog {
  return {
    id: row.id,
    actorId: row.actor_id,
    actorName: row.profiles?.full_name ?? row.actor_id ?? 'System',
    action: row.action,
    tableName: row.table_name,
    rowId: row.row_id,
    createdAt: row.created_at,
  }
}

function mapSettings(row: any): BusinessSettings {
  return {
    businessName: row?.business_name ?? emptySettings.businessName,
    registrationNumber: row?.registration_number ?? '',
    phone: row?.phone ?? '',
    email: row?.email ?? '',
    address: row?.address ?? '',
    currency: 'MYR',
    timezone: 'Asia/Kuala_Lumpur',
    taxRate: Number(row?.tax_rate ?? 0),
  }
}

export async function fetchBusinessState(): Promise<BusinessState> {
  const [
    settings,
    suppliers,
    products,
    customers,
    employees,
    sales,
    stockMovements,
    attendance,
    leaveRequests,
    payroll,
    auditLogs,
    profiles,
  ] = await Promise.all([
    supabase.from('business_settings').select('*').eq('id', true).maybeSingle(),
    supabase.from('suppliers').select('*').order('company_name'),
    supabase.from('products').select('*, suppliers(company_name)').order('name'),
    supabase.from('customers').select('*').order('name'),
    supabase.from('employees').select('*').order('full_name'),
    supabase
      .from('sales')
      .select('*, customers(name), profiles(full_name), sale_items(*, products(name)), payments(*)')
      .order('sale_date', { ascending: false })
      .order('created_at', { ascending: false }),
    supabase.from('stock_movements').select('*, products(name)').order('created_at', { ascending: false }),
    supabase.from('attendance').select('*, employees(full_name)').order('work_date', { ascending: false }),
    supabase.from('leave_requests').select('*, employees(full_name)').order('created_at', { ascending: false }),
    supabase.from('payroll').select('*, employees(full_name)').order('period_start', { ascending: false }),
    supabase.from('audit_logs').select('*, profiles(full_name)').order('created_at', { ascending: false }).limit(200),
    supabase.from('profiles').select('*').order('created_at', { ascending: false }),
  ])

  ;[
    settings.error,
    suppliers.error,
    products.error,
    customers.error,
    employees.error,
    sales.error,
    stockMovements.error,
    attendance.error,
    leaveRequests.error,
    payroll.error,
    auditLogs.error,
    profiles.error,
  ].forEach(throwIfError)

  return {
    settings: mapSettings(settings.data),
    suppliers: (suppliers.data ?? []).map(mapSupplier),
    products: (products.data ?? []).map(mapProduct),
    customers: (customers.data ?? []).map(mapCustomer),
    employees: (employees.data ?? []).map(mapEmployee),
    sales: (sales.data ?? []).map(mapSale),
    stockMovements: (stockMovements.data ?? []).map(mapStockMovement),
    attendance: (attendance.data ?? []).map(mapAttendance),
    leaveRequests: (leaveRequests.data ?? []).map(mapLeaveRequest),
    payroll: (payroll.data ?? []).map(mapPayroll),
    auditLogs: (auditLogs.data ?? []).map(mapAuditLog),
    profiles: (profiles.data ?? []).map(mapProfile),
  }
}

export async function upsertProduct(product: ProductInput) {
  const { error } = await supabase.from('products').upsert({
    id: maybeId(product.id),
    sku: product.sku,
    name: product.name,
    category: product.category,
    supplier_id: product.supplierId,
    cost_price: product.costPrice,
    sale_price: product.salePrice,
    stock_quantity: product.stockQuantity,
    low_stock_threshold: product.lowStockThreshold,
    is_active: product.isActive,
  })
  throwIfError(error)
}

export async function upsertSupplier(supplier: SupplierInput) {
  const { error } = await supabase.from('suppliers').upsert({
    id: maybeId(supplier.id),
    company_name: supplier.companyName,
    contact_name: supplier.contactName,
    phone: supplier.phone,
    email: supplier.email,
    address: supplier.address,
    notes: supplier.notes,
    is_active: supplier.isActive,
  })
  throwIfError(error)
}

export async function upsertCustomer(customer: CustomerInput) {
  const { error } = await supabase.from('customers').upsert({
    id: maybeId(customer.id),
    name: customer.name,
    phone: customer.phone,
    email: customer.email,
    address: customer.address,
    notes: customer.notes,
  })
  throwIfError(error)
}

export async function upsertEmployee(employee: EmployeeInput) {
  const { error } = await supabase.from('employees').upsert({
    id: maybeId(employee.id),
    profile_id: employee.profileId,
    full_name: employee.fullName,
    email: employee.email,
    phone: employee.phone,
    job_title: employee.jobTitle,
    employment_type: employee.employmentType,
    base_salary: employee.baseSalary,
    hourly_rate: employee.hourlyRate,
    hire_date: employee.hireDate,
    status: employee.status,
  })
  throwIfError(error)
}

export async function saveBusinessSettings(settings: BusinessSettings) {
  const { error } = await supabase.from('business_settings').upsert({
    id: true,
    business_name: settings.businessName,
    registration_number: settings.registrationNumber,
    phone: settings.phone,
    email: settings.email,
    address: settings.address,
    currency: settings.currency,
    timezone: settings.timezone,
    tax_rate: settings.taxRate,
  })
  throwIfError(error)
}

export async function createStockMovement(
  productId: string,
  type: StockMovementType,
  quantity: number,
  reason: string,
) {
  const { error } = await supabase.rpc('record_stock_movement', {
    p_product_id: productId,
    p_movement_type: type,
    p_quantity: quantity,
    p_reason: reason,
  })
  throwIfError(error)
}

export async function createSaleWithItems(input: {
  customerId: string
  items: SaleItemDraft[]
  orderDiscount: number
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  paymentReference: string
}) {
  const { data, error } = await supabase.rpc('create_sale_with_items', {
    p_customer_id: input.customerId,
    p_items: input.items.map((item) => ({
      product_id: item.productId,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      discount: item.discount,
    })),
    p_payment_method: input.paymentMethod,
    p_payment_status: input.paymentStatus,
    p_order_discount: input.orderDiscount,
    p_payment_reference: input.paymentReference,
  })
  throwIfError(error)
  return data as string
}

export async function createAttendance(record: Omit<AttendanceRecord, 'id' | 'employeeName'>) {
  const { error } = await supabase.from('attendance').insert({
    employee_id: record.employeeId,
    work_date: record.workDate,
    clock_in: record.clockIn,
    clock_out: record.clockOut,
    hours_worked: record.hoursWorked,
    status: record.status,
  })
  throwIfError(error)
}

export async function createLeaveRequest(request: Omit<LeaveRequest, 'id' | 'employeeName'>) {
  const { error } = await supabase.from('leave_requests').insert({
    employee_id: request.employeeId,
    leave_type: request.leaveType,
    start_date: request.startDate,
    end_date: request.endDate,
    days: request.days,
    status: request.status,
  })
  throwIfError(error)
}

export async function updateLeaveStatus(id: string, status: 'Approved' | 'Rejected') {
  const { error } = await supabase.rpc('approve_leave_request', {
    p_leave_request_id: id,
    p_status: status,
  })
  throwIfError(error)
}

export async function createPayroll(input: {
  employeeId: string
  periodStart: string
  periodEnd: string
  overtimeHours: number
  overtimeRate: number
  additions: number
  deductions: number
}) {
  const { error } = await supabase.rpc('calculate_payroll', {
    p_employee_id: input.employeeId,
    p_period_start: input.periodStart,
    p_period_end: input.periodEnd,
    p_overtime_hours: input.overtimeHours,
    p_overtime_rate: input.overtimeRate,
    p_additions: input.additions,
    p_deductions: input.deductions,
  })
  throwIfError(error)
}

export async function updateProfileRoleStatus(profile: Pick<Profile, 'id' | 'role' | 'isActive'>) {
  const { error } = await supabase
    .from('profiles')
    .update({
      role: profile.role,
      is_active: profile.isActive,
    })
    .eq('id', profile.id)
  throwIfError(error)
}
