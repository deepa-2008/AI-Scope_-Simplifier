import { Link } from 'react-router-dom'
import { Sparkles, FileText, ListChecks, Download } from 'lucide-react'

export default function Home() {
  const steps = [
    { icon: <FileText size={22} />, title: 'Paste the message', text: 'Add the original client message.' },
    { icon: <Sparkles size={22} />, title: 'Analyse', text: 'We find confirmed, unclear and missing details.' },
    { icon: <ListChecks size={22} />, title: 'Get the brief', text: 'Receive a brief, questions and a checklist.' },
    { icon: <Download size={22} />, title: 'Export', text: 'Edit, copy or download as PDF.' },
  ]
  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '40px 20px' }}>
      <section style={{ textAlign: 'center', padding: '60px 0' }}>
        <h1 style={{ fontSize: 48, fontWeight: 700 }}>
          AI <span style={{ color: 'var(--violet)' }}>Scope</span> Simplifier
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: 20, margin: '16px 0 32px' }}>
          Turn Messy Client Messages into Clear Project Briefs.
        </p>
        <Link to="/dashboard" style={{
          background: 'var(--violet)', color: 'white', padding: '14px 28px',
          borderRadius: 10, textDecoration: 'none', fontWeight: 600
        }}>Get Started</Link>
      </section>

      <h2 style={{ marginBottom: 20 }}>How It Works</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 16 }}>
        {steps.map((s) => (
          <div key={s.title} style={{
            background: 'var(--card)', border: '1px solid var(--border)',
            borderRadius: 14, padding: 20
          }}>
            <div style={{ color: 'var(--violet)', marginBottom: 10 }}>{s.icon}</div>
            <h3 style={{ marginBottom: 6 }}>{s.title}</h3>
            <p style={{ color: 'var(--muted)', fontSize: 14 }}>{s.text}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
