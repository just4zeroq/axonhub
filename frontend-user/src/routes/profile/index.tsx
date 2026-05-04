import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/auth-store'
import { api, type APIKey } from '@/lib/api-client'

export const Route = createFileRoute('/profile/')({
  component: ProfilePage,
})

function maskKey(key: string): string {
  if (key.length <= 8) return key
  return key.slice(0, 6) + '*'.repeat(key.length - 10) + key.slice(-4)
}

function ProfilePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuthStore()
  const [keyError, setKeyError] = useState('')

  if (!isAuthenticated) {
    navigate({ to: '/auth/login' })
    return null
  }

  const { data: tokenData, refetch: refetchTokens } = useQuery({
    queryKey: ['token-history'],
    queryFn: () => api.tokens.balance(),
  })
  const { data: apiKeys, refetch: refetchKeys } = useQuery({
    queryKey: ['api-keys'],
    queryFn: () => api.apiKeys.list(),
  })

  // Create key dialog state
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [newKeyName, setNewKeyName] = useState('')
  const [createdKey, setCreatedKey] = useState<APIKey | null>(null)
  const [copied, setCopied] = useState(false)

  const handleCreateKey = async () => {
    setKeyError('')
    try {
      const key = await api.apiKeys.create(newKeyName || undefined)
      setCreatedKey(key)
      refetchKeys()
    } catch (err) {
      setKeyError((err as Error).message)
    }
  }

  const handleCopy = async (key: string) => {
    try {
      await navigator.clipboard.writeText(key)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback for older browsers
      const ta = document.createElement('textarea')
      ta.value = key
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleToggleStatus = async (key: APIKey) => {
    try {
      const newStatus = key.status === 'enabled' ? 'disabled' : 'enabled'
      await api.apiKeys.updateStatus(key.id, newStatus)
      refetchKeys()
    } catch (err) {
      setKeyError((err as Error).message)
    }
  }

  const handleRevokeKey = async (keyId: number) => {
    try {
      await api.apiKeys.revoke(keyId)
      refetchKeys()
    } catch (err) {
      setKeyError((err as Error).message)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 relative z-10">
      <h1 className="text-2xl font-bold gradient-text-cyber mb-6">{t('profile.title')}</h1>

      {/* User info */}
      <div className="glass-card p-6 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#00b4d8]/30 to-[#7c3aed]/30 flex items-center justify-center text-xl font-bold">
            {user?.nickname?.[0]?.toUpperCase() ?? '?'}
          </div>
          <div>
            <div className="font-semibold">{user?.nickname}</div>
            <div className="text-sm text-muted-foreground">{user?.email}</div>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-4">
          <div className="glass-card px-4 py-3">
            <span className="text-sm text-muted-foreground">{t('profile.balance')}: </span>
            <span className="font-bold text-[#00b4d8]">{(tokenData?.balance ?? user?.token_balance ?? 0).toLocaleString()}</span>
          </div>
          <Link to="/profile/transactions" className="text-xs text-[#00b4d8] hover:underline">
            {t('profile.view_transactions')} →
          </Link>
        </div>
      </div>

      {/* Recharge */}
      <RechargeSection refetchTokens={refetchTokens} />

      {/* API Keys */}
      <div className="glass-card p-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold gradient-text">{t('profile.api_keys')}</h2>
          <button onClick={() => { setShowCreateDialog(true); setNewKeyName(''); setCreatedKey(null); setCopied(false); }} className="btn-primary text-xs !py-1.5 !px-3">
            + {t('profile.create_key')}
          </button>
        </div>
        {keyError && <p className="text-[#ef4444] text-xs mb-2">{keyError}</p>}
        {apiKeys?.length ? (
          <div className="space-y-2 text-sm">
            {apiKeys.map((key: APIKey) => (
              <div key={key.id} className="flex items-center justify-between py-2 px-3 border border-[#2a2a3e] rounded-lg">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-xs">{key.name}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${key.status === 'enabled' ? 'text-[#22c55e] bg-[#22c55e]/10' : 'text-[#ef4444] bg-[#ef4444]/10'}`}>
                      {key.status === 'enabled' ? t('profile.key_enabled') : t('profile.key_disabled')}
                    </span>
                  </div>
                  <div className="font-mono text-xs text-muted-foreground mt-0.5">
                    {maskKey(key.key)}
                  </div>
                </div>
                <div className="flex items-center gap-1 ml-3 shrink-0">
                  <button
                    onClick={() => handleCopy(key.key)}
                    className="p-1.5 rounded hover:bg-[#2a2a3e] text-muted-foreground hover:text-[#00b4d8] cursor-pointer"
                    title={t('common.copy')}
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleToggleStatus(key)}
                    className={`p-1.5 rounded hover:bg-[#2a2a3e] cursor-pointer ${key.status === 'enabled' ? 'text-[#ef4444] hover:text-[#ef4444]' : 'text-[#22c55e] hover:text-[#22c55e]'}`}
                    title={key.status === 'enabled' ? t('profile.disable') : t('profile.enable')}
                  >
                    {key.status === 'enabled' ? (
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                      </svg>
                    ) : (
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                  <button
                    onClick={() => handleRevokeKey(key.id)}
                    className="p-1.5 rounded hover:bg-[#2a2a3e] text-[#ef4444] hover:text-[#ef4444] cursor-pointer"
                    title={t('common.delete')}
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">{t('profile.no_keys')}</p>
        )}
      </div>

      {/* Create Key Dialog */}
      {showCreateDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="glass-card p-6 w-full max-w-md mx-4">
            {createdKey ? (
              <>
                <h3 className="font-semibold gradient-text mb-3">{t('profile.key_created')}</h3>
                <div className="text-xs text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-lg p-3 mb-4">
                  {t('profile.key_warning')}
                </div>
                <div className="bg-[#0a0a0f] border border-[#2a2a3e] rounded-lg p-3 mb-4">
                  <div className="text-xs text-muted-foreground mb-1">{createdKey.name}</div>
                  <div className="font-mono text-sm text-[#00b4d8] break-all select-all">
                    {createdKey.key}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleCopy(createdKey.key)}
                    className="btn-primary flex-1 py-2 text-sm"
                  >
                    {copied ? t('profile.copied') : t('common.copy')}
                  </button>
                  <button
                    onClick={() => { setShowCreateDialog(false); setCreatedKey(null); }}
                    className="px-4 py-2 text-sm border border-[#2a2a3e] rounded-lg text-muted-foreground hover:border-[#00b4d8] cursor-pointer"
                  >
                    {t('common.close')}
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3 className="font-semibold gradient-text mb-4">{t('profile.create_key_title')}</h3>
                <div className="mb-4">
                  <label className="text-xs text-muted-foreground mb-1 block">{t('profile.key_name')}</label>
                  <input
                    type="text"
                    placeholder={t('profile.key_name_placeholder')}
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0a0a0f] border border-[#2a2a3e] rounded-lg text-sm outline-none focus:border-[#00b4d8]"
                    autoFocus
                    onKeyDown={(e) => { if (e.key === 'Enter') handleCreateKey(); }}
                  />
                </div>
                <div className="flex gap-2">
                  <button onClick={handleCreateKey} className="btn-primary flex-1 py-2 text-sm">
                    {t('profile.create_key')}
                  </button>
                  <button
                    onClick={() => setShowCreateDialog(false)}
                    className="px-4 py-2 text-sm border border-[#2a2a3e] rounded-lg text-muted-foreground hover:border-[#00b4d8] cursor-pointer"
                  >
                    {t('common.cancel')}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <button onClick={() => { logout(); navigate({ to: '/' }); }} className="text-sm text-[#ef4444] hover:underline cursor-pointer">
        {t('auth.logout')}
      </button>
    </div>
  )
}

function RechargeSection({ refetchTokens }: { refetchTokens: () => void }) {
  const { t } = useTranslation()
  const [rechargeAmount, setRechargeAmount] = useState('')
  const [rechargeMsg, setRechargeMsg] = useState('')
  const [recharging, setRecharging] = useState(false)

  const handleRecharge = async () => {
    const amount = parseInt(rechargeAmount)
    if (isNaN(amount) || amount <= 0) return
    setRecharging(true)
    try {
      await api.tokens.recharge(amount)
      setRechargeMsg(`+${amount}`)
      setRechargeAmount('')
      refetchTokens()
    } catch (err) {
      setRechargeMsg((err as Error).message)
    } finally {
      setRecharging(false)
    }
  }

  return (
    <div className="glass-card p-6 mb-6">
      <h2 className="font-semibold mb-4 gradient-text">{t('profile.recharge')}</h2>
      <div className="flex gap-2">
        <input
          type="number"
          min="1"
          placeholder={t('profile.recharge_amount')}
          value={rechargeAmount}
          onChange={(e) => setRechargeAmount(e.target.value)}
          className="flex-1 px-3 py-2 bg-[#0a0a0f] border border-[#2a2a3e] rounded-lg text-sm outline-none focus:border-[#00b4d8]"
        />
        <button onClick={handleRecharge} disabled={recharging} className="btn-primary">
          {recharging ? '...' : t('profile.recharge')}
        </button>
      </div>
      {rechargeMsg && <p className={`text-sm mt-2 ${rechargeMsg.startsWith('+') ? 'text-[#22c55e]' : 'text-[#ef4444]'}`}>{rechargeMsg}</p>}
    </div>
  )
}
