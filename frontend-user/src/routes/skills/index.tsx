import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { api } from '@/lib/api-client'

export const Route = createFileRoute('/skills/')({
  component: SkillsPage,
})

const CATEGORY_ICONS: Record<string, string> = {
  writing: '✍',
  coding: '💻',
  translation: '🌐',
  data: '📊',
}

function SkillsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedTag, setSelectedTag] = useState('')

  const { data: skills, isLoading, error } = useQuery({
    queryKey: ['skills', selectedCategory, selectedTag, search],
    queryFn: () => api.skills.list({ category: selectedCategory || undefined, tag: selectedTag || undefined, q: search || undefined }),
  })

  const { data: categories } = useQuery({
    queryKey: ['skill-categories'],
    queryFn: () => api.skills.categories(),
  })

  const { data: allTags } = useQuery({
    queryKey: ['skill-tags'],
    queryFn: () => api.skills.tags(),
  })

  const uniqueCategories = useMemo(() => [...new Set(categories || [])], [categories])

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 relative z-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold gradient-text-cyber">{t('skills.title')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('skills.subtitle')}</p>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`🔍 ${t('common.search') || 'Search skills...'}`}
          className="w-full pl-10 pr-4 py-2.5 bg-[#12121a] border border-[#2a2a3e] rounded-xl text-sm focus:border-[#00b4d8] outline-none transition-colors"
        />
      </div>

      {/* Category filters */}
      <div className="flex gap-2 mb-4 flex-wrap">
        <button
          onClick={() => setSelectedCategory('')}
          className={`filter-chip ${!selectedCategory ? 'active' : ''}`}
        >
          All
        </button>
        {uniqueCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(selectedCategory === cat ? '' : cat)}
            className={`filter-chip ${selectedCategory === cat ? 'active' : ''}`}
          >
            {CATEGORY_ICONS[cat] || '📦'} {cat}
          </button>
        ))}
      </div>

      {/* Tag filter */}
      <div className="flex gap-1.5 mb-6 flex-wrap">
        {allTags?.slice(0, 20).map((tag) => (
          <button
            key={tag}
            onClick={() => setSelectedTag(selectedTag === tag ? '' : tag)}
            className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
              selectedTag === tag
                ? 'border-[#7c3aed] text-[#a78bfa] bg-[#7c3aed]/10'
                : 'border-[#2a2a3e] text-[#8888aa] hover:border-[#7c3aed]/50'
            }`}
          >
            #{tag}
          </button>
        ))}
      </div>

      {/* Content */}
      {isLoading && (
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card p-5 pulse-glow" style={{ animationDelay: `${i * 0.2}s` }}>
              <div className="w-10 h-10 rounded-lg bg-[#1a1a2e] mb-3" />
              <div className="h-4 bg-[#1a1a2e] rounded w-3/4 mb-2" />
              <div className="h-3 bg-[#1a1a2e] rounded w-full mb-1" />
              <div className="h-3 bg-[#1a1a2e] rounded w-2/3" />
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="glass-card p-6 text-center">
          <p className="text-[#ef4444] text-sm">Error: {error.message}</p>
        </div>
      )}

      {!isLoading && !error && skills?.length === 0 && (
        <div className="glass-card p-10 text-center">
          <p className="text-3xl mb-2">🔮</p>
          <p className="text-muted-foreground text-sm">No skills found</p>
        </div>
      )}

      {!isLoading && !error && skills && skills.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          {skills.map((skill) => (
            <div
              key={skill.id}
              onClick={() => navigate({ to: '/skills/$id', params: { id: String(skill.id) } })}
              className="glass-card glass-card-glow p-5 cursor-pointer group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#00b4d8]/20 to-[#7c3aed]/20 flex items-center justify-center text-lg">
                  {skill.icon || CATEGORY_ICONS[skill.category] || '📦'}
                </div>
                <span className="tag text-[10px]">{skill.category}</span>
              </div>
              <h3 className="font-semibold text-sm mb-1 group-hover:text-[#00b4d8] transition-colors">{skill.name}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{skill.description}</p>
              {skill.tags && skill.tags.length > 0 && (
                <div className="flex gap-1 mt-3 flex-wrap">
                  {skill.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="tag text-[10px]">#{tag}</span>
                  ))}
                  {skill.tags.length > 3 && (
                    <span className="text-[10px] text-muted-foreground">+{skill.tags.length - 3}</span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
