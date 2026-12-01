import React, { useCallback, useEffect, useState } from 'react'
import { services, statuses } from '../../shared/inquiries.js'
import { api } from './api.js'

const statusLabel = status => status[0].toUpperCase() + status.slice(1)

export function Admin() {
  const [account, setAccount] = useState(undefined)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  useEffect(() => {
    const request = new AbortController()
    api('/admin/session', 'GET', undefined, request.signal).then(setAccount).catch(failure => {
      if (failure.name === 'AbortError') return
      setAccount(null)
      if (failure.status !== 401) setError(failure.message)
    })
    return () => request.abort()
  }, [])

  const expireSession = useCallback(() => {
    setAccount(null)
    setError('Your session expired. Sign in again.')
  }, [])

  async function login(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setPending(true)
    setError('')
    try {
      setAccount(await api('/admin/login', 'POST', Object.fromEntries(fields)))
    } catch (failure) {
      setError(failure.message)
    } finally {
      setPending(false)
    }
  }

  async function logout() {
    setPending(true)
    setError('')
    try {
      await api('/admin/logout', 'POST')
      setAccount(null)
    } catch (failure) {
      if (failure.status === 401) setAccount(null)
      else setError(failure.message)
    } finally {
      setPending(false)
    }
  }

  return <section className="wrap intro admin-page">
    <h1>{account ? 'Project inquiries' : 'Studio admin'}</h1>
    {error && <p role="alert" className="error">{error}</p>}
    {account === undefined ? <p role="status">Checking your session…</p> : account ? <>
      <div className="section-heading"><p>{account.email}</p><button className="button secondary" onClick={logout} disabled={pending}>Sign out</button></div>
      <Dashboard onExpired={expireSession} />
    </> : <form className="card login-form" onSubmit={login}>
      <label htmlFor="admin-email">Email</label>
      <input id="admin-email" type="email" name="email" autoComplete="username" required maxLength="254" />
      <label htmlFor="admin-password">Password</label>
      <input id="admin-password" type="password" name="password" autoComplete="current-password" required maxLength="128" />
      <button className="button" type="submit" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
    </form>}
  </section>
}

function Dashboard({ onExpired }) {
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [version, reload] = useState(0)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const request = new AbortController()
    const query = new URLSearchParams({ page })
    if (status) query.set('status', status)
    api('/admin/inquiries?' + query, 'GET', undefined, request.signal).then(result => {
      if (page > 1 && !result.inquiries.length) setPage(page - 1)
      else setData(result)
    }).catch(failure => {
      if (failure.name === 'AbortError') return
      if (failure.status === 401) onExpired()
      else setError(failure.message)
    })
    return () => request.abort()
  }, [status, page, version, onExpired])

  async function update(inquiry, nextStatus) {
    setPending(true)
    setError('')
    setNotice('')
    try {
      await api('/admin/inquiries/' + inquiry._id, 'PATCH', { status: nextStatus })
      setNotice('Inquiry status updated.')
      setData(null)
      reload(value => value + 1)
    } catch (failure) {
      if (failure.status === 401) onExpired()
      else setError(failure.message)
    } finally {
      setPending(false)
    }
  }

  return <div className="dashboard">
    <label htmlFor="status-filter">Filter by status</label>
    <select id="status-filter" value={status} onChange={event => { setData(null); setError(''); setPage(1); setStatus(event.target.value) }}>
      <option value="">All statuses</option>
      {statuses.map(value => <option key={value} value={value}>{statusLabel(value)}</option>)}
    </select>
    {error && <p className="error" role="alert">{error} <button className="text-link" onClick={() => { setError(''); reload(value => value + 1) }}>Retry</button></p>}
    <div role="status">{notice}</div>
    {!data && !error && <p role="status">Loading inquiries…</p>}
    {data?.inquiries.length === 0 && <p>No inquiries match this filter.</p>}
    {data?.inquiries.map(inquiry => <article key={inquiry._id} className="card inquiry">
      <div><h2>{inquiry.name}</h2><p>{services.find(service => service.id === inquiry.service)?.name} · <time dateTime={inquiry.createdAt}>{new Date(inquiry.createdAt).toLocaleString()}</time></p>
        <p><a href={'mailto:' + inquiry.email}>{inquiry.email}</a>{inquiry.phone && <> · {inquiry.phone}</>}</p>
        {inquiry.budget && <p>Budget: {inquiry.budget}</p>}
        <p className="inquiry-details">{inquiry.details}</p>
      </div>
      <div><label htmlFor={inquiry._id}>Status for {inquiry.name}</label><select id={inquiry._id} value={inquiry.status} disabled={pending} onChange={event => update(inquiry, event.target.value)}>
        {statuses.map(value => <option value={value} key={value}>{statusLabel(value)}</option>)}
      </select></div>
    </article>)}
    {data && (page > 1 || data.hasNext) && <div className="actions">
      <button className="button secondary" disabled={page === 1} onClick={() => { setData(null); setPage(page - 1) }}>Previous</button>
      <span>Page {page}</span>
      <button className="button secondary" disabled={!data.hasNext} onClick={() => { setData(null); setPage(page + 1) }}>Next</button>
    </div>}
  </div>
}
