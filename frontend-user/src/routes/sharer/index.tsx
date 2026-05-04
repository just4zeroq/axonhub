import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { api } from '@/lib/api-client'

export const Route = createFileRoute('/sharer/')({
  component: SharerPage,
})

function SharerPage() {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [telegram, setTelegram] = useState('')
  const [wechat, setWechat] = useState('')
  const [phone, setPhone] = useState('')
  const [bio, setBio] = useState('')
  const [motivation, setMotivation] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await api.sharer.apply({ email, telegram, wechat, phone, bio, motivation })
      setSuccess(true)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 relative z-10">
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold gradient-text-cyber">{t('sharer.title')}</h1>
        <p className="text-muted-foreground mt-2 max-w-xl mx-auto">{t('sharer.subtitle')}</p>
      </div>

      {/* Intro Cards */}
      <div className="grid md:grid-cols-3 gap-5 mb-12">
        <div className="glass-card p-6 text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#00b4d8]/20 to-[#00b4d8]/5 flex items-center justify-center text-2xl">
            💎
          </div>
          <h3 className="font-semibold mb-2 gradient-text">{t('sharer.token_title')}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{t('sharer.token_desc')}</p>
        </div>
        <div className="glass-card p-6 text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#7c3aed]/20 to-[#7c3aed]/5 flex items-center justify-center text-2xl">
            ⚡
          </div>
          <h3 className="font-semibold mb-2 gradient-text">{t('sharer.skill_title')}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{t('sharer.skill_desc')}</p>
        </div>
        <div className="glass-card p-6 text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#22c55e]/20 to-[#22c55e]/5 flex items-center justify-center text-2xl">
            🤖
          </div>
          <h3 className="font-semibold mb-2 gradient-text">{t('sharer.agent_title')}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{t('sharer.agent_desc')}</p>
        </div>
      </div>

      {/* Application Form */}
      {success ? (
        <div className="glass-card p-10 text-center max-w-lg mx-auto">
          <div className="text-5xl mb-4">🎉</div>
          <h2 className="text-xl font-bold gradient-text-cyber mb-2">{t('sharer.success_title')}</h2>
          <p className="text-sm text-muted-foreground">{t('sharer.success_desc')}</p>
        </div>
      ) : (
        <div className="glass-card p-8 max-w-lg mx-auto">
          <h2 className="text-lg font-semibold mb-6 gradient-text">{t('sharer.apply_title')}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">
                {t('sharer.email')} <span className="text-[#ef4444]">*</span>
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 bg-[#0a0a0f] border border-[#2a2a3e] rounded-lg text-sm outline-none focus:border-[#00b4d8]"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">{t('sharer.telegram')}</label>
                <input
                  type="text"
                  placeholder="@username"
                  value={telegram}
                  onChange={(e) => setTelegram(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0a0a0f] border border-[#2a2a3e] rounded-lg text-sm outline-none focus:border-[#00b4d8]"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">{t('sharer.wechat')}</label>
                <input
                  type="text"
                  placeholder="WeChat ID"
                  value={wechat}
                  onChange={(e) => setWechat(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0a0a0f] border border-[#2a2a3e] rounded-lg text-sm outline-none focus:border-[#00b4d8]"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">{t('sharer.phone')}</label>
              <input
                type="tel"
                placeholder="+86 138 0000 0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 bg-[#0a0a0f] border border-[#2a2a3e] rounded-lg text-sm outline-none focus:border-[#00b4d8]"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">{t('sharer.bio')}</label>
              <textarea
                placeholder={t('sharer.bio_placeholder')}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 bg-[#0a0a0f] border border-[#2a2a3e] rounded-lg text-sm outline-none focus:border-[#00b4d8] resize-none"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">
                {t('sharer.motivation')} <span className="text-[#ef4444]">*</span>
              </label>
              <textarea
                placeholder={t('sharer.motivation_placeholder')}
                value={motivation}
                onChange={(e) => setMotivation(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 bg-[#0a0a0f] border border-[#2a2a3e] rounded-lg text-sm outline-none focus:border-[#00b4d8] resize-none"
                required
              />
            </div>
            {error && <p className="text-[#ef4444] text-sm">{error}</p>}
            <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
              {submitting ? t('common.submitting') : t('sharer.submit')}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
