import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { api } from '@/lib/api-client'

export const Route = createFileRoute('/tokens/$id')({
  component: ModelDetailPage,
})

function ModelDetailPage() {
  const { id } = Route.useParams()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([])
  const [input, setInput] = useState('')

  const { data: models } = useQuery({
    queryKey: ['models'],
    queryFn: () => api.models.list(),
  })
  const model = models?.find((m) => String(m.id) === id)

  if (!model) {
    return (
      <div className="max-w-5xl mx-auto p-8 relative z-10">
        <div className="glass-card p-8 text-center">
          <p className="text-3xl mb-2">🔍</p>
          <p className="text-muted-foreground text-sm">Model not found</p>
          <button onClick={() => navigate({ to: '/tokens' })} className="btn-primary mt-4">
            ← {t('tokens.title')}
          </button>
        </div>
      </div>
    )
  }

  const sendMessage = () => {
    if (!input.trim()) return
    setMessages([...messages, { role: 'user', content: input }])
    setInput('')
    setTimeout(() => {
      setMessages((prev) => [...prev, { role: 'assistant', content: `[${model.name} response]` }])
    }, 500)
  }

  return (
    <div className="max-w-5xl mx-auto relative z-10">
      {/* Header bar */}
      <div className="glass-card rounded-none rounded-t-xl px-6 py-3 flex items-center justify-between border-b-0">
        <button onClick={() => navigate({ to: '/tokens' })} className="text-xs text-muted-foreground hover:text-[#00b4d8] transition-colors cursor-pointer">
          ← {t('tokens.title')}
        </button>
        <div className="flex items-center gap-2">
          <span className="tag">{model.type}</span>
          <span className="tag tag-accent">{model.developer}</span>
        </div>
      </div>

      <div className="grid grid-cols-[320px_1fr]">
        {/* Sidebar */}
        <div className="glass-card rounded-none rounded-bl-xl p-6 border-t-0">
          <h2 className="text-lg font-bold gradient-text">{model.name}</h2>
          <div className="font-mono text-xs text-muted-foreground mt-1">{model.model_id}</div>
          {model.description && (
            <p className="text-sm text-muted-foreground mt-4 leading-relaxed">{model.description}</p>
          )}

          <div className="mt-6 space-y-3">
            <div className="flex justify-between text-sm border-b border-[#2a2a3e] pb-2">
              <span className="text-muted-foreground">Context</span>
              <span className="font-mono font-medium">{(model.context / 1024).toFixed(0)}K</span>
            </div>
            <div className="flex justify-between text-sm border-b border-[#2a2a3e] pb-2">
              <span className="text-muted-foreground">Output</span>
              <span className="font-mono font-medium">{(model.output / 1024).toFixed(0)}K</span>
            </div>
            <div className="flex justify-between text-sm border-b border-[#2a2a3e] pb-2">
              <span className="text-muted-foreground">Input Cost</span>
              <span className="font-mono font-medium">${model.cost.input?.toFixed(4)}/M</span>
            </div>
            <div className="flex justify-between text-sm border-b border-[#2a2a3e] pb-2">
              <span className="text-muted-foreground">Output Cost</span>
              <span className="font-mono font-medium">${model.cost.output?.toFixed(4)}/M</span>
            </div>
            {model.cost.cacheRead > 0 && (
              <div className="flex justify-between text-sm border-b border-[#2a2a3e] pb-2">
                <span className="text-muted-foreground">Cache Read</span>
                <span className="font-mono font-medium">${model.cost.cacheRead?.toFixed(4)}/M</span>
              </div>
            )}
          </div>

          <div className="flex gap-2 mt-4 flex-wrap">
            {model.reasoning && <span className="tag tag-accent">reasoning</span>}
            {model.vision && <span className="tag tag-green">vision</span>}
          </div>

          {model.modalities?.input && (
            <div className="mt-4">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Modalities</p>
              <div className="flex flex-wrap gap-1">
                {model.modalities.input.map((m: string) => (
                  <span key={m} className="tag text-[10px]">in:{m}</span>
                ))}
                {model.modalities.output.map((m: string) => (
                  <span key={m} className="tag tag-green text-[10px]">out:{m}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Chat area */}
        <div className="flex flex-col h-[550px] glass-card rounded-none rounded-br-xl border-t-0 border-l-0">
          <div className="flex-1 p-4 overflow-y-auto space-y-3">
            {messages.length === 0 && (
              <div className="text-center text-muted-foreground text-sm mt-20">
                <p className="text-3xl mb-2">🤖</p>
                <p>Test {model.name} with a message</p>
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`px-3 py-2 rounded-lg text-sm max-w-md leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-[#00b4d8] to-[#0090b0] text-white'
                    : 'bg-[#1a1a2e] text-[#e8e8f0]'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-[#2a2a3e] p-3 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage())}
              placeholder="Type a message..."
              className="flex-1 px-3 py-2 bg-[#0a0a0f] border border-[#2a2a3e] rounded-lg text-sm outline-none focus:border-[#00b4d8] transition-colors"
            />
            <button onClick={sendMessage} className="btn-primary">
              {t('common.send')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
