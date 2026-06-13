import {
  BarChart3,
  Boxes,
  Building2,
  ClipboardList,
  FileText,
  LayoutDashboard,
  LogOut,
  Package,
  ReceiptText,
  Settings,
  ShieldCheck,
  Truck,
  UserCog,
  UserRound,
  Users,
  WalletCards,
  type LucideIcon,
} from 'lucide-react'
import type { ReactElement } from 'react'
import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom'
import { canAccessRoute } from '../lib/business'
import { useAuth } from '../context/AuthContext'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

const navItems: NavItem[] = [
  { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/products', label: 'Products', icon: Package },
  { to: '/app/inventory', label: 'Inventory', icon: Boxes },
  { to: '/app/sales', label: 'Sales', icon: ReceiptText },
  { to: '/app/customers', label: 'Customers', icon: Users },
  { to: '/app/suppliers', label: 'Suppliers', icon: Truck },
  { to: '/app/employees', label: 'Employees', icon: Building2 },
  { to: '/app/attendance', label: 'Attendance', icon: ClipboardList },
  { to: '/app/leave', label: 'Leave', icon: FileText },
  { to: '/app/payroll', label: 'Payroll', icon: WalletCards },
  { to: '/app/reports', label: 'Reports', icon: BarChart3 },
  { to: '/app/settings', label: 'Settings', icon: Settings },
  { to: '/app/audit-logs', label: 'Audit Logs', icon: ShieldCheck },
  { to: '/app/users', label: 'Users & Roles', icon: UserCog },
]

export function ProtectedRoute({ children }: { children: ReactElement }) {
  const { isAuthenticated, isLoading, profile } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <div className="loading-screen">Loading workspace...</div>
  }

  if (!isAuthenticated || !profile) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (!canAccessRoute(profile.role, location.pathname)) {
    return <Navigate to="/app/dashboard" replace />
  }

  return children
}

export function AppLayout() {
  const { profile, signOut } = useAuth()

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <div className="brand-mark">P2</div>
          <div>
            <strong>SME ERP Lite</strong>
            <span>Business OS</span>
          </div>
        </div>
        <nav className="sidebar-nav" aria-label="Primary">
          {navItems
            .filter((item) => (profile ? canAccessRoute(profile.role, item.to) : false))
            .map((item) => (
              <NavLink key={item.to} to={item.to}>
                <item.icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            ))}
        </nav>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div>
            <strong>{profile?.fullName}</strong>
            <span>{profile?.role}</span>
          </div>
          <NavLink to="/app/profile" className="icon-link" title="Profile">
            <UserRound size={18} aria-hidden="true" />
          </NavLink>
          <button type="button" className="icon-button" onClick={() => void signOut()} title="Sign out">
            <LogOut size={18} aria-hidden="true" />
          </button>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
