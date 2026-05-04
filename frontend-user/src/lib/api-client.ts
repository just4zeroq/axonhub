const API_BASE = '/api/v1'

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('auth_token')
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error?.message || body.error || `HTTP ${res.status}`)
  }
  return res.json()
}

export interface Skill {
  id: number
  name: string
  description: string
  icon: string
  category: string
  tags: string[]
  model_id: string
  system_prompt: string
  status: string
}

export interface ModelItem {
  id: number
  name: string
  model_id: string
  developer: string
  type: string
  icon: string
  description: string
  context: number
  output: number
  reasoning: boolean
  vision: boolean
  modalities: { input: string[]; output: string[] }
  cost: { input: number; output: number; cacheRead: number; cacheWrite: number }
}

export interface APIKey {
  id: number
  name: string
  key: string
  status: 'enabled' | 'disabled'
  type: string
  scopes: string[]
  created_at: string
}

export interface Transaction {
  id: number
  amount: number
  type: string
  ref_type?: string
  balance_snapshot: number
  created_at: string
}

export const api = {
  auth: {
    register: (data: { email: string; password: string; nickname?: string }) =>
      request<{ id: number; email: string; nickname: string }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    login: (data: { email: string; password: string }) =>
      request<{ token: string; user: any }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    me: () => request<any>('/auth/me'),
  },
  skills: {
    list: (params?: { category?: string; tag?: string; q?: string }) => {
      const qs = new URLSearchParams()
      if (params?.category) qs.set('category', params.category)
      if (params?.tag) qs.set('tag', params.tag)
      if (params?.q) qs.set('q', params.q)
      const q = qs.toString()
      return request<Skill[]>(`/skills${q ? `?${q}` : ''}`)
    },
    get: (id: number) => request<Skill>(`/skills/${id}`),
    categories: () => request<string[]>('/skills/categories'),
    tags: () => request<string[]>('/skills/tags'),
    chat: (id: number, messages: { role: string; content: string }[]) =>
      request<any>(`/skills/${id}/chat`, { method: 'POST', body: JSON.stringify({ messages }) }),
  },
  models: {
    list: (params?: {
      type?: string
      developer?: string
      q?: string
      min_context?: number
      reasoning?: boolean
    }) => {
      const qs = new URLSearchParams()
      if (params?.type) qs.set('type', params.type)
      if (params?.developer) qs.set('developer', params.developer)
      if (params?.q) qs.set('q', params.q)
      if (params?.min_context) qs.set('min_context', String(params.min_context))
      if (params?.reasoning !== undefined) qs.set('reasoning', String(params.reasoning))
      const q = qs.toString()
      return request<ModelItem[]>(`/models${q ? `?${q}` : ''}`)
    },
    developers: () => request<string[]>('/models/developers'),
  },
  tokens: {
    balance: () => request<{ balance: number; transactions: Transaction[] }>('/user/tokens'),
    recharge: (amount: number) =>
      request('/user/recharge', { method: 'POST', body: JSON.stringify({ amount, type: 'recharge' }) }),
  },
  apiKeys: {
    list: () => request<APIKey[]>('/user/api-keys'),
    create: (name?: string) =>
      request<APIKey>('/user/api-keys', { method: 'POST', body: JSON.stringify({ name }) }),
    updateStatus: (id: number, status: 'enabled' | 'disabled') =>
      request<APIKey>(`/user/api-keys/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    revoke: (id: number) => request(`/user/api-keys/${id}`, { method: 'DELETE' }),
  },
  sharer: {
    apply: (data: { email: string; telegram?: string; wechat?: string; phone?: string; bio?: string; motivation: string }) =>
      request<{ message: string; id: number }>('/sharer/apply', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },
  conversations: {
    list: () => request<any[]>('/conversations'),
    get: (id: number) => request<any>(`/conversations/${id}`),
    delete: (id: number) => request(`/conversations/${id}`, { method: 'DELETE' }),
  },
}
