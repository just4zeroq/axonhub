import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { api } from '@/lib/api-client'

export const Route = createFileRoute('/skills/$id')({
  component: SkillDetailPage,
})

function SkillDetailPage() {
  const { id } = Route.useParams()
  const navigate = useNavigate()
  const { t } = useTranslation()

  const { data: skill, isLoading, error } = useQuery({
    queryKey: ['skill', id],
    queryFn: () => api.skills.get(Number(id)),
  })

  const [messages, setMessages] = useState<{ role: string; content: string }[]>([])
  const [input, setInput] = useState('')

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto p-8 relative z-10">
        <div className="glass-card p-6 pulse-glow">
          <div className="w-12 h-12 rounded-xl bg-[#1a1a2e] mb-4" />
          <div className="h-5 bg-[#1a1a2e] rounded w-1/3 mb-2" />
          <div className="h-3 bg-[#1a1a2e] rounded w-2/3" />
        </div>
      </div>
    )
  }

  if (error || !skill) {
    return (
      <div className="max-w-5xl mx-auto p-8 relative z-10">
        <div className="glass-card p-8 text-center">
          <p className="text-3xl mb-2">⚠</p>
          <p className="text-muted-foreground text-sm">{error?.message || 'Skill not found'}</p>
          <button onClick={() => navigate({ to: '/skills' })} className="btn-primary mt-4">
            ← {t('skills.back')}
          </button>
        </div>
      </div>
    )
  }

  const sendMessage = async () => {
    if (!input.trim()) return
    const userMsg = { role: 'user' as const, content: input }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    try {
      const res = await api.skills.chat(Number(id), [...messages, userMsg])
      setMessages((prev) => [...prev, { role: 'assistant', content: res.response || res.content || '[no response]' }])
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Error: failed to get response' }])
    }
  }

  return (
    <div className="max-w-5xl mx-auto relative z-10">
      {/* Header bar */}
      <div className="glass-card rounded-none rounded-t-xl px-6 py-3 flex items-center justify-between border-b-0">
        <button onClick={() => navigate({ to: '/skills' })} className="text-xs text-muted-foreground hover:text-[#00b4d8] transition-colors cursor-pointer">
          ← {t('skills.back')}
        </button>
        <div className="flex items-center gap-2">
          <span className="tag text-[10px]">{skill.category}</span>
          {skill.model_id && <span className="tag tag-accent text-[10px]">{skill.model_id}</span>}
        </div>
      </div>

      <div className="grid grid-cols-[320px_1fr]">
        {/* Sidebar */}
        <div className="glass-card rounded-none rounded-bl-xl p-6 border-t-0">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#00b4d8]/20 to-[#7c3aed]/20 flex items-center justify-center text-2xl mb-4">
            {skill.icon || '📦'}
          </div>
          <h2 className="text-lg font-bold gradient-text">{skill.name}</h2>
          <p className="text-sm text-muted-foreground mt-4 leading-relaxed">{skill.description}</p>

          {skill.tags && skill.tags.length > 0 && (
            <div className="mt-4">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Tags</p>
              <div className="flex gap-1 flex-wrap">
                {skill.tags.map((tag: string) => (
                  <span key={tag} className="tag text-[10px]">#{tag}</span>
                ))}
              </div>
            </div>
          )}

          {skill.model_id && (
            <div className="mt-4">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">{t('skills.recommended_model')}</p>
              <span className="tag tag-accent text-[10px]">{skill.model_id}</span>
            </div>
          )}

          <div className="mt-4">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">{t('skills.system_prompt')}</p>
            <div className="bg-[#0a0a0f] rounded-lg p-3 text-xs text-muted-foreground font-mono leading-relaxed border border-[#2a2a3e]">
              {skill.system_prompt}
            </div>
          </div>
        </div>

        {/* Chat area */}
        <div className="flex flex-col h-[550px] glass-card rounded-none rounded-br-xl border-t-0 border-l-0">
          <div className="flex-1 p-4 overflow-y-auto space-y-3">
            {messages.length === 0 && (
              <div className="text-center text-muted-foreground text-sm mt-20">
                <p className="text-3xl mb-2">💬</p>
                <p>Start a conversation with {skill.name}</p>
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
