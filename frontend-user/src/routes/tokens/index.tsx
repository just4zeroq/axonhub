import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/stores/auth-store'
import { api } from '@/lib/api-client'

export const Route = createFileRoute('/tokens/')({
  component: TokensPage,
})

const TYPE_OPTIONS = ['chat', 'embedding', 'image', 'video', 'audio', 'rerank']
const CONTEXT_PRESETS = [0, 32768, 65536, 131072, 262144, 524288, 1048576]

function TokensPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const balance = useAuthStore((s) => s.user?.token_balance ?? 0)

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [developerFilter, setDeveloperFilter] = useState('')
  const [reasoningFilter, setReasoningFilter] = useState('')
  const [minContext, setMinContext] = useState(0)

  const { data: models, isLoading, error } = useQuery({
    queryKey: ['models', typeFilter, developerFilter, search, minContext, reasoningFilter],
    queryFn: () =>
      api.models.list({
        type: typeFilter || undefined,
        developer: developerFilter || undefined,
        q: search || undefined,
        min_context: minContext || undefined,
        reasoning: reasoningFilter === '' ? undefined : reasoningFilter === 'true',
      }),
  })

  const { data: developers } = useQuery({
    queryKey: ['model-developers'],
    queryFn: () => api.models.developers(),
  })

  const developerList = useMemo(() => developers || [], [developers])

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 relative z-10">
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-2xl font-bold gradient-text-cyber">{t('tokens.title')}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t('tokens.subtitle')}</p>
        </div>
        <div className="glass-card px-4 py-2 text-sm">
          <span className="text-[#00b4d8] font-bold">{balance.toLocaleString()}</span>
          <span className="text-muted-foreground ml-1.5 text-xs">余额</span>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍 Search models..."
          className="w-full pl-10 pr-4 py-2.5 bg-[#12121a] border border-[#2a2a3e] rounded-xl text-sm outline-none transition-colors"
        />
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6 flex-wrap items-center">
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="text-xs py-1.5 px-3 rounded-lg bg-[#12121a] border border-[#2a2a3e] text-muted-foreground outline-none"
        >
          <option value="">All Types</option>
          {TYPE_OPTIONS.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>

        <select
          value={developerFilter}
          onChange={(e) => setDeveloperFilter(e.target.value)}
          className="text-xs py-1.5 px-3 rounded-lg bg-[#12121a] border border-[#2a2a3e] text-muted-foreground outline-none"
        >
          <option value="">All Developers</option>
          {developerList.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>

        <select
          value={reasoningFilter}
          onChange={(e) => setReasoningFilter(e.target.value)}
          className="text-xs py-1.5 px-3 rounded-lg bg-[#12121a] border border-[#2a2a3e] text-muted-foreground outline-none"
        >
          <option value="">Reasoning: Any</option>
          <option value="true">Reasoning: Yes</option>
          <option value="false">Reasoning: No</option>
        </select>

        <select
          value={minContext}
          onChange={(e) => setMinContext(Number(e.target.value))}
          className="text-xs py-1.5 px-3 rounded-lg bg-[#12121a] border border-[#2a2a3e] text-muted-foreground outline-none"
        >
          <option value={0}>Min Context: Any</option>
          {CONTEXT_PRESETS.slice(1).map((c) => (
            <option key={c} value={c}>Min Context: {(c / 1024).toFixed(0)}K</option>
          ))}
        </select>
      </div>

      {/* Content */}
      {isLoading && (
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card p-5 pulse-glow" style={{ animationDelay: `${i * 0.15}s` }}>
              <div className="h-4 bg-[#1a1a2e] rounded w-1/2 mb-3" />
              <div className="h-3 bg-[#1a1a2e] rounded w-3/4 mb-2" />
              <div className="flex gap-2 mt-3">
                <div className="h-5 bg-[#1a1a2e] rounded w-12" />
                <div className="h-5 bg-[#1a1a2e] rounded w-16" />
              </div>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="glass-card p-6 text-center">
          <p className="text-[#ef4444] text-sm">Error: {error.message}</p>
        </div>
      )}

      {!isLoading && !error && models?.length === 0 && (
        <div className="glass-card p-10 text-center">
          <p className="text-3xl mb-2">🔍</p>
          <p className="text-muted-foreground text-sm">No models found</p>
        </div>
      )}

      {!isLoading && !error && models && models.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          {models.map((m) => (
            <div
              key={m.id}
              onClick={() => navigate({ to: '/tokens/$id', params: { id: String(m.id) } })}
              className="glass-card glass-card-glow p-5 cursor-pointer group"
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-semibold text-sm group-hover:text-[#00b4d8] transition-colors">{m.name}</h3>
                  <div className="font-mono text-[10px] text-muted-foreground mt-0.5">{m.model_id}</div>
                </div>
                <span className="tag text-[10px]">{m.developer}</span>
              </div>

              <div className="flex gap-2 mt-3 flex-wrap">
                <span className="tag text-[10px]">{m.type}</span>
                {m.reasoning && <span className="tag tag-accent text-[10px]">reasoning</span>}
                {m.vision && <span className="tag tag-green text-[10px]">vision</span>}
                <span className="tag tag-amber text-[10px]">{(m.context / 1024).toFixed(0)}K</span>
              </div>

              <div className="flex gap-4 mt-3 text-[11px] text-muted-foreground">
                <span>In: ${m.cost.input.toFixed(3)}/M</span>
                <span>Out: ${m.cost.output.toFixed(3)}/M</span>
              </div>

              {m.modalities?.input && m.modalities.input.length > 0 && (
                <div className="flex gap-1 mt-2 flex-wrap">
                  {m.modalities.input.map((mod) => (
                    <span key={mod} className="text-[10px] text-muted-foreground">[{mod}]</span>
                  ))}
                  <span className="text-muted-foreground text-[10px]">→</span>
                  {m.modalities.output.map((mod) => (
                    <span key={mod} className="text-[10px] text-muted-foreground">[{mod}]</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
