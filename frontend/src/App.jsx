import { useState } from 'react'

const sample = 'We are looking for a Senior Full Stack Engineer with 5+ years of experience in React and Node.js. You will design scalable microservices, work with PostgreSQL and Redis, and mentor junior engineers. This is a hybrid role in San Francisco. Salary range $140k-$180k. Required: TypeScript, Docker, AWS, and REST API design.'

function App() {
  const [text, setText] = useState('')
  const [token, setToken] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000'

  async function analyze(event) {
    event.preventDefault()
    setLoading(true); setError(''); setResult(null)
    try {
      const response = await fetch(`${apiUrl}/api/analyze`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ text }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || data.error || 'Analysis failed')
      setResult(data)
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  return (
    <main className="shell">
      <section className="hero"><p className="eyebrow">JOBSCAN AI · STRUCTURED TALENT INTELLIGENCE</p><h1>Turn a job description into a hiring brief.</h1><p className="lede">Paste a role description and get a concise, machine-readable view of its skills, seniority, responsibilities, compensation, and work policy.</p></section>
      <section className="panel"><form onSubmit={analyze}><label htmlFor="token">JWT bearer token</label><input id="token" value={token} onChange={(e) => setToken(e.target.value)} placeholder="Paste a valid JWT" /><div className="label-row"><label htmlFor="description">Job description</label><button type="button" onClick={() => setText(sample)}>Load sample</button></div><textarea id="description" value={text} onChange={(e) => setText(e.target.value)} maxLength={3000} placeholder="Paste the role description here…" required /><div className="form-footer"><span>{text.length}/3000 characters</span><button className="primary" disabled={loading || !token}>{loading ? 'Analysing…' : 'Analyse role'}</button></div></form></section>
      {error && <div className="alert">{error}</div>}
      {result && <section className="results"><div className="result-heading"><div><p className="eyebrow">ANALYSIS COMPLETE</p><h2>{result.analysis?.title || 'Role summary'}</h2></div><span>{result.characterCount} characters</span></div><pre>{JSON.stringify(result.analysis, null, 2)}</pre></section>}
    </main>
  )
}

export default App
