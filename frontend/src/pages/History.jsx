import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getProjects, deleteProject } from '../utils/storage'

const btn = {
  padding: '8px 16px', borderRadius: 8, border: 'none',
  fontWeight: 600, cursor: 'pointer', fontSize: 14
}

export default function History() {
  const navigate = useNavigate()
  const [projects, setProjects] = useState(getProjects())

  const handleDelete = (id) => {
    deleteProject(id)
    setProjects(getProjects())
  }

  return (
    <div>
      <h1 style={{ marginBottom: 20 }}>Project History</h1>

      {projects.length === 0 && (
        <p style={{ color: 'var(--muted)' }}>
          No saved projects yet. Analyse a client message and click Save Project.
        </p>
      )}

      <div style={{ display: 'grid', gap: 16, maxWidth: 900 }}>
        {projects.map((p) => {
          const done = p.checklist.filter((c) => c.done).length
          return (
            <div key={p.id} style={{
              background: 'var(--card)', border: '1px solid var(--border)',
              borderRadius: 14, padding: 20
            }}>
              <h3>{p.title}</h3>
              <p style={{ color: 'var(--muted)', fontSize: 13, margin: '6px 0 12px' }}>
                Saved on {new Date(p.createdAt).toLocaleString()}
              </p>
              <p style={{ fontSize: 14, marginBottom: 12 }}>
                <span style={{ color: 'var(--green)' }}>{p.result.confirmed.length} confirmed</span>
                {' · '}
                <span style={{ color: 'var(--amber)' }}>{p.result.unclear.length} unclear</span>
                {' · '}
                <span style={{ color: 'var(--red)' }}>{p.result.missing.length} missing</span>
                {' · '}
                Checklist {done}/{p.checklist.length}
              </p>
              <div style={{ display: 'flex', gap: 10 }}>
                <button style={{ ...btn, background: 'var(--violet)', color: 'white' }}
                  onClick={() => navigate('/analysis?id=' + p.id)}>Open</button>
                <button style={{ ...btn, background: 'var(--red)', color: 'white' }}
                  onClick={() => handleDelete(p.id)}>Delete</button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
