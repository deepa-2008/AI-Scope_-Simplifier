import { NavLink } from 'react-router-dom'
import { Home, LayoutDashboard, FileSearch, History } from 'lucide-react'

const links = [
  { to: '/', label: 'Home', icon: <Home size={18} /> },
  { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
  { to: '/analysis', label: 'New Analysis', icon: <FileSearch size={18} /> },
  { to: '/history', label: 'History', icon: <History size={18} /> },
]

export default function Sidebar() {
  return (
    <aside style={{
      width: 230, background: 'var(--sidebar)', padding: 20,
      borderRight: '1px solid var(--border)', minHeight: '100vh',
      position: 'sticky', top: 0
    }}>
      <h2 style={{ fontSize: 18, marginBottom: 28 }}>
        <span style={{ color: 'var(--violet)' }}>AI</span> Scope Simplifier
      </h2>
      <nav style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} end style={({ isActive }) => ({
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 12px', borderRadius: 10, textDecoration: 'none',
            color: isActive ? 'white' : 'var(--muted)',
            background: isActive ? 'var(--violet)' : 'transparent',
            fontWeight: 500
          })}>
            {l.icon} {l.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
