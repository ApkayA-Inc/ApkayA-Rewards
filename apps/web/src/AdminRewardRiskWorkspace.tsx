import React, { useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, Clock3, RefreshCw, ShieldCheck } from 'lucide-react'

type AdminSession = { accessToken: string; user: { id: string; role: string } }
type FraudCase = {
  id: string; userId: string; status: string; severity: string; category: string; summary: string
  assignedToUserId: string | null; createdAt: string; linkedLedgerEntryCount: number
  reversalRequestCount: number; user: { id: string; email: string; displayName: string }
}
type ReversalRequest = {
  id: string; amount: string; status: string; reason: string; createdAt: string
  sourceEntry: { id: string; userId: string; amount: string; type: string; description: string }
  requestedBy: { id: string; email: string; displayName: string }
  caseId: string | null
}
type CaseDetail = FraudCase & {
  resolutionNotes: string | null
  ledgerEntries: { id: string; type: string; amount: string; balanceAfter: string; description: string; createdAt: string; expiresAt: string | null }[]
  reversalRequests: { id: string; amount: string; status: string; reason: string; createdAt: string }[]
}
type Props = {
  apiBase: string
  session: AdminSession | null
  apiFetch: (url: string, init?: RequestInit) => Promise<Response>
}

export function AdminRewardRiskWorkspace({ apiBase, session, apiFetch }: Props) {
  const [cases, setCases] = useState<FraudCase[]>([])
  const [reversals, setReversals] = useState<ReversalRequest[]>([])
  const [selected, setSelected] = useState<CaseDetail | null>(null)
  const [caseStatus, setCaseStatus] = useState('OPEN')
  const [resolutionNotes, setResolutionNotes] = useState('')
  const [operatorReason, setOperatorReason] = useState('')
  const [expiryReason, setExpiryReason] = useState('')
  const [loading, setLoading] = useState(false)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const isSuperAdmin = session?.user.role === 'SUPER_ADMIN'

  const request = async (path: string, init: RequestInit = {}) => {
    if (!session) throw new Error('Administrator session is unavailable.')
    const headers = new Headers(init.headers)
    headers.set('Authorization', 'Bearer ' + session.accessToken)
    if (init.body) headers.set('Content-Type', 'application/json')
    const response = await apiFetch(apiBase + path, { ...init, headers })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(data.message || 'The reward-risk operation failed.')
    return data
  }

  const load = async () => {
    if (!session) return
    setLoading(true); setError('')
    try {
      const [caseData, reversalData] = await Promise.all([
        request('/admin/reward-cases?limit=50'),
        request('/admin/reward-reversals?limit=50'),
      ])
      setCases(caseData.items as FraudCase[])
      setReversals(reversalData.items as ReversalRequest[])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load reward-risk queues.')
    } finally { setLoading(false) }
  }

  useEffect(() => { void load() }, [session?.accessToken])

  const openCase = async (id: string) => {
    setBusy(id); setError('')
    try {
      const data = await request('/admin/reward-cases/' + encodeURIComponent(id))
      setSelected(data as CaseDetail)
      setResolutionNotes(data.resolutionNotes || '')
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to load case details.') }
    finally { setBusy('') }
  }

  const updateCase = async (nextStatus: string) => {
    if (!selected || operatorReason.trim().length < 5) {
      setError('Enter an operator reason of at least five characters.')
      return
    }
    if ((nextStatus === 'RESOLVED' || nextStatus === 'DISMISSED') && resolutionNotes.trim().length < 5) {
      setError('Resolution notes of at least five characters are required to close a case.')
      return
    }
    setBusy(selected.id); setError('')
    try {
      await request('/admin/reward-cases/' + encodeURIComponent(selected.id), {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus, resolutionNotes: resolutionNotes.trim(), reason: operatorReason.trim() }),
      })
      setOperatorReason(''); setNotice('Fraud case updated and recorded in the administrator audit log.')
      await load(); await openCase(selected.id)
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to update fraud case.') }
    finally { setBusy('') }
  }

  const decideReversal = async (item: ReversalRequest, decision: 'approve' | 'reject') => {
    if (!isSuperAdmin) return
    if (operatorReason.trim().length < 5) { setError('Enter an operator reason of at least five characters.'); return }
    if (item.requestedBy.id === session?.user.id && decision === 'approve') {
      setError('The requester cannot approve their own reversal.')
      return
    }
    const verb = decision === 'approve' ? 'approve and debit points for' : 'reject'
    if (!window.confirm('Are you sure you want to ' + verb + ' reversal request ' + item.id + '?')) return
    setBusy(item.id); setError('')
    try {
      await request('/admin/reward-reversals/' + encodeURIComponent(item.id) + '/' + decision, {
        method: 'POST', body: JSON.stringify({ reason: operatorReason.trim() }),
      })
      setOperatorReason(''); setNotice('Reversal decision saved and audited.')
      await load()
      if (selected) await openCase(selected.id)
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to process reversal decision.') }
    finally { setBusy('') }
  }

  const processExpiry = async () => {
    if (!isSuperAdmin) return
    if (expiryReason.trim().length < 5) { setError('Enter an expiry-processing reason of at least five characters.'); return }
    if (!window.confirm('Process one bounded batch of expired rewards? Insufficient-balance cases will be escalated for manual review.')) return
    setBusy('expiry'); setError('')
    try {
      const result = await request('/admin/reward-expiry/process?limit=100', {
        method: 'POST', body: JSON.stringify({ reason: expiryReason.trim() }),
      })
      setExpiryReason(''); setNotice('Expiry batch completed. ' + (result.processed ?? 0) + ' entries processed; ' + (result.reviewRequired ?? 0) + ' cases flagged.')
      await load()
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to process expiry batch.') }
    finally { setBusy('') }
  }

  return <section className="risk-workspace">
    <div className="risk-heading">
      <div><div className="panel-kicker">REWARDS INTEGRITY</div><h3>Reward-risk workspace</h3><p className="admin-note">Human-reviewed fraud cases, maker-checker reversal decisions and controlled reward expiry.</p></div>
      <button className="subtle-button" onClick={() => void load()} disabled={loading}><RefreshCw size={14}/> Refresh</button>
    </div>
    {error && <div className="auth-error" role="alert">{error}</div>}
    {notice && <div className="notice" role="status"><ShieldCheck size={16}/><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Dismiss"><span aria-hidden="true">×</span></button></div>}
    <div className="risk-metrics">
      <div><span>Open / in review</span><strong>{cases.filter(item => item.status === 'OPEN' || item.status === 'IN_REVIEW').length}</strong></div>
      <div><span>Pending reversals</span><strong>{reversals.filter(item => item.status === 'PENDING_APPROVAL').length}</strong></div>
      <div><span>High / critical cases</span><strong>{cases.filter(item => item.severity === 'HIGH' || item.severity === 'CRITICAL').length}</strong></div>
    </div>
    <div className="risk-columns">
      <div className="panel risk-queue">
        <div className="panel-heading"><div><div className="panel-kicker">MANUAL REVIEW QUEUE</div><h3>Fraud cases</h3></div><span className="risk-count">{cases.length}</span></div>
        {loading && <p className="rewards-empty">Loading risk queues…</p>}
        {!loading && cases.length === 0 && <p className="rewards-empty">No fraud cases are currently recorded.</p>}
        {cases.map(item => <button type="button" className={'risk-case-row ' + (selected?.id === item.id ? 'selected' : '')} key={item.id} onClick={() => void openCase(item.id)} disabled={busy === item.id}>
          <span className="risk-case-icon"><AlertTriangle size={15}/></span>
          <span className="risk-case-copy"><strong>{item.summary}</strong><small>{item.user.displayName} · {item.user.email}</small><small>{item.category} · {new Date(item.createdAt).toLocaleString()}</small></span>
          <span className={'risk-status ' + item.status.toLowerCase()}>{item.status.replace('_', ' ')}</span>
        </button>)}
      </div>
      <div className="panel risk-detail">
        <div className="panel-kicker">CASE DETAIL</div>
        {!selected ? <div className="risk-empty"><ShieldCheck size={26}/><strong>Select a case to review</strong><span>Case details and linked ledger activity will appear here.</span></div> : <>
          <div className="risk-detail-title"><div><h3>{selected.summary}</h3><span>{selected.user.displayName} · {selected.user.email}</span></div><span className={'risk-status ' + selected.status.toLowerCase()}>{selected.status.replace('_', ' ')}</span></div>
          <div className="risk-detail-grid"><div><small>Severity</small><strong>{selected.severity}</strong></div><div><small>Category</small><strong>{selected.category}</strong></div><div><small>Linked ledger entries</small><strong>{selected.ledgerEntries.length}</strong></div><div><small>Reversal requests</small><strong>{selected.reversalRequests.length}</strong></div></div>
          <div className="risk-ledger-list"><strong>Linked reward ledger entries</strong>{selected.ledgerEntries.length === 0 ? <small>No ledger entries linked.</small> : selected.ledgerEntries.map(entry => <div key={entry.id}><span>{entry.type} · {entry.description}<small>{entry.id} · {new Date(entry.createdAt).toLocaleString()}</small></span><b>{entry.amount} pts</b></div>)}</div>
          <label className="risk-field">Resolution notes<textarea value={resolutionNotes} onChange={event => setResolutionNotes(event.target.value)} maxLength={2000} placeholder="Record the evidence reviewed and resolution rationale."/></label>
          <div className="risk-actions">
            {selected.status === 'OPEN' && <button className="outline-button" disabled={!!busy} onClick={() => void updateCase('IN_REVIEW')}>Start review</button>}
            {selected.status === 'IN_REVIEW' && <><button className="outline-button" disabled={!!busy} onClick={() => void updateCase('RESOLVED')}>Resolve case</button><button className="outline-button" disabled={!!busy} onClick={() => void updateCase('DISMISSED')}>Dismiss case</button></>}
          </div>
        </>}
      </div>
    </div>
    <div className="panel risk-reversals">
      <div className="panel-heading"><div><div className="panel-kicker">MAKER-CHECKER CONTROL</div><h3>Reward reversal approvals</h3><p className="admin-note">Only a different SUPER_ADMIN may approve or reject a pending request.</p></div><span className="risk-count">{reversals.length}</span></div>
      {reversals.length === 0 && <p className="rewards-empty">No reversal requests are recorded.</p>}
      {reversals.map(item => <div className="risk-reversal-row" key={item.id}>
        <div><strong>{item.amount} points · {item.sourceEntry.type}</strong><span>{item.sourceEntry.description} · User {item.sourceEntry.userId}</span><small>Requested by {item.requestedBy.displayName} · {item.reason}</small><small>{new Date(item.createdAt).toLocaleString()} · {item.id}</small></div>
        <div className="risk-reversal-actions"><span className={'risk-status ' + item.status.toLowerCase()}>{item.status.replace('_', ' ')}</span>{item.status === 'PENDING_APPROVAL' && isSuperAdmin && item.requestedBy.id !== session?.user.id && <><button className="outline-button" disabled={!!busy} onClick={() => void decideReversal(item, 'approve')}>Approve</button><button className="text-button" disabled={!!busy} onClick={() => void decideReversal(item, 'reject')}>Reject</button></>}</div>
      </div>)}
    </div>
    <div className="panel risk-expiry">
      <div><div className="panel-kicker">CONTROLLED BATCH OPERATION</div><h3>Reward expiry processor</h3><p className="admin-note">SUPER_ADMIN only. Processes at most 100 records per request. Any balance shortfall is flagged for manual review rather than silently forcing a negative balance.</p></div>
      <label className="risk-field">Reason for processing<input value={expiryReason} onChange={event => setExpiryReason(event.target.value)} minLength={5} maxLength={500} placeholder="Document the operational reason"/></label>
      <button className="primary-button" disabled={!isSuperAdmin || !!busy || expiryReason.trim().length < 5} onClick={() => void processExpiry()}>{busy === 'expiry' ? 'Processing…' : 'Process expiry batch'} <Clock3 size={14}/></button>
      {!isSuperAdmin && <small className="risk-permission-note">This operation is available only to SUPER_ADMIN users.</small>}
    </div>
    <label className="risk-field risk-operator-reason">Reason for review / reversal decisions<input value={operatorReason} onChange={event => setOperatorReason(event.target.value)} minLength={5} maxLength={500} placeholder="Required for every case or reversal decision"/></label>
    <div className="risk-footnote"><CheckCircle2 size={14}/> Decisions are enforced by the API and written to the append-only administrator audit log. This workspace does not automate fraud determinations.</div>
  </section>
}
