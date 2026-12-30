import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Theme, defineTheme } from '@astryxdesign/core/theme'
import { Card } from '@astryxdesign/core/Card'
import { Button as AstryxButton } from '@astryxdesign/core/Button'
import { Badge as AstryxBadge } from '@astryxdesign/core/Badge'
import { Heading as AstryxHeading } from '@astryxdesign/core/Heading'
import { Stack as AstryxStack } from '@astryxdesign/core/Stack'
import { neutralTheme } from '@astryxdesign/theme-neutral/built'

const apkayaTheme = defineTheme({
  name: 'apkaya',
  extends: neutralTheme,
  tokens: {
    '--color-accent': ['#B27D22', '#E7BD65'],
    '--color-accent-muted': ['#B27D221A', '#E7BD651F'],
    '--color-text-accent': ['#8A641D', '#F2D18A'],
    '--color-on-accent': ['#FFFFFF', '#080C19'],
  },
})
import {
  Activity, ArrowDownLeft, ArrowUpRight, Award, Bell, BookOpen, CheckCircle2, ChevronDown,
  ChevronRight, CircleHelp, Coins, Compass, Cpu, CreditCard, Crown, Gem,
  Gift, Globe2, Home, LayoutDashboard, Menu, MoreHorizontal, Pickaxe,
  Pause, Play, Plus, RefreshCw, Search, Settings, ShieldCheck, Sparkles, Swords, Wallet,
  X, Zap, LogOut
} from 'lucide-react'
import './styles.css'
import { AdminRewardRiskWorkspace } from './AdminRewardRiskWorkspace'
import { CreatorPromotionWorkspace } from './CreatorPromotionWorkspace'

type Tab = 'Overview' | 'Rewards' | 'Wallet' | 'Mining' | 'Game Hub' | 'Marketplace' | 'Promotions' | 'Paper Trading' | 'Settings' | 'Admin'

const nav: { label: Tab; icon: React.ElementType }[] = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Rewards', icon: Gift },
  { label: 'Wallet', icon: Wallet },
  { label: 'Mining', icon: Pickaxe },
  { label: 'Game Hub', icon: Swords },
  { label: 'Marketplace', icon: Gem },
  { label: 'Promotions', icon: Globe2 },
  { label: 'Paper Trading', icon: Activity },
  { label: 'Settings', icon: Settings },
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
type AdminMission = { id: string; slug: string; title: string; description: string | null; status: string; approvalStatus: string; cadence: string; trigger: string; targetCount: number; rewardAmount: string; budgetPoints: string | null; issuedPoints: string; remainingPoints: string | null; reservedPoints: string; createdByUserId: string | null; approvedByUserId: string | null; approvedAt: string | null; startsAt: string | null; endsAt: string | null }
type AdminAuditEntry = { id: string; actor: { displayName: string; email: string }; action: string; entityType: string; entityId: string; reason: string; createdAt: string }
type AdminUser = { id: string; email: string; displayName: string; role: string; status: string; emailVerifiedAt: string | null; createdAt: string; lastLoginAt: string | null; sessionCount: number }
type AdminUserDetail = AdminUser & { recentSessions: { id: string; userAgent: string | null; createdAt: string; lastUsedAt: string; expiresAt: string; revokedAt: string | null; revokeReason: string | null }[] }
type PlatformConfig = {
  schemaVersion: 1
  countries: { code: string; name: string; enabled: boolean; complianceApproved: boolean; complianceEvidenceReference: string | null; defaultCurrencyCode: string | null; supportedLocales: string[] }[]
  currencies: { code: string; name: string; symbol: string; decimals: number; kind: 'FIAT' | 'CRYPTO' | 'POINTS'; enabled: boolean }[]
  networks: { code: string; name: string; family: string; chainId: string | null; nativeCurrencyCode: string | null; explorerUrl: string | null; confirmationsRequired: number; enabled: boolean }[]
  paymentProviders: { code: string; displayName: string; mode: 'DISABLED' | 'SANDBOX'; countries: string[]; currencies: string[]; methods: string[]; credentialReference: string | null; webhookSecretReference: string | null }[]
  adProviders: { code: string; displayName: string; mode: 'DISABLED' | 'SANDBOX'; placements: string[]; countries: string[]; rewarded: boolean }[]
  featureFlags: { rewards: boolean; paperTrading: boolean; virtualMiningSimulation: boolean; gameHub: boolean; marketplace: boolean; walletPreview: boolean; payments: boolean; deposits: boolean; withdrawals: boolean; realMining: boolean; tokenTransfers: boolean; liveTrading: boolean; rewardedAds: boolean }
}
type AdminConfigVersion = { id: string; version: number; baseVersion: number | null; status: string; reason: string; approvalReason: string | null; rejectionReason: string | null; createdAt: string; approvedAt: string | null; publishedAt: string | null; createdBy: { id: string; displayName: string; email: string }; approvedBy: { id: string; displayName: string; email: string } | null; publishedBy: { id: string; displayName: string; email: string } | null; config?: PlatformConfig }
type AdminConfigState = { published: { version: number; publishedAt: string | null; config: PlatformConfig }; versions: AdminConfigVersion[] }
type PaperInstrument = { id: string; symbol: string; name: string; priceUsd: string; priceMicros: string; quantityDecimals: number; quoteSource: string; quoteAsOf: string }
type PaperPosition = { symbol: string; name: string; quantity: string; averageEntryPriceUsd: string; marketPriceUsd: string; marketValueUsd: string; unrealizedPnlUsd: string }
type PaperOrder = { id: string; symbol: string; side: string; quantity: string; quotePriceUsd: string; executionPriceUsd: string; notionalUsd: string; feeUsd: string; realizedPnlUsd: string; spreadBps: number; slippageBps: number; quoteSource: string; quoteAsOf: string; createdAt: string }
type PaperPortfolio = { accountType: string; isRealMoney: false; cashBalanceUsd: string; positionsValueUsd: string; equityUsd: string; positions: PaperPosition[]; recentOrders: PaperOrder[] }
type PaperMarket = { marketData: string; isSynthetic: true; asOf: string; instruments: PaperInstrument[] }
type VirtualMiningLedgerEntry = { id: string; amount: string; balanceAfter: string; periodStart: string; periodEnd: string; createdAt: string }
type VirtualMiningState = { simulationOnly: true; realMining: false; tokenIssued: false; outputUnit: string; outputRatePerHour: string; totalSimulatedCredits: string; activeSession: { id: string; status: string; simulatedHashRateHps: number; outputRatePerHour: string; accruedCredits: string; startedAt: string; lastAccruedAt: string } | null; recentLedgerEntries: VirtualMiningLedgerEntry[] }
type UserProfile = { id: string; email: string; displayName: string; role: string; status: string; emailVerifiedAt: string | null; mfaEnabledAt?: string | null; createdAt: string }
type DeviceSession = { id: string; userAgent: string | null; createdAt: string; lastUsedAt: string; expiresAt: string; isCurrent: boolean; device: string }

function App() {
  const [session, setSession] = useState<AuthSession | null>(null)
  const [authBootstrapping, setAuthBootstrapping] = useState(true)
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot' | 'reset' | 'verify' | 'mfa'>('login')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authName, setAuthName] = useState('')
  const [authError, setAuthError] = useState('')
  const [authNotice, setAuthNotice] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [verificationToken, setVerificationToken] = useState('')
  const [mfaChallenge, setMfaChallenge] = useState('')
  const [mfaCode, setMfaCode] = useState('')
  const [mfaSetupSecret, setMfaSetupSecret] = useState('')
  const [mfaSetupPassword, setMfaSetupPassword] = useState('')
  const [mfaSetupUri, setMfaSetupUri] = useState('')
  const [mfaRecoveryCodes, setMfaRecoveryCodes] = useState<string[]>([])
  const [mfaPassword, setMfaPassword] = useState('')
  const [mfaSettingsBusy, setMfaSettingsBusy] = useState(false)
  const [authBusy, setAuthBusy] = useState(false)
  const activeSessionToken = useRef<string | null>(null)
  activeSessionToken.current = session?.accessToken ?? null
  const [rewards, setRewards] = useState<RewardsOverview | null>(null)
  const [rewardsLoading, setRewardsLoading] = useState(false)
  const [rewardsError, setRewardsError] = useState('')
  const [rewardActionBusy, setRewardActionBusy] = useState(false)
  const [adminMissions, setAdminMissions] = useState<AdminMission[]>([])
  const [adminAudit, setAdminAudit] = useState<AdminAuditEntry[]>([])
  const [adminLoading, setAdminLoading] = useState(false)
  const [adminBusy, setAdminBusy] = useState(false)
  const [adminError, setAdminError] = useState('')
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([])
  const [adminUsersCursor, setAdminUsersCursor] = useState<string | null>(null)
  const [adminUsersLoading, setAdminUsersLoading] = useState(false)
  const [adminUserSearch, setAdminUserSearch] = useState('')
  const [adminUserStatus, setAdminUserStatus] = useState('')
  const [adminUserRoleFilter, setAdminUserRoleFilter] = useState('')
  const [adminUserReason, setAdminUserReason] = useState('')
  const [adminUserBusyId, setAdminUserBusyId] = useState('')
  const [adminUserRoleDrafts, setAdminUserRoleDrafts] = useState<Record<string, string>>({})
  const [adminUserDetails, setAdminUserDetails] = useState<Record<string, AdminUserDetail>>({})
  const [expandedAdminUserId, setExpandedAdminUserId] = useState('')
  const [adminConfigState, setAdminConfigState] = useState<AdminConfigState | null>(null)
  const [adminConfigText, setAdminConfigText] = useState('')
  const [adminConfigReason, setAdminConfigReason] = useState('')
  const [adminConfigBusy, setAdminConfigBusy] = useState(false)
  const [newCurrency, setNewCurrency] = useState({ code: '', name: '', symbol: '', decimals: '2', kind: 'FIAT' as 'FIAT' | 'CRYPTO' | 'POINTS', enabled: true })
  const [newCountry, setNewCountry] = useState({ code: '', name: '', defaultCurrencyCode: '', supportedLocales: 'en', complianceApproved: false, complianceEvidenceReference: '' })
  const [newNetwork, setNewNetwork] = useState({ code: '', name: '', family: 'EVM' as 'EVM' | 'SOLANA' | 'TON' | 'BITCOIN' | 'OTHER', chainId: '', nativeCurrencyCode: '', explorerUrl: '', confirmationsRequired: '12' })
  const [newPaymentProvider, setNewPaymentProvider] = useState({ code: '', displayName: '', mode: 'DISABLED' as 'DISABLED' | 'SANDBOX', countries: '', currencies: '', methods: '', credentialReference: '', webhookSecretReference: '' })
  const [newAdProvider, setNewAdProvider] = useState({ code: '', displayName: '', mode: 'DISABLED' as 'DISABLED' | 'SANDBOX', placements: '', countries: '', rewarded: false })
  const [adminSlug, setAdminSlug] = useState('')
  const [adminTitle, setAdminTitle] = useState('')
  const [adminDescription, setAdminDescription] = useState('')
  const [adminReward, setAdminReward] = useState('10')
  const [adminBudget, setAdminBudget] = useState('')
  const [adminBudgetDrafts, setAdminBudgetDrafts] = useState<Record<string, string>>({})
  const [adminReason, setAdminReason] = useState('')
  const [paperMarket, setPaperMarket] = useState<PaperMarket | null>(null)
  const [paperPortfolio, setPaperPortfolio] = useState<PaperPortfolio | null>(null)
  const [paperInstrumentId, setPaperInstrumentId] = useState('')
  const [paperSide, setPaperSide] = useState<'BUY' | 'SELL'>('BUY')
  const [paperQuantity, setPaperQuantity] = useState('0.001')
  const [paperLoading, setPaperLoading] = useState(false)
  const [paperBusy, setPaperBusy] = useState(false)
  const [paperPendingKey, setPaperPendingKey] = useState('')
  const [paperError, setPaperError] = useState('')
  const [paperNotice, setPaperNotice] = useState('')
  const [miningState, setMiningState] = useState<VirtualMiningState | null>(null)
  const [miningLoading, setMiningLoading] = useState(false)
  const [miningBusy, setMiningBusy] = useState(false)
  const [miningError, setMiningError] = useState('')
  const [miningNotice, setMiningNotice] = useState('')
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [profileName, setProfileName] = useState('')
  const [profileLoading, setProfileLoading] = useState(false)
  const [profileBusy, setProfileBusy] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [profileNotice, setProfileNotice] = useState('')
  const [deviceSessions, setDeviceSessions] = useState<DeviceSession[]>([])
  const [sessionsLoading, setSessionsLoading] = useState(false)
  const [sessionsBusy, setSessionsBusy] = useState(false)
  const [sessionsError, setSessionsError] = useState('')
  const [sessionsNotice, setSessionsNotice] = useState('')
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1'
  const refreshInFlight = useRef<Promise<AuthSession | null> | null>(null)
  const refreshAccessSession = async (): Promise<AuthSession | null> => {
    if (refreshInFlight.current) return refreshInFlight.current
    const performRefresh = async (): Promise<AuthSession | null> => {
      try {
        const response = await fetch(apiBase + '/auth/refresh', { method: 'POST', credentials: 'include' })
        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            activeSessionToken.current = null
            setSession(null)
          }
          return null
        }
        const data = await response.json() as AuthSession
        activeSessionToken.current = data.accessToken
        setSession(data)
        return data
      } catch {
        return null
      }
    }
    const pending = typeof navigator !== 'undefined' && navigator.locks
      ? navigator.locks.request('apkaya-refresh-token', performRefresh)
      : performRefresh()
    refreshInFlight.current = pending
    try { return await pending }
    finally { if (refreshInFlight.current === pending) refreshInFlight.current = null }
  }
  const apiFetch = async (url: string, init: RequestInit = {}) => {
    const first = await fetch(url, { ...init, credentials: 'include' })
    if (first.status !== 401 || !activeSessionToken.current) return first
    const refreshed = await refreshAccessSession()
    if (!refreshed) return first
    const headers = new Headers(init.headers)
    headers.set('Authorization', 'Bearer ' + refreshed.accessToken)
    return fetch(url, { ...init, headers, credentials: 'include' })
  }
  useEffect(() => {
    void refreshAccessSession().finally(() => setAuthBootstrapping(false))
  }, [])
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const verification = params.get('verifyEmail')
    const passwordToken = params.get('resetPassword')
    if (verification) {
      window.history.replaceState({}, document.title, window.location.pathname)
      setVerificationToken(verification); setAuthMode('verify')
      setAuthNotice('Confirm your email address to activate your account.')
    } else if (passwordToken) {
      window.history.replaceState({}, document.title, window.location.pathname)
      setResetToken(passwordToken); setAuthMode('reset')
      setAuthNotice('Choose a new password. The reset link can only be used once.')
    }
  }, [])

  const [tab, setTab] = useState<Tab>('Overview')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const choose = (next: Tab) => { setTab(next); setMobileOpen(false) }
  const loadRewards = async () => {
    if (!session) return
    const requestToken = session.accessToken
    setRewardsLoading(true); setRewardsError('')
    try {
      const response = await apiFetch(apiBase + '/rewards/me', { headers: { Authorization: 'Bearer ' + requestToken } })
      const data = await response.json()
      if (activeSessionToken.current !== requestToken) return
      if (!response.ok) throw new Error(data.message || 'Unable to load rewards.')
      setRewards(data as RewardsOverview)
    } catch (error) {
      if (activeSessionToken.current === requestToken) setRewardsError(error instanceof Error ? error.message : 'Unable to load rewards.')
    } finally {
      if (activeSessionToken.current === requestToken) setRewardsLoading(false)
    }
  }
  useEffect(() => {
    setRewards(null); setRewardsError('')
    if (session) void loadRewards()
    else setRewardsLoading(false)
  }, [tab, session?.accessToken])
  const runRewardAction = async (action: 'check-in' | 'claim', missionId?: string) => {
    if (!session) return
    setRewardActionBusy(true); setRewardsError('')
    try {
      const endpoint = action === 'check-in' ? '/rewards/check-in' : '/rewards/missions/' + missionId + '/claim'
      const response = await apiFetch(apiBase + endpoint, { method: 'POST', headers: { Authorization: 'Bearer ' + session.accessToken, 'Content-Type': 'application/json' } })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Reward action failed.')
      setNotice(data.message || (data.alreadyClaimed ? 'This reward was already claimed.' : 'Reward action completed.'))
      await loadRewards()
    } catch (error) { setRewardsError(error instanceof Error ? error.message : 'Reward action failed.') }
    finally { setRewardActionBusy(false) }
  }
  const loadAdmin = async () => {
    if (!session || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) return
    const requestToken = session.accessToken
    setAdminLoading(true); setAdminError('')
    try {
      const headers = { Authorization: 'Bearer ' + requestToken }
      const params = new URLSearchParams({ limit: '25' })
      if (adminUserSearch.trim()) params.set('search', adminUserSearch.trim())
      if (adminUserStatus) params.set('status', adminUserStatus)
      if (adminUserRoleFilter) params.set('role', adminUserRoleFilter)
      const [missionsResponse, auditResponse, usersResponse, configResponse] = await Promise.all([
        apiFetch(apiBase + '/admin/missions', { headers }),
        apiFetch(apiBase + '/admin/audit?limit=20', { headers }),
        apiFetch(apiBase + '/admin/users?' + params.toString(), { headers }),
        apiFetch(apiBase + '/admin/config', { headers }),
      ])
      const [missionsData, auditData, usersData, configData] = await Promise.all([missionsResponse.json(), auditResponse.json(), usersResponse.json(), configResponse.json()])
      if (activeSessionToken.current !== requestToken) return
      if (!missionsResponse.ok) throw new Error(missionsData.message || 'Unable to load mission configuration.')
      if (!auditResponse.ok) throw new Error(auditData.message || 'Unable to load admin audit history.')
      if (!usersResponse.ok) throw new Error(usersData.message || 'Unable to load user directory.')
      if (!configResponse.ok) throw new Error(configData.message || 'Unable to load platform configuration.')
      setAdminMissions(missionsData as AdminMission[]); setAdminAudit(auditData.items as AdminAuditEntry[])
      setAdminUsers(usersData.items as AdminUser[]); setAdminUsersCursor(usersData.nextCursor ?? null)
      setAdminConfigState(configData as AdminConfigState)
      const editableVersion = (configData.versions as AdminConfigVersion[]).find(item => (item.status === 'DRAFT' || item.status === 'APPROVED') && item.config)
      setAdminConfigText(JSON.stringify(editableVersion?.config ?? configData.published.config, null, 2))
    } catch (error) {
      if (activeSessionToken.current === requestToken) setAdminError(error instanceof Error ? error.message : 'Unable to load admin data.')
    } finally {
      if (activeSessionToken.current === requestToken) setAdminLoading(false)
    }
  }
  const loadMoreAdminUsers = async () => {
    if (!session || !adminUsersCursor || adminUsersLoading) return
    const requestToken = session.accessToken
    const params = new URLSearchParams({ limit: '25', cursor: adminUsersCursor })
    if (adminUserSearch.trim()) params.set('search', adminUserSearch.trim())
    if (adminUserStatus) params.set('status', adminUserStatus)
    if (adminUserRoleFilter) params.set('role', adminUserRoleFilter)
    setAdminUsersLoading(true)
    try {
      const response = await apiFetch(apiBase + '/admin/users?' + params.toString(), { headers: { Authorization: 'Bearer ' + requestToken } })
      const data = await response.json()
      if (activeSessionToken.current !== requestToken) return
      if (!response.ok) throw new Error(data.message || 'Unable to load more users.')
      setAdminUsers(current => [...current, ...(data.items as AdminUser[])])
      setAdminUsersCursor(data.nextCursor ?? null)
    } catch (error) {
      if (activeSessionToken.current === requestToken) setAdminError(error instanceof Error ? error.message : 'Unable to load more users.')
    } finally {
      if (activeSessionToken.current === requestToken) setAdminUsersLoading(false)
    }
  }
  const toggleAdminUserDetails = async (userId: string) => {
    if (expandedAdminUserId === userId) { setExpandedAdminUserId(''); return }
    if (adminUserDetails[userId]) { setExpandedAdminUserId(userId); return }
    if (!session) return
    const requestToken = session.accessToken
    setAdminUserBusyId(userId); setAdminError('')
    try {
      const response = await apiFetch(apiBase + '/admin/users/' + encodeURIComponent(userId), { headers: { Authorization: 'Bearer ' + requestToken } })
      const data = await response.json()
      if (activeSessionToken.current !== requestToken) return
      if (!response.ok) throw new Error(data.message || 'Unable to load user details.')
      setAdminUserDetails(current => ({ ...current, [userId]: data as AdminUserDetail }))
      setExpandedAdminUserId(userId)
    } catch (error) {
      if (activeSessionToken.current === requestToken) setAdminError(error instanceof Error ? error.message : 'Unable to load user details.')
    } finally {
      if (activeSessionToken.current === requestToken) setAdminUserBusyId('')
    }
  }
  const runAdminUserAction = async (user: AdminUser, action: 'suspend' | 'reactivate' | 'close') => {
    if (!session) return
    if (adminUserReason.trim().length < 5) { setAdminError('Enter a reason of at least five characters before changing an account.'); return }
    const labels = { suspend: 'suspend', reactivate: 'reactivate', close: 'permanently close' }
    if (!window.confirm('Are you sure you want to ' + labels[action] + ' ' + user.email + '?')) return
    const requestToken = session.accessToken
    setAdminUserBusyId(user.id); setAdminError('')
    try {
      const response = await apiFetch(apiBase + '/admin/users/' + encodeURIComponent(user.id) + '/' + action, {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + requestToken, 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: adminUserReason.trim() }),
      })
      const data = await response.json()
      if (activeSessionToken.current !== requestToken) return
      if (!response.ok) throw new Error(data.message || 'Unable to update account.')
      setAdminUserReason(''); setAdminUserDetails(current => { const next = { ...current }; delete next[user.id]; return next })
      setNotice('Account updated. Existing sessions were revoked and the action was audited.')
      await loadAdmin()
    } catch (error) {
      if (activeSessionToken.current === requestToken) setAdminError(error instanceof Error ? error.message : 'Unable to update account.')
    } finally {
      if (activeSessionToken.current === requestToken) setAdminUserBusyId('')
    }
  }
  const saveAdminUserRole = async (user: AdminUser) => {
    if (!session) return
    const role = adminUserRoleDrafts[user.id] || user.role
    if (role === user.role) return
    if (adminUserReason.trim().length < 5) { setAdminError('Enter a reason of at least five characters before changing a role.'); return }
    if (!window.confirm('Change ' + user.email + ' from ' + user.role + ' to ' + role + '?')) return
    const requestToken = session.accessToken
    setAdminUserBusyId(user.id); setAdminError('')
    try {
      const response = await apiFetch(apiBase + '/admin/users/' + encodeURIComponent(user.id) + '/role', {
        method: 'PATCH',
        headers: { Authorization: 'Bearer ' + requestToken, 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, reason: adminUserReason.trim() }),
      })
      const data = await response.json()
      if (activeSessionToken.current !== requestToken) return
      if (!response.ok) throw new Error(data.message || 'Unable to change account role.')
      setAdminUserReason(''); setAdminUserRoleDrafts(current => ({ ...current, [user.id]: role }))
      setAdminUserDetails(current => { const next = { ...current }; delete next[user.id]; return next })
      setNotice('Account role updated. Existing sessions were revoked and the action was audited.')
      await loadAdmin()
    } catch (error) {
      if (activeSessionToken.current === requestToken) setAdminError(error instanceof Error ? error.message : 'Unable to change account role.')
    } finally {
      if (activeSessionToken.current === requestToken) setAdminUserBusyId('')
    }
  }
  useEffect(() => {
    setAdminMissions([]); setAdminAudit([]); setAdminUsers([]); setAdminUsersCursor(null); setAdminUserDetails({}); setExpandedAdminUserId(''); setAdminConfigState(null); setAdminConfigText(''); setAdminConfigReason(''); setAdminError('')
  }, [session?.accessToken])
  useEffect(() => {
    if (tab === 'Admin' && session) void loadAdmin()
  }, [tab, session?.accessToken])
  const parsedAdminConfig = (() => {
    try {
      const parsed = JSON.parse(adminConfigText) as PlatformConfig
      if (!parsed || parsed.schemaVersion !== 1
        || !Array.isArray(parsed.countries) || !Array.isArray(parsed.currencies)
        || !Array.isArray(parsed.networks) || !Array.isArray(parsed.paymentProviders)
        || !Array.isArray(parsed.adProviders) || !parsed.featureFlags) return null
      const validCurrencies = parsed.currencies.every(item => item && typeof item.code === 'string'
        && typeof item.name === 'string' && typeof item.symbol === 'string'
        && typeof item.decimals === 'number' && typeof item.enabled === 'boolean'
        && ['FIAT', 'CRYPTO', 'POINTS'].includes(item.kind))
      const validCountries = parsed.countries.every(item => item && typeof item.code === 'string'
        && typeof item.name === 'string' && typeof item.enabled === 'boolean'
        && typeof item.complianceApproved === 'boolean' && Array.isArray(item.supportedLocales)
        && item.supportedLocales.every(locale => typeof locale === 'string')
        && (item.complianceEvidenceReference === null || typeof item.complianceEvidenceReference === 'string')
        && (item.defaultCurrencyCode === null || typeof item.defaultCurrencyCode === 'string'))
      const validNetworks = parsed.networks.every(item => item && typeof item.code === 'string'
        && typeof item.name === 'string' && ['EVM', 'SOLANA', 'TON', 'BITCOIN', 'OTHER'].includes(item.family)
        && (item.chainId === null || typeof item.chainId === 'string')
        && (item.nativeCurrencyCode === null || typeof item.nativeCurrencyCode === 'string')
        && (item.explorerUrl === null || typeof item.explorerUrl === 'string')
        && typeof item.confirmationsRequired === 'number' && typeof item.enabled === 'boolean')
      const validPaymentProviders = parsed.paymentProviders.every(item => item && typeof item.code === 'string'
        && typeof item.displayName === 'string' && ['DISABLED', 'SANDBOX'].includes(item.mode)
        && Array.isArray(item.countries) && item.countries.every(value => typeof value === 'string')
        && Array.isArray(item.currencies) && item.currencies.every(value => typeof value === 'string')
        && Array.isArray(item.methods) && item.methods.every(value => typeof value === 'string')
        && (item.credentialReference === null || typeof item.credentialReference === 'string')
        && (item.webhookSecretReference === null || typeof item.webhookSecretReference === 'string'))
      const validAdProviders = parsed.adProviders.every(item => item && typeof item.code === 'string'
        && typeof item.displayName === 'string' && ['DISABLED', 'SANDBOX'].includes(item.mode)
        && Array.isArray(item.placements) && item.placements.every(value => typeof value === 'string')
        && Array.isArray(item.countries) && item.countries.every(value => typeof value === 'string')
        && typeof item.rewarded === 'boolean')
      return validCurrencies && validCountries && validNetworks && validPaymentProviders && validAdProviders ? parsed : null
    } catch { return null }
  })()
  const updateAdminConfig = (updater: (config: PlatformConfig) => PlatformConfig) => {
    if (!parsedAdminConfig) {
      setAdminError('The advanced JSON is invalid or incomplete. Correct it before using the structured editors.')
      return
    }
    setAdminConfigText(JSON.stringify(updater(parsedAdminConfig), null, 2))
    setAdminError('')
  }
  const addAdminCurrency = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const code = newCurrency.code.trim().toUpperCase()
    const decimals = Number(newCurrency.decimals)
    if (!/^[A-Z]{3}$/.test(code) || !newCurrency.name.trim() || !newCurrency.symbol.trim() || !Number.isInteger(decimals) || decimals < 0 || decimals > 18) {
      setAdminError('Enter a three-letter currency code, name, symbol and a decimal count from 0 to 18.')
      return
    }
    if (!parsedAdminConfig) { setAdminError('Correct the advanced JSON before adding a currency.'); return }
    if (parsedAdminConfig.currencies.some(item => item.code === code)) { setAdminError('That currency code already exists.'); return }
    updateAdminConfig(config => ({ ...config, currencies: [...config.currencies, { code, name: newCurrency.name.trim(), symbol: newCurrency.symbol.trim(), decimals, kind: newCurrency.kind, enabled: newCurrency.enabled }] }))
    setNewCurrency({ code: '', name: '', symbol: '', decimals: '2', kind: 'FIAT', enabled: true })
  }
  const addAdminCountry = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const code = newCountry.code.trim().toUpperCase()
    if (!/^[A-Z]{2}$/.test(code) || !newCountry.name.trim()) { setAdminError('Enter a valid two-letter ISO country code and country name.'); return }
    if (!parsedAdminConfig) { setAdminError('Correct the advanced JSON before adding a country.'); return }
    if (parsedAdminConfig.countries.some(item => item.code === code)) { setAdminError('That country code already exists.'); return }
    if (newCountry.defaultCurrencyCode && !parsedAdminConfig.currencies.some(item => item.code === newCountry.defaultCurrencyCode)) { setAdminError('Choose a default currency that exists in the currency registry.'); return }
    updateAdminConfig(config => ({ ...config, countries: [...config.countries, {
      code, name: newCountry.name.trim(), enabled: false, complianceApproved: newCountry.complianceApproved,
      complianceEvidenceReference: newCountry.complianceEvidenceReference.trim() || null,
      defaultCurrencyCode: newCountry.defaultCurrencyCode || null,
      supportedLocales: newCountry.supportedLocales.split(',').map(item => item.trim()).filter(Boolean),
    }] }))
    setNewCountry({ code: '', name: '', defaultCurrencyCode: '', supportedLocales: 'en', complianceApproved: false, complianceEvidenceReference: '' })
  }
  const updateAdminCountry = (code: string, patch: Partial<PlatformConfig['countries'][number]>) => updateAdminConfig(config => ({
    ...config,
    countries: config.countries.map(country => country.code !== code ? country : {
      ...country, ...patch,
      ...((patch.complianceApproved === false) ? { enabled: false } : {}),
      ...((patch.complianceEvidenceReference !== undefined && (!patch.complianceEvidenceReference || patch.complianceEvidenceReference.trim().length < 8)) ? { enabled: false } : {}),
    }),
  }))
  const removeAdminCountry = (code: string) => {
    if (!parsedAdminConfig) return
    if (parsedAdminConfig.paymentProviders.some(provider => provider.countries.includes(code)) || parsedAdminConfig.adProviders.some(provider => provider.countries.includes(code))) {
      setAdminError('This country is referenced by a provider entry. Remove those references in the advanced editor first.')
      return
    }
    updateAdminConfig(config => ({ ...config, countries: config.countries.filter(country => country.code !== code) }))
  }
  const splitAdminCodes = (value: string) => value.split(',').map(item => item.trim().toUpperCase()).filter(Boolean)
  const adminSecretReferencePattern = /^(vault|aws-secrets-manager|gcp-secret-manager):\/\/
  const validAdminCode = (value: string) => /^[A-Z0-9][A-Z0-9_-]{1,23}$/.test(value)
  const addAdminNetwork = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const code = newNetwork.code.trim().toUpperCase()
    const confirmationsRequired = Number(newNetwork.confirmationsRequired)
    if (!validAdminCode(code) || !newNetwork.name.trim() || !Number.isInteger(confirmationsRequired) || confirmationsRequired < 1 || confirmationsRequired > 10000) {
      setAdminError('Enter a valid network code, name and confirmation count from 1 to 10,000.')
      return
    }
    if (!parsedAdminConfig) { setAdminError('Correct the advanced JSON before adding a network.'); return }
    if (parsedAdminConfig.networks.some(item => item.code === code)) { setAdminError('That network code already exists.'); return }
    if (newNetwork.nativeCurrencyCode && !parsedAdminConfig.currencies.some(item => item.code === newNetwork.nativeCurrencyCode)) { setAdminError('Choose a native currency that exists in the currency registry.'); return }
    updateAdminConfig(config => ({ ...config, networks: [...config.networks, {
      code, name: newNetwork.name.trim(), family: newNetwork.family, chainId: newNetwork.chainId.trim() || null,
      nativeCurrencyCode: newNetwork.nativeCurrencyCode || null, explorerUrl: newNetwork.explorerUrl.trim() || null,
      confirmationsRequired, enabled: false,
    }] }))
    setNewNetwork({ code: '', name: '', family: 'EVM', chainId: '', nativeCurrencyCode: '', explorerUrl: '', confirmationsRequired: '12' })
  }
  const addAdminPaymentProvider = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const code = newPaymentProvider.code.trim().toUpperCase()
    const countries = splitAdminCodes(newPaymentProvider.countries)
    const currencies = splitAdminCodes(newPaymentProvider.currencies)
    const secretRefPattern = /^(vault|aws-secrets-manager|gcp-secret-manager):\/\//
    if (!validAdminCode(code) || !newPaymentProvider.displayName.trim()) { setAdminError('Enter a valid provider code and display name.'); return }
    if (!parsedAdminConfig) { setAdminError('Correct the advanced JSON before adding a provider.'); return }
    if (parsedAdminConfig.paymentProviders.some(item => item.code === code)) { setAdminError('That payment provider code already exists.'); return }
    if (countries.some(item => !parsedAdminConfig.countries.some(country => country.code === item))) { setAdminError('Every provider country must already exist in the country registry.'); return }
    if (currencies.some(item => !parsedAdminConfig.currencies.some(currency => currency.code === item))) { setAdminError('Every provider currency must already exist in the currency registry.'); return }
    if ([newPaymentProvider.credentialReference, newPaymentProvider.webhookSecretReference].some(value => value.trim() && !adminSecretReferencePattern.test(value.trim()))) {
      setAdminError('Provider credentials must be secret-manager reference URIs, never raw keys or secrets.')
      return
    }
    updateAdminConfig(config => ({ ...config, paymentProviders: [...config.paymentProviders, {
      code, displayName: newPaymentProvider.displayName.trim(), mode: newPaymentProvider.mode, countries, currencies,
      methods: splitAdminCodes(newPaymentProvider.methods), credentialReference: newPaymentProvider.credentialReference.trim() || null,
      webhookSecretReference: newPaymentProvider.webhookSecretReference.trim() || null,
    }] }))
    setNewPaymentProvider({ code: '', displayName: '', mode: 'DISABLED', countries: '', currencies: '', methods: '', credentialReference: '', webhookSecretReference: '' })
  }
  const addAdminAdProvider = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const code = newAdProvider.code.trim().toUpperCase()
    const countries = splitAdminCodes(newAdProvider.countries)
    if (!validAdminCode(code) || !newAdProvider.displayName.trim()) { setAdminError('Enter a valid ad provider code and display name.'); return }
    if (!parsedAdminConfig) { setAdminError('Correct the advanced JSON before adding an ad provider.'); return }
    if (parsedAdminConfig.adProviders.some(item => item.code === code)) { setAdminError('That ad provider code already exists.'); return }
    if (countries.some(item => !parsedAdminConfig.countries.some(country => country.code === item))) { setAdminError('Every ad provider country must already exist in the country registry.'); return }
    updateAdminConfig(config => ({ ...config, adProviders: [...config.adProviders, {
      code, displayName: newAdProvider.displayName.trim(), mode: newAdProvider.mode,
      placements: newAdProvider.placements.split(',').map(item => item.trim()).filter(Boolean), countries, rewarded: newAdProvider.rewarded,
    }] }))
    setNewAdProvider({ code: '', displayName: '', mode: 'DISABLED', placements: '', countries: '', rewarded: false })
  }
  const removeAdminNetwork = (code: string) => updateAdminConfig(config => ({ ...config, networks: config.networks.filter(item => item.code !== code) }))
  const removeAdminPaymentProvider = (code: string) => updateAdminConfig(config => ({ ...config, paymentProviders: config.paymentProviders.filter(item => item.code !== code) }))
  const removeAdminAdProvider = (code: string) => updateAdminConfig(config => ({ ...config, adProviders: config.adProviders.filter(item => item.code !== code) }))
  const removeAdminCurrency = (code: string) => {
    if (!parsedAdminConfig) return
    const referenced = parsedAdminConfig.countries.some(country => country.defaultCurrencyCode === code)
      || parsedAdminConfig.networks.some(network => network.nativeCurrencyCode === code)
      || parsedAdminConfig.paymentProviders.some(provider => provider.currencies.includes(code))
    if (referenced) { setAdminError('This currency is referenced by a country, network or provider. Update those references before removing it.'); return }
    updateAdminConfig(config => ({ ...config, currencies: config.currencies.filter(currency => currency.code !== code) }))
  }
  const createAdminConfigDraft = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!session || !adminConfigState) return
    if (adminConfigReason.trim().length < 5) { setAdminError('Enter a reason of at least five characters for this configuration draft.'); return }
    let config: PlatformConfig
    try { config = JSON.parse(adminConfigText) as PlatformConfig }
    catch { setAdminError('Configuration must be valid JSON before it can be submitted.'); return }
    const requestToken = session.accessToken
    setAdminConfigBusy(true); setAdminError('')
    try {
      const response = await apiFetch(apiBase + '/admin/config/drafts', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + requestToken, 'Content-Type': 'application/json' },
        body: JSON.stringify({ config, baseVersion: adminConfigState.published.version, reason: adminConfigReason.trim() }),
      })
      const data = await response.json()
      if (activeSessionToken.current !== requestToken) return
      if (!response.ok) {
        const validationIssues = Array.isArray(data.issues) ? data.issues : Array.isArray(data.message?.issues) ? data.message.issues : []
        const issueText = validationIssues.map((issue: { path: string; message: string }) => issue.path + ': ' + issue.message).join(' · ')
        throw new Error(issueText || data.message || 'Unable to create configuration draft.')
      }
      setAdminConfigReason('')
      setNotice('Configuration draft v' + data.version + ' created. A different super administrator must review and approve it.')
      await loadAdmin()
    } catch (error) {
      if (activeSessionToken.current === requestToken) setAdminError(error instanceof Error ? error.message : 'Unable to create configuration draft.')
    } finally {
      if (activeSessionToken.current === requestToken) setAdminConfigBusy(false)
    }
  }
  const runAdminConfigDecision = async (version: number, action: 'approve' | 'publish' | 'reject') => {
    if (!session) return
    if (adminConfigReason.trim().length < 5) { setAdminError('Enter a reason of at least five characters before reviewing this configuration.'); return }
    const labels = { approve: 'approve', publish: 'publish', reject: 'reject' }
    if (!window.confirm('Are you sure you want to ' + labels[action] + ' configuration v' + version + '?')) return
    const requestToken = session.accessToken
    setAdminConfigBusy(true); setAdminError('')
    try {
      const response = await apiFetch(apiBase + '/admin/config/' + version + '/' + action, {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + requestToken, 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: adminConfigReason.trim() }),
      })
      const data = await response.json()
      if (activeSessionToken.current !== requestToken) return
      if (!response.ok) throw new Error(data.message || 'Unable to ' + action + ' configuration.')
      setAdminConfigReason('')
      setNotice('Configuration v' + version + ' ' + (action === 'approve' ? 'approved' : action === 'publish' ? 'published' : 'rejected') + '.')
      await loadAdmin()
    } catch (error) {
      if (activeSessionToken.current === requestToken) setAdminError(error instanceof Error ? error.message : 'Unable to review configuration.')
    } finally {
      if (activeSessionToken.current === requestToken) setAdminConfigBusy(false)
    }
  }
  const createAdminMission = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); if (!session) return
    const requestToken = session.accessToken
    setAdminBusy(true); setAdminError('')
    try {
      const response = await apiFetch(apiBase + '/admin/missions', { method: 'POST', headers: { Authorization: 'Bearer ' + requestToken, 'Content-Type': 'application/json' }, body: JSON.stringify({ slug: adminSlug, title: adminTitle, description: adminDescription, cadence: 'DAILY', trigger: 'DAILY_CHECK_IN', targetCount: 1, rewardAmount: adminReward, budgetPoints: adminBudget, reason: adminReason }) })
      const data = await response.json()
      if (activeSessionToken.current !== requestToken) return
      if (!response.ok) throw new Error(data.message || 'Unable to create mission.')
      setAdminSlug(''); setAdminTitle(''); setAdminDescription(''); setAdminBudget(''); setAdminReason('')
      await loadAdmin(); setNotice('Mission created and audit record saved.')
    } catch (error) { if (activeSessionToken.current === requestToken) setAdminError(error instanceof Error ? error.message : 'Unable to create mission.') }
    finally { if (activeSessionToken.current === requestToken) setAdminBusy(false) }
  }
  const reviewAdminMission = async (mission: AdminMission, action: 'approve' | 'reject') => {
    if (!session || !adminReason.trim()) { setAdminError('Enter an approval or rejection reason first.'); return }
    const requestToken = session.accessToken
    setAdminBusy(true); setAdminError('')
    try {
      const response = await apiFetch(apiBase + '/admin/missions/' + mission.id + '/' + action, {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + requestToken, 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: adminReason })
      })
      const data = await response.json()
      if (activeSessionToken.current !== requestToken) return
      if (!response.ok) throw new Error(data.message || 'Unable to review campaign.')
      setAdminReason('')
      await loadAdmin()
      setNotice(action === 'approve' ? 'Campaign independently approved. It can now be activated.' : 'Campaign rejected and kept paused.')
    } catch (error) {
      if (activeSessionToken.current === requestToken) setAdminError(error instanceof Error ? error.message : 'Unable to review campaign.')
    } finally {
      if (activeSessionToken.current === requestToken) setAdminBusy(false)
    }
  }
  const saveMissionBudget = async (mission: AdminMission) => {
    if (!session || !adminReason.trim()) { setAdminError('Enter an operator reason before changing a campaign budget.'); return }
    const budgetPoints = adminBudgetDrafts[mission.id] ?? mission.budgetPoints ?? ''
    if (!/^\d+$/.test(budgetPoints) || BigInt(budgetPoints) <= 0n) { setAdminError('Enter a positive whole-number points budget.'); return }
    const requestToken = session.accessToken
    setAdminBusy(true); setAdminError('')
    try {
      const response = await apiFetch(apiBase + '/admin/missions/' + mission.id, {
        method: 'PATCH',
        headers: { Authorization: 'Bearer ' + requestToken, 'Content-Type': 'application/json' },
        body: JSON.stringify({ budgetPoints, reason: adminReason })
      })
      const data = await response.json()
      if (activeSessionToken.current !== requestToken) return
      if (!response.ok) throw new Error(data.message || 'Unable to update campaign budget.')
      setAdminReason('')
      await loadAdmin()
      setNotice('Budget updated. The campaign is paused and requires independent re-approval.')
    } catch (error) {
      if (activeSessionToken.current === requestToken) setAdminError(error instanceof Error ? error.message : 'Unable to update campaign budget.')
    } finally {
      if (activeSessionToken.current === requestToken) setAdminBusy(false)
    }
  }
  const changeMissionStatus = async (mission: AdminMission, status: 'ACTIVE' | 'PAUSED' | 'ENDED') => {
    if (!session || !adminReason.trim()) { setAdminError('Enter an operator reason before changing mission status.'); return }
    const requestToken = session.accessToken
    setAdminBusy(true); setAdminError('')
    try {
      const response = await apiFetch(apiBase + '/admin/missions/' + mission.id, { method: 'PATCH', headers: { Authorization: 'Bearer ' + requestToken, 'Content-Type': 'application/json' }, body: JSON.stringify({ status, reason: adminReason }) })
      const data = await response.json()
      if (activeSessionToken.current !== requestToken) return
      if (!response.ok) throw new Error(data.message || 'Unable to update mission.')
      setAdminReason(''); await loadAdmin(); setNotice('Mission status updated and audited.')
    } catch (error) { if (activeSessionToken.current === requestToken) setAdminError(error instanceof Error ? error.message : 'Unable to update mission.') }
    finally { if (activeSessionToken.current === requestToken) setAdminBusy(false) }
  }
  const loadPaperTrading = async () => {
    if (!session) return
    const requestToken = session.accessToken
    setPaperLoading(true); setPaperError('')
    try {
      const headers = { Authorization: 'Bearer ' + requestToken }
      const [marketResponse, portfolioResponse] = await Promise.all([
        apiFetch(apiBase + '/paper-trading/market', { headers }),
        apiFetch(apiBase + '/paper-trading/me', { headers }),
      ])
      const [marketData, portfolioData] = await Promise.all([marketResponse.json(), portfolioResponse.json()])
      if (activeSessionToken.current !== requestToken) return
      if (!marketResponse.ok) throw new Error(marketData.message || 'Unable to load synthetic market data.')
      if (!portfolioResponse.ok) throw new Error(portfolioData.message || 'Unable to load paper portfolio.')
      setPaperMarket(marketData as PaperMarket); setPaperPortfolio(portfolioData as PaperPortfolio)
      setPaperInstrumentId(current => current || marketData.instruments?.[0]?.id || '')
    } catch (error) {
      if (activeSessionToken.current === requestToken) setPaperError(error instanceof Error ? error.message : 'Unable to load paper trading.')
    } finally {
      if (activeSessionToken.current === requestToken) setPaperLoading(false)
    }
  }
  useEffect(() => {
    setPaperPortfolio(null); setPaperMarket(null); setPaperPendingKey(''); setPaperError('')
  }, [session?.accessToken])
  useEffect(() => {
    if (tab === 'Paper Trading' && session) void loadPaperTrading()
  }, [tab, session?.accessToken])
  const submitPaperOrder = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); if (!session) return
    const requestToken = session.accessToken
    const requestKey = paperPendingKey || crypto.randomUUID()
    setPaperPendingKey(requestKey)
    setPaperBusy(true); setPaperError(''); setPaperNotice('')
    try {
      const response = await apiFetch(apiBase + '/paper-trading/orders', { method: 'POST', headers: { Authorization: 'Bearer ' + requestToken, 'Content-Type': 'application/json' }, body: JSON.stringify({ idempotencyKey: requestKey, instrumentId: paperInstrumentId, side: paperSide, quantity: paperQuantity }) })
      const data = await response.json()
      if (activeSessionToken.current !== requestToken) return
      if (!response.ok) { setPaperPendingKey(''); throw new Error(data.message || 'Paper order was rejected.') }
      setPaperPendingKey('')
      const order = data.order
      setPaperNotice((data.alreadyProcessed ? 'Previously processed order: ' : 'Simulated order filled: ') + order.side + ' ' + order.quantity + ' ' + order.symbol + ' at $' + order.executionPriceUsd + '. Fee: $' + order.feeUsd + '.')
      await loadPaperTrading()
    } catch (error) { if (activeSessionToken.current === requestToken) setPaperError(error instanceof Error ? error.message : 'Paper order failed.') }
    finally { if (activeSessionToken.current === requestToken) setPaperBusy(false) }
  }
  const loadVirtualMining = async () => {
    if (!session) return
    const requestToken = session.accessToken
    setMiningLoading(true); setMiningError('')
    try {
      const response = await apiFetch(apiBase + '/virtual-mining/me', { headers: { Authorization: 'Bearer ' + requestToken } })
      const data = await response.json()
      if (activeSessionToken.current !== requestToken) return
      if (!response.ok) throw new Error(data.message || 'Unable to load virtual mining status.')
      setMiningState(data as VirtualMiningState)
    } catch (error) {
      if (activeSessionToken.current === requestToken) setMiningError(error instanceof Error ? error.message : 'Unable to load virtual mining status.')
    } finally {
      if (activeSessionToken.current === requestToken) setMiningLoading(false)
    }
  }
  useEffect(() => {
    setMiningState(null); setMiningError(''); setMiningNotice('')
  }, [session?.accessToken])
  useEffect(() => {
    if (tab !== 'Mining' || !session) return
    void loadVirtualMining()
    const refresh = window.setInterval(() => { void loadVirtualMining() }, 30_000)
    return () => window.clearInterval(refresh)
  }, [tab, session?.accessToken])
  const runMiningAction = async (action: 'start' | 'stop') => {
    if (!session) return
    const requestToken = session.accessToken
    setMiningBusy(true); setMiningError(''); setMiningNotice('')
    try {
      const response = await apiFetch(apiBase + '/virtual-mining/' + action, { method: 'POST', headers: { Authorization: 'Bearer ' + requestToken } })
      const data = await response.json()
      if (activeSessionToken.current !== requestToken) return
      if (!response.ok) throw new Error(data.message || 'Unable to ' + action + ' virtual mining.')
      setMiningNotice(data.message || (action === 'start' ? 'Simulation started.' : 'Simulation stopped.'))
      await loadVirtualMining()
    } catch (error) {
      if (activeSessionToken.current === requestToken) setMiningError(error instanceof Error ? error.message : 'Virtual mining action failed.')
    } finally {
      if (activeSessionToken.current === requestToken) setMiningBusy(false)
    }
  }
  const loadProfile = async () => {
    if (!session) return
    const requestToken = session.accessToken
    setProfileLoading(true); setProfileError('')
    try {
      const response = await apiFetch(apiBase + '/users/me', { headers: { Authorization: 'Bearer ' + requestToken } })
      const data = await response.json()
      if (activeSessionToken.current !== requestToken) return
      if (!response.ok) throw new Error(data.message || 'Unable to load account profile.')
      setProfile(data as UserProfile); setProfileName(data.displayName)
    } catch (error) {
      if (activeSessionToken.current === requestToken) setProfileError(error instanceof Error ? error.message : 'Unable to load account profile.')
    } finally {
      if (activeSessionToken.current === requestToken) setProfileLoading(false)
    }
  }
  useEffect(() => {
    setProfile(null); setProfileName(''); setProfileError(''); setProfileNotice('')
  }, [session?.accessToken])
  useEffect(() => { if (tab === 'Settings' && session) { void loadProfile(); void loadDeviceSessions() } }, [tab, session?.accessToken])
  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); if (!session) return
    const requestToken = session.accessToken
    setProfileBusy(true); setProfileError(''); setProfileNotice('')
    try {
      const response = await apiFetch(apiBase + '/users/me', { method: 'PATCH', headers: { Authorization: 'Bearer ' + requestToken, 'Content-Type': 'application/json' }, body: JSON.stringify({ displayName: profileName }) })
      const data = await response.json()
      if (activeSessionToken.current !== requestToken) return
      if (!response.ok) throw new Error(data.message || 'Unable to save profile.')
      setProfile(data as UserProfile)
      setSession(current => current ? { ...current, user: { ...current.user, displayName: data.displayName } } : current)
      setProfileName(data.displayName); setProfileNotice('Profile updated successfully.')
    } catch (error) {
      if (activeSessionToken.current === requestToken) setProfileError(error instanceof Error ? error.message : 'Unable to save profile.')
    } finally {
      if (activeSessionToken.current === requestToken) setProfileBusy(false)
    }
  }
  const beginMfaSetup = async () => {
    if (!session) return
    setMfaSettingsBusy(true); setSessionsError('')
    try {
      const response = await apiFetch(apiBase + '/auth/mfa/setup', { method: 'POST', headers: { Authorization: 'Bearer ' + session.accessToken, 'Content-Type': 'application/json' }, body: JSON.stringify({ password: mfaSetupPassword }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to start MFA setup.')
      setMfaSetupSecret(data.secret); setMfaSetupUri(data.otpauthUrl); setMfaCode(''); setMfaSetupPassword('')
    } catch (error) { setSessionsError(error instanceof Error ? error.message : 'Unable to start MFA setup.') }
    finally { setMfaSettingsBusy(false) }
  }
  const confirmMfa = async () => {
    if (!session) return
    setMfaSettingsBusy(true); setSessionsError('')
    try {
      const response = await apiFetch(apiBase + '/auth/mfa/confirm', { method: 'POST', headers: { Authorization: 'Bearer ' + session.accessToken, 'Content-Type': 'application/json' }, body: JSON.stringify({ code: mfaCode }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to enable MFA.')
      setMfaRecoveryCodes(data.recoveryCodes as string[]); setMfaSetupSecret(''); setMfaSetupUri(''); setMfaCode('')
      await loadProfile()
    } catch (error) { setSessionsError(error instanceof Error ? error.message : 'Unable to enable MFA.') }
    finally { setMfaSettingsBusy(false) }
  }
  const verifyAdminMfaStepUp = async () => {
    if (!session) return
    setMfaSettingsBusy(true); setSessionsError(''); setSessionsNotice('')
    try {
      const response = await apiFetch(apiBase + '/auth/mfa/step-up', { method: 'POST', headers: { Authorization: 'Bearer ' + session.accessToken, 'Content-Type': 'application/json' }, body: JSON.stringify({ password: mfaPassword, code: mfaCode }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to verify MFA.')
      setMfaPassword(''); setMfaCode(''); setSessionsNotice(data.message || 'MFA step-up verified.')
    } catch (error) { setSessionsError(error instanceof Error ? error.message : 'Unable to verify MFA.') }
    finally { setMfaSettingsBusy(false) }
  }
  const rotateMfaRecoveryCodes = async () => {
    if (!session) return
    setMfaSettingsBusy(true); setSessionsError('')
    try {
      const response = await apiFetch(apiBase + '/auth/mfa/recovery-codes/rotate', { method: 'POST', headers: { Authorization: 'Bearer ' + session.accessToken, 'Content-Type': 'application/json' }, body: JSON.stringify({ password: mfaPassword, code: mfaCode }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to rotate recovery codes.')
      setMfaRecoveryCodes(data.recoveryCodes as string[]); setMfaPassword(''); setMfaCode('')
      setSessionsNotice('Recovery codes rotated. Previous codes are no longer valid.')
    } catch (error) { setSessionsError(error instanceof Error ? error.message : 'Unable to rotate recovery codes.') }
    finally { setMfaSettingsBusy(false) }
  }
  const disableMfa = async () => {
    if (!session) return
    setMfaSettingsBusy(true); setSessionsError('')
    try {
      const response = await apiFetch(apiBase + '/auth/mfa/disable', { method: 'POST', headers: { Authorization: 'Bearer ' + session.accessToken, 'Content-Type': 'application/json' }, body: JSON.stringify({ password: mfaPassword, code: mfaCode }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to disable MFA.')
      setMfaPassword(''); setMfaCode(''); setSessionsNotice('MFA disabled. All active sessions were revoked; sign in again.')
      activeSessionToken.current = null; setSession(null); setProfile(null)
    } catch (error) { setSessionsError(error instanceof Error ? error.message : 'Unable to disable MFA.') }
    finally { setMfaSettingsBusy(false) }
  }
  const signOut = async () => {
    try {
      await fetch(apiBase + '/auth/logout', { method: 'POST', credentials: 'include' })
    } catch {
      // Local sign-out still clears the in-memory session when the API is unreachable.
    } finally {
      activeSessionToken.current = null
      setSession(null); setRewards(null); setPaperPortfolio(null); setPaperMarket(null); setPaperPendingKey(''); setTab('Overview')
    }
  }
  const loadDeviceSessions = async () => {
    if (!session) return
    setSessionsLoading(true); setSessionsError('')
    try {
      const response = await apiFetch(apiBase + '/auth/sessions', { headers: { Authorization: 'Bearer ' + session.accessToken } })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to load active sessions.')
      setDeviceSessions(data.sessions as DeviceSession[])
    } catch (error) {
      setSessionsError(error instanceof Error ? error.message : 'Unable to load active sessions.')
    } finally { setSessionsLoading(false) }
  }
  const revokeDeviceSession = async (sessionId: string) => {
    if (!session) return
    setSessionsBusy(true); setSessionsError(''); setSessionsNotice('')
    try {
      const response = await apiFetch(apiBase + '/auth/sessions/' + encodeURIComponent(sessionId), {
        method: 'DELETE', headers: { Authorization: 'Bearer ' + session.accessToken },
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to revoke this session.')
      if (deviceSessions.find(item => item.id === sessionId)?.isCurrent) {
        activeSessionToken.current = null
        setSession(null); setRewards(null); setPaperPortfolio(null); setPaperMarket(null); setPaperPendingKey(''); setTab('Overview')
      } else {
        setSessionsNotice('The selected device session has been revoked.')
        await loadDeviceSessions()
      }
    } catch (error) {
      setSessionsError(error instanceof Error ? error.message : 'Unable to revoke this session.')
    } finally { setSessionsBusy(false) }
  }
  const revokeAllDeviceSessions = async () => {
    if (!session) return
    setSessionsBusy(true); setSessionsError(''); setSessionsNotice('')
    try {
      const response = await apiFetch(apiBase + '/auth/logout-all', {
        method: 'POST', headers: { Authorization: 'Bearer ' + session.accessToken },
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to revoke sessions.')
      activeSessionToken.current = null
      setSession(null); setDeviceSessions([])
    } catch (error) {
      setSessionsError(error instanceof Error ? error.message : 'Unable to revoke sessions.')
    } finally { setSessionsBusy(false) }
  }
    const demoAction = (label: string) => setNotice(`${label} is a preview action. Connect approved services before enabling real transactions.`)
  const submitAuth = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setAuthBusy(true); setAuthError(''); setAuthNotice('')
    try {
      let endpoint = authMode === 'mfa' ? 'mfa/verify-login' : 'login'
      let payload: Record<string, string> = authMode === 'mfa'
        ? { challenge: mfaChallenge, code: mfaCode }
        : { email: authEmail, password: authPassword }
      if (authMode === 'register') {
        endpoint = 'register'
        payload = { email: authEmail, password: authPassword, displayName: authName }
      } else if (authMode === 'forgot') {
        endpoint = 'forgot-password'
        payload = { email: authEmail }
      } else if (authMode === 'reset') {
        endpoint = 'reset-password'
        payload = { token: resetToken, password: authPassword }
      } else if (authMode === 'verify') {
        endpoint = 'verify-email'
        payload = { token: verificationToken }
      }
      const response = await fetch(apiBase + '/auth/' + endpoint, { method: 'POST', credentials: authMode === 'login' ? 'include' : 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      const data = await response.json()
      if (!response.ok) throw new Error(Array.isArray(data.message) ? data.message.join(' ') : data.message || 'Unable to complete the request.')
      setAuthPassword('')
      if (authMode === 'login' && data.mfaRequired) {
        setMfaChallenge(data.challenge); setMfaCode('')
        setAuthMode('mfa'); setAuthNotice('Enter the current code from your authenticator app. A recovery code can also be used.')
      } else if (authMode === 'login' || authMode === 'mfa') {
        setSession(data as AuthSession); setMfaChallenge(''); setMfaCode('')
      } else {
        setAuthNotice(data.message || 'Request completed.')
        setAuthMode('login'); setResetToken(''); setVerificationToken('')
      }
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Unable to reach the API. Check that the backend is running.')
    } finally {
      setAuthBusy(false)
    }
  }
  const resendVerification = async () => {
    setAuthBusy(true); setAuthError(''); setAuthNotice('')
    try {
      const response = await fetch(apiBase + '/auth/resend-verification', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: authEmail }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to request a verification email.')
      setAuthNotice(data.message)
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Unable to request a verification email.')
    } finally {
      setAuthBusy(false)
    }
  }

  if (authBootstrapping && !session) return <div className="auth-screen"><div className="auth-card"><div className="brand-mark">A</div><h1>Restoring your secure session</h1><p>Checking your signed-in devices…</p></div></div>
  if (!session) return <div className="auth-screen"><div className="auth-card">
    <div className="auth-brand"><div className="brand-mark"><span>A</span><i /></div><div><div className="brand-name">APKAYA</div><div className="brand-tag">PLAY • EARN • ENHANCE • WIN</div></div></div>
    <div className="auth-eyebrow">YOUR UNIVERSE, CONNECTED</div>
    <h1>{authMode === 'mfa' ? 'Verify your sign-in.' : authMode === 'login' ? 'Welcome back.' : authMode === 'register' ? 'Create your account.' : authMode === 'forgot' ? 'Reset your password.' : authMode === 'reset' ? 'Choose a new password.' : 'Verify your email.'}</h1>
    <p className="auth-intro">{authMode === 'mfa' ? 'Your password was accepted. Complete the second factor to finish signing in.' : authMode === 'login' ? 'Sign in to continue to your ApkayA Rewards workspace.' : authMode === 'register' ? 'Create your account. You will need to verify your email before signing in.' : authMode === 'forgot' ? 'Enter your account email. If it exists, we will send reset instructions.' : authMode === 'reset' ? 'Your reset link is valid for a limited time and can only be used once.' : 'Confirm your email address to complete registration. This action happens only when you press the button below.'}</p>
    <form className="auth-form" onSubmit={submitAuth}>
      {authMode === 'register' && <label>Display name<input value={authName} onChange={e => setAuthName(e.target.value)} minLength={2} maxLength={60} required autoComplete="name" placeholder="Your display name" /></label>}
      {authMode !== 'reset' && authMode !== 'verify' && authMode !== 'mfa' && <label>Email address<input type="email" value={authEmail} onChange={e => setAuthEmail(e.target.value)} maxLength={254} required autoComplete="email" placeholder="you@example.com" /></label>}
      {authMode !== 'forgot' && authMode !== 'verify' && authMode !== 'mfa' && <label>{authMode === 'reset' ? 'New password' : 'Password'}<input type="password" value={authPassword} onChange={e => setAuthPassword(e.target.value)} minLength={authMode === 'login' ? 1 : 12} maxLength={128} required autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} placeholder={authMode === 'login' ? 'Your password' : '12+ characters · max 72 UTF-8 bytes'} /></label>}
      {authMode === 'mfa' && <label>Authenticator or recovery code<input inputMode="text" autoComplete="one-time-code" value={mfaCode} onChange={e => setMfaCode(e.target.value.toUpperCase())} maxLength={20} minLength={6} required placeholder="6-digit code or 20-character recovery code" /></label>}
      {authError && <div className="auth-error" role="alert">{authError}</div>}
      {authNotice && <div className="auth-notice" role="status">{authNotice}</div>}
      <button className="primary-button auth-submit" type="submit" disabled={authBusy}>{authBusy ? 'Please wait…' : authMode === 'mfa' ? 'Verify and sign in' : authMode === 'login' ? 'Sign in' : authMode === 'register' ? 'Create account' : authMode === 'forgot' ? 'Send reset instructions' : authMode === 'reset' ? 'Update password' : 'Verify email address'} <ChevronRight size={16}/></button>
    </form>
    {authMode === 'mfa' && <div className="auth-links"><button onClick={() => { setAuthMode('login'); setMfaChallenge(''); setMfaCode(''); setAuthError(''); setAuthNotice('') }}>Back to sign in</button></div>}
    {authMode === 'login' && <div className="auth-links"><button onClick={() => { setAuthMode('forgot'); setAuthError(''); setAuthNotice('') }}>Forgot password?</button>{authError.toLowerCase().includes('verify your email') && <button onClick={() => void resendVerification()} disabled={authBusy}>Resend verification email</button>}</div>}
    <div className="auth-switch">{authMode === 'mfa' ? 'Need to restart?' : authMode === 'login' ? 'New to ApkayA?' : authMode === 'register' ? 'Already have an account?' : 'Return to sign in?'} <button onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError(''); setAuthNotice('') }}>{authMode === 'login' ? 'Create an account' : 'Sign in'}</button></div>
    <div className="auth-foot"><ShieldCheck size={14}/> Verified email required · Account recovery enabled</div>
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
      <div className="profile-mini"><div className="avatar">AM</div><div className="profile-copy"><strong>{session.user.displayName}</strong><span>{session.user.email}</span></div><button className="icon-button profile-logout" title="Sign out" aria-label="Sign out" onClick={() => void signOut()}><LogOut size={16}/></button></div>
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
            <div className="stat-card"><div className="stat-top"><span>SIMULATED CASH</span><div className="stat-icon green-bg"><Wallet size={17}/></div></div><div className="stat-value"><span>$</span>{paperPortfolio.cashBalanceUsd}</div><div className="stat-foot"><span>USD virtual balance</span><span>Not withdrawable</span></div></div>
            <div className="stat-card"><div className="stat-top"><span>POSITION VALUE</span><div className="stat-icon blue-bg"><Coins size={17}/></div></div><div className="stat-value"><span>$</span>{paperPortfolio.positionsValueUsd}</div><div className="stat-foot"><span>At synthetic reference prices</span></div></div>
            <div className="stat-card"><div className="stat-top"><span>SIMULATED EQUITY</span><div className="stat-icon gold-bg"><Activity size={17}/></div></div><div className="stat-value"><span>$</span>{paperPortfolio.equityUsd}</div><div className="stat-foot"><span>Cash + positions</span></div></div>
          </div>}
          <div className="paper-layout">
            <div className="panel paper-order-panel"><div className="panel-kicker">PLACE A SIMULATED ORDER</div><h3>Market order</h3><form className="paper-order-form" onSubmit={submitPaperOrder}>
              <label>Side<select value={paperSide} disabled={paperBusy || Boolean(paperPendingKey)} onChange={e => setPaperSide(e.target.value as 'BUY' | 'SELL')}><option value="BUY">Buy</option><option value="SELL">Sell</option></select></label>
              <label>Instrument<select value={paperInstrumentId} disabled={paperBusy || Boolean(paperPendingKey)} onChange={e => setPaperInstrumentId(e.target.value)} required>{paperMarket?.instruments.map(instrument => <option value={instrument.id} key={instrument.id}>{instrument.symbol}</option>)}</select></label>
              <label>Quantity<input value={paperQuantity} disabled={paperBusy || Boolean(paperPendingKey)} onChange={e => setPaperQuantity(e.target.value)} inputMode="decimal" pattern="(?:0|[1-9][0-9]*)(?:\.[0-9]{1,8})?" required /></label>
              <button className="primary-button" type="submit" disabled={paperBusy || !paperInstrumentId}>{paperBusy ? 'Processing…' : paperPendingKey ? 'Retry same order' : 'Place paper order'} <ChevronRight size={15}/></button>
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
              {paperPortfolio.recentOrders.map(order => <div className="paper-order-row" key={order.id}><div><strong className={order.side === 'BUY' ? 'positive-value' : 'negative-value'}>{order.side} {order.symbol}</strong><span>{order.quantity} · {new Date(order.createdAt).toLocaleString()}</span></div><div><b>$</b>{order.notionalUsd}<span>Exec $ {order.executionPriceUsd} · fee $ {order.feeUsd} · spread {order.spreadBps}bps · slippage {order.slippageBps}bps</span></div></div>)}
            </div>
          </div>}
        </section> : tab === 'Mining' ? <section className="virtual-mining-page">
          <div className="rewards-summary panel"><div><div className="panel-kicker">MINING SIMULATOR</div><h2>Virtual mining studio</h2><p>Run a server-tracked simulation and watch virtual credits accrue over time.</p></div><div className="rewards-summary-icon"><Pickaxe size={30}/></div></div>
          <div className="mining-simulation-warning"><ShieldCheck size={17}/><div><strong>Simulation only — no real mining or token issuance</strong><span>Hashrate and output are illustrative. No blockchain network, mining hardware, APKYA token, cash balance or withdrawable asset is connected.</span></div></div>
          {miningError && <div className="auth-error" role="alert">{miningError}</div>}
          {miningNotice && <div className="notice"><CheckCircle2 size={16}/><span>{miningNotice}</span><button onClick={() => setMiningNotice('')} aria-label="Dismiss"><X size={15}/></button></div>}
          {miningLoading && !miningState && <div className="panel rewards-state">Loading virtual mining status…</div>}
          {miningState && <>
            <div className="mining-sim-grid">
              <div className="panel mining-balance-card"><div className="panel-kicker">TOTAL SIMULATED CREDITS</div><strong>{Number(miningState.totalSimulatedCredits).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:6})}</strong><span>{miningState.outputUnit} · not redeemable</span></div>
              <div className="panel mining-balance-card"><div className="panel-kicker">SIMULATED OUTPUT RATE</div><strong>{Number(miningState.outputRatePerHour).toLocaleString(undefined,{maximumFractionDigits:4})}</strong><span>{miningState.outputUnit} per hour while active</span></div>
              <div className="panel mining-balance-card"><div className="panel-kicker">SIMULATED HASHRATE</div><strong>{miningState.activeSession ? miningState.activeSession.simulatedHashRateHps.toLocaleString() : '—'}</strong><span>H/s · demonstration value only</span></div>
            </div>
            <div className="panel mining-session-panel">
              <div className="panel-heading"><div><div className="panel-kicker">SESSION CONTROL</div><h3>{miningState.activeSession ? 'Simulation is running' : 'No active session'}</h3></div><span className={miningState.activeSession ? 'status-tag status-live' : 'status-tag'}><i/>{miningState.activeSession ? 'Active' : 'Stopped'}</span></div>
              {miningState.activeSession && <div className="mining-session-details"><div><span>Session credits</span><strong>{Number(miningState.activeSession.accruedCredits).toLocaleString(undefined,{maximumFractionDigits:6})}</strong></div><div><span>Started</span><strong>{new Date(miningState.activeSession.startedAt).toLocaleString()}</strong></div><div><span>Last server accrual</span><strong>{new Date(miningState.activeSession.lastAccruedAt).toLocaleString()}</strong></div></div>}
              <div className="mining-controls"><p>Credits are calculated by the API from elapsed server time. Refreshing the page does not reset or accelerate accrual. Only one active session is allowed per account.</p>
                {miningState.activeSession ? <button className="outline-button" disabled={miningBusy} onClick={() => void runMiningAction('stop')}>{miningBusy ? 'Processing…' : 'Stop simulation'} <Pause size={15}/></button> : <button className="primary-button" disabled={miningBusy} onClick={() => void runMiningAction('start')}>{miningBusy ? 'Starting…' : 'Start simulation'} <Play size={15}/></button>}
              </div>
            </div>
            <div className="panel mining-ledger-panel"><div className="panel-heading"><div><div className="panel-kicker">ACCOUNT ACTIVITY</div><h3>Virtual mining ledger</h3></div><button className="subtle-button" onClick={() => void loadVirtualMining()} disabled={miningLoading}><RefreshCw size={14}/> Refresh</button></div>
              {miningState.recentLedgerEntries.length ? <div className="mining-ledger-list">{miningState.recentLedgerEntries.map(entry => <div className="mining-ledger-row" key={entry.id}><div><strong>Simulation accrual</strong><span>{new Date(entry.periodStart).toLocaleString()} – {new Date(entry.periodEnd).toLocaleString()}</span></div><div><strong>+{Number(entry.amount).toLocaleString(undefined,{maximumFractionDigits:6})}</strong><span>{new Date(entry.createdAt).toLocaleString()}</span></div></div>)}</div> : <div className="rewards-state">No simulated credits have accrued yet. Start a session to begin.</div>}
            </div>
          </>}
        </section> : tab === 'Settings' ? <section className="settings-page">
          <div className="rewards-summary panel"><div><div className="panel-kicker">ACCOUNT SETTINGS</div><h2>Your profile</h2><p>Manage the basic profile information attached to your ApkayA Rewards account.</p></div><div className="rewards-summary-icon"><Settings size={30}/></div></div>
          {profileError && <div className="auth-error" role="alert">{profileError}</div>}
          {profileNotice && <div className="notice"><ShieldCheck size={16}/><span>{profileNotice}</span><button onClick={() => setProfileNotice('')} aria-label="Dismiss"><X size={15}/></button></div>}
          {profileLoading && <div className="panel rewards-state">Loading account profile…</div>}
          {profile && <div className="panel profile-settings-panel">
            <form className="profile-form" onSubmit={saveProfile}>
              <label>Display name<input value={profileName} onChange={e => setProfileName(e.target.value)} minLength={2} maxLength={60} required /></label>
              <button className="primary-button" type="submit" disabled={profileBusy || profileName.trim() === profile.displayName}>{profileBusy ? 'Saving…' : 'Save profile'} <ChevronRight size={15}/></button>
            </form>
            <div className="profile-details">
              <div><span>Sign-in email</span><strong>{profile.email}</strong></div>
              <div><span>Account role</span><strong>{profile.role}</strong></div>
              <div><span>Account status</span><strong>{profile.status}</strong></div>
              <div><span>Email verification</span><strong>{profile.emailVerifiedAt ? 'Verified' : 'Not verified'}</strong></div>
              <div><span>Account created</span><strong>{new Date(profile.createdAt).toLocaleDateString()}</strong></div>
            </div>
            <p className="settings-note">Email verification and password recovery are enabled. Account role and status cannot be changed from this screen.</p>
          </div>}
          <div className="panel profile-settings-panel">
            <div className="panel-kicker">SECURITY</div><h3>Authenticator-based MFA</h3>
            <p className="settings-note">{profile?.mfaEnabledAt ? 'MFA is enabled. Sign-ins require an authenticator code or a one-time recovery code.' : 'Add a second factor to protect your account sign-ins.'}</p>
            {mfaSetupSecret && <div className="mfa-setup-box"><strong>Authenticator setup key</strong><code>{mfaSetupSecret}</code><p>Enter this key in your authenticator app, then confirm the six-digit code below.</p><a href={mfaSetupUri}>Open authenticator app</a><label>Authenticator code<input value={mfaCode} onChange={e => setMfaCode(e.target.value)} inputMode="numeric" maxLength={6} /></label><button className="primary-button" disabled={mfaSettingsBusy || !/^\d{6}$/.test(mfaCode)} onClick={() => void confirmMfa()}>Confirm and enable MFA</button></div>}
            {mfaRecoveryCodes.length > 0 && <div className="mfa-setup-box"><strong>Save your recovery codes now</strong><p>Each code works once. They are not stored in readable form and cannot be shown again.</p><div className="mfa-recovery-codes">{mfaRecoveryCodes.map(code => <code key={code}>{code}</code>)}</div><button className="outline-button" onClick={() => setMfaRecoveryCodes([])}>I have saved these codes</button></div>}
            {!profile?.mfaEnabledAt && !mfaSetupSecret && <div className="mfa-setup-box"><label>Confirm account password<input type="password" value={mfaSetupPassword} onChange={e => setMfaSetupPassword(e.target.value)} autoComplete="current-password" /></label><button className="outline-button" disabled={mfaSettingsBusy || !mfaSetupPassword} onClick={() => void beginMfaSetup()}>Set up authenticator MFA</button></div>}
            {profile?.mfaEnabledAt && <div className="mfa-setup-box"><label>Account password<input type="password" value={mfaPassword} onChange={e => setMfaPassword(e.target.value)} autoComplete="current-password" /></label><label>Current authenticator code<input value={mfaCode} onChange={e => setMfaCode(e.target.value)} inputMode="numeric" maxLength={6} /></label><button className="outline-button" disabled={mfaSettingsBusy || !mfaPassword || !/^\d{6}$/.test(mfaCode)} onClick={() => void verifyAdminMfaStepUp()}>Verify MFA for sensitive admin actions (5 minutes)</button><button className="outline-button" disabled={mfaSettingsBusy || !mfaPassword || !/^\d{6}$/.test(mfaCode)} onClick={() => void rotateMfaRecoveryCodes()}>Generate new recovery codes</button><button className="outline-button" disabled={mfaSettingsBusy || !mfaPassword || !/^\d{6}$/.test(mfaCode)} onClick={() => void disableMfa()}>Disable MFA and revoke sessions</button></div>}
            <div className="panel-kicker">ACTIVE SESSIONS</div><h3>Active device sessions</h3>
            <p className="settings-note">Review browsers and devices currently signed in to your account. Revoking a session immediately blocks its access tokens and refresh tokens.</p>
            {sessionsError && <div className="auth-error" role="alert">{sessionsError}</div>}
            {sessionsNotice && <div className="notice"><ShieldCheck size={16}/><span>{sessionsNotice}</span><button onClick={() => setSessionsNotice('')} aria-label="Dismiss"><X size={15}/></button></div>}
            {sessionsLoading ? <div className="rewards-state">Loading device sessions…</div> : deviceSessions.length === 0 ? <div className="rewards-state">No active device sessions were found.</div> : <div className="profile-details">
              {deviceSessions.map(device => <div key={device.id} className="session-row">
                <span>{device.isCurrent ? 'This device · current session' : 'Signed-in device'}<small>{device.device}</small><small>Last active {new Date(device.lastUsedAt).toLocaleString()}</small><small>Expires {new Date(device.expiresAt).toLocaleDateString()}</small></span>
                <button className="outline-button" disabled={sessionsBusy} onClick={() => void revokeDeviceSession(device.id)}>Revoke</button>
              </div>)}
            </div>}
            <button className="outline-button" disabled={sessionsBusy || deviceSessions.length === 0} onClick={() => void revokeAllDeviceSessions()}>Sign out all devices</button>
          </div>
          </div>}
        </section> : tab === 'Admin' ? <section className="admin-page">
          <div className="rewards-summary panel"><div><div className="panel-kicker">ADMIN CONTROL PLANE</div><h2>Account and mission management</h2><p>Administrative changes are role-protected and recorded in the append-only audit log.</p></div><div className="rewards-summary-icon"><ShieldCheck size={30}/></div></div>
          {adminError && <div className="auth-error" role="alert">{adminError}</div>}
          <AdminRewardRiskWorkspace apiBase={apiBase} session={session} apiFetch={apiFetch}/>
          <Card className="admin-config-astryx" padding={4}>
            <AstryxStack gap={3}>
              <div className="admin-config-heading">
                <div><div className="panel-kicker">PLATFORM CONFIGURATION</div><AstryxHeading level={3}>Configuration center</AstryxHeading><p className="admin-note">Manage country, currency, network, provider and feature availability through versioned changes.</p></div>
                <AstryxBadge variant="success" label={'Published v' + (adminConfigState?.published.version ?? 0)}/>
              </div>
              <div className="admin-config-warning"><ShieldCheck size={16}/><span>Sandbox and catalogue configuration only. Live payments, deposits, withdrawals, real mining, token transfers, live trading and rewarded ads are blocked in this release.</span></div>
              <div className="admin-config-domain">
                <div className="admin-config-domain-heading"><div><strong>Currencies</strong><small>Manage display and catalogue currencies. Codes are immutable after creation; referenced currencies cannot be removed.</small></div><AstryxBadge variant="info" label={(parsedAdminConfig?.currencies.length ?? 0) + ' entries'}/></div>
                <form className="admin-config-domain-form" onSubmit={addAdminCurrency}>
                  <label>Code<input value={newCurrency.code} onChange={event => setNewCurrency(value => ({ ...value, code: event.target.value.toUpperCase().slice(0, 3) }))} maxLength={3} placeholder="USD" required/></label>
                  <label>Name<input value={newCurrency.name} onChange={event => setNewCurrency(value => ({ ...value, name: event.target.value }))} maxLength={80} placeholder="US Dollar" required/></label>
                  <label>Symbol<input value={newCurrency.symbol} onChange={event => setNewCurrency(value => ({ ...value, symbol: event.target.value }))} maxLength={8} placeholder="$" required/></label>
                  <label>Decimals<input type="number" min="0" max="18" step="1" value={newCurrency.decimals} onChange={event => setNewCurrency(value => ({ ...value, decimals: event.target.value }))} required/></label>
                  <label>Kind<select value={newCurrency.kind} onChange={event => setNewCurrency(value => ({ ...value, kind: event.target.value as 'FIAT' | 'CRYPTO' | 'POINTS' }))}><option value="FIAT">Fiat</option><option value="CRYPTO">Crypto</option><option value="POINTS">Points</option></select></label>
                  <label className="admin-config-check"><input type="checkbox" checked={newCurrency.enabled} onChange={event => setNewCurrency(value => ({ ...value, enabled: event.target.checked }))}/> Enabled for display</label>
                  <AstryxButton label="Add currency" variant="secondary" type="submit" isDisabled={!parsedAdminConfig || adminConfigBusy}/>
                </form>
                <div className="admin-config-entry-list">
                  {(parsedAdminConfig?.currencies ?? []).map(currency => <div className="admin-config-entry" key={currency.code}>
                    <div className="admin-config-entry-title"><strong>{currency.code}</strong><span>{currency.enabled ? 'Enabled' : 'Disabled'}</span><button type="button" className="text-button" onClick={() => removeAdminCurrency(currency.code)} disabled={adminConfigBusy}>Remove</button></div>
                    <div className="admin-config-entry-fields">
                      <label>Name<input value={currency.name} onChange={event => updateAdminConfig(config => ({ ...config, currencies: config.currencies.map(item => item.code === currency.code ? { ...item, name: event.target.value } : item) }))}/></label>
                      <label>Symbol<input value={currency.symbol} onChange={event => updateAdminConfig(config => ({ ...config, currencies: config.currencies.map(item => item.code === currency.code ? { ...item, symbol: event.target.value } : item) }))}/></label>
                      <label>Decimals<input type="number" min="0" max="18" step="1" value={currency.decimals} onChange={event => updateAdminConfig(config => ({ ...config, currencies: config.currencies.map(item => item.code === currency.code ? { ...item, decimals: Number(event.target.value) } : item) }))}/></label>
                      <label>Kind<select value={currency.kind} onChange={event => updateAdminConfig(config => ({ ...config, currencies: config.currencies.map(item => item.code === currency.code ? { ...item, kind: event.target.value as 'FIAT' | 'CRYPTO' | 'POINTS' } : item) }))}><option value="FIAT">Fiat</option><option value="CRYPTO">Crypto</option><option value="POINTS">Points</option></select></label>
                      <label className="admin-config-check"><input type="checkbox" checked={currency.enabled} onChange={event => updateAdminConfig(config => ({ ...config, currencies: config.currencies.map(item => item.code === currency.code ? { ...item, enabled: event.target.checked } : item) }))}/> Enabled</label>
                    </div>
                  </div>)}
                  {!parsedAdminConfig && <p className="admin-note">Structured editors are paused while the advanced JSON has syntax errors.</p>}
                </div>
              </div>
              <div className="admin-config-domain">
                <div className="admin-config-domain-heading"><div><strong>Countries</strong><small>Country activation is blocked unless compliance approval and an evidence reference are both recorded.</small></div><AstryxBadge variant="info" label={(parsedAdminConfig?.countries.length ?? 0) + ' entries'}/></div>
                <form className="admin-config-domain-form admin-config-country-form" onSubmit={addAdminCountry}>
                  <label>ISO code<input value={newCountry.code} onChange={event => setNewCountry(value => ({ ...value, code: event.target.value.toUpperCase().slice(0, 2) }))} maxLength={2} placeholder="PH" required/></label>
                  <label>Country name<input value={newCountry.name} onChange={event => setNewCountry(value => ({ ...value, name: event.target.value }))} maxLength={100} placeholder="Philippines" required/></label>
                  <label>Default currency<select value={newCountry.defaultCurrencyCode} onChange={event => setNewCountry(value => ({ ...value, defaultCurrencyCode: event.target.value }))}><option value="">Not set</option>{(parsedAdminConfig?.currencies ?? []).map(currency => <option key={currency.code} value={currency.code}>{currency.code} · {currency.name}</option>)}</select></label>
                  <label>Locales<input value={newCountry.supportedLocales} onChange={event => setNewCountry(value => ({ ...value, supportedLocales: event.target.value }))} placeholder="en, fil"/></label>
                  <label>Compliance evidence reference<input value={newCountry.complianceEvidenceReference} onChange={event => setNewCountry(value => ({ ...value, complianceEvidenceReference: event.target.value }))} maxLength={250} placeholder="evidence://approval-record"/></label>
                  <label className="admin-config-check"><input type="checkbox" checked={newCountry.complianceApproved} onChange={event => setNewCountry(value => ({ ...value, complianceApproved: event.target.checked }))}/> Compliance approved</label>
                  <AstryxButton label="Add country" variant="secondary" type="submit" isDisabled={!parsedAdminConfig || adminConfigBusy}/>
                </form>
                <div className="admin-config-entry-list">
                  {(parsedAdminConfig?.countries ?? []).map(country => {
                    const canEnable = country.complianceApproved && Boolean(country.complianceEvidenceReference && country.complianceEvidenceReference.trim().length >= 8)
                    return <div className="admin-config-entry" key={country.code}>
                      <div className="admin-config-entry-title"><strong>{country.code} · {country.name}</strong><span>{country.enabled ? 'Enabled' : 'Disabled'}</span><button type="button" className="text-button" onClick={() => removeAdminCountry(country.code)} disabled={adminConfigBusy}>Remove</button></div>
                      <div className="admin-config-entry-fields">
                        <label>Name<input value={country.name} onChange={event => updateAdminCountry(country.code, { name: event.target.value })}/></label>
                        <label>Default currency<select value={country.defaultCurrencyCode ?? ''} onChange={event => updateAdminCountry(country.code, { defaultCurrencyCode: event.target.value || null })}><option value="">Not set</option>{(parsedAdminConfig?.currencies ?? []).map(currency => <option key={currency.code} value={currency.code}>{currency.code}</option>)}</select></label>
                        <label>Locales<input value={country.supportedLocales.join(', ')} onChange={event => updateAdminCountry(country.code, { supportedLocales: event.target.value.split(',').map(item => item.trim()).filter(Boolean) })}/></label>
                        <label>Compliance evidence reference<input value={country.complianceEvidenceReference ?? ''} onChange={event => updateAdminCountry(country.code, { complianceEvidenceReference: event.target.value || null })} maxLength={250}/></label>
                        <label className="admin-config-check"><input type="checkbox" checked={country.complianceApproved} onChange={event => updateAdminCountry(country.code, { complianceApproved: event.target.checked })}/> Compliance approved</label>
                        <label className="admin-config-check"><input type="checkbox" checked={country.enabled} disabled={!canEnable} onChange={event => updateAdminCountry(country.code, { enabled: event.target.checked })}/> Enabled for launch</label>
                      </div>
                      {!canEnable && <small className="admin-config-inline-warning">Activation locked: record compliance approval and an evidence reference of at least 8 characters.</small>}
                    </div>
                  })}
                </div>
              </div>
              <div className="admin-config-domain">
                <div className="admin-config-domain-heading"><div><strong>Blockchain networks</strong><small>Catalogue metadata only. Adding a network does not connect an RPC provider or enable deposits/withdrawals.</small></div><AstryxBadge variant="info" label={(parsedAdminConfig?.networks.length ?? 0) + ' entries'}/></div>
                <form className="admin-config-domain-form" onSubmit={addAdminNetwork}>
                  <label>Network code<input value={newNetwork.code} onChange={event => setNewNetwork(value => ({ ...value, code: event.target.value.toUpperCase().slice(0, 24) }))} maxLength={24} placeholder="ETHEREUM" required/></label>
                  <label>Name<input value={newNetwork.name} onChange={event => setNewNetwork(value => ({ ...value, name: event.target.value }))} maxLength={100} placeholder="Ethereum Mainnet" required/></label>
                  <label>Family<select value={newNetwork.family} onChange={event => setNewNetwork(value => ({ ...value, family: event.target.value as 'EVM' | 'SOLANA' | 'TON' | 'BITCOIN' | 'OTHER' }))}><option value="EVM">EVM</option><option value="SOLANA">Solana</option><option value="TON">TON</option><option value="BITCOIN">Bitcoin</option><option value="OTHER">Other</option></select></label>
                  <label>Chain ID<input value={newNetwork.chainId} onChange={event => setNewNetwork(value => ({ ...value, chainId: event.target.value }))} maxLength={80} placeholder="1"/></label>
                  <label>Native currency<select value={newNetwork.nativeCurrencyCode} onChange={event => setNewNetwork(value => ({ ...value, nativeCurrencyCode: event.target.value }))}><option value="">Not set</option>{(parsedAdminConfig?.currencies ?? []).map(currency => <option key={currency.code} value={currency.code}>{currency.code}</option>)}</select></label>
                  <label>Explorer URL<input value={newNetwork.explorerUrl} onChange={event => setNewNetwork(value => ({ ...value, explorerUrl: event.target.value }))} maxLength={500} placeholder="https://..."/></label>
                  <label>Confirmations<input type="number" min="1" max="10000" step="1" value={newNetwork.confirmationsRequired} onChange={event => setNewNetwork(value => ({ ...value, confirmationsRequired: event.target.value }))} required/></label>
                  <AstryxButton label="Add network (disabled)" variant="secondary" type="submit" isDisabled={!parsedAdminConfig || adminConfigBusy}/>
                </form>
                <div className="admin-config-entry-list">
                  {(parsedAdminConfig?.networks ?? []).map(network => <div className="admin-config-entry" key={network.code}>
                    <div className="admin-config-entry-title"><strong>{network.code} · {network.name}</strong><span>{network.enabled ? 'Enabled' : 'Disabled'}</span><button type="button" className="text-button" onClick={() => removeAdminNetwork(network.code)} disabled={adminConfigBusy}>Remove</button></div>
                    <div className="admin-config-entry-fields">
                      <label>Name<input value={network.name} onChange={event => updateAdminConfig(config => ({ ...config, networks: config.networks.map(item => item.code === network.code ? { ...item, name: event.target.value } : item) }))}/></label>
                      <label>Family<select value={network.family} onChange={event => updateAdminConfig(config => ({ ...config, networks: config.networks.map(item => item.code === network.code ? { ...item, family: event.target.value as 'EVM' | 'SOLANA' | 'TON' | 'BITCOIN' | 'OTHER' } : item) }))}><option value="EVM">EVM</option><option value="SOLANA">Solana</option><option value="TON">TON</option><option value="BITCOIN">Bitcoin</option><option value="OTHER">Other</option></select></label>
                      <label>Chain ID<input value={network.chainId ?? ''} onChange={event => updateAdminConfig(config => ({ ...config, networks: config.networks.map(item => item.code === network.code ? { ...item, chainId: event.target.value || null } : item) }))}/></label>
                      <label>Native currency<select value={network.nativeCurrencyCode ?? ''} onChange={event => updateAdminConfig(config => ({ ...config, networks: config.networks.map(item => item.code === network.code ? { ...item, nativeCurrencyCode: event.target.value || null } : item) }))}><option value="">Not set</option>{(parsedAdminConfig?.currencies ?? []).map(currency => <option key={currency.code} value={currency.code}>{currency.code}</option>)}</select></label>
                      <label>Explorer URL<input value={network.explorerUrl ?? ''} onChange={event => updateAdminConfig(config => ({ ...config, networks: config.networks.map(item => item.code === network.code ? { ...item, explorerUrl: event.target.value || null } : item) }))}/></label>
                      <label>Confirmations<input type="number" min="1" max="10000" value={network.confirmationsRequired} onChange={event => updateAdminConfig(config => ({ ...config, networks: config.networks.map(item => item.code === network.code ? { ...item, confirmationsRequired: Number(event.target.value) } : item) }))}/></label>
                      <label className="admin-config-check"><input type="checkbox" checked={network.enabled} onChange={event => updateAdminConfig(config => ({ ...config, networks: config.networks.map(item => item.code === network.code ? { ...item, enabled: event.target.checked } : item) }))}/> Enabled in catalogue</label>
                    </div>
                  </div>)}
                </div>
              </div>
              <div className="admin-config-domain">
                <div className="admin-config-domain-heading"><div><strong>Payment providers</strong><small>Sandbox metadata only. Credentials are secret-manager references; raw keys and secrets must never be entered here.</small></div><AstryxBadge variant="info" label={(parsedAdminConfig?.paymentProviders.length ?? 0) + ' entries'}/></div>
                <form className="admin-config-domain-form" onSubmit={addAdminPaymentProvider}>
                  <label>Provider code<input value={newPaymentProvider.code} onChange={event => setNewPaymentProvider(value => ({ ...value, code: event.target.value.toUpperCase().slice(0, 24) }))} maxLength={24} placeholder="XENDIT" required/></label>
                  <label>Display name<input value={newPaymentProvider.displayName} onChange={event => setNewPaymentProvider(value => ({ ...value, displayName: event.target.value }))} maxLength={100} placeholder="Xendit Sandbox" required/></label>
                  <label>Mode<select value={newPaymentProvider.mode} onChange={event => setNewPaymentProvider(value => ({ ...value, mode: event.target.value as 'DISABLED' | 'SANDBOX' }))}><option value="DISABLED">Disabled</option><option value="SANDBOX">Sandbox</option></select></label>
                  <label>Countries (comma-separated)<input value={newPaymentProvider.countries} onChange={event => setNewPaymentProvider(value => ({ ...value, countries: event.target.value }))} placeholder="PH, US"/></label>
                  <label>Currencies (comma-separated)<input value={newPaymentProvider.currencies} onChange={event => setNewPaymentProvider(value => ({ ...value, currencies: event.target.value }))} placeholder="PHP, USD"/></label>
                  <label>Methods (comma-separated)<input value={newPaymentProvider.methods} onChange={event => setNewPaymentProvider(value => ({ ...value, methods: event.target.value }))} placeholder="CARD, EWALLET"/></label>
                  <label>Credential reference<input value={newPaymentProvider.credentialReference} onChange={event => setNewPaymentProvider(value => ({ ...value, credentialReference: event.target.value }))} placeholder="vault://payments/provider-key"/></label>
                  <label>Webhook secret reference<input value={newPaymentProvider.webhookSecretReference} onChange={event => setNewPaymentProvider(value => ({ ...value, webhookSecretReference: event.target.value }))} placeholder="aws-secrets-manager://..."/></label>
                  <AstryxButton label="Add provider" variant="secondary" type="submit" isDisabled={!parsedAdminConfig || adminConfigBusy}/>
                </form>
                <div className="admin-config-entry-list">
                  {(parsedAdminConfig?.paymentProviders ?? []).map(provider => <div className="admin-config-entry" key={provider.code}>
                    <div className="admin-config-entry-title"><strong>{provider.code} · {provider.displayName}</strong><span>{provider.mode}</span><button type="button" className="text-button" onClick={() => removeAdminPaymentProvider(provider.code)} disabled={adminConfigBusy}>Remove</button></div>
                    <div className="admin-config-entry-fields">
                      <label>Display name<input value={provider.displayName} onChange={event => updateAdminConfig(config => ({ ...config, paymentProviders: config.paymentProviders.map(item => item.code === provider.code ? { ...item, displayName: event.target.value } : item) }))}/></label>
                      <label>Mode<select value={provider.mode} onChange={event => updateAdminConfig(config => ({ ...config, paymentProviders: config.paymentProviders.map(item => item.code === provider.code ? { ...item, mode: event.target.value as 'DISABLED' | 'SANDBOX' } : item) }))}><option value="DISABLED">Disabled</option><option value="SANDBOX">Sandbox</option></select></label>
                      <label>Countries<input value={provider.countries.join(', ')} onChange={event => updateAdminConfig(config => ({ ...config, paymentProviders: config.paymentProviders.map(item => item.code === provider.code ? { ...item, countries: splitAdminCodes(event.target.value) } : item) }))}/></label>
                      <label>Currencies<input value={provider.currencies.join(', ')} onChange={event => updateAdminConfig(config => ({ ...config, paymentProviders: config.paymentProviders.map(item => item.code === provider.code ? { ...item, currencies: splitAdminCodes(event.target.value) } : item) }))}/></label>
                      <label>Methods<input value={provider.methods.join(', ')} onChange={event => updateAdminConfig(config => ({ ...config, paymentProviders: config.paymentProviders.map(item => item.code === provider.code ? { ...item, methods: event.target.value.split(',').map(value => value.trim()).filter(Boolean) } : item) }))}/></label>
                      <label>Credential reference<input value={provider.credentialReference ?? ''} onChange={event => { const value = event.target.value; if (value.trim() && !adminSecretReferencePattern.test(value.trim())) { setAdminError('Use a secret-manager reference URI; never enter a raw credential.'); return } updateAdminConfig(config => ({ ...config, paymentProviders: config.paymentProviders.map(item => item.code === provider.code ? { ...item, credentialReference: value || null } : item) })) }}/></label>
                      <label>Webhook secret reference<input value={provider.webhookSecretReference ?? ''} onChange={event => { const value = event.target.value; if (value.trim() && !adminSecretReferencePattern.test(value.trim())) { setAdminError('Use a secret-manager reference URI; never enter a raw webhook secret.'); return } updateAdminConfig(config => ({ ...config, paymentProviders: config.paymentProviders.map(item => item.code === provider.code ? { ...item, webhookSecretReference: value || null } : item) })) }}/></label>
                    </div>
                  </div>)}
                </div>
              </div>
              <div className="admin-config-domain">
                <div className="admin-config-domain-heading"><div><strong>Advertising providers</strong><small>Sandbox metadata only. Rewarded ads remain blocked until a separate network-policy and release approval.</small></div><AstryxBadge variant="info" label={(parsedAdminConfig?.adProviders.length ?? 0) + ' entries'}/></div>
                <form className="admin-config-domain-form" onSubmit={addAdminAdProvider}>
                  <label>Provider code<input value={newAdProvider.code} onChange={event => setNewAdProvider(value => ({ ...value, code: event.target.value.toUpperCase().slice(0, 24) }))} maxLength={24} placeholder="AD_NETWORK" required/></label>
                  <label>Display name<input value={newAdProvider.displayName} onChange={event => setNewAdProvider(value => ({ ...value, displayName: event.target.value }))} maxLength={100} placeholder="Ad network sandbox" required/></label>
                  <label>Mode<select value={newAdProvider.mode} onChange={event => setNewAdProvider(value => ({ ...value, mode: event.target.value as 'DISABLED' | 'SANDBOX' }))}><option value="DISABLED">Disabled</option><option value="SANDBOX">Sandbox</option></select></label>
                  <label>Placements (comma-separated)<input value={newAdProvider.placements} onChange={event => setNewAdProvider(value => ({ ...value, placements: event.target.value }))} placeholder="REWARDED_VIDEO, OFFER_WALL"/></label>
                  <label>Countries (comma-separated)<input value={newAdProvider.countries} onChange={event => setNewAdProvider(value => ({ ...value, countries: event.target.value }))} placeholder="PH, US"/></label>
                  <label className="admin-config-check"><input type="checkbox" checked={newAdProvider.rewarded} onChange={event => setNewAdProvider(value => ({ ...value, rewarded: event.target.checked }))}/> Rewarded format supported</label>
                  <AstryxButton label="Add ad provider" variant="secondary" type="submit" isDisabled={!parsedAdminConfig || adminConfigBusy}/>
                </form>
                <div className="admin-config-entry-list">
                  {(parsedAdminConfig?.adProviders ?? []).map(provider => <div className="admin-config-entry" key={provider.code}>
                    <div className="admin-config-entry-title"><strong>{provider.code} · {provider.displayName}</strong><span>{provider.mode}</span><button type="button" className="text-button" onClick={() => removeAdminAdProvider(provider.code)} disabled={adminConfigBusy}>Remove</button></div>
                    <div className="admin-config-entry-fields">
                      <label>Display name<input value={provider.displayName} onChange={event => updateAdminConfig(config => ({ ...config, adProviders: config.adProviders.map(item => item.code === provider.code ? { ...item, displayName: event.target.value } : item) }))}/></label>
                      <label>Mode<select value={provider.mode} onChange={event => updateAdminConfig(config => ({ ...config, adProviders: config.adProviders.map(item => item.code === provider.code ? { ...item, mode: event.target.value as 'DISABLED' | 'SANDBOX' } : item) }))}><option value="DISABLED">Disabled</option><option value="SANDBOX">Sandbox</option></select></label>
                      <label>Placements<input value={provider.placements.join(', ')} onChange={event => updateAdminConfig(config => ({ ...config, adProviders: config.adProviders.map(item => item.code === provider.code ? { ...item, placements: event.target.value.split(',').map(value => value.trim()).filter(Boolean) } : item) }))}/></label>
                      <label>Countries<input value={provider.countries.join(', ')} onChange={event => updateAdminConfig(config => ({ ...config, adProviders: config.adProviders.map(item => item.code === provider.code ? { ...item, countries: splitAdminCodes(event.target.value) } : item) }))}/></label>
                      <label className="admin-config-check"><input type="checkbox" checked={provider.rewarded} onChange={event => updateAdminConfig(config => ({ ...config, adProviders: config.adProviders.map(item => item.code === provider.code ? { ...item, rewarded: event.target.checked } : item) }))}/> Rewarded format</label>
                    </div>
                  </div>)}
                </div>
              </div>
              <details className="admin-config-advanced">
                <summary>Advanced JSON editor · feature flags</summary>
                <p className="admin-note">Use this editor for feature flags. The API remains authoritative and rejects production-only capabilities in this release.</p>
                <textarea value={adminConfigText} onChange={event => setAdminConfigText(event.target.value)} rows={18} spellCheck={false} aria-label="Advanced platform configuration JSON"/>
              </details>
              <form className="admin-config-form" onSubmit={createAdminConfigDraft}>
                <label>Change reason<input value={adminConfigReason} onChange={event => setAdminConfigReason(event.target.value)} minLength={5} maxLength={500} required placeholder="Describe what is changing and why"/></label>
                <div className="admin-config-actions">
                  <AstryxButton label="Create configuration draft" variant="primary" isLoading={adminConfigBusy} isDisabled={!adminConfigState || adminConfigReason.trim().length < 5} type="submit"/>
                  <span>Drafts require independent super-admin approval before publication.</span>
                </div>
              </form>
              <div className="admin-config-versions">
                <div className="panel-kicker">VERSION HISTORY & APPROVAL</div>
                {(adminConfigState?.versions ?? []).length === 0 && <p className="rewards-empty">No published configuration yet. The application is using safe defaults.</p>}
                {(adminConfigState?.versions ?? []).map(version => {
                  const isSuperAdmin = session?.user.role === 'SUPER_ADMIN'
                  const isCreator = version.createdBy.id === session?.user.id
                  const isApprover = version.approvedBy?.id === session?.user.id
                  const versionConfig = version.config
                  return <Card key={version.id} className="admin-config-version" variant="muted" padding={3}>
                    <AstryxStack gap={2}>
                      <div className="admin-config-version-top">
                        <div><strong>Version {version.version}</strong><small>Created by {version.createdBy.displayName} · {new Date(version.createdAt).toLocaleString()}</small></div>
                        <AstryxBadge variant={version.status === 'PUBLISHED' ? 'success' : version.status === 'REJECTED' ? 'error' : version.status === 'APPROVED' ? 'info' : 'warning'} label={version.status}/>
                      </div>
                      <p>{version.reason}</p>
                      {version.approvalReason && <small>Approval: {version.approvalReason}</small>}
                      {version.approvedBy && <small>Approved by {version.approvedBy.displayName} · {version.approvedAt ? new Date(version.approvedAt).toLocaleString() : ''}</small>}
                      {version.publishedBy && <small>Published by {version.publishedBy.displayName} · {version.publishedAt ? new Date(version.publishedAt).toLocaleString() : ''}</small>}
                      {version.rejectionReason && <small>Rejection: {version.rejectionReason}</small>}
                      {versionConfig && <button className="text-button" type="button" onClick={() => setAdminConfigText(JSON.stringify(versionConfig, null, 2))}>Load this version into editor</button>}
                      {isSuperAdmin && version.status === 'DRAFT' && !isCreator && <div className="admin-config-review-actions"><AstryxButton label="Approve" variant="secondary" isDisabled={adminConfigBusy || adminConfigReason.trim().length < 5} onClick={() => void runAdminConfigDecision(version.version, 'approve')}/><AstryxButton label="Reject" variant="destructive" isDisabled={adminConfigBusy || adminConfigReason.trim().length < 5} onClick={() => void runAdminConfigDecision(version.version, 'reject')}/></div>}
                      {isSuperAdmin && version.status === 'APPROVED' && isApprover && <AstryxButton label="Publish approved version" variant="primary" isDisabled={adminConfigBusy || adminConfigReason.trim().length < 5} onClick={() => void runAdminConfigDecision(version.version, 'publish')}/>}
                    </AstryxStack>
                  </Card>
                })}
              </div>
            </AstryxStack>
          </Card>
          <div className="panel admin-users-panel">
            <div className="panel-heading"><div><div className="panel-kicker">ACCOUNT DIRECTORY</div><h3>User management</h3><p className="admin-note">Search accounts, review verification and session metadata, and apply audited account controls.</p></div><button className="subtle-button" onClick={() => void loadAdmin()} disabled={adminLoading}>Refresh <RefreshCw size={14}/></button></div>
            <form className="admin-user-filters" onSubmit={event => { event.preventDefault(); void loadAdmin() }}>
              <label>Search<input value={adminUserSearch} onChange={event => setAdminUserSearch(event.target.value)} placeholder="Email, display name or user ID" maxLength={120}/></label>
              <label>Status<select value={adminUserStatus} onChange={event => setAdminUserStatus(event.target.value)}><option value="">All statuses</option><option value="ACTIVE">Active</option><option value="SUSPENDED">Suspended</option><option value="CLOSED">Closed</option></select></label>
              <label>Role<select value={adminUserRoleFilter} onChange={event => setAdminUserRoleFilter(event.target.value)}><option value="">All roles</option><option value="USER">User</option><option value="SUPPORT">Support</option><option value="ADMIN">Admin</option><option value="SUPER_ADMIN">Super admin</option></select></label>
              <button className="primary-button" type="submit" disabled={adminLoading}>Apply filters <Search size={14}/></button>
            </form>
            <label className="admin-user-reason">Reason required for account actions<input value={adminUserReason} onChange={event => setAdminUserReason(event.target.value)} minLength={5} maxLength={500} placeholder="Document the operational reason for this action"/></label>
            {adminLoading && <p className="rewards-empty">Loading user directory…</p>}
            {!adminLoading && adminUsers.length === 0 && <p className="rewards-empty">No accounts match the current filters.</p>}
            <div className="admin-user-list">
              {adminUsers.map(user => {
                const isSuperAdmin = session?.user.role === 'SUPER_ADMIN'
                const canManageTarget = user.id !== session?.user.id && user.role !== 'SUPER_ADMIN' && (isSuperAdmin || user.role === 'USER' || user.role === 'SUPPORT')
                const busy = adminUserBusyId === user.id
                const details = adminUserDetails[user.id]
                return <div className="admin-user-card" key={user.id}>
                  <div className="admin-user-main">
                    <div className="admin-user-identity"><strong>{user.displayName}</strong><span>{user.email}</span><small>{user.id}</small></div>
                    <div className="admin-user-meta"><span className={'admin-status ' + user.status.toLowerCase()}>{user.status}</span><span className="admin-role-label">{user.role}</span><small>{user.emailVerifiedAt ? 'Email verified' : 'Email unverified'}</small><small>{user.sessionCount} recorded sessions</small></div>
                    <div className="admin-user-actions">
                      <button className="outline-button" disabled={busy} onClick={() => void toggleAdminUserDetails(user.id)}>{expandedAdminUserId === user.id ? 'Hide details' : 'Details'}</button>
                      {user.status === 'ACTIVE' && canManageTarget && <button className="outline-button" disabled={busy} onClick={() => void runAdminUserAction(user, 'suspend')}>Suspend</button>}
                      {user.status === 'SUSPENDED' && canManageTarget && <button className="outline-button" disabled={busy} onClick={() => void runAdminUserAction(user, 'reactivate')}>Reactivate</button>}
                      {isSuperAdmin && canManageTarget && user.status !== 'CLOSED' && <button className="text-button" disabled={busy} onClick={() => void runAdminUserAction(user, 'close')}>Close account</button>}
                    </div>
                  </div>
                  {isSuperAdmin && canManageTarget && user.status !== 'CLOSED' && <div className="admin-user-role-editor"><label>Change role<select value={adminUserRoleDrafts[user.id] || user.role} onChange={event => setAdminUserRoleDrafts(current => ({ ...current, [user.id]: event.target.value }))}><option value="USER">User</option><option value="SUPPORT">Support</option><option value="ADMIN">Admin</option></select></label><button className="outline-button" disabled={busy || (adminUserRoleDrafts[user.id] || user.role) === user.role} onClick={() => void saveAdminUserRole(user)}>Save role</button></div>}
                  {expandedAdminUserId === user.id && details && <div className="admin-user-details"><div><span>Created</span><strong>{new Date(details.createdAt).toLocaleString()}</strong></div><div><span>Last sign-in</span><strong>{details.lastLoginAt ? new Date(details.lastLoginAt).toLocaleString() : 'No sign-in recorded'}</strong></div><div><span>Recorded sessions</span><strong>{details.sessionCount}</strong></div><div className="admin-user-session-list"><strong>Recent device sessions</strong>{details.recentSessions.length === 0 ? <small>No session records.</small> : details.recentSessions.map(device => <small key={device.id}>{device.userAgent || 'Unknown device'} · {device.revokedAt ? 'Revoked' : new Date(device.expiresAt).toLocaleDateString() + ' expiry'}{device.revokeReason ? ' · ' + device.revokeReason : ''}</small>)}</div></div>}
                  {expandedAdminUserId === user.id && !details && busy && <p className="rewards-empty">Loading account details…</p>}
                </div>
              })}
            </div>
            {adminUsersCursor && <button className="outline-button admin-load-more" disabled={adminUsersLoading} onClick={() => void loadMoreAdminUsers()}>{adminUsersLoading ? 'Loading…' : 'Load more users'}</button>}
          </div>
          <div className="panel admin-create"><div className="panel-kicker">NEW MISSION</div><h3>Create daily check-in mission</h3><p className="admin-note">Only the verified daily check-in trigger is enabled. Additional triggers remain disabled until their trusted event verifiers are implemented.</p>
            <form className="admin-mission-form" onSubmit={createAdminMission}>
              <label>Mission slug<input value={adminSlug} onChange={e => setAdminSlug(e.target.value)} pattern="[a-z0-9]+(-[a-z0-9]+)*" minLength={2} maxLength={80} required placeholder="daily-check-in-bonus" /></label>
              <label>Mission title<input value={adminTitle} onChange={e => setAdminTitle(e.target.value)} minLength={2} maxLength={120} required placeholder="Daily check-in bonus" /></label>
              <label>Description<input value={adminDescription} onChange={e => setAdminDescription(e.target.value)} maxLength={500} placeholder="What the user needs to do" /></label>
              <label>Points reward per eligible user<input type="number" inputMode="numeric" min="1" step="1" value={adminReward} onChange={e => setAdminReward(e.target.value)} required /></label>
              <label>Total campaign points budget<input type="number" inputMode="numeric" min="1" step="1" value={adminBudget} onChange={e => setAdminBudget(e.target.value)} required placeholder="Set a finite points cap" /></label>
              <p className="admin-note">New campaigns start paused. A different SUPER_ADMIN must approve them before an administrator can activate them.</p>
              <label className="admin-reason">Operator reason<input value={adminReason} onChange={e => setAdminReason(e.target.value)} minLength={5} maxLength={500} required placeholder="Why is this mission being created?" /></label>
              <button className="primary-button" type="submit" disabled={adminBusy}>Create mission <ChevronRight size={15}/></button>
            </form>
          </div>
          <div className="panel admin-mission-list"><div className="panel-heading"><div><div className="panel-kicker">CONFIGURATION</div><h3>Mission catalogue</h3></div><button className="subtle-button" onClick={() => void loadAdmin()}>Refresh <Activity size={14}/></button></div>
            {adminLoading && <p className="rewards-empty">Loading administrator data…</p>}
            {!adminLoading && adminMissions.length === 0 && <p className="rewards-empty">No missions configured.</p>}
            {adminMissions.map(mission => <div className="admin-mission-row" key={mission.id}>
              <div>
                <strong>{mission.title}</strong>
                <span>{mission.slug} · {mission.cadence} · {mission.trigger}</span>
                <small>{mission.rewardAmount} points per claim · budget {mission.budgetPoints ?? 'not configured'} · issued {mission.issuedPoints} · reserved {mission.reservedPoints} · available {mission.remainingPoints ?? '—'}</small>
                <small>Approval: {mission.approvalStatus}{mission.approvedByUserId ? ' · independently approved' : ''}</small>
                <div className="admin-user-role-editor">
                  <label>Campaign points budget<input type="number" min="1" step="1" value={adminBudgetDrafts[mission.id] ?? mission.budgetPoints ?? ''} placeholder="Required budget" onChange={event => setAdminBudgetDrafts(current => ({ ...current, [mission.id]: event.target.value }))} /></label>
                  <button className="outline-button" disabled={adminBusy || !(adminBudgetDrafts[mission.id] ?? mission.budgetPoints)} onClick={() => void saveMissionBudget(mission)}>Save budget</button>
                </div>
              </div>
              <div className="admin-mission-controls">
                <span className={'admin-status ' + mission.status.toLowerCase()}>{mission.status}</span>
                {mission.approvalStatus === 'PENDING_APPROVAL' && session?.user.role === 'SUPER_ADMIN' && mission.createdByUserId !== session.user.id && <button className="outline-button" disabled={adminBusy} onClick={() => void reviewAdminMission(mission, 'approve')}>Approve</button>}
                {mission.approvalStatus === 'PENDING_APPROVAL' && session?.user.role === 'SUPER_ADMIN' && mission.createdByUserId !== session.user.id && <button className="text-button" disabled={adminBusy} onClick={() => void reviewAdminMission(mission, 'reject')}>Reject</button>}
                {mission.status === 'ACTIVE' ? <button className="outline-button" disabled={adminBusy} onClick={() => void changeMissionStatus(mission, 'PAUSED')}>Pause</button> : mission.approvalStatus === 'APPROVED' && mission.status !== 'ENDED' && <button className="outline-button" disabled={adminBusy || mission.remainingPoints === null || BigInt(mission.remainingPoints) < BigInt(mission.rewardAmount)} onClick={() => void changeMissionStatus(mission, 'ACTIVE')}>Activate</button>}
                <button className="text-button" disabled={adminBusy || mission.status === 'ENDED'} onClick={() => void changeMissionStatus(mission, 'ENDED')}>End</button>
              </div>
            </div>)}
          </div>
          <div className="panel admin-audit"><div className="panel-kicker">IMMUTABLE HISTORY</div><h3>Recent administrator actions</h3>
            {adminAudit.length === 0 && <p className="rewards-empty">Admin changes will appear here.</p>}
            {adminAudit.map(entry => <div className="reward-history-row" key={entry.id}><div><strong>{entry.action} · {entry.entityType}</strong><span>{entry.actor.displayName} · {entry.reason} · {new Date(entry.createdAt).toLocaleString()}</span></div></div>)}
          </div>
        </section> : tab === 'Promotions' ? <CreatorPromotionWorkspace apiBase={apiBase} session={session} apiFetch={apiFetch}/> : <section className="tab-placeholder panel"><div className="placeholder-icon">{tab === 'Wallet' ? <Wallet/> : tab === 'Mining' ? <Pickaxe/> : tab === 'Game Hub' ? <Swords/> : tab === 'Rewards' ? <Gift/> : <Gem/>}</div><div className="panel-kicker">APKAYA {tab.toUpperCase()}</div><h2>{tab} experience</h2><p>This area is part of the product prototype. Connect approved services and complete the required security, legal and operational reviews before enabling live features.</p><div className="placeholder-cards"><div><ShieldCheck/><strong>Secure by design</strong><span>Server-authoritative actions and audited changes.</span></div><div><Settings/><strong>Admin configurable</strong><span>Country, provider and feature availability.</span></div><div><Globe2/><strong>Built to expand</strong><span>Multi-region and multi-currency ready architecture.</span></div></div><button className="primary-button" onClick={() => choose('Overview')}>Back to overview <ChevronRight size={16}/></button></section>}
        <footer className="footer"><span>© 2026 APKAYA. All rights reserved.</span><span>Preview environment · No real assets, mining or payouts connected.</span><span><ShieldCheck size={13}/> Built with security in mind</span></footer>
      </div>
    </main>
  </div>
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><Theme theme={apkayaTheme} mode="dark"><App /></Theme></React.StrictMode>)