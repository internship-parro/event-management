import { useEffect, useState } from 'react'

export default function App() {
  const [status, setStatus] = useState('Checking the backend...')

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setStatus('Backend says: ' + d.status))
      .catch(() => setStatus('Cannot reach the backend'))
  }, [])

  return <h1>Event Management: {status}</h1>
}