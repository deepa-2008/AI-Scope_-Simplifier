import { Link, useNavigate } from 'react-router-dom'
import { getProjects } from '../utils/storage'

export default function Dashboard() {
  const navigate = useNavigate()
  const projects = getProjects()
  const recent = projects.slice(0, 3)

  const stats = [
    { label: 'Total Projects Analysed', value: projects.length, color: 'var(--violet)' },
    { label: 'Saved Project Briefs', value: projects.length, color: 'var(--blue)' },
    {
      label: 'Deliverables Completed',
      value: projects.reduce((n, p) => n + p.checklist.filter((c) => c.done).length, 0),
      color: 'var(--green)'
    },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <h1>Dashboard</h1>
        <Link to="/analysis" style={{
          background: 'var(--violet)', color: 'white', padding: '12px 22px',
          borderRadius: 10, textDecoration: 'none', fontWeight: 600
        }}>+ New Project</Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, maxWidth: 900 }}>
        {stats.map((s) => (
          <div key={s.label} style={{
            background: 'var(--card)', border: '1px solid var(--border)',
            borderTop: '4px solid ' + s.color, borderRadius: 14, padding: 20
          }}>
            <div style={{ color: 'var(--muted)', fontSize: 14 }}>{s.label}</div>
            <div style={{ fontSize: 36, fontWeight: 700, marginTop: 8 }}>{s.value}</div>
          </div>
        ))}
      </div>

      <h2 style={{ margin: '32px 0 16px' }}>Recent Project Analyses</h2>
      {recent.length === 0 && (
        <p style={{ color: 'var(--muted)' }}>No projects yet. Click New Project to start.</p>
      )}
      <div style={{ display: 'grid', gap: 12, maxWidth: 900 }}>
        {recent.map((p) => (
          <div key={p.id} style={{
            background: 'var(--card)', border: '1px solid var(--border)',
            borderRadius: 14, padding: 18, display: 'flex',
            justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap'
          }}>
            <div>
              <div style={{ fontWeight: 600 }}>{p.title}</div>
              <div style={{ color: 'var(--muted)', fontSize: 13, marginTop: 4 }}>
                {new Date(p.createdAt).toLocaleString()}
              </div>
            </div>
            <button onClick={() => navigate('/analysis?id=' + p.id)} style={{
              background: 'var(--blue)', color: 'white', border: 'none',
              padding: '8px 16px', borderRadius: 8, fontWeight: 600, cursor: 'pointer'
            }}>Open</button>
          </div>
        ))}
      </div>
    </div>
  )
}
