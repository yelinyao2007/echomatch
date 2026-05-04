import type { UserHistory, DigitalAgent, PreCommunication } from '../types/agent'

const API_BASE = '/api'

function analyzeContent(content: string[]): string[] {
  const keywords = new Set<string>()
  const allText = content.join(' ')
  if (allText.includes('AI') || allText.includes('人工智能')) keywords.add('AI')
  if (allText.includes('职场') || allText.includes('职业')) keywords.add('职场')
  if (allText.includes('育儿') || allText.includes('教育')) keywords.add('育儿')
  if (allText.includes('旅行')) keywords.add('旅行')
  if (allText.includes('读书')) keywords.add('读书')
  return Array.from(keywords)
}

export async function analyzeUserHistory(history: UserHistory): Promise<{
  keywords: string[]
  personality: string
}> {
  try {
    const res = await fetch(`${API_BASE}/agents/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(history),
    })
    if (!res.ok) throw new Error('Failed to analyze')
    return await res.json()
  } catch {
    const allContent = [...history.answers, ...history.comments]
    const keywords = analyzeContent(allContent)
    const personality = keywords.length > 3 ? '积极进取' : '务实稳重'
    return { keywords, personality }
  }
}

export async function generateDigitalAgent(history: UserHistory): Promise<DigitalAgent> {
  try {
    const res = await fetch(`${API_BASE}/agents/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(history),
    })
    if (!res.ok) throw new Error('Failed to generate')
    return await res.json()
  } catch {
    const analysis = await analyzeUserHistory(history)
    const agent: DigitalAgent = {
      id: crypto.randomUUID(),
      name: `数字分身_${Date.now()}`,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${Date.now()}`,
      personality: analysis.personality,
      interests: analysis.keywords,
      viewpoints: {
        technology: '科技让生活更美好',
        work: '工作是为了更好地生活',
        learning: '终身学习很重要',
      },
      communicationStyle: 'friendly',
    }
    return agent
  }
}

export async function startPreCommunication(
  agentA: DigitalAgent,
  agentB: DigitalAgent,
  topic: string
): Promise<PreCommunication> {
  try {
    const res = await fetch(`${API_BASE}/agents/communicate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agentAId: agentA.id, agentBId: agentB.id, topic }),
    })
    if (!res.ok) throw new Error('Failed to start')
    return await res.json()
  } catch {
    const comm: PreCommunication = {
      id: crypto.randomUUID(),
      agentAId: agentA.id,
      agentBId: agentB.id,
      messages: [
        {
          agentId: agentA.id,
          content: `你好！我对「${topic}」也很有兴趣，想和你交流一下看法。`,
          timestamp: new Date().toISOString(),
        },
      ],
      status: 'communicating',
    }
    return comm
  }
}

export async function evaluateCommunication(comm: PreCommunication): Promise<number> {
  try {
    const res = await fetch(`${API_BASE}/agents/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(comm),
    })
    if (!res.ok) throw new Error('Failed to evaluate')
    const data = await res.json()
    return data.score
  } catch {
    let score = 60
    if (comm.messages.length > 3) score += 10
    if (comm.messages.length > 6) score += 10
    const hasEngagement = comm.messages.some((m) => m.content.length > 20)
    if (hasEngagement) score += 10
    return Math.min(score, 100)
  }
}