const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export async function analyzeMessage(project_title, client_message) {
  const res = await fetch(API_URL + '/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ project_title, client_message }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Something went wrong')
  return data
}
