/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createAttendance,
  createLeaveRequest,
  createPayroll,
  createSaleWithItems,
  createStockMovement,
  fetchBusinessState,
  saveBusinessSettings,
  updateLeaveStatus,
  updateProfileRoleStatus,
  upsertCustomer,
  upsertEmployee,
  upsertProduct,
  upsertSupplier,
  type BusinessState,
} from '../lib/db'
import type {
  AttendanceRecord,
  BusinessSettings,
  Customer,
  Employee,
  LeaveRequest,
  PaymentMethod,
  PaymentStatus,
  Product,
  Profile,
  SaleItemDraft,
  StockMovementType,
  Supplier,
} from '../types'
import { useAuth } from './AuthContext'

interface BusinessDataContextValue extends BusinessState {
  isLoading: boolean
  error: string
  saveProduct: (product: Product) => Promise<void>
  saveSupplier: (supplier: Supplier) => Promise<void>
  saveCustomer: (customer: Customer) => Promise<void>
  saveEmployee: (employee: Employee) => Promise<void>
  recordStockMovement: (
    productId: string,
    type: StockMovementType,
    quantity: number,
    reason: string,
  ) => Promise<void>
  createSale: (input: {
    customerId: string
    items: SaleItemDraft[]
    orderDiscount: number
    paymentMethod: PaymentMethod
    paymentStatus: PaymentStatus
    paymentReference: string
  }) => Promise<string>
  addAttendance: (record: Omit<AttendanceRecord, 'id' | 'employeeName'>) => Promise<void>
  saveLeaveRequest: (request: Omit<LeaveRequest, 'id' | 'employeeName'>) => Promise<void>
  approveLeaveRequest: (id: string, status: 'Approved' | 'Rejected') => Promise<void>
  generatePayroll: (input: {
    employeeId: string
    periodStart: string
    periodEnd: string
    overtimeHours: number
    overtimeRate: number
    additions: number
    deductions: number
  }) => Promise<void>
  saveSettings: (settings: BusinessSettings) => Promise<void>
  saveProfileRoleStatus: (profile: Pick<Profile, 'id' | 'role' | 'isActive'>) => Promise<void>
  refresh: () => Promise<void>
}

const emptyState: BusinessState = {
  settings: {
    businessName: '',
    registrationNumber: '',
    phone: '',
    email: '',
    address: '',
    currency: 'MYR',
    timezone: 'Asia/Kuala_Lumpur',
    taxRate: 0,
  },
  suppliers: [],
  products: [],
  customers: [],
  employees: [],
  sales: [],
  stockMovements: [],
  attendance: [],
  leaveRequests: [],
  payroll: [],
  auditLogs: [],
  profiles: [],
}

const BusinessDataContext = createContext<BusinessDataContextValue | null>(null)
const QUERY_KEY = ['business-state']

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : ''
}

export function BusinessDataProvider({ children }: { children: ReactNode }) {
  const { profile, isAuthenticated } = useAuth()
  const queryClient = useQueryClient()
  const businessQuery = useQuery({
    queryKey: QUERY_KEY,
    queryFn: fetchBusinessState,
    enabled: isAuthenticated,
  })

  const invalidate = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: QUERY_KEY })
  }, [queryClient])

  const productMutation = useMutation({ mutationFn: upsertProduct, onSuccess: invalidate })
  const supplierMutation = useMutation({ mutationFn: upsertSupplier, onSuccess: invalidate })
  const customerMutation = useMutation({ mutationFn: upsertCustomer, onSuccess: invalidate })
  const employeeMutation = useMutation({ mutationFn: upsertEmployee, onSuccess: invalidate })
  const stockMutation = useMutation({
    mutationFn: (input: { productId: string; type: StockMovementType; quantity: number; reason: string }) =>
      createStockMovement(input.productId, input.type, input.quantity, input.reason),
    onSuccess: invalidate,
  })
  const saleMutation = useMutation({ mutationFn: createSaleWithItems, onSuccess: invalidate })
  const attendanceMutation = useMutation({ mutationFn: createAttendance, onSuccess: invalidate })
  const leaveMutation = useMutation({ mutationFn: createLeaveRequest, onSuccess: invalidate })
  const leaveStatusMutation = useMutation({
    mutationFn: (input: { id: string; status: 'Approved' | 'Rejected' }) => updateLeaveStatus(input.id, input.status),
    onSuccess: invalidate,
  })
  const payrollMutation = useMutation({ mutationFn: createPayroll, onSuccess: invalidate })
  const settingsMutation = useMutation({ mutationFn: saveBusinessSettings, onSuccess: invalidate })
  const profileMutation = useMutation({ mutationFn: updateProfileRoleStatus, onSuccess: invalidate })

  const state = businessQuery.data ?? emptyState

  const scopedState = useMemo<BusinessState>(() => {
    if (!profile || profile.role !== 'Staff') {
      return state
    }

    const ownEmployeeIds = new Set(
      state.employees.filter((employee) => employee.profileId === profile.id).map((employee) => employee.id),
    )

    return {
      ...state,
      suppliers: [],
      employees: state.employees.filter((employee) => ownEmployeeIds.has(employee.id)),
      stockMovements: [],
      payroll: state.payroll.filter((record) => ownEmployeeIds.has(record.employeeId)),
      attendance: state.attendance.filter((record) => ownEmployeeIds.has(record.employeeId)),
      leaveRequests: state.leaveRequests.filter((request) => ownEmployeeIds.has(request.employeeId)),
      auditLogs: [],
      profiles: [],
    }
  }, [profile, state])

  const value = useMemo<BusinessDataContextValue>(
    () => ({
      ...scopedState,
      isLoading: businessQuery.isLoading,
      error: errorMessage(businessQuery.error),
      saveProduct: (product) => productMutation.mutateAsync(product).then(() => undefined),
      saveSupplier: (supplier) => supplierMutation.mutateAsync(supplier).then(() => undefined),
      saveCustomer: (customer) => customerMutation.mutateAsync(customer).then(() => undefined),
      saveEmployee: (employee) => employeeMutation.mutateAsync(employee).then(() => undefined),
      recordStockMovement: (productId, type, quantity, reason) =>
        stockMutation.mutateAsync({ productId, type, quantity, reason }).then(() => undefined),
      createSale: (input) => saleMutation.mutateAsync(input),
      addAttendance: (record) => attendanceMutation.mutateAsync(record).then(() => undefined),
      saveLeaveRequest: (request) => leaveMutation.mutateAsync(request).then(() => undefined),
      approveLeaveRequest: (id, status) => leaveStatusMutation.mutateAsync({ id, status }).then(() => undefined),
      generatePayroll: (input) => payrollMutation.mutateAsync(input).then(() => undefined),
      saveSettings: (settings) => settingsMutation.mutateAsync(settings).then(() => undefined),
      saveProfileRoleStatus: (nextProfile) => profileMutation.mutateAsync(nextProfile).then(() => undefined),
      refresh: invalidate,
    }),
    [
      attendanceMutation,
      businessQuery.error,
      businessQuery.isLoading,
      customerMutation,
      employeeMutation,
      invalidate,
      leaveMutation,
      leaveStatusMutation,
      payrollMutation,
      productMutation,
      profileMutation,
      saleMutation,
      scopedState,
      settingsMutation,
      stockMutation,
      supplierMutation,
    ],
  )

  if (isAuthenticated && businessQuery.isLoading) {
    return <div className="loading-screen">Loading business data...</div>
  }

  return <BusinessDataContext.Provider value={value}>{children}</BusinessDataContext.Provider>
}

export function useBusinessData() {
  const value = useContext(BusinessDataContext)
  if (!value) {
    throw new Error('useBusinessData must be used inside BusinessDataProvider')
  }
  return value
}
