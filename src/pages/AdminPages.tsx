import { useState } from 'react'
import { Field, PageHeader, Section, StatusPill } from '../components/Ui'
import { useAuth } from '../context/AuthContext'
import { useBusinessData } from '../context/BusinessDataContext'
import type { BusinessSettings, Profile, Role } from '../types'

const roles: Role[] = ['Admin', 'Manager', 'Staff']

export function SettingsPage() {
  const { settings, saveSettings } = useBusinessData()
  const [draft, setDraft] = useState<BusinessSettings>(settings)
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  function update<K extends keyof BusinessSettings>(key: K, value: BusinessSettings[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsSaving(true)
    try {
      await saveSettings(draft)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Settings could not be saved')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Business Settings" description="Business profile, receipt identity, tax, currency, and timezone." />
      <Section title="Settings">
        <form onSubmit={submit} className="form-grid">
          <Field label="Business name"><input value={draft.businessName} onChange={(event) => update('businessName', event.target.value)} /></Field>
          <Field label="Registration number"><input value={draft.registrationNumber} onChange={(event) => update('registrationNumber', event.target.value)} /></Field>
          <Field label="Phone"><input value={draft.phone} onChange={(event) => update('phone', event.target.value)} /></Field>
          <Field label="Email"><input type="email" value={draft.email} onChange={(event) => update('email', event.target.value)} /></Field>
          <Field label="Address"><textarea value={draft.address} onChange={(event) => update('address', event.target.value)} /></Field>
          <Field label="Tax rate"><input type="number" step="0.01" value={draft.taxRate} onChange={(event) => update('taxRate', Number(event.target.value))} /></Field>
          <Field label="Currency"><input value={draft.currency} readOnly /></Field>
          <Field label="Timezone"><input value={draft.timezone} readOnly /></Field>
          {error ? <div className="form-error">{error}</div> : null}
          <button type="submit" className="primary-button" disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save settings'}
          </button>
        </form>
      </Section>
    </>
  )
}

export function UsersRolesPage() {
  const { profiles, saveProfileRoleStatus } = useBusinessData()
  const { profile: currentProfile } = useAuth()
  const [savingId, setSavingId] = useState('')
  const [error, setError] = useState('')

  async function updateProfile(user: Profile, patch: Pick<Profile, 'role' | 'isActive'>) {
    setError('')
    setSavingId(user.id)
    try {
      await saveProfileRoleStatus({ id: user.id, ...patch })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'User profile could not be updated')
    } finally {
      setSavingId('')
    }
  }

  return (
    <>
      <PageHeader
        title="Users & Roles"
        description="Admin-only user access control for company staff, managers, and administrators."
      />
      <Section title="User Access">
        {error ? <div className="form-error">{error}</div> : null}
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {profiles.map((user) => (
                <tr key={user.id}>
                  <td>{user.fullName}</td>
                  <td>{user.email}</td>
                  <td>
                    <select
                      value={user.role}
                      disabled={savingId === user.id}
                      onChange={(event) => updateProfile(user, { role: event.target.value as Role, isActive: user.isActive })}
                    >
                      {roles.map((role) => (
                        <option key={role} value={role}>{role}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      disabled={savingId === user.id || user.id === currentProfile?.id}
                      onClick={() => updateProfile(user, { role: user.role, isActive: !user.isActive })}
                    >
                      {user.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <StatusPill value={user.isActive ? 'Active' : 'Inactive'} />
                  </td>
                  <td>{user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-MY') : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  )
}

export function AuditLogsPage() {
  const { auditLogs } = useBusinessData()

  return (
    <>
      <PageHeader title="Audit Logs" description="Security and compliance trail for sensitive business activity." />
      <Section title="Activity Trail">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Table</th><th>Row</th></tr></thead>
            <tbody>
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td>{new Date(log.createdAt).toLocaleString('en-MY')}</td>
                  <td>{log.actorName}</td>
                  <td>{log.action}</td>
                  <td>{log.tableName}</td>
                  <td>{log.rowId || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  )
}

export function ProfilePage() {
  const { profile } = useAuth()

  return (
    <>
      <PageHeader title="Profile" description="Signed-in user, role, account status, and Supabase authentication details." />
      <Section title="Account">
        <div className="profile-grid">
          <span>Name <strong>{profile?.fullName}</strong></span>
          <span>Email <strong>{profile?.email}</strong></span>
          <span>Role <strong>{profile?.role}</strong></span>
          <span>Status <StatusPill value={profile?.isActive ? 'Active' : 'Inactive'} /></span>
          <span>Authentication <strong>Supabase Auth</strong></span>
        </div>
      </Section>
    </>
  )
}
