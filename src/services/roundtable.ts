import type { Roundtable, Message, RoundtableUser } from '../types/roundtable'

const API_BASE = '/api'

const mockRoundtables: Roundtable[] = [
  {
    id: '1',
    topic: 'AI 对教育行业的影响与机遇',
    users: [
      { id: 'ai-host', name: 'AI 主持人', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=ai-host', isAI: true },
      { id: 'user1', name: '科技达人', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=tech1' },
      { id: 'user2', name: '职场小白', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=work1' },
    ],
    messages: [],
    status: 'waiting',
    createdAt: new Date().toISOString(),
  },
]

const mockMessages: Message[] = [
  { id: '1', userId: 'ai-host', content: '欢迎来到 AI 圆桌！今天我们讨论「AI 对教育行业的影响与机遇」。请大家分享自己的看法。', timestamp: new Date().toISOString() },
  { id: '2', userId: 'user1', content: '我认为 AI 可以实现个性化教育，让每个学生都能得到适合自己的学习路径。', timestamp: new Date().toISOString() },
  { id: '3', userId: 'user2', content: '但我担心 AI 会取代老师的工作，你们怎么看？', timestamp: new Date().toISOString() },
  { id: '4', userId: 'ai-host', content: '好问题！AI 更可能是老师的助手，而不是替代者。', timestamp: new Date().toISOString(), isAIOpinion: true },
]

export async function createRoundtable(topic: string, users: RoundtableUser[]): Promise<Roundtable> {
  try {
    const res = await fetch(`${API_BASE}/roundtables`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic, users }),
    })
    if (!res.ok) throw new Error('Failed to create')
    return await res.json()
  } catch {
    const newRoundtable: Roundtable = {
      id: crypto.randomUUID(),
      topic,
      users: [{ id: 'ai-host', name: 'AI 主持人', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=ai-host', isAI: true }, ...users],
      messages: [{ id: '1', userId: 'ai-host', content: `欢迎来到 AI 圆桌！今天我们讨论「${topic}」。请大家分享自己的看法。`, timestamp: new Date().toISOString() }],
      status: 'active',
      createdAt: new Date().toISOString(),
    }
    return newRoundtable
  }
}

export async function getRoundtables(): Promise<Roundtable[]> {
  try {
    const res = await fetch(`${API_BASE}/roundtables`)
    if (!res.ok) throw new Error('Failed to fetch')
    return await res.json()
  } catch {
    return mockRoundtables
  }
}

export async function getMessages(roundtableId: string): Promise<Message[]> {
  try {
    const res = await fetch(`${API_BASE}/roundtables/${roundtableId}/messages`)
    if (!res.ok) throw new Error('Failed to fetch')
    return await res.json()
  } catch {
    return mockMessages
  }
}

export async function sendMessage(roundtableId: string, userId: string, content: string): Promise<Message> {
  try {
    const res = await fetch(`${API_BASE}/roundtables/${roundtableId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, content }),
    })
    if (!res.ok) throw new Error('Failed to send')
    return await res.json()
  } catch {
    const newMessage: Message = {
      id: crypto.randomUUID(),
      userId,
      content,
      timestamp: new Date().toISOString(),
    }
    return newMessage
  }
}

export async function generateAISummary(roundtableId: string): Promise<string> {
  try {
    const res = await fetch(`${API_BASE}/roundtables/${roundtableId}/summary`, { method: 'POST' })
    if (!res.ok) throw new Error('Failed to generate')
    const data = await res.json()
    return data.summary
  } catch {
    return '本次讨论探讨了 AI 对教育行业的影响与会。大家普遍认为 AI 可以作为老师的助手，实现个性化教育，但同时也需要关注AI 伦理和数据安全等问题。'
  }
}

export async function getAIGuidance(roundtableId: string, lastMessages: Message[]): Promise<string> {
  try {
    const res = await fetch(`${API_BASE}/roundtables/${roundtableId}/guidance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: lastMessages }),
    })
    if (!res.ok) throw new Error('Failed to get guidance')
    const data = await res.json()
    return data.guidance
  } catch {
    if (lastMessages.length % 3 === 0) {
      return '这个观点很有见地！其他人有什么想法吗？'
    }
    return '让我们继续讨论...'
  }
}