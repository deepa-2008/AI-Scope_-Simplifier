import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { jsPDF } from 'jspdf'
import { analyzeMessage } from '../services/api'
import { generateBrief } from '../utils/helpers'
import { saveProject, deleteProject, getProject } from '../utils/storage'

const SAMPLE = 'Build a modern website quickly. We need it for our new product launch. Budget is flexible but we want it done in 2 weeks. Should have a contact form and showcase our services.'

const box = {
  background: 'var(--card)', border: '1px solid var(--border)',
  borderRadius: 14, padding: 24, maxWidth: 900
}
const input = {
  width: '100%', background: 'var(--bg)', color: 'var(--text)',
  border: '1px solid var(--border)', borderRadius: 10, padding: 12,
  fontFamily: 'inherit', fontSize: 15, marginTop: 8
}
const btn = {
  padding: '12px 22px', borderRadius: 10, border: 'none',
  fontWeight: 600, cursor: 'pointer', fontSize: 15
}
const PRIORITY_COLOR = { HIGH: 'var(--red)', MEDIUM: 'var(--amber)', LOW: 'var(--blue)' }

function ResultCard({ title, color, items }) {
  return (
    <div style={{
      background: 'var(--card)', border: '1px solid var(--border)',
      borderLeft: '4px solid ' + color, borderRadius: 14, padding: 20, marginTop: 16
    }}>
      <h3 style={{ color, marginBottom: 12 }}>{title} ({items.length})</h3>
      {items.length === 0 && <p style={{ color: 'var(--muted)' }}>Nothing found.</p>}
      {items.map((it, i) => (
        <div key={i} style={{ padding: '10px 0', borderTop: i ? '1px solid var(--border)' : 'none' }}>
          <div style={{ fontWeight: 600 }}>{it.text}</div>
          {it.evidence && (
            <div style={{ color: 'var(--muted)', fontSize: 13, marginTop: 4 }}>
              Evidence: "{it.evidence}"
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default function Analysis() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [brief, setBrief] = useState('')
  const [checklist, setChecklist] = useState([])
  const [projectId, setProjectId] = useState(null)

  useEffect(() => {
    const id = params.get('id')
    if (id) {
      const p = getProject(id)
      if (p) {
        setProjectId(p.id)
        setTitle(p.title)
        setMessage(p.message)
        setResult(p.result)
        setBrief(p.brief)
        setChecklist(p.checklist)
      }
    }
  }, [params])

  const handleAnalyse = async () => {
    if (!message.trim()) {
      setError('Please paste a client message before analysing.')
      return
    }
    setError('')
    setNotice('')
    setLoading(true)
    try {
      const data = await analyzeMessage(title, message)
      setResult(data)
      setBrief(generateBrief(data))
      setChecklist(data.deliverables.map((d) => ({ text: d, done: false })))
      setProjectId(null)
    } catch (e) {
      setError(e.message === 'Failed to fetch'
        ? 'Cannot reach the backend. Make sure it is running on port 5000.'
        : e.message)
    }
    setLoading(false)
  }

  const handleClear = () => {
    setTitle(''); setMessage(''); setError(''); setNotice('')
    setResult(null); setBrief(''); setChecklist([]); setProjectId(null)
  }

  const handleSave = () => {
    const id = projectId || Date.now().toString()
    saveProject({
      id,
      title: title || result.project_title,
      message, result, brief, checklist,
      createdAt: new Date().toISOString(),
    })
    setProjectId(id)
    setNotice('Project saved successfully.')
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(brief)
      setNotice('Project brief copied to clipboard.')
    } catch {
      setError('Copy failed. Please select the text and copy it manually.')
    }
  }

  const handleDownload = () => {
    const doc = new jsPDF()
    const lines = doc.splitTextToSize(brief, 180)
    let y = 15
    doc.setFontSize(11)
    lines.forEach((line) => {
      if (y > 280) { doc.addPage(); y = 15 }
      doc.text(line, 15, y)
      y += 6
    })
    doc.save((title || result.project_title || 'project-brief') + '.pdf')
    setNotice('PDF downloaded.')
  }

  const handleDelete = () => {
    if (projectId) deleteProject(projectId)
    handleClear()
    navigate('/history')
  }

  const toggleItem = (index) => {
    setChecklist(checklist.map((c, i) => (i === index ? { ...c, done: !c.done } : c)))
  }

  return (
    <div>
      <h1 style={{ marginBottom: 20 }}>New Analysis</h1>
      <div style={box}>
        <label>Project Title</label>
        <input style={input} value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Product Launch Website" />

        <div style={{ marginTop: 20 }}>
          <label>Client Message</label>
          <textarea style={{ ...input, minHeight: 160 }} value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Paste the original client message here..." />
        </div>

        {error && <p style={{ color: 'var(--red)', marginTop: 10 }}>{error}</p>}
        {notice && <p style={{ color: 'var(--green)', marginTop: 10 }}>{notice}</p>}

        <div style={{ display: 'flex', gap: 12, marginTop: 20, flexWrap: 'wrap' }}>
          <button style={{ ...btn, background: 'var(--violet)', color: 'white' }}
            onClick={handleAnalyse} disabled={loading}>
            {loading ? 'Analysing...' : 'Analyse Requirements'}
          </button>
          <button style={{ ...btn, background: 'var(--blue)', color: 'white' }}
            onClick={() => { setMessage(SAMPLE); setError('') }}>Load Sample Message</button>
          <button style={{ ...btn, background: 'var(--border)', color: 'var(--text)' }}
            onClick={handleClear}>Clear</button>
        </div>
      </div>

      {result && (
        <div style={{ maxWidth: 900, marginTop: 24 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
            <div style={{ ...box, padding: 16 }}>
              <div style={{ color: 'var(--muted)', fontSize: 13 }}>Project Type</div>
              <div style={{ fontWeight: 600, marginTop: 4 }}>{result.project_type || 'Not stated'}</div>
            </div>
            <div style={{ ...box, padding: 16 }}>
              <div style={{ color: 'var(--muted)', fontSize: 13 }}>Deadline</div>
              <div style={{ fontWeight: 600, marginTop: 4 }}>{result.deadline || 'Not stated'}</div>
            </div>
            <div style={{ ...box, padding: 16 }}>
              <div style={{ color: 'var(--muted)', fontSize: 13 }}>Budget</div>
              <div style={{ fontWeight: 600, marginTop: 4 }}>{result.budget || 'Not stated'}</div>
            </div>
            <div style={{ ...box, padding: 16 }}>
              <div style={{ color: 'var(--muted)', fontSize: 13 }}>Clarity Score</div>
              <div style={{ fontWeight: 600, marginTop: 4 }}>{result.clarity_score}%</div>
            </div>
          </div>

          <ResultCard title="Confirmed Requirements" color="var(--green)" items={result.confirmed} />
          <ResultCard title="Unclear Requirements" color="var(--amber)" items={result.unclear} />
          <ResultCard title="Missing Information" color="var(--red)" items={result.missing} />

          <div style={{ ...box, marginTop: 16 }}>
            <h3 style={{ marginBottom: 12 }}>Clarification Questions</h3>
            {result.questions.map((q, i) => (
              <div key={i} style={{
                display: 'flex', gap: 12, alignItems: 'flex-start',
                padding: '10px 0', borderTop: i ? '1px solid var(--border)' : 'none'
              }}>
                <span style={{
                  background: PRIORITY_COLOR[q.priority], color: '#111',
                  fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 6
                }}>{q.priority}</span>
                <span>{q.question}</span>
              </div>
            ))}
          </div>

          <div style={{ ...box, marginTop: 16 }}>
            <h3 style={{ marginBottom: 12 }}>Deliverables Checklist</h3>
            {checklist.map((c, i) => (
              <label key={i} style={{
                display: 'flex', gap: 10, padding: '8px 0', cursor: 'pointer',
                textDecoration: c.done ? 'line-through' : 'none',
                color: c.done ? 'var(--muted)' : 'var(--text)'
              }}>
                <input type="checkbox" checked={c.done} onChange={() => toggleItem(i)} />
                {c.text}
              </label>
            ))}
          </div>

          <div style={{ ...box, marginTop: 16 }}>
            <h3 style={{ marginBottom: 12 }}>Project Brief (editable)</h3>
            <textarea style={{ ...input, minHeight: 420, fontFamily: 'monospace', fontSize: 14 }}
              value={brief} onChange={(e) => setBrief(e.target.value)} />
            <div style={{ display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap' }}>
              <button style={{ ...btn, background: 'var(--violet)', color: 'white' }}
                onClick={handleSave}>Save Project</button>
              <button style={{ ...btn, background: 'var(--blue)', color: 'white' }}
                onClick={handleCopy}>Copy Brief</button>
              <button style={{ ...btn, background: 'var(--green)', color: '#111' }}
                onClick={handleDownload}>Download PDF</button>
              {projectId && (
                <button style={{ ...btn, background: 'var(--red)', color: 'white' }}
                  onClick={handleDelete}>Delete Project</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}