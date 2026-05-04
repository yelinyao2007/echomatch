import type { Topic, HeatmapData } from '../types/heatmap'

const API_BASE = '/api'

const mockTopics: Topic[] = [
  {
    id: '1',
    title: '有哪些性价比高的智能家居产品推荐？',
    heat: 9852,
    excerpt: '分享你用过的智能家居产品，打造科技感十足的家...',
  },
  {
    id: '2',
    title: '2024 年新能源汽车销量分析及趋势预测',
    heat: 8741,
    excerpt: '新能源市场持续火热，各品牌销量表现亮眼...',
  },
  {
    id: '3',
    title: '职场新人如何快速提升核心竞争力',
    heat: 7623,
    excerpt: '从学生到职场人转变，需要哪些关键能力...',
  },
  {
    id: '4',
    title: 'AI 对教育行业的影响与机遇',
    heat: 6891,
    excerpt: '人工智能如何改变传统教育模式...',
  },
  {
    id: '5',
    title: '如何培养孩子的财商思维',
    heat: 5642,
    excerpt: '金钱观培养要从小抓起...',
  },
  {
    id: '6',
    title: '旅行中遇到的那些有意思的人和事',
    heat: 4521,
    excerpt: '在路上的故事总是让人难忘...',
  },
  {
    id: '7',
    title: '编程入门学习的最佳路径是什么',
    heat: 4236,
    excerpt: '零基础学编程该如何开始...',
  },
  {
    id: '8',
    title: '健康饮食的科学搭配方法',
    heat: 3892,
    excerpt: '吃得健康才是真正的养生...',
  },
  {
    id: '9',
    title: '读书真的能改变一个人吗',
    heat: 3421,
    excerpt: '阅读的力量超乎你的想象...',
  },
  {
    id: '10',
    title: '如何面对生活中的不确定性',
    heat: 2987,
    excerpt: '在焦虑的时代如何保持内心平静...',
  },
]

async function fetchPlatform(url: string): Promise<Topic[]> {
  try {
    const res = await fetch(url)
    if (!res.ok) return []
    const data = await res.json()
    return data.topics || []
  } catch {
    return []
  }
}

export async function fetchHotList(): Promise<HeatmapData> {
  try {
    const res = await fetch(`${API_BASE}/hotlist`)
    if (!res.ok) throw new Error('Failed to fetch')
    return await res.json()
  } catch {
    const [bilibili, weibo, zhihu, baidu, douyin] = await Promise.all([
      fetchPlatform(`${API_BASE}/bilibili`),
      fetchPlatform(`${API_BASE}/weibo`),
      fetchPlatform(`${API_BASE}/zhihu`),
      fetchPlatform(`${API_BASE}/baidu`),
      fetchPlatform(`${API_BASE}/douyin`),
    ])
    const allTopics = [...bilibili, ...weibo, ...zhihu, ...baidu, ...douyin]
    if (allTopics.length === 0) {
      return { topics: mockTopics, lastUpdated: new Date().toISOString() }
    }
    const uniqueMap = new Map<string, Topic>()
    allTopics.forEach((t) => {
      const key = t.title.slice(0, 10)
      if (!uniqueMap.has(key)) uniqueMap.set(key, t)
    })
    return {
      topics: Array.from(uniqueMap.values()).slice(0, 20),
      lastUpdated: new Date().toISOString(),
    }
  }
}

export async function fetchCircleList(): Promise<{
  topics: Topic[]
  lastUpdated: string
}> {
  try {
    const res = await fetch(`${API_BASE}/circles`)
    if (!res.ok) throw new Error('Failed to fetch')
    return await res.json()
  } catch {
    const circleTopics = mockTopics.slice(0, 5).map((t) => ({
      ...t,
      id: `circle-${t.id}`,
    }))
    return {
      topics: circleTopics,
      lastUpdated: new Date().toISOString(),
    }
  }
}