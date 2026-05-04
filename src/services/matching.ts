import type { UserInterest, MatchedUser } from '../types/matching'

const API_BASE = '/api'

const matchedUsers: MatchedUser[] = [
  {
    id: '1',
    name: '科技达人',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=tech1',
    interests: ['AI', '智能家居', '编程'],
    matchScore: 92,
    iceBreakerTopics: ['你用过哪些智能家居产品？', '如何入门AI编程？'],
  },
  {
    id: '2',
    name: '职场小白',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=work1',
    interests: ['职场成长', '求职', '技能提升'],
    matchScore: 85,
    iceBreakerTopics: ['职场新人如何快速成长？', '有没有推荐的求职渠道？'],
  },
  {
    id: '3',
    name: '宝爸辣妈',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=parent1',
    interests: ['育儿', '财商教育', '家庭教育'],
    matchScore: 78,
    iceBreakerTopics: ['孩子几岁开始学财商？', '如何培养孩子阅读习惯？'],
  },
  {
    id: '4',
    name: '旅行爱好者',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=travel1',
    interests: ['旅行', '人文', '摄影'],
    matchScore: 71,
    iceBreakerTopics: ['最推荐哪个旅行目的地？', '旅行中有什么有趣的经历？'],
  },
  {
    id: '5',
    name: '读书博主',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=book1',
    interests: ['读书', '写作', '自我提升'],
    matchScore: 65,
    iceBreakerTopics: ['最近在读什么书？', '阅读真的能改变人生吗？'],
  },
]

export async function analyzeInterests(input: UserInterest): Promise<{
  tags: string[]
  summary: string
}> {
  try {
    const res = await fetch(`${API_BASE}/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
    if (!res.ok) throw new Error('Failed to analyze')
    return await res.json()
  } catch {
    const topics = [...new Set(input.topics.flatMap((t) => [t, ...keywordExpansion(t)]))]
    return {
      tags: topics.slice(0, 8),
      summary: `根据您的兴趣「${input.topics.slice(0, 2).join('、')}」等，分析出${topics.length}个相关标签`,
    }
  }
}

function keywordExpansion(keyword: string): string[] {
  const map: Record<string, string[]> = {
    AI: ['人工智能', '机器学习', 'ChatGPT'],
    职场: ['职业发展', '职场技能', '求职'],
    育儿: ['家庭教育', '亲子教育', '财商'],
    旅行: ['人文探索', '摄影', '美食'],
    读书: ['写作', '自我提升', '心理学'],
  }
  return map[keyword] || []
}

export async function findMatches(interest: UserInterest): Promise<MatchedUser[]> {
  try {
    const res = await fetch(`${API_BASE}/matches`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(interest),
    })
    if (!res.ok) throw new Error('Failed to find matches')
    return await res.json()
  } catch {
    return matchedUsers.slice(0, 4).sort((a, b) => b.matchScore - a.matchScore)
  }
}

export function generateIceBreaker(user1Interests: string[], user2Interests: string[]): string[] {
  const common = user1Interests.filter((i) => user2Interests.includes(i))
  if (common.length > 0) {
    return [
      `你也在关注「${common[0]}」吗？`,
      `我们都是${common[0]}爱好者！`,
    ]
  }
  return [
    '最近有没有什么有趣的话题想聊聊？',
    '你平时喜欢讨论什么类型的话题？',
  ]
}