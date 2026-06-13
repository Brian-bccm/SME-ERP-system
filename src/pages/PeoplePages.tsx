import { useState } from 'react'
import { Field, Money, PageHeader, Section, StatusPill } from '../components/Ui'
import { useAuth } from '../context/AuthContext'
import { useBusinessData } from '../context/BusinessDataContext'
import type { Employee } from '../types'

const blankEmployee: Employee = {
  id: '',
  profileId: null,
  fullName: '',
  email: '',
  phone: '',
  jobTitle: '',
  employmentType: 'Full-time',
  baseSalary: 0,
  hourlyRate: 0,
  hireDate: new Date().toISOString().slice(0, 10),
  status: 'Active',
}

export function EmployeesPage() {
  const { employees, saveEmployee } = useBusinessData()
  const [draft, setDraft] = useState<Employee>(blankEmployee)
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  function update<K extends keyof Employee>(key: K, value: Employee[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsSaving(true)
    try {
      await saveEmployee(draft)
      setDraft(blankEmployee)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Employee could not be saved')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Employees" description="Employee records, compensation setup, job details, and employment status." />
      <div className="two-column">
        <Section title={draft.id ? 'Edit Employee' : 'New Employee'}>
          <form onSubmit={submit} className="form-grid compact">
            <Field label="Full name"><input value={draft.fullName} onChange={(event) => update('fullName', event.target.value)} required /></Field>
            <Field label="Email"><input type="email" value={draft.email} onChange={(event) => update('email', event.target.value)} /></Field>
            <Field label="Phone"><input value={draft.phone} onChange={(event) => update('phone', event.target.value)} /></Field>
            <Field label="Job title"><input value={draft.jobTitle} onChange={(event) => update('jobTitle', event.target.value)} /></Field>
            <Field label="Employment type">
              <select value={draft.employmentType} onChange={(event) => update('employmentType', event.target.value as Employee['employmentType'])}>
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Contract</option>
              </select>
            </Field>
            <Field label="Base salary"><input type="number" value={draft.baseSalary} onChange={(event) => update('baseSalary', Number(event.target.value))} /></Field>
            <Field label="Hourly rate"><input type="number" value={draft.hourlyRate} onChange={(event) => update('hourlyRate', Number(event.target.value))} /></Field>
            <Field label="Hire date"><input type="date" value={draft.hireDate} onChange={(event) => update('hireDate', event.target.value)} /></Field>
            <Field label="Status">
              <select value={draft.status} onChange={(event) => update('status', event.target.value as Employee['status'])}>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </Field>
            {error ? <div className="form-error">{error}</div> : null}
            <button type="submit" className="primary-button" disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save employee'}
            </button>
          </form>
        </Section>
        <Section title="Employee List">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Job</th><th className="numeric">Salary</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {employees.map((employee) => (
                  <tr key={employee.id}>
                    <td>{employee.fullName}</td>
                    <td>{employee.jobTitle}</td>
                    <td className="numeric"><Money value={employee.baseSalary} /></td>
                    <td><StatusPill value={employee.status} /></td>
                    <td className="actions-cell"><button type="button" onClick={() => setDraft(employee)}>Edit</button></td>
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

export function AttendancePage() {
  const { employees, attendance, addAttendance } = useBusinessData()
  const [employeeId, setEmployeeId] = useState(employees[0]?.id ?? '')
  const [workDate, setWorkDate] = useState(new Date().toISOString().slice(0, 10))
  const [clockIn, setClockIn] = useState('09:00')
  const [clockOut, setClockOut] = useState('17:00')
  const [hoursWorked, setHoursWorked] = useState(8)
  const [status, setStatus] = useState<'Present' | 'Late' | 'Absent'>('Present')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const selectedEmployeeId = employeeId || employees[0]?.id || ''

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedEmployeeId) {
      setError('No linked employee record is available for attendance.')
      return
    }
    setError('')
    setIsSaving(true)
    try {
      await addAttendance({ employeeId: selectedEmployeeId, workDate, clockIn, clockOut, hoursWorked, status })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Attendance could not be saved')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Attendance" description="Clock records, worked hours, late arrivals, and absence tracking." />
      <Section title="Add Attendance">
        <form onSubmit={submit} className="form-grid five">
          <Field label="Employee"><select value={selectedEmployeeId} onChange={(event) => setEmployeeId(event.target.value)}>{employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.fullName}</option>)}</select></Field>
          <Field label="Date"><input type="date" value={workDate} onChange={(event) => setWorkDate(event.target.value)} /></Field>
          <Field label="Clock in"><input type="time" value={clockIn} onChange={(event) => setClockIn(event.target.value)} /></Field>
          <Field label="Clock out"><input type="time" value={clockOut} onChange={(event) => setClockOut(event.target.value)} /></Field>
          <Field label="Hours"><input type="number" step="0.01" value={hoursWorked} onChange={(event) => setHoursWorked(Number(event.target.value))} /></Field>
          <Field label="Status"><select value={status} onChange={(event) => setStatus(event.target.value as typeof status)}><option>Present</option><option>Late</option><option>Absent</option></select></Field>
          {error ? <div className="form-error">{error}</div> : null}
          <button type="submit" className="primary-button" disabled={isSaving || !selectedEmployeeId}>
            {isSaving ? 'Saving...' : 'Save attendance'}
          </button>
        </form>
      </Section>
      <Section title="Attendance Records">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Employee</th><th>In</th><th>Out</th><th className="numeric">Hours</th><th>Status</th></tr></thead>
            <tbody>
              {attendance.map((record) => (
                <tr key={record.id}>
                  <td>{record.workDate}</td>
                  <td>{record.employeeName}</td>
                  <td>{record.clockIn}</td>
                  <td>{record.clockOut ?? '-'}</td>
                  <td className="numeric">{record.hoursWorked}</td>
                  <td><StatusPill value={record.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  )
}

export function LeavePage() {
  const { profile } = useAuth()
  const { employees, leaveRequests, saveLeaveRequest, approveLeaveRequest } = useBusinessData()
  const [employeeId, setEmployeeId] = useState(employees[0]?.id ?? '')
  const [leaveType, setLeaveType] = useState<'Annual' | 'Medical' | 'Emergency' | 'Unpaid'>('Annual')
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10))
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10))
  const [days, setDays] = useState(1)
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const canApprove = profile?.role === 'Admin' || profile?.role === 'Manager'
  const selectedEmployeeId = employeeId || employees[0]?.id || ''

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedEmployeeId) {
      setError('No linked employee record is available for leave requests.')
      return
    }
    setError('')
    setIsSaving(true)
    try {
      await saveLeaveRequest({ employeeId: selectedEmployeeId, leaveType, startDate, endDate, days, status: 'Pending' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Leave request could not be saved')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Leave" description="Leave requests, approval status, and manager approval workflow." />
      <Section title="Submit Leave Request">
        <form onSubmit={submit} className="form-grid five">
          <Field label="Employee"><select value={selectedEmployeeId} onChange={(event) => setEmployeeId(event.target.value)}>{employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.fullName}</option>)}</select></Field>
          <Field label="Type"><select value={leaveType} onChange={(event) => setLeaveType(event.target.value as typeof leaveType)}><option>Annual</option><option>Medical</option><option>Emergency</option><option>Unpaid</option></select></Field>
          <Field label="Start"><input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} /></Field>
          <Field label="End"><input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} /></Field>
          <Field label="Days"><input type="number" min="0.5" step="0.5" value={days} onChange={(event) => setDays(Number(event.target.value))} /></Field>
          {error ? <div className="form-error">{error}</div> : null}
          <button type="submit" className="primary-button" disabled={isSaving || !selectedEmployeeId}>
            {isSaving ? 'Submitting...' : 'Submit request'}
          </button>
        </form>
      </Section>
      <Section title="Leave Requests">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Employee</th><th>Type</th><th>Dates</th><th className="numeric">Days</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {leaveRequests.map((request) => (
                <tr key={request.id}>
                  <td>{request.employeeName}</td>
                  <td>{request.leaveType}</td>
                  <td>{request.startDate} to {request.endDate}</td>
                  <td className="numeric">{request.days}</td>
                  <td><StatusPill value={request.status} /></td>
                  <td className="actions-cell">
                    {canApprove && request.status === 'Pending' ? (
                      <>
                        <button type="button" onClick={() => void approveLeaveRequest(request.id, 'Approved')}>Approve</button>
                        <button type="button" onClick={() => void approveLeaveRequest(request.id, 'Rejected')}>Reject</button>
                      </>
                    ) : null}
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

export function PayrollPage() {
  const { employees, payroll, generatePayroll } = useBusinessData()
  const [employeeId, setEmployeeId] = useState(employees[0]?.id ?? '')
  const [periodStart, setPeriodStart] = useState('2026-06-01')
  const [periodEnd, setPeriodEnd] = useState('2026-06-30')
  const [overtimeHours, setOvertimeHours] = useState(0)
  const [overtimeRate, setOvertimeRate] = useState(18)
  const [additions, setAdditions] = useState(0)
  const [deductions, setDeductions] = useState(0)
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const selectedEmployeeId = employeeId || employees[0]?.id || ''

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsSaving(true)
    try {
      await generatePayroll({ employeeId: selectedEmployeeId, periodStart, periodEnd, overtimeHours, overtimeRate, additions, deductions })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payroll could not be generated')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Payroll" description="Salary, overtime, additions, deductions, gross pay, and net pay." />
      <Section title="Generate Payroll">
        <form onSubmit={submit} className="form-grid five">
          <Field label="Employee"><select value={selectedEmployeeId} onChange={(event) => setEmployeeId(event.target.value)}>{employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.fullName}</option>)}</select></Field>
          <Field label="Period start"><input type="date" value={periodStart} onChange={(event) => setPeriodStart(event.target.value)} /></Field>
          <Field label="Period end"><input type="date" value={periodEnd} onChange={(event) => setPeriodEnd(event.target.value)} /></Field>
          <Field label="OT hours"><input type="number" step="0.01" value={overtimeHours} onChange={(event) => setOvertimeHours(Number(event.target.value))} /></Field>
          <Field label="OT rate"><input type="number" step="0.01" value={overtimeRate} onChange={(event) => setOvertimeRate(Number(event.target.value))} /></Field>
          <Field label="Additions"><input type="number" step="0.01" value={additions} onChange={(event) => setAdditions(Number(event.target.value))} /></Field>
          <Field label="Deductions"><input type="number" step="0.01" value={deductions} onChange={(event) => setDeductions(Number(event.target.value))} /></Field>
          {error ? <div className="form-error">{error}</div> : null}
          <button type="submit" className="primary-button" disabled={isSaving || !selectedEmployeeId}>
            {isSaving ? 'Generating...' : 'Generate payroll'}
          </button>
        </form>
      </Section>
      <Section title="Payroll Records">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Period</th><th>Employee</th><th className="numeric">Gross</th><th className="numeric">Net</th><th>Status</th></tr></thead>
            <tbody>
              {payroll.map((record) => (
                <tr key={record.id}>
                  <td>{record.periodStart} to {record.periodEnd}</td>
                  <td>{record.employeeName}</td>
                  <td className="numeric"><Money value={record.grossPay} /></td>
                  <td className="numeric"><Money value={record.netPay} /></td>
                  <td><StatusPill value={record.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  )
}
