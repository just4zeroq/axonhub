import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/stores/auth-store'

export const Route = createFileRoute('/auth/register')({
  component: RegisterPage,
})

function RegisterPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const register = useAuthStore((s) => s.register)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nickname, setNickname] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      await register(email, password, nickname)
      navigate({ to: '/auth/login' })
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <div className="max-w-sm mx-auto mt-24 px-4 relative z-10">
      <div className="glass-card p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold gradient-text-cyber">{t('auth.register_title')}</h1>
          <p className="text-sm text-muted-foreground mt-2">
            {t('auth.has_account')}{' '}
            <Link to="/auth/login" className="text-[#00b4d8] hover:underline">{t('auth.login')}</Link>
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">{t('auth.nickname')}</label>
            <input
              type="text"
              placeholder="Your nickname"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full px-3 py-2 bg-[#0a0a0f] border border-[#2a2a3e] rounded-lg text-sm outline-none focus:border-[#00b4d8]"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">{t('auth.email')}</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 bg-[#0a0a0f] border border-[#2a2a3e] rounded-lg text-sm outline-none focus:border-[#00b4d8]"
              required
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">{t('auth.password')}</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 bg-[#0a0a0f] border border-[#2a2a3e] rounded-lg text-sm outline-none focus:border-[#00b4d8]"
              required
            />
          </div>
          {error && <p className="text-[#ef4444] text-sm">{error}</p>}
          <button type="submit" className="btn-primary w-full py-2.5">
            {t('auth.register')}
          </button>
        </form>
      </div>
    </div>
  )
}
