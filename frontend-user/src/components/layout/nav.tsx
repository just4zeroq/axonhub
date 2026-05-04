import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/stores/auth-store'

export function Nav() {
  const { t, i18n } = useTranslation()
  const { isAuthenticated, user } = useAuthStore()

  return (
    <nav className="flex items-center px-8 py-3 border-b border-[#2a2a3e] bg-[#0a0a0f]/80 backdrop-blur-md sticky top-0 z-50">
      <Link to="/" className="font-bold text-lg tracking-tight gradient-text-cyber">
        axonhub
      </Link>
      <div className="ml-10 flex gap-6 text-sm text-muted-foreground">
        <Link to="/" className="hover:text-[#00b4d8] transition-colors">
          {t('nav.home')}
        </Link>
        <Link to="/tokens" className="hover:text-[#00b4d8] transition-colors">
          {t('nav.models')}
        </Link>
        <Link to="/skills" className="hover:text-[#00b4d8] transition-colors">
          {t('nav.skills')}
        </Link>
        <Link to="/sharer" className="hover:text-[#00b4d8] transition-colors">
          {t('nav.sharer')}
        </Link>
      </div>
      <div className="flex-1" />
      <div className="flex items-center gap-3 text-sm">
        <button
          onClick={() => i18n.changeLanguage(i18n.language === 'zh' ? 'en' : 'zh')}
          className="px-2 py-1 border border-[#2a2a3e] rounded text-xs cursor-pointer hover:border-[#00b4d8] transition-colors"
        >
          {i18n.language === 'zh' ? 'EN' : '中'}
        </button>
        {isAuthenticated ? (
          <Link to="/profile" className="flex items-center gap-2 glass-card px-3 py-1.5 rounded-lg">
            <span className="text-[#00b4d8] text-xs font-medium">
              {(user?.token_balance ?? 0).toLocaleString()}
            </span>
            <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#00b4d8]/30 to-[#7c3aed]/30 flex items-center justify-center text-xs">
              {user?.nickname?.[0]?.toUpperCase() || '?'}
            </span>
          </Link>
        ) : (
          <Link to="/auth/login" className="btn-primary text-xs !py-1.5 !px-4">
            {t('auth.login')}
          </Link>
        )}
      </div>
    </nav>
  )
}
