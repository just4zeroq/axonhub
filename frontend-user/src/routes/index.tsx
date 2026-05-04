import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/auth-store'
import { api } from '@/lib/api-client'

export const Route = createFileRoute('/')({
  component: HomePage,
})

const PROVIDERS = [
  'OpenAI', 'DeepSeek', 'Anthropic', 'Google Gemini',
  'Moonshot', 'Zhipu', 'Minimax', 'xAI',
  'PPIO', 'SiliconFlow', 'VolcEngine', 'OpenRouter',
  'AIHubMix', 'ModelScope', 'BaiLian', 'DeepInfra',
  'Fireworks', 'GitHub', 'Ollama',
]

const STEPS = [
  { icon: '🔑', key: 'step1' },
  { icon: '🎯', key: 'step2' },
  { icon: '🚀', key: 'step3' },
]

const FEATURES = [
  { icon: '🌐', gradient: 'from-[#00b4d8]/20 to-[#0090b0]/20', key: 'feature1' },
  { icon: '🧠', gradient: 'from-[#7c3aed]/20 to-[#6d28d9]/20', key: 'feature2' },
  { icon: '⚡', gradient: 'from-[#f59e0b]/20 to-[#d97706]/20', key: 'feature3' },
  { icon: '🤝', gradient: 'from-[#22c55e]/20 to-[#16a34a]/20', key: 'feature4' },
]

function HomePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()

  const { data: models } = useQuery({
    queryKey: ['models-home'],
    queryFn: () => api.models.list(),
    staleTime: 60000,
  })

  const { data: skills } = useQuery({
    queryKey: ['skills-home'],
    queryFn: () => api.skills.list().catch(() => []),
    staleTime: 60000,
  })

  const modelCount = models?.length ?? 0
  const providerCount = PROVIDERS.length
  const skillCount = skills?.length ?? 0

  return (
    <div className="relative z-10">
      {/* Hero */}
      <section className="pt-28 pb-20 px-4 text-center max-w-4xl mx-auto">
        <div className="inline-block mb-4">
          <span className="tag tag-accent text-xs tracking-widest uppercase px-3 py-1">
            {t('home.subtitle')}
          </span>
        </div>
        <h1 className="text-5xl sm:text-6xl font-bold tracking-tight gradient-text-cyber mb-5 leading-tight">
          {t('home.title')}
        </h1>
        <p className="text-muted-foreground text-base leading-relaxed max-w-2xl mx-auto">
          {t('home.description')}
        </p>

        {isAuthenticated ? (
          <div className="mt-10 flex gap-4 justify-center flex-wrap">
            <button
              onClick={() => navigate({ to: '/tokens' })}
              className="btn-primary px-8 py-3 text-base"
            >
              {t('home.cta')} →
            </button>
            <button
              onClick={() => navigate({ to: '/skills' })}
              className="btn-secondary px-8 py-3 text-base"
            >
              {t('home.try_skills')}
            </button>
          </div>
        ) : (
          <div className="mt-10 flex gap-4 justify-center">
            <Link to="/auth/register" className="btn-primary px-8 py-3 text-base">
              {t('home.get_started')} →
            </Link>
            <button
              onClick={() => navigate({ to: '/tokens' })}
              className="btn-secondary px-8 py-3 text-base"
            >
              {t('home.cta')}
            </button>
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="max-w-4xl mx-auto px-4 pb-20">
        <h2 className="text-center text-sm text-muted-foreground tracking-widest uppercase mb-8">
          {t('home.how_it_works')}
        </h2>
        <div className="grid md:grid-cols-3 gap-5">
          {STEPS.map((step, i) => (
            <div key={step.key} className="glass-card p-6 text-center relative">
              <div className="absolute -top-2.5 -left-2.5 w-6 h-6 rounded-full bg-[#00b4d8] text-[10px] font-bold flex items-center justify-center text-black">
                {i + 1}
              </div>
              <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#00b4d8]/10 to-[#7c3aed]/10 flex items-center justify-center text-2xl">
                {step.icon}
              </div>
              <h3 className="font-semibold text-sm mb-2">{t(`home.${step.key}_title`)}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{t(`home.${step.key}_desc`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-4 pb-20">
        <h2 className="text-center text-sm text-muted-foreground tracking-widest uppercase mb-8">
          {t('home.why_axonhub')}
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {FEATURES.map((feat) => (
            <div key={feat.key} className="glass-card glass-card-glow p-6">
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${feat.gradient} flex items-center justify-center mb-3 text-lg`}>
                {feat.icon}
              </div>
              <h3 className="font-semibold text-sm mb-2 gradient-text">{t(`home.${feat.key}_title`)}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{t(`home.${feat.key}_desc`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Provider Cloud */}
      <section className="max-w-4xl mx-auto px-4 pb-20 text-center">
        <h2 className="text-sm text-muted-foreground tracking-widest uppercase mb-6">
          {t('home.supported_providers')}
        </h2>
        <div className="flex flex-wrap justify-center gap-2">
          {PROVIDERS.map((p) => (
            <span key={p} className="px-3 py-1.5 text-xs border border-[#2a2a3e] rounded-full text-muted-foreground hover:border-[#00b4d8] hover:text-[#00b4d8] transition-colors">
              {p}
            </span>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-3xl mx-auto px-4 pb-20">
        <div className="glass-card p-6 text-center scan-line">
          <div className="grid grid-cols-3 gap-8">
            <div>
              <p className="text-3xl font-bold gradient-text-cyber">{modelCount > 0 ? `${modelCount}+` : '100+'}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">{t('home.stat_models')}</p>
            </div>
            <div>
              <p className="text-3xl font-bold gradient-text-cyber">{providerCount}+</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">{t('home.stat_providers')}</p>
            </div>
            <div>
              <p className="text-3xl font-bold gradient-text-cyber">{skillCount > 0 ? `${skillCount}` : '5+'}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">{t('home.stat_skills')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-2xl mx-auto px-4 pb-20 text-center">
        <div className="glass-card glass-card-glow p-10">
          <h2 className="text-2xl font-bold gradient-text-cyber mb-3">{t('home.cta_title')}</h2>
          <p className="text-sm text-muted-foreground mb-6">{t('home.cta_desc')}</p>
          {isAuthenticated ? (
            <button
              onClick={() => navigate({ to: '/tokens' })}
              className="btn-primary px-8 py-3 text-base"
            >
              {t('home.cta')} →
            </button>
          ) : (
            <Link to="/auth/register" className="btn-primary px-8 py-3 text-base">
              {t('home.get_started')} →
            </Link>
          )}
        </div>
      </section>
    </div>
  )
}
