import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/auth-store'
import { api, type Transaction } from '@/lib/api-client'
import { useState, useMemo } from 'react'

export const Route = createFileRoute('/profile/transactions')({
  component: TransactionsPage,
})

function TransactionsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [tab, setTab] = useState<'all' | 'recharge' | 'consume'>('all')
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 15

  if (!isAuthenticated) {
    navigate({ to: '/auth/login' })
    return null
  }

  const { data: tokenData, isLoading } = useQuery({
    queryKey: ['token-history'],
    queryFn: () => api.tokens.balance(),
  })

  const transactions = tokenData?.transactions ?? []

  const filtered = useMemo(() => {
    let list = [...transactions]
    if (tab === 'recharge') list = list.filter((tx: Transaction) => tx.type === 'recharge')
    if (tab === 'consume') list = list.filter((tx: Transaction) => tx.type === 'consume')
    return list.sort((a: Transaction, b: Transaction) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  }, [transactions, tab])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  // Reset to page 1 when tab changes
  useMemo(() => { setPage(1) }, [tab])

  const stats = useMemo(() => {
    const recharges = transactions.filter((tx: Transaction) => tx.type === 'recharge')
    const consumes = transactions.filter((tx: Transaction) => tx.type === 'consume')
    return {
      totalRecharge: recharges.reduce((s: number, tx: Transaction) => s + tx.amount, 0),
      totalConsume: consumes.reduce((s: number, tx: Transaction) => s + tx.amount, 0),
      rechargeCount: recharges.length,
      consumeCount: consumes.length,
    }
  }, [transactions])

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 relative z-10">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link to="/profile" className="text-muted-foreground hover:text-[#00b4d8] transition-colors">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-2xl font-bold gradient-text-cyber">{t('profile.transactions_title')}</h1>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="glass-card p-4 text-center">
          <div className="text-xs text-muted-foreground mb-1">{t('profile.current_balance')}</div>
          <div className="text-xl font-bold text-[#00b4d8]">{(tokenData?.balance ?? 0).toLocaleString()}</div>
        </div>
        <div className="glass-card p-4 text-center">
          <div className="text-xs text-muted-foreground mb-1">{t('profile.total_recharge')}</div>
          <div className="text-xl font-bold text-[#22c55e]">+{stats.totalRecharge.toLocaleString()}</div>
          <div className="text-[10px] text-muted-foreground mt-0.5">{stats.rechargeCount} {t('profile.records')}</div>
        </div>
        <div className="glass-card p-4 text-center">
          <div className="text-xs text-muted-foreground mb-1">{t('profile.total_consume')}</div>
          <div className="text-xl font-bold text-[#ef4444]">{stats.totalConsume.toLocaleString()}</div>
          <div className="text-[10px] text-muted-foreground mt-0.5">{stats.consumeCount} {t('profile.records')}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 bg-[#12121a] rounded-lg p-1 w-fit">
        {(['all', 'recharge', 'consume'] as const).map((key) => (
          <button
            key={key}
            onClick={() => { setTab(key); setPage(1); }}
            className={`px-4 py-1.5 text-xs rounded-md transition-colors cursor-pointer ${
              tab === key
                ? 'bg-[#00b4d8]/20 text-[#00b4d8] font-medium'
                : 'text-muted-foreground hover:text-white'
            }`}
          >
            {key === 'all' ? t('profile.all') : key === 'recharge' ? t('profile.recharge') : t('profile.consume')}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="glass-card">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-muted-foreground">{t('common.loading')}</div>
        ) : paged.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">{t('profile.no_records')}</div>
        ) : (
          <div>
            {paged.map((tx: Transaction) => (
              <div key={tx.id} className="flex items-center justify-between px-5 py-3 border-b border-[#2a2a3e] last:border-0 hover:bg-[#ffffff04] transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${
                    tx.type === 'recharge'
                      ? 'bg-[#22c55e]/10 text-[#22c55e]'
                      : 'bg-[#ef4444]/10 text-[#ef4444]'
                  }`}>
                    {tx.type === 'recharge' ? '+' : '−'}
                  </div>
                  <div>
                    <div className="text-sm">
                      {tx.type === 'recharge' ? t('profile.recharge') : t('profile.consume')}
                      {tx.ref_type && <span className="text-muted-foreground text-xs ml-1">· {tx.ref_type}</span>}
                    </div>
                    <div className="text-[11px] text-muted-foreground">{new Date(tx.created_at).toLocaleString()}</div>
                  </div>
                </div>
                <div className={`font-mono text-sm font-medium ${
                  tx.type === 'recharge' ? 'text-[#22c55e]' : 'text-[#ef4444]'
                }`}>
                  {tx.type === 'recharge' ? '+' : ''}{tx.amount.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-4">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page <= 1}
            className="px-3 py-1.5 text-xs border border-[#2a2a3e] rounded-lg disabled:opacity-30 hover:border-[#00b4d8] transition-colors cursor-pointer disabled:cursor-default"
          >
            {t('profile.prev')}
          </button>
          <span className="text-xs text-muted-foreground px-2">{page} / {totalPages}</span>
          <button
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page >= totalPages}
            className="px-3 py-1.5 text-xs border border-[#2a2a3e] rounded-lg disabled:opacity-30 hover:border-[#00b4d8] transition-colors cursor-pointer disabled:cursor-default"
          >
            {t('profile.next')}
          </button>
        </div>
      )}
    </div>
  )
}
