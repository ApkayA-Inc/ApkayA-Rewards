import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Activity, ArrowDownLeft, ArrowUpRight, Award, Bell, BookOpen, ChevronDown,
  ChevronRight, CircleHelp, Coins, Compass, Cpu, CreditCard, Crown, Gem,
  Gift, Globe2, Home, LayoutDashboard, Menu, MoreHorizontal, Pickaxe,
  Play, Plus, Search, Settings, ShieldCheck, Sparkles, Swords, Wallet,
  X, Zap, LogOut
} from 'lucide-react'
import './styles.css'

type Tab = 'Overview' | 'Rewards' | 'Wallet' | 'Mining' | 'Game Hub' | 'Marketplace' | 'Paper Trading' | 'Admin'

const nav: { label: Tab; icon: React.ElementType }[] = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Rewards', icon: Gift },
  { label: 'Wallet', icon: Wallet },
  { label: 'Mining', icon: Pickaxe },
  { label: 'Game Hub', icon: Swords },
  { label: 'Marketplace', icon: Gem },
  { label: 'Paper Trading', icon: Activity },
  { label: 'Admin', icon: ShieldCheck },
]

const assets = [
  { ticker: 'BTC', name: 'Bitcoin', amount: '0.012450', value: '$842.16', color: 'orange', mark: '₿' },
  { ticker: 'ETH', name: 'Ethereum', amount: '0.248300', value: '$681.20', color: 'blue', mark: '◆' },
  { ticker: 'USDT', name: 'Tether USD', amount: '120.0000', value: '$120.00', color: 'green', mark: '₮' },
]

const characters = [
  { name: 'Aurelia', role: 'Celestial Vanguard', stars: 5, type: 'gold', art: '✦', level: 'Lv. 80' },
  { name: 'Frost Warden', role: 'Glacier Guardian', stars: 4, type: 'ice', art: '❄', level: 'Lv. 72' },
  { name: 'Kael', role: 'Shadowblade', stars: 4, type: 'violet', art: '⚔', level: 'Lv. 65' },
  { name: 'Seraphine', role: 'Astral Oracle', stars: 5, type: 'pink', art: '✧', level: 'Lv. 80' },
]

type PublicUser = { id: string; email: string; displayName: string; role: string; status: string }
type AuthSession = { accessToken: string; tokenType: string; expiresIn: string; user: PublicUser }
type RewardMission = { id: string; slug: string; title: string; description: string | null; cadence: string; trigger: string; targetCount: number; rewardAmount: string; periodKey: string; progress: number; completedAt: string | null; claimedAt: string | null; canClaim: boolean }
type RewardsOverview = { economy: 'NON_REDEEMABLE_POINTS'; pointsBalance: string; missions: RewardMission[]; recentEntries: { id: string; type: string; amount: string; balanceAfter: string; description: string; createdAt: string }[] }
type AdminMission = { id: string; slug: string; title: string; description: string | null; status: string; cadence: string; trigger: string; targetCount: number; rewardAmount: string; startsAt: string | null; endsAt: string | null }
type AdminAuditEntry = { id: string; actor: { displayName: string; email: string }; action: string; entityType: string; entityId: string; reason: string; createdAt: string }
type PaperInstrument = { id: string; symbol: string; name: string; priceUsd: string; priceMicros: string; quantityDecimals: number; quoteSource: string; quoteAsOf: string }
type PaperPosition = { symbol: string; name: string; quantity: string; averageEntryPriceUsd: string; marketPriceUsd: string; marketValueUsd: string; unrealizedPnlUsd: string }
type PaperOrder = { id: string; symbol: string; side: string; quantity: string; quotePriceUsd: string; executionPriceUsd: string; notionalUsd: string; feeUsd: string; realizedPnlUsd: string; quoteSource: string; quoteAsOf: string; createdAt: string }
type PaperPortfolio = { accountType: string; isRealMoney: false; cashBalanceUsd: string; positionsValueUsd: string; equityUsd: string; positions: PaperPosition[]; recentOrders: PaperOrder[] }
type PaperMarket = { marketData: string; isSynthetic: true; asOf: string; instruments: PaperInstrument[] }

function App() {
  const [session, setSession] = useState<AuthSession | null>(null)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authName, setAuthName] = useState('')
  const [authError, setAuthError] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [rewards, setRewards] = useState<RewardsOverview | null>(null)
  const [rewardsLoading, setRewardsLoading] = useState(false)
  const [rewardsError, setRewardsError] = useState('')
  const [rewardActionBusy, setRewardActionBusy] = useState(false)
  const [adminMissions, setAdminMissions] = useState<AdminMission[]>([])
  const [adminAudit, setAdminAudit] = useState<AdminAuditEntry[]>([])
  const [adminLoading, setAdminLoading] = useState(false)
  const [adminBusy, setAdminBusy] = useState(false)
  const [adminError, setAdminError] = useState('')
  const [adminSlug, setAdminSlug] = useState('')
  const [adminTitle, setAdminTitle] = useState('')
  const [adminDescription, setAdminDescription] = useState('')
  const [adminReward, setAdminReward] = useState('10')
  const [adminReason, setAdminReason] = useState('')
  const [paperMarket, setPaperMarket] = useState<PaperMarket | null>(null)
  const [paperPortfolio, setPaperPortfolio] = useState<PaperPortfolio | null>(null)
  const [paperInstrumentId, setPaperInstrumentId] = useState('')
  const [paperSide, setPaperSide] = useState<'BUY' | 'SELL'>('BUY')
  const [paperQuantity, setPaperQuantity] = useState('0.001')
  const [paperLoading, setPaperLoading] = useState(false)
  const [paperBusy, setPaperBusy] = useState(false)
  const [paperError, setPaperError] = useState('')
  const [paperNotice, setPaperNotice] = useState('')
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1'
  const [tab, setTab] = useState<Tab>('Overview')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const choose = (next: Tab) => { setTab(next); setMobileOpen(false) }
  const loadRewards = async () => {
    if (!session) return
    setRewardsLoading(true); setRewardsError('')
    try {
      const response = await fetch(apiBase + '/rewards/me', { headers: { Authorization: 'Bearer ' + session.accessToken } })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to load rewards.')
      setRewards(data as RewardsOverview)
    } catch (error) { setRewardsError(error instanceof Error ? error.message : 'Unable to load rewards.') }
    finally { setRewardsLoading(false) }
  }
  useEffect(() => { if (session) void loadRewards() }, [tab, session])
  const loadAdmin = async () => {
    if (!session || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) return
    setAdminLoading(true); setAdminError('')
    try {
      const headers = { Authorization: 'Bearer ' + session.accessToken }
      const [missionsResponse, auditResponse] = await Promise.all([
        fetch(apiBase + '/admin/missions', { headers }),
        fetch(apiBase + '/admin/audit?limit=20', { headers }),
      ])
      const [missionsData, auditData] = await Promise.all([missionsResponse.json(), auditResponse.json()])
      if (!missionsResponse.ok) throw new Error(missionsData.message || 'Unable to load mission configuration.')
      if (!auditResponse.ok) throw new Error(auditData.message || 'Unable to load admin audit history.')
      setAdminMissions(missionsData as AdminMission[]); setAdminAudit(auditData.items as AdminAuditEntry[])
    } catch (error) { setAdminError(error instanceof Error ? error.message : 'Unable to load admin data.') }
    finally { setAdminLoading(false) }
  }
  useEffect(() => { if (tab === 'Admin') void loadAdmin() }, [tab, session])
  const loadPaperTrading = async () => {
    if (!session) return
    setPaperLoading(true); setPaperError('')
    try {
      const headers = { Authorization: 'Bearer ' + session.accessToken }
      const [marketResponse, portfolioResponse] = await Promise.all([
        fetch(apiBase + '/paper-trading/market', { headers }),
        fetch(apiBase + '/paper-trading/me', { headers }),
      ])
      const [marketData, portfolioData] = await Promise.all([marketResponse.json(), portfolioResponse.json()])
      if (!marketResponse.ok) throw new Error(marketData.message || 'Unable to load synthetic market data.')
      if (!portfolioResponse.ok) throw new Error(portfolioData.message || 'Unable to load paper portfolio.')
      setPaperMarket(marketData as PaperMarket); setPaperPortfolio(portfolioData as PaperPortfolio)
      setPaperInstrumentId(current => current || marketData.instruments?.[0]?.id || '')
    } catch (error) { setPaperError(error instanceof Error ? error.message : 'Unable to load paper trading.') }
    finally { setPaperLoading(false) }
  }
  useEffect(() => { if (tab === 'Paper Trading' && session) void loadPaperTrading() }, [tab, session])
  const submitPaperOrder = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); if (!session) return
    setPaperBusy(true); setPaperError(''); setPaperNotice('')
    try {
      const response = await fetch(apiBase + '/paper-trading/orders', { method: 'POST', headers: { Authorization: 'Bearer ' + session.accessToken, 'Content-Type': 'application/json' }, body: JSON.stringify({ idempotencyKey: crypto.randomUUID(), instrumentId: paperInstrumentId, side: paperSide, quantity: paperQuantity }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Paper order was rejected.')
      setPaperNotice((data.alreadyProcessed ? 'Previously processed order: ' : 'Simulated order filled: ') + data.order.side + ' ' + data.order.quantity + ' ' + data.order.symbol + ' at   const createAdminMission = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); if (!session) return
    setAdminBusy(true); setAdminError('')
    try {
      const response = await fetch(apiBase + '/admin/missions', { method: 'POST', headers: { Authorization: 'Bearer ' + session.accessToken, 'Content-Type': 'application/json' }, body: JSON.stringify({ slug: adminSlug, title: adminTitle, description: adminDescription, cadence: 'DAILY', trigger: 'DAILY_CHECK_IN', targetCount: 1, rewardAmount: adminReward, reason: adminReason }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to create mission.')
      setAdminSlug(''); setAdminTitle(''); setAdminDescription(''); setAdminReason('')
      await loadAdmin(); setNotice('Mission created and audit record saved.')
    } catch (error) { setAdminError(error instanceof Error ? error.message : 'Unable to create mission.') }
    finally { setAdminBusy(false) }
  }
  const changeMissionStatus = async (mission: AdminMission, status: 'ACTIVE' | 'PAUSED' | 'ENDED') => {
    if (!session || !adminReason.trim()) { setAdminError('Enter an operator reason before changing mission status.'); return }
    setAdminBusy(true); setAdminError('')
    try {
      const response = await fetch(apiBase + '/admin/missions/' + mission.id, { method: 'PATCH', headers: { Authorization: 'Bearer ' + session.accessToken, 'Content-Type': 'application/json' }, body: JSON.stringify({ status, reason: adminReason }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to update mission.')
      setAdminReason(''); await loadAdmin(); setNotice('Mission status updated and audited.')
    } catch (error) { setAdminError(error instanceof Error ? error.message : 'Unable to update mission.') }
    finally { setAdminBusy(false) }
  }
  const runRewardAction = async (action: 'check-in' | 'claim', missionId?: string) => {
    if (!session) return
    setRewardActionBusy(true); setRewardsError('')
    try {
      const endpoint = action === 'check-in' ? '/rewards/check-in' : '/rewards/missions/' + missionId + '/claim'
      const response = await fetch(apiBase + endpoint, { method: 'POST', headers: { Authorization: 'Bearer ' + session.accessToken, 'Content-Type': 'application/json' } })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Reward action failed.')
      setNotice(data.message || (data.alreadyClaimed ? 'This reward was already claimed.' : 'Reward action completed.'))
      await loadRewards()
    } catch (error) { setRewardsError(error instanceof Error ? error.message : 'Reward action failed.') }
    finally { setRewardActionBusy(false) }
  }
  const demoAction = (label: string) => setNotice(`${label} is a preview action. Connect approved services before enabling real transactions.`)
  const submitAuth = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setAuthBusy(true); setAuthError('')
    try {
      const endpoint = authMode === 'register' ? 'register' : 'login'
      const payload = authMode === 'register' ? { email: authEmail, password: authPassword, displayName: authName } : { email: authEmail, password: authPassword }
      const response = await fetch(apiBase + '/auth/' + endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      const data = await response.json()
      if (!response.ok) throw new Error(Array.isArray(data.message) ? data.message.join(' ') : data.message || 'Unable to authenticate.')
      setSession(data as AuthSession); setAuthPassword('')
    } catch (error) { setAuthError(error instanceof Error ? error.message : 'Unable to reach the API. Check that the backend is running.') }
    finally { setAuthBusy(false) }
  }

  if (!session) return <div className="auth-screen"><div className="auth-card">
    <div className="auth-brand"><div className="brand-mark"><span>A</span><i /></div><div><div className="brand-name">APKAYA</div><div className="brand-tag">PLAY • EARN • ENHANCE • WIN</div></div></div>
    <div className="auth-eyebrow">YOUR UNIVERSE, CONNECTED</div>
    <h1>{authMode === 'login' ? 'Welcome back.' : 'Create your account.'}</h1>
    <p className="auth-intro">{authMode === 'login' ? 'Sign in to continue to your ApkayA Rewards workspace.' : 'Start your ApkayA Rewards journey with a new account.'}</p>
    <form className="auth-form" onSubmit={submitAuth}>
      {authMode === 'register' && <label>Display name<input value={authName} onChange={e => setAuthName(e.target.value)} minLength={2} maxLength={60} required autoComplete="name" placeholder="Your display name" /></label>}
      <label>Email address<input type="email" value={authEmail} onChange={e => setAuthEmail(e.target.value)} maxLength={254} required autoComplete="email" placeholder="you@example.com" /></label>
      <label>Password<input type="password" value={authPassword} onChange={e => setAuthPassword(e.target.value)} minLength={authMode === 'register' ? 12 : 1} maxLength={128} required autoComplete={authMode === 'register' ? 'new-password' : 'current-password'} placeholder={authMode === 'register' ? 'At least 12 characters' : 'Your password'} /></label>
      {authError && <div className="auth-error" role="alert">{authError}</div>}
      <button className="primary-button auth-submit" type="submit" disabled={authBusy}>{authBusy ? 'Please wait…' : authMode === 'login' ? 'Sign in' : 'Create account'} <ChevronRight size={16}/></button>
    </form>
    <div className="auth-switch">{authMode === 'login' ? 'New to ApkayA?' : 'Already have an account?'} <button onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError('') }}>{authMode === 'login' ? 'Create an account' : 'Sign in'}</button></div>
    <div className="auth-foot"><ShieldCheck size={14}/> Development authentication · No financial services are enabled</div>
  </div></div>

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="brand-lockup">
        <div className="brand-mark"><span>A</span><i /></div>
        <div><div className="brand-name">APKAYA</div><div className="brand-tag">PLAY • EARN • ENHANCE • WIN</div></div>
        <button className="icon-button close-menu" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18}/></button>
      </div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="side-nav">{nav.filter(item => item.label !== 'Admin' || ['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)).map(item => { const Icon = item.icon; return <button key={item.label} className={`nav-item ${tab === item.label ? 'active' : ''}`} onClick={() => choose(item.label)}><Icon size={18}/><span>{item.label}</span>{item.label === 'Rewards' && <b className="nav-dot"/>}</button> })}</nav>
      <div className="sidebar-divider"/>
      <div className="workspace-label">YOUR WORLD</div>
      <button className="nav-item" onClick={() => demoAction('Quests')}><Compass size={18}/><span>Quests & Events</span></button>
      <button className="nav-item" onClick={() => demoAction('Guild')}><Crown size={18}/><span>Guild</span></button>
      <button className="nav-item" onClick={() => demoAction('Arena')}><Swords size={18}/><span>PvP Arena</span><span className="side-pill">NEW</span></button>
      <div className="sidebar-spacer"/>
      <div className="sidebar-promo"><div className="promo-orb"><Sparkles size={20}/></div><strong>Your next adventure awaits</strong><p>Complete missions and grow your collection.</p><button onClick={() => choose('Game Hub')}>Explore Game Hub <ChevronRight size={14}/></button></div>
      <button className="nav-item muted" onClick={() => demoAction('Settings')}><Settings size={18}/><span>Settings</span></button>
      <div className="profile-mini"><div className="avatar">AM</div><div className="profile-copy"><strong>{session.user.displayName}</strong><span>{session.user.email}</span></div><button className="icon-button profile-logout" title="Sign out" aria-label="Sign out" onClick={() => { setSession(null); setRewards(null); setTab("Overview") }}><LogOut size={16}/></button></div>
    </aside>

    <main className="main-area">
      <header className="topbar">
        <div className="topbar-left"><button className="icon-button menu-toggle" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20}/></button><div className="breadcrumb">Workspace <ChevronRight size={14}/> <strong>{tab}</strong></div></div>
        <div className="topbar-actions"><div className="search-box"><Search size={16}/><span>Search anything...</span><kbd>⌘ K</kbd></div><button className="icon-button" aria-label="Help" onClick={() => demoAction('Help center')}><CircleHelp size={19}/></button><button className="icon-button notification" aria-label="Notifications" onClick={() => demoAction('Notifications')}><Bell size={19}/><i/></button><div className="top-avatar">{session.user.displayName.slice(0,2).toUpperCase()}</div></div>
      </header>
      <div className="content-wrap">
        <div className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> YOUR UNIVERSE, CONNECTED</div><h1>{tab === 'Overview' ? 'Welcome back, Explorer' : tab}</h1><p>{tab === 'Overview' ? 'Your rewards, assets and adventures — all in one place.' : `Explore your ${tab.toLowerCase()} experience.`}</p></div><button className="date-chip" onClick={() => demoAction('Activity calendar')}><Activity size={15}/> Activity overview <ChevronDown size={14}/></button></div>
        {notice && <div className="notice"><ShieldCheck size={17}/><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Dismiss"><X size={16}/></button></div>}
        {tab === 'Overview' ? <>
          <section className="hero-banner">
            <div className="hero-glow glow-one"/><div className="hero-glow glow-two"/>
            <div className="hero-copy"><div className="hero-kicker"><Sparkles size={13}/> THE APKAYA ECOSYSTEM</div><h2>One world.<br/><em>Endless possibilities.</em></h2><p>Discover rewards, build your collection and embark on a new kind of digital adventure.</p><div className="hero-actions"><button className="primary-button" onClick={() => choose('Game Hub')}>Enter Game Hub <ChevronRight size={16}/></button><button className="text-button" onClick={() => choose('Rewards')}>Explore rewards <ArrowUpRight size={15}/></button></div></div>
            <div className="hero-art" aria-label="Abstract celestial fantasy illustration"><div className="planet planet-back"/><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="hero-crystal"><span>✦</span></div><div className="spark spark-a">✧</div><div className="spark spark-b">✦</div><div className="spark spark-c">✧</div><div className="hero-art-caption"><span>SEASON 01</span><strong>Rise of the Astrals</strong></div></div>
            <div className="hero-index">01 <span/> 03</div>
          </section>

          <section className="stats-grid">
            <div className="stat-card"><div className="stat-top"><span>REWARD POINTS</span><div className="stat-icon gold-bg"><Coins size={17}/></div></div><div className="stat-value">{rewards ? BigInt(rewards.pointsBalance).toLocaleString() : '—'} <small>POINTS</small></div><div className="stat-foot"><span className="trend">Live balance</span><span>from rewards API</span></div><div className="stat-line gold-line"/></div>
            <div className="stat-card"><div className="stat-top"><span>ACTIVE MISSIONS</span><div className="stat-icon green-bg"><Award size={17}/></div></div><div className="stat-value">{rewards ? rewards.missions.length : '—'} <small>available</small></div><div className="stat-foot"><span className="trend">Live configuration</span><span>from rewards API</span></div><div className="stat-line green-line"/></div>
            <div className="stat-card"><div className="stat-top"><span>COLLECTION POWER</span><div className="stat-icon violet-bg"><Zap size={17}/></div></div><div className="stat-value">— <small>not connected</small></div><div className="stat-foot"><span className="streak">Preview only</span><span>game service pending</span></div><div className="stat-line violet-line"/></div>
            <div className="stat-card"><div className="stat-top"><span>STREAK</span><div className="stat-icon blue-bg"><Sparkles size={17}/></div></div><div className="stat-value">— <small>not connected</small></div><div className="stat-foot"><span className="streak">Coming later</span><span>check-in streak tracking</span></div><div className="stat-line blue-line"/></div>
          </section>

          <section className="dashboard-grid">
            <div className="panel wallet-panel"><div className="panel-heading"><div><div className="panel-kicker">YOUR ASSETS</div><h3>Multi-currency wallet</h3></div><button className="subtle-button" onClick={() => choose('Wallet')}>View wallet <ChevronRight size={14}/></button></div><div className="wallet-total"><span>Portfolio preview</span><strong>$1,643.36</strong><small>Illustrative sample value · not a live balance</small></div><div className="asset-list">{assets.map(a => <div className="asset-row" key={a.ticker}><div className={`coin-icon ${a.color}`}>{a.mark}</div><div className="asset-name"><strong>{a.ticker}</strong><span>{a.name}</span></div><div className="asset-amount"><strong>{a.amount}</strong><span>{a.value}</span></div></div>)}</div><div className="wallet-actions"><button onClick={() => demoAction('Deposit')}><ArrowDownLeft size={15}/> Deposit</button><button onClick={() => demoAction('Withdraw')}><ArrowUpRight size={15}/> Withdraw</button><button onClick={() => demoAction('Add asset')}><Plus size={15}/> Add asset</button></div></div>
            <div className="panel mining-panel"><div className="panel-heading"><div><div className="panel-kicker">MINING STUDIO</div><h3>Mining overview</h3></div><span className="status-tag"><i/> Preview</span></div><div className="mining-visual"><div className="mine-ring ring-one"/><div className="mine-ring ring-two"/><div className="mine-core"><Cpu size={34}/><span>HASH</span></div><div className="mine-particle p-one"/><div className="mine-particle p-two"/><div className="mine-particle p-three"/></div><div className="mining-metrics"><div><span>ACTIVE CONTRACTS</span><strong>02</strong></div><div><span>HASHRATE</span><strong>850 <small>TH/s*</small></strong></div></div><div className="mining-disclaimer">*Illustrative UI data only. No live mining contract or payout is connected.</div><button className="outline-button full" onClick={() => choose('Mining')}>Open mining studio <ChevronRight size={15}/></button></div>
          </section>

          <section className="lower-grid"><div className="panel game-panel"><div className="panel-heading"><div><div className="panel-kicker">YOUR COLLECTION</div><h3>Featured characters</h3></div><button className="subtle-button" onClick={() => choose('Game Hub')}>View collection <ChevronRight size={14}/></button></div><div className="character-grid">{characters.map(c => <div className={`character-card ${c.type}`} key={c.name}><div className="character-art"><span>{c.art}</span><small>{c.level}</small></div><div className="character-info"><strong>{c.name}</strong><span>{c.role}</span><div className="stars">{'★'.repeat(c.stars)}<i>{'★'.repeat(5-c.stars)}</i></div></div></div>)}</div></div><div className="panel mission-panel">
  <div className="panel-heading"><div><div className="panel-kicker">REWARDS API</div><h3>Available missions</h3></div><button className="icon-button" onClick={() => choose('Rewards')}><MoreHorizontal size={18}/></button></div>
  {!rewards?.missions.length && <p className="rewards-empty">Sign in and load active missions to see your objectives.</p>}
  {rewards?.missions.slice(0,3).map(mission => <div className="mission-item" key={mission.id}><div className="mission-icon"><Gift size={17}/></div><div className="mission-copy"><strong>{mission.title}</strong><span>{mission.progress}/{mission.targetCount} · {mission.cadence.toLowerCase()}</span><div className="progress"><i style={{width:Math.min(100,Math.round(mission.progress / mission.targetCount * 100)) + "%"}}/></div></div><b>+{BigInt(mission.rewardAmount).toLocaleString()}</b></div>)}
  <button className="outline-button full" onClick={() => choose('Rewards')}>Go to rewards hub <ChevronRight size={15}/></button>
</div></section>
        </> : tab === 'Rewards' ? <section className="rewards-page">
          <div className="rewards-summary panel"><div><div className="panel-kicker">NON-REDEEMABLE REWARD ECONOMY</div><h2>{rewards ? BigInt(rewards.pointsBalance).toLocaleString() : '—'} <small>POINTS</small></h2><p>These are in-platform loyalty points, not cash, crypto, or withdrawable value.</p></div><div className="rewards-summary-icon"><Gift size={30}/></div></div>
          {rewardsError && <div className="auth-error" role="alert">{rewardsError}</div>}
          {rewardsLoading && <div className="panel rewards-state">Loading your rewards securely…</div>}
          {!rewardsLoading && !rewardsError && !rewards && <div className="panel rewards-state">Your rewards could not be loaded. Try again.</div>}
          {!rewardsLoading && rewards && <div className="rewards-layout">
            <div className="panel rewards-missions"><div className="panel-heading"><div><div className="panel-kicker">EARN POINTS</div><h3>Available missions</h3></div><button className="subtle-button" onClick={() => void loadRewards()}>Refresh <Activity size={14}/></button></div>
              {rewards.missions.length === 0 && <p className="rewards-empty">There are no active missions right now.</p>}
              {rewards.missions.map(mission => <article className="reward-mission-card" key={mission.id}>
                <div className="reward-mission-icon"><Award size={20}/></div><div className="reward-mission-copy"><strong>{mission.title}</strong><p>{mission.description || 'Complete this mission to earn points.'}</p><span>{mission.cadence === 'DAILY' ? 'Resets daily · UTC' : mission.cadence}</span></div>
                <div className="reward-mission-action"><b>+{BigInt(mission.rewardAmount).toLocaleString()}</b>
                  {mission.canClaim ? <button className="primary-button" disabled={rewardActionBusy} onClick={() => void runRewardAction('claim', mission.id)}>Claim</button>
                    : mission.claimedAt ? <span className="claimed-label"><ShieldCheck size={13}/> Claimed</span>
                    : mission.trigger === 'DAILY_CHECK_IN' ? <button className="outline-button" disabled={rewardActionBusy || Boolean(mission.completedAt)} onClick={() => void runRewardAction('check-in')}>{mission.completedAt ? 'Completed' : 'Check in'}</button>
                    : <span className="claimed-label">Awaiting activity</span>}
                </div>
              </article>)}
            </div>
            <div className="panel rewards-history"><div className="panel-kicker">ACCOUNT ACTIVITY</div><h3>Reward history</h3>
              {rewards.recentEntries.length === 0 && <p className="rewards-empty">Your claimed rewards will appear here.</p>}
              {rewards.recentEntries.map(entry => <div className="reward-history-row" key={entry.id}><div><strong>{entry.description}</strong><span>{new Date(entry.createdAt).toLocaleString()}</span></div><b>+{BigInt(entry.amount).toLocaleString()}</b></div>)}
            </div>
          </div>}
        </section> : tab === 'Paper Trading' ? <section className="paper-page">
          <div className="rewards-summary panel"><div><div className="panel-kicker">SIMULATION ENVIRONMENT</div><h2>Paper trading</h2><p>Virtual USD only. No exchange account, customer funds, deposits or withdrawals are connected.</p></div><div className="rewards-summary-icon"><Activity size={30}/></div></div>
          <div className="paper-warning"><ShieldCheck size={16}/><span>All displayed prices are synthetic demonstration data, not live market quotes. Trading results have no real monetary value.</span></div>
          {paperError && <div className="auth-error" role="alert">{paperError}</div>}
          {paperNotice && <div className="notice"><ShieldCheck size={16}/><span>{paperNotice}</span><button onClick={() => setPaperNotice('')} aria-label="Dismiss"><X size={15}/></button></div>}
          {paperLoading && <div className="panel rewards-state">Loading simulated portfolio…</div>}
          {!paperLoading && paperPortfolio && <div className="paper-stats">
            <div className="stat-card"><div className="stat-top"><span>SIMULATED CASH</span><div className="stat-icon green-bg"><Wallet size={17}/></div></div><div className="stat-value><span>$</span>{paperPortfolio.cashBalanceUsd}</div><div className="stat-foot"><span>USD virtual balance</span><span>Not withdrawable</span></div></div>
            <div className="stat-card"><div className="stat-top"><span>POSITION VALUE</span><div className="stat-icon blue-bg"><Coins size={17}/></div></div><div className="stat-value><span>$</span>{paperPortfolio.positionsValueUsd}</div><div className="stat-foot"><span>At synthetic reference prices</span></div></div>
            <div className="stat-card"><div className="stat-top"><span>SIMULATED EQUITY</span><div className="stat-icon gold-bg"><Activity size={17}/></div></div><div className="stat-value><span>$</span>{paperPortfolio.equityUsd}</div><div className="stat-foot"><span>Cash + positions</span></div></div>
          </div>}
          <div className="paper-layout">
            <div className="panel paper-order-panel"><div className="panel-kicker">PLACE A SIMULATED ORDER</div><h3>Market order</h3><form className="paper-order-form" onSubmit={submitPaperOrder}>
              <label>Side<select value={paperSide} onChange={e => setPaperSide(e.target.value as 'BUY' | 'SELL')}><option value="BUY">Buy</option><option value="SELL">Sell</option></select></label>
              <label>Instrument<select value={paperInstrumentId} onChange={e => setPaperInstrumentId(e.target.value)} required>{paperMarket?.instruments.map(instrument => <option value={instrument.id} key={instrument.id}>{instrument.symbol}</option>)}</select></label>
              <label>Quantity<input value={paperQuantity} onChange={e => setPaperQuantity(e.target.value)} inputMode="decimal" pattern="(?:0|[1-9][0-9]*)(?:\.[0-9]{1,8})?" required /></label>
              <button className="primary-button" type="submit" disabled={paperBusy || !paperInstrumentId}>{paperBusy ? 'Processing…' : 'Place paper order'} <ChevronRight size={15}/></button>
            </form>
            <p className="paper-order-limits">Market orders only · 10 bps fee · 10 bps spread · 5 bps slippage · $1,000 max order · 20 orders per UTC day · No leverage or short selling.</p>
            </div>
            <div className="panel paper-market-panel"><div className="panel-heading"><div><div className="panel-kicker">SYNTHETIC INSTRUMENTS</div><h3>Demo market</h3></div><button className="subtle-button" onClick={() => void loadPaperTrading()}>Refresh <Activity size={14}/></button></div>
              {paperMarket?.instruments.map(instrument => <div className="paper-market-row" key={instrument.id}><div><strong>{instrument.symbol}</strong><span>{instrument.name}</span></div><b>$ {instrument.priceUsd}</b></div>)}
              <p className="paper-order-limits">Quote mode: {paperMarket?.marketData || '—'} · Generated at {paperMarket ? new Date(paperMarket.asOf).toLocaleTimeString() : '—'}</p>
            </div>
          </div>
          {paperPortfolio && <div className="paper-layout">
            <div className="panel paper-market-panel"><div className="panel-kicker">OPEN POSITIONS</div><h3>Your simulated holdings</h3>
              {paperPortfolio.positions.length === 0 && <p className="rewards-empty">No open positions yet. Place a simulated buy order to begin.</p>}
              {paperPortfolio.positions.map(position => <div className="paper-position-row" key={position.symbol}><div><strong>{position.symbol}</strong><span>{position.quantity} units · avg $</span>{position.averageEntryPriceUsd}</div><div><b>$</b>{position.marketValueUsd}<span className={position.unrealizedPnlUsd.startsWith('-') ? 'negative-value' : 'positive-value'}>{position.unrealizedPnlUsd} USD unrealized</span></div></div>)}
            </div>
            <div className="panel paper-market-panel"><div className="panel-kicker">ORDER HISTORY</div><h3>Recent simulated fills</h3>
              {paperPortfolio.recentOrders.length === 0 && <p className="rewards-empty">Your paper orders will appear here.</p>}
              {paperPortfolio.recentOrders.map(order => <div className="paper-order-row" key={order.id}><div><strong className={order.side === 'BUY' ? 'positive-value' : 'negative-value'}>{order.side} {order.symbol}</strong><span>{order.quantity} · {new Date(order.createdAt).toLocaleString()}</span></div><div><b>$</b>{order.notionalUsd}<span>Exec $ {order.executionPriceUsd} · fee $ {order.feeUsd}</span></div></div>)}
            </div>
          </div>}
        </section> : tab === 'Admin' ? <section className="admin-page">
          <div className="rewards-summary panel"><div><div className="panel-kicker">ADMIN CONTROL PLANE</div><h2>Mission management</h2><p>Changes are role-protected and written to the immutable audit log.</p></div><div className="rewards-summary-icon"><ShieldCheck size={30}/></div></div>
          {adminError && <div className="auth-error" role="alert">{adminError}</div>}
          <div className="panel admin-create"><div className="panel-kicker">NEW MISSION</div><h3>Create daily check-in mission</h3><p className="admin-note">Only the verified daily check-in trigger is enabled. Additional triggers remain disabled until their trusted event verifiers are implemented.</p>
            <form className="admin-mission-form" onSubmit={createAdminMission}>
              <label>Mission slug<input value={adminSlug} onChange={e => setAdminSlug(e.target.value)} pattern="[a-z0-9]+(-[a-z0-9]+)*" minLength={2} maxLength={80} required placeholder="daily-check-in-bonus" /></label>
              <label>Mission title<input value={adminTitle} onChange={e => setAdminTitle(e.target.value)} minLength={2} maxLength={120} required placeholder="Daily check-in bonus" /></label>
              <label>Description<input value={adminDescription} onChange={e => setAdminDescription(e.target.value)} maxLength={500} placeholder="What the user needs to do" /></label>
              <label>Points reward<input type="number" inputMode="numeric" min="1" step="1" value={adminReward} onChange={e => setAdminReward(e.target.value)} required /></label>
              <label className="admin-reason">Operator reason<input value={adminReason} onChange={e => setAdminReason(e.target.value)} minLength={5} maxLength={500} required placeholder="Why is this mission being created?" /></label>
              <button className="primary-button" type="submit" disabled={adminBusy}>Create mission <ChevronRight size={15}/></button>
            </form>
          </div>
          <div className="panel admin-mission-list"><div className="panel-heading"><div><div className="panel-kicker">CONFIGURATION</div><h3>Mission catalogue</h3></div><button className="subtle-button" onClick={() => void loadAdmin()}>Refresh <Activity size={14}/></button></div>
            {adminLoading && <p className="rewards-empty">Loading administrator data…</p>}
            {!adminLoading && adminMissions.length === 0 && <p className="rewards-empty">No missions configured.</p>}
            {adminMissions.map(mission => <div className="admin-mission-row" key={mission.id}><div><strong>{mission.title}</strong><span>{mission.slug} · {mission.cadence} · {mission.trigger}</span><small>{mission.rewardAmount} points · {mission.targetCount} action</small></div><div className="admin-mission-controls"><span className={'admin-status ' + mission.status.toLowerCase()}>{mission.status}</span>{mission.status === 'ACTIVE' ? <button className="outline-button" disabled={adminBusy} onClick={() => void changeMissionStatus(mission, 'PAUSED')}>Pause</button> : <button className="outline-button" disabled={adminBusy} onClick={() => void changeMissionStatus(mission, 'ACTIVE')}>Activate</button>}<button className="text-button" disabled={adminBusy || mission.status === 'ENDED'} onClick={() => void changeMissionStatus(mission, 'ENDED')}>End</button></div></div>)}
          </div>
          <div className="panel admin-audit"><div className="panel-kicker">IMMUTABLE HISTORY</div><h3>Recent administrator actions</h3>
            {adminAudit.length === 0 && <p className="rewards-empty">Admin changes will appear here.</p>}
            {adminAudit.map(entry => <div className="reward-history-row" key={entry.id}><div><strong>{entry.action} · {entry.entityType}</strong><span>{entry.actor.displayName} · {entry.reason} · {new Date(entry.createdAt).toLocaleString()}</span></div></div>)}
          </div>
        </section> : <section className="tab-placeholder panel"><div className="placeholder-icon">{tab === 'Wallet' ? <Wallet/> : tab === 'Mining' ? <Pickaxe/> : tab === 'Game Hub' ? <Swords/> : tab === 'Rewards' ? <Gift/> : <Gem/>}</div><div className="panel-kicker">APKAYA {tab.toUpperCase()}</div><h2>{tab} experience</h2><p>This area is part of the product prototype. Connect approved services and complete the required security, legal and operational reviews before enabling live features.</p><div className="placeholder-cards"><div><ShieldCheck/><strong>Secure by design</strong><span>Server-authoritative actions and audited changes.</span></div><div><Settings/><strong>Admin configurable</strong><span>Country, provider and feature availability.</span></div><div><Globe2/><strong>Built to expand</strong><span>Multi-region and multi-currency ready architecture.</span></div></div><button className="primary-button" onClick={() => choose('Overview')}>Back to overview <ChevronRight size={16}/></button></section>}
        <footer className="footer"><span>© 2026 APKAYA. All rights reserved.</span><span>Preview environment · No real assets, mining or payouts connected.</span><span><ShieldCheck size={13}/> Built with security in mind</span></footer>
      </div>
    </main>
  </div>
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>) + data.order.executionPriceUsd + '. Fee:   const createAdminMission = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); if (!session) return
    setAdminBusy(true); setAdminError('')
    try {
      const response = await fetch(apiBase + '/admin/missions', { method: 'POST', headers: { Authorization: 'Bearer ' + session.accessToken, 'Content-Type': 'application/json' }, body: JSON.stringify({ slug: adminSlug, title: adminTitle, description: adminDescription, cadence: 'DAILY', trigger: 'DAILY_CHECK_IN', targetCount: 1, rewardAmount: adminReward, reason: adminReason }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to create mission.')
      setAdminSlug(''); setAdminTitle(''); setAdminDescription(''); setAdminReason('')
      await loadAdmin(); setNotice('Mission created and audit record saved.')
    } catch (error) { setAdminError(error instanceof Error ? error.message : 'Unable to create mission.') }
    finally { setAdminBusy(false) }
  }
  const changeMissionStatus = async (mission: AdminMission, status: 'ACTIVE' | 'PAUSED' | 'ENDED') => {
    if (!session || !adminReason.trim()) { setAdminError('Enter an operator reason before changing mission status.'); return }
    setAdminBusy(true); setAdminError('')
    try {
      const response = await fetch(apiBase + '/admin/missions/' + mission.id, { method: 'PATCH', headers: { Authorization: 'Bearer ' + session.accessToken, 'Content-Type': 'application/json' }, body: JSON.stringify({ status, reason: adminReason }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to update mission.')
      setAdminReason(''); await loadAdmin(); setNotice('Mission status updated and audited.')
    } catch (error) { setAdminError(error instanceof Error ? error.message : 'Unable to update mission.') }
    finally { setAdminBusy(false) }
  }
  const runRewardAction = async (action: 'check-in' | 'claim', missionId?: string) => {
    if (!session) return
    setRewardActionBusy(true); setRewardsError('')
    try {
      const endpoint = action === 'check-in' ? '/rewards/check-in' : '/rewards/missions/' + missionId + '/claim'
      const response = await fetch(apiBase + endpoint, { method: 'POST', headers: { Authorization: 'Bearer ' + session.accessToken, 'Content-Type': 'application/json' } })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Reward action failed.')
      setNotice(data.message || (data.alreadyClaimed ? 'This reward was already claimed.' : 'Reward action completed.'))
      await loadRewards()
    } catch (error) { setRewardsError(error instanceof Error ? error.message : 'Reward action failed.') }
    finally { setRewardActionBusy(false) }
  }
  const demoAction = (label: string) => setNotice(`${label} is a preview action. Connect approved services before enabling real transactions.`)
  const submitAuth = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setAuthBusy(true); setAuthError('')
    try {
      const endpoint = authMode === 'register' ? 'register' : 'login'
      const payload = authMode === 'register' ? { email: authEmail, password: authPassword, displayName: authName } : { email: authEmail, password: authPassword }
      const response = await fetch(apiBase + '/auth/' + endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      const data = await response.json()
      if (!response.ok) throw new Error(Array.isArray(data.message) ? data.message.join(' ') : data.message || 'Unable to authenticate.')
      setSession(data as AuthSession); setAuthPassword('')
    } catch (error) { setAuthError(error instanceof Error ? error.message : 'Unable to reach the API. Check that the backend is running.') }
    finally { setAuthBusy(false) }
  }

  if (!session) return <div className="auth-screen"><div className="auth-card">
    <div className="auth-brand"><div className="brand-mark"><span>A</span><i /></div><div><div className="brand-name">APKAYA</div><div className="brand-tag">PLAY • EARN • ENHANCE • WIN</div></div></div>
    <div className="auth-eyebrow">YOUR UNIVERSE, CONNECTED</div>
    <h1>{authMode === 'login' ? 'Welcome back.' : 'Create your account.'}</h1>
    <p className="auth-intro">{authMode === 'login' ? 'Sign in to continue to your ApkayA Rewards workspace.' : 'Start your ApkayA Rewards journey with a new account.'}</p>
    <form className="auth-form" onSubmit={submitAuth}>
      {authMode === 'register' && <label>Display name<input value={authName} onChange={e => setAuthName(e.target.value)} minLength={2} maxLength={60} required autoComplete="name" placeholder="Your display name" /></label>}
      <label>Email address<input type="email" value={authEmail} onChange={e => setAuthEmail(e.target.value)} maxLength={254} required autoComplete="email" placeholder="you@example.com" /></label>
      <label>Password<input type="password" value={authPassword} onChange={e => setAuthPassword(e.target.value)} minLength={authMode === 'register' ? 12 : 1} maxLength={128} required autoComplete={authMode === 'register' ? 'new-password' : 'current-password'} placeholder={authMode === 'register' ? 'At least 12 characters' : 'Your password'} /></label>
      {authError && <div className="auth-error" role="alert">{authError}</div>}
      <button className="primary-button auth-submit" type="submit" disabled={authBusy}>{authBusy ? 'Please wait…' : authMode === 'login' ? 'Sign in' : 'Create account'} <ChevronRight size={16}/></button>
    </form>
    <div className="auth-switch">{authMode === 'login' ? 'New to ApkayA?' : 'Already have an account?'} <button onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError('') }}>{authMode === 'login' ? 'Create an account' : 'Sign in'}</button></div>
    <div className="auth-foot"><ShieldCheck size={14}/> Development authentication · No financial services are enabled</div>
  </div></div>

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="brand-lockup">
        <div className="brand-mark"><span>A</span><i /></div>
        <div><div className="brand-name">APKAYA</div><div className="brand-tag">PLAY • EARN • ENHANCE • WIN</div></div>
        <button className="icon-button close-menu" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18}/></button>
      </div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="side-nav">{nav.filter(item => item.label !== 'Admin' || ['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)).map(item => { const Icon = item.icon; return <button key={item.label} className={`nav-item ${tab === item.label ? 'active' : ''}`} onClick={() => choose(item.label)}><Icon size={18}/><span>{item.label}</span>{item.label === 'Rewards' && <b className="nav-dot"/>}</button> })}</nav>
      <div className="sidebar-divider"/>
      <div className="workspace-label">YOUR WORLD</div>
      <button className="nav-item" onClick={() => demoAction('Quests')}><Compass size={18}/><span>Quests & Events</span></button>
      <button className="nav-item" onClick={() => demoAction('Guild')}><Crown size={18}/><span>Guild</span></button>
      <button className="nav-item" onClick={() => demoAction('Arena')}><Swords size={18}/><span>PvP Arena</span><span className="side-pill">NEW</span></button>
      <div className="sidebar-spacer"/>
      <div className="sidebar-promo"><div className="promo-orb"><Sparkles size={20}/></div><strong>Your next adventure awaits</strong><p>Complete missions and grow your collection.</p><button onClick={() => choose('Game Hub')}>Explore Game Hub <ChevronRight size={14}/></button></div>
      <button className="nav-item muted" onClick={() => demoAction('Settings')}><Settings size={18}/><span>Settings</span></button>
      <div className="profile-mini"><div className="avatar">AM</div><div className="profile-copy"><strong>{session.user.displayName}</strong><span>{session.user.email}</span></div><button className="icon-button profile-logout" title="Sign out" aria-label="Sign out" onClick={() => { setSession(null); setRewards(null); setTab("Overview") }}><LogOut size={16}/></button></div>
    </aside>

    <main className="main-area">
      <header className="topbar">
        <div className="topbar-left"><button className="icon-button menu-toggle" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20}/></button><div className="breadcrumb">Workspace <ChevronRight size={14}/> <strong>{tab}</strong></div></div>
        <div className="topbar-actions"><div className="search-box"><Search size={16}/><span>Search anything...</span><kbd>⌘ K</kbd></div><button className="icon-button" aria-label="Help" onClick={() => demoAction('Help center')}><CircleHelp size={19}/></button><button className="icon-button notification" aria-label="Notifications" onClick={() => demoAction('Notifications')}><Bell size={19}/><i/></button><div className="top-avatar">{session.user.displayName.slice(0,2).toUpperCase()}</div></div>
      </header>
      <div className="content-wrap">
        <div className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> YOUR UNIVERSE, CONNECTED</div><h1>{tab === 'Overview' ? 'Welcome back, Explorer' : tab}</h1><p>{tab === 'Overview' ? 'Your rewards, assets and adventures — all in one place.' : `Explore your ${tab.toLowerCase()} experience.`}</p></div><button className="date-chip" onClick={() => demoAction('Activity calendar')}><Activity size={15}/> Activity overview <ChevronDown size={14}/></button></div>
        {notice && <div className="notice"><ShieldCheck size={17}/><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Dismiss"><X size={16}/></button></div>}
        {tab === 'Overview' ? <>
          <section className="hero-banner">
            <div className="hero-glow glow-one"/><div className="hero-glow glow-two"/>
            <div className="hero-copy"><div className="hero-kicker"><Sparkles size={13}/> THE APKAYA ECOSYSTEM</div><h2>One world.<br/><em>Endless possibilities.</em></h2><p>Discover rewards, build your collection and embark on a new kind of digital adventure.</p><div className="hero-actions"><button className="primary-button" onClick={() => choose('Game Hub')}>Enter Game Hub <ChevronRight size={16}/></button><button className="text-button" onClick={() => choose('Rewards')}>Explore rewards <ArrowUpRight size={15}/></button></div></div>
            <div className="hero-art" aria-label="Abstract celestial fantasy illustration"><div className="planet planet-back"/><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="hero-crystal"><span>✦</span></div><div className="spark spark-a">✧</div><div className="spark spark-b">✦</div><div className="spark spark-c">✧</div><div className="hero-art-caption"><span>SEASON 01</span><strong>Rise of the Astrals</strong></div></div>
            <div className="hero-index">01 <span/> 03</div>
          </section>

          <section className="stats-grid">
            <div className="stat-card"><div className="stat-top"><span>REWARD POINTS</span><div className="stat-icon gold-bg"><Coins size={17}/></div></div><div className="stat-value">{rewards ? BigInt(rewards.pointsBalance).toLocaleString() : '—'} <small>POINTS</small></div><div className="stat-foot"><span className="trend">Live balance</span><span>from rewards API</span></div><div className="stat-line gold-line"/></div>
            <div className="stat-card"><div className="stat-top"><span>ACTIVE MISSIONS</span><div className="stat-icon green-bg"><Award size={17}/></div></div><div className="stat-value">{rewards ? rewards.missions.length : '—'} <small>available</small></div><div className="stat-foot"><span className="trend">Live configuration</span><span>from rewards API</span></div><div className="stat-line green-line"/></div>
            <div className="stat-card"><div className="stat-top"><span>COLLECTION POWER</span><div className="stat-icon violet-bg"><Zap size={17}/></div></div><div className="stat-value">— <small>not connected</small></div><div className="stat-foot"><span className="streak">Preview only</span><span>game service pending</span></div><div className="stat-line violet-line"/></div>
            <div className="stat-card"><div className="stat-top"><span>STREAK</span><div className="stat-icon blue-bg"><Sparkles size={17}/></div></div><div className="stat-value">— <small>not connected</small></div><div className="stat-foot"><span className="streak">Coming later</span><span>check-in streak tracking</span></div><div className="stat-line blue-line"/></div>
          </section>

          <section className="dashboard-grid">
            <div className="panel wallet-panel"><div className="panel-heading"><div><div className="panel-kicker">YOUR ASSETS</div><h3>Multi-currency wallet</h3></div><button className="subtle-button" onClick={() => choose('Wallet')}>View wallet <ChevronRight size={14}/></button></div><div className="wallet-total"><span>Portfolio preview</span><strong>$1,643.36</strong><small>Illustrative sample value · not a live balance</small></div><div className="asset-list">{assets.map(a => <div className="asset-row" key={a.ticker}><div className={`coin-icon ${a.color}`}>{a.mark}</div><div className="asset-name"><strong>{a.ticker}</strong><span>{a.name}</span></div><div className="asset-amount"><strong>{a.amount}</strong><span>{a.value}</span></div></div>)}</div><div className="wallet-actions"><button onClick={() => demoAction('Deposit')}><ArrowDownLeft size={15}/> Deposit</button><button onClick={() => demoAction('Withdraw')}><ArrowUpRight size={15}/> Withdraw</button><button onClick={() => demoAction('Add asset')}><Plus size={15}/> Add asset</button></div></div>
            <div className="panel mining-panel"><div className="panel-heading"><div><div className="panel-kicker">MINING STUDIO</div><h3>Mining overview</h3></div><span className="status-tag"><i/> Preview</span></div><div className="mining-visual"><div className="mine-ring ring-one"/><div className="mine-ring ring-two"/><div className="mine-core"><Cpu size={34}/><span>HASH</span></div><div className="mine-particle p-one"/><div className="mine-particle p-two"/><div className="mine-particle p-three"/></div><div className="mining-metrics"><div><span>ACTIVE CONTRACTS</span><strong>02</strong></div><div><span>HASHRATE</span><strong>850 <small>TH/s*</small></strong></div></div><div className="mining-disclaimer">*Illustrative UI data only. No live mining contract or payout is connected.</div><button className="outline-button full" onClick={() => choose('Mining')}>Open mining studio <ChevronRight size={15}/></button></div>
          </section>

          <section className="lower-grid"><div className="panel game-panel"><div className="panel-heading"><div><div className="panel-kicker">YOUR COLLECTION</div><h3>Featured characters</h3></div><button className="subtle-button" onClick={() => choose('Game Hub')}>View collection <ChevronRight size={14}/></button></div><div className="character-grid">{characters.map(c => <div className={`character-card ${c.type}`} key={c.name}><div className="character-art"><span>{c.art}</span><small>{c.level}</small></div><div className="character-info"><strong>{c.name}</strong><span>{c.role}</span><div className="stars">{'★'.repeat(c.stars)}<i>{'★'.repeat(5-c.stars)}</i></div></div></div>)}</div></div><div className="panel mission-panel">
  <div className="panel-heading"><div><div className="panel-kicker">REWARDS API</div><h3>Available missions</h3></div><button className="icon-button" onClick={() => choose('Rewards')}><MoreHorizontal size={18}/></button></div>
  {!rewards?.missions.length && <p className="rewards-empty">Sign in and load active missions to see your objectives.</p>}
  {rewards?.missions.slice(0,3).map(mission => <div className="mission-item" key={mission.id}><div className="mission-icon"><Gift size={17}/></div><div className="mission-copy"><strong>{mission.title}</strong><span>{mission.progress}/{mission.targetCount} · {mission.cadence.toLowerCase()}</span><div className="progress"><i style={{width:Math.min(100,Math.round(mission.progress / mission.targetCount * 100)) + "%"}}/></div></div><b>+{BigInt(mission.rewardAmount).toLocaleString()}</b></div>)}
  <button className="outline-button full" onClick={() => choose('Rewards')}>Go to rewards hub <ChevronRight size={15}/></button>
</div></section>
        </> : tab === 'Rewards' ? <section className="rewards-page">
          <div className="rewards-summary panel"><div><div className="panel-kicker">NON-REDEEMABLE REWARD ECONOMY</div><h2>{rewards ? BigInt(rewards.pointsBalance).toLocaleString() : '—'} <small>POINTS</small></h2><p>These are in-platform loyalty points, not cash, crypto, or withdrawable value.</p></div><div className="rewards-summary-icon"><Gift size={30}/></div></div>
          {rewardsError && <div className="auth-error" role="alert">{rewardsError}</div>}
          {rewardsLoading && <div className="panel rewards-state">Loading your rewards securely…</div>}
          {!rewardsLoading && !rewardsError && !rewards && <div className="panel rewards-state">Your rewards could not be loaded. Try again.</div>}
          {!rewardsLoading && rewards && <div className="rewards-layout">
            <div className="panel rewards-missions"><div className="panel-heading"><div><div className="panel-kicker">EARN POINTS</div><h3>Available missions</h3></div><button className="subtle-button" onClick={() => void loadRewards()}>Refresh <Activity size={14}/></button></div>
              {rewards.missions.length === 0 && <p className="rewards-empty">There are no active missions right now.</p>}
              {rewards.missions.map(mission => <article className="reward-mission-card" key={mission.id}>
                <div className="reward-mission-icon"><Award size={20}/></div><div className="reward-mission-copy"><strong>{mission.title}</strong><p>{mission.description || 'Complete this mission to earn points.'}</p><span>{mission.cadence === 'DAILY' ? 'Resets daily · UTC' : mission.cadence}</span></div>
                <div className="reward-mission-action"><b>+{BigInt(mission.rewardAmount).toLocaleString()}</b>
                  {mission.canClaim ? <button className="primary-button" disabled={rewardActionBusy} onClick={() => void runRewardAction('claim', mission.id)}>Claim</button>
                    : mission.claimedAt ? <span className="claimed-label"><ShieldCheck size={13}/> Claimed</span>
                    : mission.trigger === 'DAILY_CHECK_IN' ? <button className="outline-button" disabled={rewardActionBusy || Boolean(mission.completedAt)} onClick={() => void runRewardAction('check-in')}>{mission.completedAt ? 'Completed' : 'Check in'}</button>
                    : <span className="claimed-label">Awaiting activity</span>}
                </div>
              </article>)}
            </div>
            <div className="panel rewards-history"><div className="panel-kicker">ACCOUNT ACTIVITY</div><h3>Reward history</h3>
              {rewards.recentEntries.length === 0 && <p className="rewards-empty">Your claimed rewards will appear here.</p>}
              {rewards.recentEntries.map(entry => <div className="reward-history-row" key={entry.id}><div><strong>{entry.description}</strong><span>{new Date(entry.createdAt).toLocaleString()}</span></div><b>+{BigInt(entry.amount).toLocaleString()}</b></div>)}
            </div>
          </div>}
        </section> : tab === 'Admin' ? <section className="admin-page">
          <div className="rewards-summary panel"><div><div className="panel-kicker">ADMIN CONTROL PLANE</div><h2>Mission management</h2><p>Changes are role-protected and written to the immutable audit log.</p></div><div className="rewards-summary-icon"><ShieldCheck size={30}/></div></div>
          {adminError && <div className="auth-error" role="alert">{adminError}</div>}
          <div className="panel admin-create"><div className="panel-kicker">NEW MISSION</div><h3>Create daily check-in mission</h3><p className="admin-note">Only the verified daily check-in trigger is enabled. Additional triggers remain disabled until their trusted event verifiers are implemented.</p>
            <form className="admin-mission-form" onSubmit={createAdminMission}>
              <label>Mission slug<input value={adminSlug} onChange={e => setAdminSlug(e.target.value)} pattern="[a-z0-9]+(-[a-z0-9]+)*" minLength={2} maxLength={80} required placeholder="daily-check-in-bonus" /></label>
              <label>Mission title<input value={adminTitle} onChange={e => setAdminTitle(e.target.value)} minLength={2} maxLength={120} required placeholder="Daily check-in bonus" /></label>
              <label>Description<input value={adminDescription} onChange={e => setAdminDescription(e.target.value)} maxLength={500} placeholder="What the user needs to do" /></label>
              <label>Points reward<input type="number" inputMode="numeric" min="1" step="1" value={adminReward} onChange={e => setAdminReward(e.target.value)} required /></label>
              <label className="admin-reason">Operator reason<input value={adminReason} onChange={e => setAdminReason(e.target.value)} minLength={5} maxLength={500} required placeholder="Why is this mission being created?" /></label>
              <button className="primary-button" type="submit" disabled={adminBusy}>Create mission <ChevronRight size={15}/></button>
            </form>
          </div>
          <div className="panel admin-mission-list"><div className="panel-heading"><div><div className="panel-kicker">CONFIGURATION</div><h3>Mission catalogue</h3></div><button className="subtle-button" onClick={() => void loadAdmin()}>Refresh <Activity size={14}/></button></div>
            {adminLoading && <p className="rewards-empty">Loading administrator data…</p>}
            {!adminLoading && adminMissions.length === 0 && <p className="rewards-empty">No missions configured.</p>}
            {adminMissions.map(mission => <div className="admin-mission-row" key={mission.id}><div><strong>{mission.title}</strong><span>{mission.slug} · {mission.cadence} · {mission.trigger}</span><small>{mission.rewardAmount} points · {mission.targetCount} action</small></div><div className="admin-mission-controls"><span className={'admin-status ' + mission.status.toLowerCase()}>{mission.status}</span>{mission.status === 'ACTIVE' ? <button className="outline-button" disabled={adminBusy} onClick={() => void changeMissionStatus(mission, 'PAUSED')}>Pause</button> : <button className="outline-button" disabled={adminBusy} onClick={() => void changeMissionStatus(mission, 'ACTIVE')}>Activate</button>}<button className="text-button" disabled={adminBusy || mission.status === 'ENDED'} onClick={() => void changeMissionStatus(mission, 'ENDED')}>End</button></div></div>)}
          </div>
          <div className="panel admin-audit"><div className="panel-kicker">IMMUTABLE HISTORY</div><h3>Recent administrator actions</h3>
            {adminAudit.length === 0 && <p className="rewards-empty">Admin changes will appear here.</p>}
            {adminAudit.map(entry => <div className="reward-history-row" key={entry.id}><div><strong>{entry.action} · {entry.entityType}</strong><span>{entry.actor.displayName} · {entry.reason} · {new Date(entry.createdAt).toLocaleString()}</span></div></div>)}
          </div>
        </section> : <section className="tab-placeholder panel"><div className="placeholder-icon">{tab === 'Wallet' ? <Wallet/> : tab === 'Mining' ? <Pickaxe/> : tab === 'Game Hub' ? <Swords/> : tab === 'Rewards' ? <Gift/> : <Gem/>}</div><div className="panel-kicker">APKAYA {tab.toUpperCase()}</div><h2>{tab} experience</h2><p>This area is part of the product prototype. Connect approved services and complete the required security, legal and operational reviews before enabling live features.</p><div className="placeholder-cards"><div><ShieldCheck/><strong>Secure by design</strong><span>Server-authoritative actions and audited changes.</span></div><div><Settings/><strong>Admin configurable</strong><span>Country, provider and feature availability.</span></div><div><Globe2/><strong>Built to expand</strong><span>Multi-region and multi-currency ready architecture.</span></div></div><button className="primary-button" onClick={() => choose('Overview')}>Back to overview <ChevronRight size={16}/></button></section>}
        <footer className="footer"><span>© 2026 APKAYA. All rights reserved.</span><span>Preview environment · No real assets, mining or payouts connected.</span><span><ShieldCheck size={13}/> Built with security in mind</span></footer>
      </div>
    </main>
  </div>
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>) + data.order.feeUsd + '.')
      await loadPaperTrading()
    } catch (error) { setPaperError(error instanceof Error ? error.message : 'Paper order failed.') }
    finally { setPaperBusy(false) }
  }
  const createAdminMission = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); if (!session) return
    setAdminBusy(true); setAdminError('')
    try {
      const response = await fetch(apiBase + '/admin/missions', { method: 'POST', headers: { Authorization: 'Bearer ' + session.accessToken, 'Content-Type': 'application/json' }, body: JSON.stringify({ slug: adminSlug, title: adminTitle, description: adminDescription, cadence: 'DAILY', trigger: 'DAILY_CHECK_IN', targetCount: 1, rewardAmount: adminReward, reason: adminReason }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to create mission.')
      setAdminSlug(''); setAdminTitle(''); setAdminDescription(''); setAdminReason('')
      await loadAdmin(); setNotice('Mission created and audit record saved.')
    } catch (error) { setAdminError(error instanceof Error ? error.message : 'Unable to create mission.') }
    finally { setAdminBusy(false) }
  }
  const changeMissionStatus = async (mission: AdminMission, status: 'ACTIVE' | 'PAUSED' | 'ENDED') => {
    if (!session || !adminReason.trim()) { setAdminError('Enter an operator reason before changing mission status.'); return }
    setAdminBusy(true); setAdminError('')
    try {
      const response = await fetch(apiBase + '/admin/missions/' + mission.id, { method: 'PATCH', headers: { Authorization: 'Bearer ' + session.accessToken, 'Content-Type': 'application/json' }, body: JSON.stringify({ status, reason: adminReason }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to update mission.')
      setAdminReason(''); await loadAdmin(); setNotice('Mission status updated and audited.')
    } catch (error) { setAdminError(error instanceof Error ? error.message : 'Unable to update mission.') }
    finally { setAdminBusy(false) }
  }
  const runRewardAction = async (action: 'check-in' | 'claim', missionId?: string) => {
    if (!session) return
    setRewardActionBusy(true); setRewardsError('')
    try {
      const endpoint = action === 'check-in' ? '/rewards/check-in' : '/rewards/missions/' + missionId + '/claim'
      const response = await fetch(apiBase + endpoint, { method: 'POST', headers: { Authorization: 'Bearer ' + session.accessToken, 'Content-Type': 'application/json' } })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Reward action failed.')
      setNotice(data.message || (data.alreadyClaimed ? 'This reward was already claimed.' : 'Reward action completed.'))
      await loadRewards()
    } catch (error) { setRewardsError(error instanceof Error ? error.message : 'Reward action failed.') }
    finally { setRewardActionBusy(false) }
  }
  const demoAction = (label: string) => setNotice(`${label} is a preview action. Connect approved services before enabling real transactions.`)
  const submitAuth = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setAuthBusy(true); setAuthError('')
    try {
      const endpoint = authMode === 'register' ? 'register' : 'login'
      const payload = authMode === 'register' ? { email: authEmail, password: authPassword, displayName: authName } : { email: authEmail, password: authPassword }
      const response = await fetch(apiBase + '/auth/' + endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      const data = await response.json()
      if (!response.ok) throw new Error(Array.isArray(data.message) ? data.message.join(' ') : data.message || 'Unable to authenticate.')
      setSession(data as AuthSession); setAuthPassword('')
    } catch (error) { setAuthError(error instanceof Error ? error.message : 'Unable to reach the API. Check that the backend is running.') }
    finally { setAuthBusy(false) }
  }

  if (!session) return <div className="auth-screen"><div className="auth-card">
    <div className="auth-brand"><div className="brand-mark"><span>A</span><i /></div><div><div className="brand-name">APKAYA</div><div className="brand-tag">PLAY • EARN • ENHANCE • WIN</div></div></div>
    <div className="auth-eyebrow">YOUR UNIVERSE, CONNECTED</div>
    <h1>{authMode === 'login' ? 'Welcome back.' : 'Create your account.'}</h1>
    <p className="auth-intro">{authMode === 'login' ? 'Sign in to continue to your ApkayA Rewards workspace.' : 'Start your ApkayA Rewards journey with a new account.'}</p>
    <form className="auth-form" onSubmit={submitAuth}>
      {authMode === 'register' && <label>Display name<input value={authName} onChange={e => setAuthName(e.target.value)} minLength={2} maxLength={60} required autoComplete="name" placeholder="Your display name" /></label>}
      <label>Email address<input type="email" value={authEmail} onChange={e => setAuthEmail(e.target.value)} maxLength={254} required autoComplete="email" placeholder="you@example.com" /></label>
      <label>Password<input type="password" value={authPassword} onChange={e => setAuthPassword(e.target.value)} minLength={authMode === 'register' ? 12 : 1} maxLength={128} required autoComplete={authMode === 'register' ? 'new-password' : 'current-password'} placeholder={authMode === 'register' ? 'At least 12 characters' : 'Your password'} /></label>
      {authError && <div className="auth-error" role="alert">{authError}</div>}
      <button className="primary-button auth-submit" type="submit" disabled={authBusy}>{authBusy ? 'Please wait…' : authMode === 'login' ? 'Sign in' : 'Create account'} <ChevronRight size={16}/></button>
    </form>
    <div className="auth-switch">{authMode === 'login' ? 'New to ApkayA?' : 'Already have an account?'} <button onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError('') }}>{authMode === 'login' ? 'Create an account' : 'Sign in'}</button></div>
    <div className="auth-foot"><ShieldCheck size={14}/> Development authentication · No financial services are enabled</div>
  </div></div>

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="brand-lockup">
        <div className="brand-mark"><span>A</span><i /></div>
        <div><div className="brand-name">APKAYA</div><div className="brand-tag">PLAY • EARN • ENHANCE • WIN</div></div>
        <button className="icon-button close-menu" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18}/></button>
      </div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="side-nav">{nav.filter(item => item.label !== 'Admin' || ['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)).map(item => { const Icon = item.icon; return <button key={item.label} className={`nav-item ${tab === item.label ? 'active' : ''}`} onClick={() => choose(item.label)}><Icon size={18}/><span>{item.label}</span>{item.label === 'Rewards' && <b className="nav-dot"/>}</button> })}</nav>
      <div className="sidebar-divider"/>
      <div className="workspace-label">YOUR WORLD</div>
      <button className="nav-item" onClick={() => demoAction('Quests')}><Compass size={18}/><span>Quests & Events</span></button>
      <button className="nav-item" onClick={() => demoAction('Guild')}><Crown size={18}/><span>Guild</span></button>
      <button className="nav-item" onClick={() => demoAction('Arena')}><Swords size={18}/><span>PvP Arena</span><span className="side-pill">NEW</span></button>
      <div className="sidebar-spacer"/>
      <div className="sidebar-promo"><div className="promo-orb"><Sparkles size={20}/></div><strong>Your next adventure awaits</strong><p>Complete missions and grow your collection.</p><button onClick={() => choose('Game Hub')}>Explore Game Hub <ChevronRight size={14}/></button></div>
      <button className="nav-item muted" onClick={() => demoAction('Settings')}><Settings size={18}/><span>Settings</span></button>
      <div className="profile-mini"><div className="avatar">AM</div><div className="profile-copy"><strong>{session.user.displayName}</strong><span>{session.user.email}</span></div><button className="icon-button profile-logout" title="Sign out" aria-label="Sign out" onClick={() => { setSession(null); setRewards(null); setTab("Overview") }}><LogOut size={16}/></button></div>
    </aside>

    <main className="main-area">
      <header className="topbar">
        <div className="topbar-left"><button className="icon-button menu-toggle" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20}/></button><div className="breadcrumb">Workspace <ChevronRight size={14}/> <strong>{tab}</strong></div></div>
        <div className="topbar-actions"><div className="search-box"><Search size={16}/><span>Search anything...</span><kbd>⌘ K</kbd></div><button className="icon-button" aria-label="Help" onClick={() => demoAction('Help center')}><CircleHelp size={19}/></button><button className="icon-button notification" aria-label="Notifications" onClick={() => demoAction('Notifications')}><Bell size={19}/><i/></button><div className="top-avatar">{session.user.displayName.slice(0,2).toUpperCase()}</div></div>
      </header>
      <div className="content-wrap">
        <div className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> YOUR UNIVERSE, CONNECTED</div><h1>{tab === 'Overview' ? 'Welcome back, Explorer' : tab}</h1><p>{tab === 'Overview' ? 'Your rewards, assets and adventures — all in one place.' : `Explore your ${tab.toLowerCase()} experience.`}</p></div><button className="date-chip" onClick={() => demoAction('Activity calendar')}><Activity size={15}/> Activity overview <ChevronDown size={14}/></button></div>
        {notice && <div className="notice"><ShieldCheck size={17}/><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Dismiss"><X size={16}/></button></div>}
        {tab === 'Overview' ? <>
          <section className="hero-banner">
            <div className="hero-glow glow-one"/><div className="hero-glow glow-two"/>
            <div className="hero-copy"><div className="hero-kicker"><Sparkles size={13}/> THE APKAYA ECOSYSTEM</div><h2>One world.<br/><em>Endless possibilities.</em></h2><p>Discover rewards, build your collection and embark on a new kind of digital adventure.</p><div className="hero-actions"><button className="primary-button" onClick={() => choose('Game Hub')}>Enter Game Hub <ChevronRight size={16}/></button><button className="text-button" onClick={() => choose('Rewards')}>Explore rewards <ArrowUpRight size={15}/></button></div></div>
            <div className="hero-art" aria-label="Abstract celestial fantasy illustration"><div className="planet planet-back"/><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="hero-crystal"><span>✦</span></div><div className="spark spark-a">✧</div><div className="spark spark-b">✦</div><div className="spark spark-c">✧</div><div className="hero-art-caption"><span>SEASON 01</span><strong>Rise of the Astrals</strong></div></div>
            <div className="hero-index">01 <span/> 03</div>
          </section>

          <section className="stats-grid">
            <div className="stat-card"><div className="stat-top"><span>REWARD POINTS</span><div className="stat-icon gold-bg"><Coins size={17}/></div></div><div className="stat-value">{rewards ? BigInt(rewards.pointsBalance).toLocaleString() : '—'} <small>POINTS</small></div><div className="stat-foot"><span className="trend">Live balance</span><span>from rewards API</span></div><div className="stat-line gold-line"/></div>
            <div className="stat-card"><div className="stat-top"><span>ACTIVE MISSIONS</span><div className="stat-icon green-bg"><Award size={17}/></div></div><div className="stat-value">{rewards ? rewards.missions.length : '—'} <small>available</small></div><div className="stat-foot"><span className="trend">Live configuration</span><span>from rewards API</span></div><div className="stat-line green-line"/></div>
            <div className="stat-card"><div className="stat-top"><span>COLLECTION POWER</span><div className="stat-icon violet-bg"><Zap size={17}/></div></div><div className="stat-value">— <small>not connected</small></div><div className="stat-foot"><span className="streak">Preview only</span><span>game service pending</span></div><div className="stat-line violet-line"/></div>
            <div className="stat-card"><div className="stat-top"><span>STREAK</span><div className="stat-icon blue-bg"><Sparkles size={17}/></div></div><div className="stat-value">— <small>not connected</small></div><div className="stat-foot"><span className="streak">Coming later</span><span>check-in streak tracking</span></div><div className="stat-line blue-line"/></div>
          </section>

          <section className="dashboard-grid">
            <div className="panel wallet-panel"><div className="panel-heading"><div><div className="panel-kicker">YOUR ASSETS</div><h3>Multi-currency wallet</h3></div><button className="subtle-button" onClick={() => choose('Wallet')}>View wallet <ChevronRight size={14}/></button></div><div className="wallet-total"><span>Portfolio preview</span><strong>$1,643.36</strong><small>Illustrative sample value · not a live balance</small></div><div className="asset-list">{assets.map(a => <div className="asset-row" key={a.ticker}><div className={`coin-icon ${a.color}`}>{a.mark}</div><div className="asset-name"><strong>{a.ticker}</strong><span>{a.name}</span></div><div className="asset-amount"><strong>{a.amount}</strong><span>{a.value}</span></div></div>)}</div><div className="wallet-actions"><button onClick={() => demoAction('Deposit')}><ArrowDownLeft size={15}/> Deposit</button><button onClick={() => demoAction('Withdraw')}><ArrowUpRight size={15}/> Withdraw</button><button onClick={() => demoAction('Add asset')}><Plus size={15}/> Add asset</button></div></div>
            <div className="panel mining-panel"><div className="panel-heading"><div><div className="panel-kicker">MINING STUDIO</div><h3>Mining overview</h3></div><span className="status-tag"><i/> Preview</span></div><div className="mining-visual"><div className="mine-ring ring-one"/><div className="mine-ring ring-two"/><div className="mine-core"><Cpu size={34}/><span>HASH</span></div><div className="mine-particle p-one"/><div className="mine-particle p-two"/><div className="mine-particle p-three"/></div><div className="mining-metrics"><div><span>ACTIVE CONTRACTS</span><strong>02</strong></div><div><span>HASHRATE</span><strong>850 <small>TH/s*</small></strong></div></div><div className="mining-disclaimer">*Illustrative UI data only. No live mining contract or payout is connected.</div><button className="outline-button full" onClick={() => choose('Mining')}>Open mining studio <ChevronRight size={15}/></button></div>
          </section>

          <section className="lower-grid"><div className="panel game-panel"><div className="panel-heading"><div><div className="panel-kicker">YOUR COLLECTION</div><h3>Featured characters</h3></div><button className="subtle-button" onClick={() => choose('Game Hub')}>View collection <ChevronRight size={14}/></button></div><div className="character-grid">{characters.map(c => <div className={`character-card ${c.type}`} key={c.name}><div className="character-art"><span>{c.art}</span><small>{c.level}</small></div><div className="character-info"><strong>{c.name}</strong><span>{c.role}</span><div className="stars">{'★'.repeat(c.stars)}<i>{'★'.repeat(5-c.stars)}</i></div></div></div>)}</div></div><div className="panel mission-panel">
  <div className="panel-heading"><div><div className="panel-kicker">REWARDS API</div><h3>Available missions</h3></div><button className="icon-button" onClick={() => choose('Rewards')}><MoreHorizontal size={18}/></button></div>
  {!rewards?.missions.length && <p className="rewards-empty">Sign in and load active missions to see your objectives.</p>}
  {rewards?.missions.slice(0,3).map(mission => <div className="mission-item" key={mission.id}><div className="mission-icon"><Gift size={17}/></div><div className="mission-copy"><strong>{mission.title}</strong><span>{mission.progress}/{mission.targetCount} · {mission.cadence.toLowerCase()}</span><div className="progress"><i style={{width:Math.min(100,Math.round(mission.progress / mission.targetCount * 100)) + "%"}}/></div></div><b>+{BigInt(mission.rewardAmount).toLocaleString()}</b></div>)}
  <button className="outline-button full" onClick={() => choose('Rewards')}>Go to rewards hub <ChevronRight size={15}/></button>
</div></section>
        </> : tab === 'Rewards' ? <section className="rewards-page">
          <div className="rewards-summary panel"><div><div className="panel-kicker">NON-REDEEMABLE REWARD ECONOMY</div><h2>{rewards ? BigInt(rewards.pointsBalance).toLocaleString() : '—'} <small>POINTS</small></h2><p>These are in-platform loyalty points, not cash, crypto, or withdrawable value.</p></div><div className="rewards-summary-icon"><Gift size={30}/></div></div>
          {rewardsError && <div className="auth-error" role="alert">{rewardsError}</div>}
          {rewardsLoading && <div className="panel rewards-state">Loading your rewards securely…</div>}
          {!rewardsLoading && !rewardsError && !rewards && <div className="panel rewards-state">Your rewards could not be loaded. Try again.</div>}
          {!rewardsLoading && rewards && <div className="rewards-layout">
            <div className="panel rewards-missions"><div className="panel-heading"><div><div className="panel-kicker">EARN POINTS</div><h3>Available missions</h3></div><button className="subtle-button" onClick={() => void loadRewards()}>Refresh <Activity size={14}/></button></div>
              {rewards.missions.length === 0 && <p className="rewards-empty">There are no active missions right now.</p>}
              {rewards.missions.map(mission => <article className="reward-mission-card" key={mission.id}>
                <div className="reward-mission-icon"><Award size={20}/></div><div className="reward-mission-copy"><strong>{mission.title}</strong><p>{mission.description || 'Complete this mission to earn points.'}</p><span>{mission.cadence === 'DAILY' ? 'Resets daily · UTC' : mission.cadence}</span></div>
                <div className="reward-mission-action"><b>+{BigInt(mission.rewardAmount).toLocaleString()}</b>
                  {mission.canClaim ? <button className="primary-button" disabled={rewardActionBusy} onClick={() => void runRewardAction('claim', mission.id)}>Claim</button>
                    : mission.claimedAt ? <span className="claimed-label"><ShieldCheck size={13}/> Claimed</span>
                    : mission.trigger === 'DAILY_CHECK_IN' ? <button className="outline-button" disabled={rewardActionBusy || Boolean(mission.completedAt)} onClick={() => void runRewardAction('check-in')}>{mission.completedAt ? 'Completed' : 'Check in'}</button>
                    : <span className="claimed-label">Awaiting activity</span>}
                </div>
              </article>)}
            </div>
            <div className="panel rewards-history"><div className="panel-kicker">ACCOUNT ACTIVITY</div><h3>Reward history</h3>
              {rewards.recentEntries.length === 0 && <p className="rewards-empty">Your claimed rewards will appear here.</p>}
              {rewards.recentEntries.map(entry => <div className="reward-history-row" key={entry.id}><div><strong>{entry.description}</strong><span>{new Date(entry.createdAt).toLocaleString()}</span></div><b>+{BigInt(entry.amount).toLocaleString()}</b></div>)}
            </div>
          </div>}
        </section> : tab === 'Admin' ? <section className="admin-page">
          <div className="rewards-summary panel"><div><div className="panel-kicker">ADMIN CONTROL PLANE</div><h2>Mission management</h2><p>Changes are role-protected and written to the immutable audit log.</p></div><div className="rewards-summary-icon"><ShieldCheck size={30}/></div></div>
          {adminError && <div className="auth-error" role="alert">{adminError}</div>}
          <div className="panel admin-create"><div className="panel-kicker">NEW MISSION</div><h3>Create daily check-in mission</h3><p className="admin-note">Only the verified daily check-in trigger is enabled. Additional triggers remain disabled until their trusted event verifiers are implemented.</p>
            <form className="admin-mission-form" onSubmit={createAdminMission}>
              <label>Mission slug<input value={adminSlug} onChange={e => setAdminSlug(e.target.value)} pattern="[a-z0-9]+(-[a-z0-9]+)*" minLength={2} maxLength={80} required placeholder="daily-check-in-bonus" /></label>
              <label>Mission title<input value={adminTitle} onChange={e => setAdminTitle(e.target.value)} minLength={2} maxLength={120} required placeholder="Daily check-in bonus" /></label>
              <label>Description<input value={adminDescription} onChange={e => setAdminDescription(e.target.value)} maxLength={500} placeholder="What the user needs to do" /></label>
              <label>Points reward<input type="number" inputMode="numeric" min="1" step="1" value={adminReward} onChange={e => setAdminReward(e.target.value)} required /></label>
              <label className="admin-reason">Operator reason<input value={adminReason} onChange={e => setAdminReason(e.target.value)} minLength={5} maxLength={500} required placeholder="Why is this mission being created?" /></label>
              <button className="primary-button" type="submit" disabled={adminBusy}>Create mission <ChevronRight size={15}/></button>
            </form>
          </div>
          <div className="panel admin-mission-list"><div className="panel-heading"><div><div className="panel-kicker">CONFIGURATION</div><h3>Mission catalogue</h3></div><button className="subtle-button" onClick={() => void loadAdmin()}>Refresh <Activity size={14}/></button></div>
            {adminLoading && <p className="rewards-empty">Loading administrator data…</p>}
            {!adminLoading && adminMissions.length === 0 && <p className="rewards-empty">No missions configured.</p>}
            {adminMissions.map(mission => <div className="admin-mission-row" key={mission.id}><div><strong>{mission.title}</strong><span>{mission.slug} · {mission.cadence} · {mission.trigger}</span><small>{mission.rewardAmount} points · {mission.targetCount} action</small></div><div className="admin-mission-controls"><span className={'admin-status ' + mission.status.toLowerCase()}>{mission.status}</span>{mission.status === 'ACTIVE' ? <button className="outline-button" disabled={adminBusy} onClick={() => void changeMissionStatus(mission, 'PAUSED')}>Pause</button> : <button className="outline-button" disabled={adminBusy} onClick={() => void changeMissionStatus(mission, 'ACTIVE')}>Activate</button>}<button className="text-button" disabled={adminBusy || mission.status === 'ENDED'} onClick={() => void changeMissionStatus(mission, 'ENDED')}>End</button></div></div>)}
          </div>
          <div className="panel admin-audit"><div className="panel-kicker">IMMUTABLE HISTORY</div><h3>Recent administrator actions</h3>
            {adminAudit.length === 0 && <p className="rewards-empty">Admin changes will appear here.</p>}
            {adminAudit.map(entry => <div className="reward-history-row" key={entry.id}><div><strong>{entry.action} · {entry.entityType}</strong><span>{entry.actor.displayName} · {entry.reason} · {new Date(entry.createdAt).toLocaleString()}</span></div></div>)}
          </div>
        </section> : <section className="tab-placeholder panel"><div className="placeholder-icon">{tab === 'Wallet' ? <Wallet/> : tab === 'Mining' ? <Pickaxe/> : tab === 'Game Hub' ? <Swords/> : tab === 'Rewards' ? <Gift/> : <Gem/>}</div><div className="panel-kicker">APKAYA {tab.toUpperCase()}</div><h2>{tab} experience</h2><p>This area is part of the product prototype. Connect approved services and complete the required security, legal and operational reviews before enabling live features.</p><div className="placeholder-cards"><div><ShieldCheck/><strong>Secure by design</strong><span>Server-authoritative actions and audited changes.</span></div><div><Settings/><strong>Admin configurable</strong><span>Country, provider and feature availability.</span></div><div><Globe2/><strong>Built to expand</strong><span>Multi-region and multi-currency ready architecture.</span></div></div><button className="primary-button" onClick={() => choose('Overview')}>Back to overview <ChevronRight size={16}/></button></section>}
        <footer className="footer"><span>© 2026 APKAYA. All rights reserved.</span><span>Preview environment · No real assets, mining or payouts connected.</span><span><ShieldCheck size={13}/> Built with security in mind</span></footer>
      </div>
    </main>
  </div>
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>)