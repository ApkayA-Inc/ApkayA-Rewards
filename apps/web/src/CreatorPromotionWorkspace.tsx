import React, { useEffect, useState } from 'react'
import { CheckCircle2, ExternalLink, Megaphone, RefreshCw, ShieldCheck } from 'lucide-react'

type Campaign = {
  id: string
  title: string
  description: string
  destinationUrl: string
  channelName: string
  targetCountries: string[]
  language: string | null
  startsAt: string | null
  endsAt: string | null
  status: string
  submittedAt: string | null
  reviewedAt: string | null
  reviewReason: string | null
  createdAt: string
  creator?: { id: string; displayName: string; email: string; emailVerifiedAt: string | null }
}
type CampaignForm = {
  title: string
  description: string
  destinationUrl: string
  channelName: string
  targetCountries: string
  language: string
  startsAt: string
  endsAt: string
}
type Props = {
  apiBase: string
  session: { accessToken: string; user: { id: string; role: string } } | null
  apiFetch: (url: string, init?: RequestInit) => Promise<Response>
}
const emptyForm: CampaignForm = {
  title: '', description: '', destinationUrl: '', channelName: '',
  targetCountries: '', language: '', startsAt: '', endsAt: '',
}
const dateInputValue = (value: string | null) => value ? new Date(value).toISOString().slice(0, 10) : ''

export function CreatorPromotionWorkspace({ apiBase, session, apiFetch }: Props) {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [reviewQueue, setReviewQueue] = useState<Campaign[]>([])
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [form, setForm] = useState<CampaignForm>(emptyForm)
  const [editingId, setEditingId] = useState('')
  const [rightsConfirmed, setRightsConfirmed] = useState(false)
  const [policyAccepted, setPolicyAccepted] = useState(false)
  const [reviewReason, setReviewReason] = useState('')
  const [loading, setLoading] = useState(false)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const isModerator = session?.user.role === 'ADMIN' || session?.user.role === 'SUPER_ADMIN'
  const isCreator = session?.user.role === 'USER'

  const request = async (path: string, init: RequestInit = {}) => {
    if (!session) throw new Error('Your session is no longer available. Sign in again.')
    const headers = new Headers(init.headers)
    headers.set('Authorization', 'Bearer ' + session.accessToken)
    if (init.body) headers.set('Content-Type', 'application/json')
    const response = await apiFetch(apiBase + path, { ...init, headers })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(Array.isArray(data.message) ? data.message.join(' ') : data.message || 'The promotion request failed.')
    return data
  }

  const load = async () => {
    if (!session) return
    setLoading(true); setError('')
    try {
      if (isModerator) {
        const data = await request('/admin/promotions?limit=25')
        setReviewQueue(data.items as Campaign[])
        setNextCursor(data.nextCursor ?? null)
      } else if (isCreator) {
        const data = await request('/creator/promotions')
        setCampaigns(data.items as Campaign[])
      } else {
        setCampaigns([]); setReviewQueue([]); setNextCursor(null)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load promotion campaigns.')
    } finally { setLoading(false) }
  }

  useEffect(() => { void load() }, [session?.accessToken, session?.user.role])

  const resetForm = () => {
    setForm(emptyForm); setEditingId(''); setRightsConfirmed(false); setPolicyAccepted(false)
  }

  const editCampaign = (campaign: Campaign) => {
    setEditingId(campaign.id)
    setForm({
      title: campaign.title,
      description: campaign.description,
      destinationUrl: campaign.destinationUrl,
      channelName: campaign.channelName,
      targetCountries: campaign.targetCountries.join(', '),
      language: campaign.language ?? '',
      startsAt: dateInputValue(campaign.startsAt),
      endsAt: dateInputValue(campaign.endsAt),
    })
    setRightsConfirmed(true); setPolicyAccepted(true)
    setError(''); setNotice('Editing draft. Saving changes returns the campaign to DRAFT for resubmission.')
  }

  const saveCampaign = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!rightsConfirmed || !policyAccepted) {
      setError('Confirm that you own or have permission to promote this content and accept the Creator Promotion Policy.')
      return
    }
    const countries = [...new Set(form.targetCountries.split(',').map(value => value.trim().toUpperCase()).filter(Boolean))]
    if (countries.length === 0 || countries.some(value => !/^[A-Z]{2}$/.test(value))) {
      setError('Enter at least one valid two-letter ISO country code, separated by commas.')
      return
    }
    if (countries.length > 20) {
      setError('A campaign can target no more than 20 countries.')
      return
    }
    const wasEditing = Boolean(editingId)
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      destinationUrl: form.destinationUrl.trim(),
      channelName: form.channelName.trim(),
      targetCountries: countries,
      language: form.language.trim() || undefined,
      startsAt: form.startsAt ? new Date(form.startsAt + 'T00:00:00.000Z').toISOString() : undefined,
      endsAt: form.endsAt ? new Date(form.endsAt + 'T00:00:00.000Z').toISOString() : undefined,
      creatorRightsConfirmed: true,
      acceptsPromotionPolicy: true,
    }
    setBusy('save'); setError(''); setNotice('')
    try {
      await request(editingId ? '/creator/promotions/' + encodeURIComponent(editingId) : '/creator/promotions', {
        method: editingId ? 'PATCH' : 'POST',
        body: JSON.stringify(payload),
      })
      resetForm()
      setNotice(wasEditing ? 'Draft updated. Submit it again when it is ready for review.' : 'Draft created. Review the details and submit it for manual moderation.')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save campaign draft.')
    } finally { setBusy('') }
  }

  const submitCampaign = async (campaign: Campaign) => {
    if (!window.confirm('Submit "' + campaign.title + '" for manual policy review? Approval does not publish or serve an advertisement.')) return
    setBusy(campaign.id); setError(''); setNotice('')
    try {
      await request('/creator/promotions/' + encodeURIComponent(campaign.id) + '/submit', { method: 'POST' })
      setNotice('Campaign submitted for manual review. It is not publicly listed or being served.')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit campaign.')
    } finally { setBusy('') }
  }

  const loadMore = async () => {
    if (!nextCursor || busy) return
    setBusy('more'); setError('')
    try {
      const data = await request('/admin/promotions?limit=25&cursor=' + encodeURIComponent(nextCursor))
      setReviewQueue(current => [...current, ...(data.items as Campaign[])])
      setNextCursor(data.nextCursor ?? null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load more campaigns.')
    } finally { setBusy('') }
  }

  const decide = async (campaign: Campaign, action: 'approve' | 'reject') => {
    if (reviewReason.trim().length < 5) {
      setError('Enter a moderation reason of at least five characters before deciding.')
      return
    }
    const verb = action === 'approve' ? 'approve' : 'reject'
    if (!window.confirm('Are you sure you want to ' + verb + ' "' + campaign.title + '"?')) return
    setBusy(campaign.id); setError(''); setNotice('')
    try {
      await request('/admin/promotions/' + encodeURIComponent(campaign.id) + '/' + action, {
        method: 'POST', body: JSON.stringify({ reason: reviewReason.trim() }),
      })
      setReviewReason('')
      setNotice('Moderation decision recorded in the administrator audit log. Approval does not publish or serve the campaign.')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save moderation decision.')
    } finally { setBusy('') }
  }

  return <section className="promotion-workspace">
    <div className="promotion-intro panel">
      <div><div className="panel-kicker">CREATOR DISCOVERY · MANUAL MODERATION</div><h2>{isModerator ? 'Promotion review queue' : 'Creator Studio'}</h2><p>Promote original content through future ApkayA-owned sponsored placements. This workspace currently supports campaign intake and moderation only.</p></div>
      <div className="rewards-summary-icon"><Megaphone size={30}/></div>
    </div>
    <div className="promotion-policy-note"><ShieldCheck size={17}/><span>ApkayA does not sell or reward YouTube views, subscribers, watch time, likes, comments or shares. Opening a YouTube link is voluntary and never earns points. Approved campaigns are not automatically published.</span></div>
    {error && <div className="auth-error" role="alert">{error}</div>}
    {notice && <div className="notice" role="status"><CheckCircle2 size={16}/><span>{notice}</span><button type="button" onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}
    {isCreator && <>
      <div className="panel promotion-form-panel">
        <div className="panel-heading"><div><div className="panel-kicker">{editingId ? 'EDIT CAMPAIGN DRAFT' : 'NEW CAMPAIGN REQUEST'}</div><h3>{editingId ? 'Update your promotion' : 'Submit original content for promotion'}</h3></div><button type="button" className="subtle-button" onClick={() => void load()} disabled={loading}><RefreshCw size={14}/> Refresh</button></div>
        <form className="promotion-form" onSubmit={saveCampaign}>
          <label>Campaign title<input value={form.title} onChange={event => setForm(current => ({ ...current, title: event.target.value }))} minLength={3} maxLength={120} required placeholder="A concise title for your promotion"/></label>
          <label>Creator / channel display name<input value={form.channelName} onChange={event => setForm(current => ({ ...current, channelName: event.target.value }))} minLength={2} maxLength={100} required placeholder="Your public channel name"/></label>
          <label className="promotion-form-wide">YouTube destination URL<input type="url" value={form.destinationUrl} onChange={event => setForm(current => ({ ...current, destinationUrl: event.target.value }))} minLength={8} maxLength={500} required placeholder="https://www.youtube.com/watch?v=..."/><small>Only supported secure YouTube video, Shorts, live and channel URLs are accepted.</small></label>
          <label className="promotion-form-wide">Description<textarea value={form.description} onChange={event => setForm(current => ({ ...current, description: event.target.value }))} minLength={10} maxLength={1000} rows={4} required placeholder="Describe the content accurately. Do not promise engagement metrics."/></label>
          <label>Target countries (ISO codes)<input value={form.targetCountries} onChange={event => setForm(current => ({ ...current, targetCountries: event.target.value }))} required placeholder="PH, US, GB"/><small>Use two-letter country codes, separated by commas.</small></label>
          <label>Language<input value={form.language} onChange={event => setForm(current => ({ ...current, language: event.target.value }))} maxLength={35} placeholder="en"/></label>
          <label>Requested start date<input type="date" value={form.startsAt} onChange={event => setForm(current => ({ ...current, startsAt: event.target.value }))}/></label>
          <label>Requested end date<input type="date" value={form.endsAt} onChange={event => setForm(current => ({ ...current, endsAt: event.target.value }))}/></label>
          <label className="promotion-check"><input type="checkbox" checked={rightsConfirmed} onChange={event => setRightsConfirmed(event.target.checked)}/> I own this content or have permission to promote it.</label>
          <label className="promotion-check"><input type="checkbox" checked={policyAccepted} onChange={event => setPolicyAccepted(event.target.checked)}/> I accept the Creator Promotion Policy and understand prohibited engagement incentives.</label>
          <div className="promotion-form-actions"><button className="primary-button" type="submit" disabled={busy === 'save'}>{busy === 'save' ? 'Saving…' : editingId ? 'Save draft changes' : 'Create campaign draft'}</button>{editingId && <button className="outline-button" type="button" onClick={resetForm} disabled={busy === 'save'}>Cancel edit</button>}</div>
        </form>
      </div>
      <div className="panel promotion-list-panel">
        <div className="panel-heading"><div><div className="panel-kicker">YOUR SUBMISSIONS</div><h3>Campaign drafts and review status</h3></div><span className="risk-count">{campaigns.length}</span></div>
        {loading && <p className="rewards-empty">Loading your campaigns…</p>}
        {!loading && campaigns.length === 0 && <p className="rewards-empty">No promotion requests yet. Create a draft above when you are ready.</p>}
        {campaigns.map(campaign => <article className="promotion-campaign-card" key={campaign.id}>
          <div className="promotion-campaign-main"><div className="promotion-campaign-title"><strong>{campaign.title}</strong><span className={'promotion-status ' + campaign.status.toLowerCase()}>{campaign.status.replace('_', ' ')}</span></div><p>{campaign.description}</p><small>{campaign.channelName} · {campaign.targetCountries.join(', ')} · Created {new Date(campaign.createdAt).toLocaleDateString()}</small><a href={campaign.destinationUrl} target="_blank" rel="noreferrer noopener">Review destination <ExternalLink size={13}/></a>{campaign.reviewReason && <small className="promotion-review-reason">Moderator: {campaign.reviewReason}</small>}</div>
          <div className="promotion-campaign-actions">
            {['DRAFT', 'REJECTED'].includes(campaign.status) && <><button className="outline-button" type="button" disabled={!!busy} onClick={() => editCampaign(campaign)}>Edit</button><button className="primary-button" type="button" disabled={!!busy} onClick={() => void submitCampaign(campaign)}>Submit for review</button></>}
            {campaign.status === 'PENDING_REVIEW' && <span className="claimed-label">Awaiting manual review</span>}
            {campaign.status === 'APPROVED' && <span className="claimed-label"><ShieldCheck size={13}/> Approved · not published</span>}
          </div>
        </article>)}
      </div>
    </>}
    {isModerator && <>
      <div className="panel promotion-moderation-panel">
        <div className="panel-heading"><div><div className="panel-kicker">MANUAL REVIEW · ADMIN / SUPER ADMIN</div><h3>Pending creator submissions</h3><p className="admin-note">Inspect the destination and campaign copy before deciding. Decisions are reason-required and audited.</p></div><button className="subtle-button" type="button" onClick={() => void load()} disabled={loading}><RefreshCw size={14}/> Refresh</button></div>
        <label className="promotion-review-field">Decision reason<input value={reviewReason} onChange={event => setReviewReason(event.target.value)} minLength={5} maxLength={1000} placeholder="Document the moderation decision" /></label>
        {loading && <p className="rewards-empty">Loading pending campaigns…</p>}
        {!loading && reviewQueue.length === 0 && <p className="rewards-empty">No campaigns are awaiting review.</p>}
        {reviewQueue.map(campaign => <article className="promotion-review-card" key={campaign.id}>
          <div className="promotion-review-top"><div><strong>{campaign.title}</strong><small>{campaign.creator?.displayName} · {campaign.creator?.email}</small></div><span className="promotion-status pending_review">PENDING REVIEW</span></div>
          <p>{campaign.description}</p>
          <div className="promotion-review-meta"><span>Channel: {campaign.channelName}</span><span>Countries: {campaign.targetCountries.join(', ')}</span><span>Language: {campaign.language || 'Not specified'}</span><span>Submitted: {campaign.submittedAt ? new Date(campaign.submittedAt).toLocaleString() : '—'}</span></div>
          <a href={campaign.destinationUrl} target="_blank" rel="noreferrer noopener">Open YouTube destination <ExternalLink size={13}/></a>
          <div className="promotion-review-actions"><button className="primary-button" type="button" disabled={!!busy || reviewReason.trim().length < 5} onClick={() => void decide(campaign, 'approve')}>Approve</button><button className="outline-button" type="button" disabled={!!busy || reviewReason.trim().length < 5} onClick={() => void decide(campaign, 'reject')}>Reject</button></div>
        </article>)}
        {nextCursor && <button className="outline-button admin-load-more" type="button" disabled={!!busy} onClick={() => void loadMore()}>{busy === 'more' ? 'Loading…' : 'Load more submissions'}</button>}
      </div>
    </>}
    {!isCreator && !isModerator && <div className="panel rewards-state">Your account role cannot create or moderate promotion campaigns.</div>}
  </section>
}
