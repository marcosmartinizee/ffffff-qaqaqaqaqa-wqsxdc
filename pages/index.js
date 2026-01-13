import Head from 'next/head'
import { useEffect, useMemo, useState } from 'react'

function parseLines(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
}

async function apiFetch(path, options) {
  const response = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const error = new Error((data && data.error) || `Request failed: ${response.status}`)
    error.data = data
    throw error
  }
  return data
}

export default function Home() {
  const [loading, setLoading] = useState(false)
  const [buckets, setBuckets] = useState([])
  const [namespaceName, setNamespaceName] = useState('')
  const [error, setError] = useState('')
  const [log, setLog] = useState('')

  const [prefix, setPrefix] = useState('')
  const [concurrency, setConcurrency] = useState(3)
  const [namesText, setNamesText] = useState('')
  const [subdomainsText, setSubdomainsText] = useState('')

  const nameCount = useMemo(() => parseLines(namesText).length, [namesText])
  const subdomainCount = useMemo(() => parseLines(subdomainsText).length, [subdomainsText])

  async function refreshBuckets() {
    setError('')
    setLoading(true)
    try {
      const data = await apiFetch('/api/oci/buckets/list', { method: 'GET' })
      setBuckets(data.buckets || [])
      setNamespaceName(data.namespaceName || '')
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refreshBuckets()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function runBatch(action) {
    setError('')
    setLoading(true)
    setLog('')
    try {
      const payload = {
        action,
        prefix: prefix || undefined,
        concurrency: Number(concurrency) || 3,
        names: parseLines(namesText),
        subdomains: parseLines(subdomainsText),
      }
      const data = await apiFetch('/api/oci/buckets/batch', {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      setLog(JSON.stringify(data, null, 2))
      await refreshBuckets()
    } catch (e) {
      setError(e.message)
      setLog(e.data ? JSON.stringify(e.data, null, 2) : '')
    } finally {
      setLoading(false)
    }
  }

  async function createSingle(name) {
    setError('')
    setLoading(true)
    try {
      await apiFetch('/api/oci/buckets/create', { method: 'POST', body: JSON.stringify({ name }) })
      await refreshBuckets()
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function deleteSingle(name) {
    setError('')
    setLoading(true)
    try {
      await apiFetch('/api/oci/buckets/delete', { method: 'POST', body: JSON.stringify({ name }) })
      await refreshBuckets()
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <Head>
        <title>OCI Bucket Manager</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className="main">
        <h1 className="title">OCI Bucket Manager</h1>
        <p className="subtitle">
          Crear/eliminar buckets masivamente usando tu cuenta Oracle Cloud (OCI).
        </p>

        <div className="card">
          <div className="row">
            <button disabled={loading} onClick={refreshBuckets}>
              {loading ? 'Cargando…' : 'Refrescar buckets'}
            </button>
            <div className="muted">Namespace: {namespaceName || '—'}</div>
          </div>
          {error ? <div className="error">{error}</div> : null}
        </div>

        <div className="grid">
          <div className="card">
            <h2>Batch</h2>
            <label className="label">
              Prefix (opcional)
              <input value={prefix} onChange={(e) => setPrefix(e.target.value)} placeholder="ej: prod-" />
            </label>
            <label className="label">
              Concurrency (1-10)
              <input
                type="number"
                min="1"
                max="10"
                value={concurrency}
                onChange={(e) => setConcurrency(e.target.value)}
              />
            </label>
            <label className="label">
              Bucket names (1 por línea) — {nameCount}
              <textarea
                value={namesText}
                onChange={(e) => setNamesText(e.target.value)}
                rows={6}
                placeholder={'bucket-1\nbucket-2'}
              />
            </label>
            <label className="label">
              Subdominios (1 por línea) — {subdomainCount}
              <textarea
                value={subdomainsText}
                onChange={(e) => setSubdomainsText(e.target.value)}
                rows={6}
                placeholder={'foo.example.com\nbar.example.com'}
              />
              <div className="muted">Se normaliza a minúsculas y caracteres seguros.</div>
            </label>

            <div className="row">
              <button disabled={loading} onClick={() => runBatch('create')}>
                Crear batch
              </button>
              <button className="danger" disabled={loading} onClick={() => runBatch('delete')}>
                Eliminar batch
              </button>
            </div>
          </div>

          <div className="card">
            <h2>Buckets</h2>
            <div className="muted">Total: {buckets.length}</div>
            <div className="list">
              {buckets.map((b) => (
                <div className="listRow" key={b.name}>
                  <div className="bucketName">{b.name}</div>
                  <div className="row">
                    <button disabled={loading} onClick={() => createSingle(b.name)} title="Recrear si no existe">
                      Create
                    </button>
                    <button className="danger" disabled={loading} onClick={() => deleteSingle(b.name)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
              {!buckets.length ? <div className="muted">No hay buckets (o falta configurar OCI).</div> : null}
            </div>
          </div>
        </div>

        <div className="card">
          <h2>Resultado</h2>
          <pre className="pre">{log || '—'}</pre>
        </div>

        <div className="card">
          <h2>Config OCI</h2>
          <div className="muted">
            Variables necesarias: <code>OCI_COMPARTMENT_ID</code>. Opcionales: <code>OCI_CONFIG_PATH</code>,
            <code>OCI_CONFIG_PROFILE</code>, <code>OCI_REGION</code>.
          </div>
          <div className="muted">La autenticación usa el archivo de config OCI (ej: ~/.oci/config).</div>
        </div>
      </main>
    </div>
  )
}
