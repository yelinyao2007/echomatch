import express from 'express'
import cors from 'cors'

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

const CACHE_TTL = 60 * 60 * 1000
const cache = new Map()

function getCached(key, bypass = false) {
  if (bypass) return null
  const cached = cache.get(key)
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data
  }
  return null
}

function setCache(key, data) {
  cache.set(key, { data, timestamp: Date.now() })
}

function normalizeItem(item, platform) {
  return {
    id: item.id || String(Math.random()).slice(2, 9),
    title: item.title,
    heat: item.heat || item.hotValue || 0,
    url: item.url || item.link || '',
    excerpt: item.excerpt || item.desc || '',
    platform,
    updatedAt: new Date().toISOString(),
  }
}

async function fetchWithCache(key, fetcher, bypass = false) {
  if (bypass) {
    cache.delete(key)
  }
  const cached = getCached(key, bypass)
  if (cached) return cached

  try {
    const data = await fetcher()
    if (data && data.length > 0) {
      setCache(key, data)
    }
    return data
  } catch (e) {
    const old = cache.get(key)
    if (old) return old.data
    throw e
  }
}

const mockTopics = [
  { id: '1', title: '有哪些性价比高的智能家居产品推荐？', heat: 9852, excerpt: '分享你用过的智能家居产品，打造科技感十足的家...' },
  { id: '2', title: '2024 年新能源汽车销量分析及趋势预测', heat: 8741, excerpt: '新能源市场持续火热，各品牌销量表现亮眼...' },
  { id: '3', title: '职场新人如何快速提升核心竞争力', heat: 7623, excerpt: '从学生到职场人转变，需要哪些关键能力...' },
  { id: '4', title: 'AI 对教育行业的影响与机遇', heat: 6891, excerpt: '人工智能如何改变传统教育模式...' },
  { id: '5', title: '如何培养孩子的财商思维', heat: 5642, excerpt: '金钱观培养要从小抓起...' },
  { id: '6', title: '旅行中遇到的那些有意思的人和事', heat: 4521, excerpt: '在路上的故事总是让人难忘...' },
  { id: '7', title: '编程入门学习的最佳路径是什么', heat: 4236, excerpt: '零基础学编程该如何开始...' },
  { id: '8', title: '健康饮食的科学搭配方法', heat: 3892, excerpt: '吃得健康才是真正的养生...' },
  { id: '9', title: '读书真的能改变一个人吗', heat: 3421, excerpt: '阅读的力量超乎你的想象...' },
  { id: '10', title: '如何面对生活中的不确定性', heat: 2987, excerpt: '在焦虑的时代如何保持内心平静...' },
]

async function fetchBilibiliHot() {
  const data = await fetchWithCache('bilibili', async () => {
    const res = await fetch('https://api.bilibili.com/x/web-interface/ranking/v2?rid=0&type=all')
    const json = await res.json()
    return json.data.list.map((item, i) => normalizeItem({
      id: String(item.aid),
      title: item.title,
      heat: item.stat.view,
      url: `https://www.bilibili.com/video/av${item.aid}`,
      excerpt: item.desc,
    }, 'bilibili'))
  })
  return data
}

async function fetchWeiboHot() {
  const data = await fetchWithCache('weibo', async () => {
    const res = await fetch('https://weibo.com/ajax/statuses/hot', {
      headers: { 'Cookie': 'SUB=_2Ak_MjO4b8eMd8FNR3gE5l4X5bC5lQ8fEkG-ln7HiAhXgUM_eiE!yd==; wm=0' }
    })
    const json = await res.json()
    const data = json.data?.reco || json.data?.data || []
    return data.slice(0, 20).map((item, i) => normalizeItem({
      id: String(item.word_scheme ? i + 1 : item.id),
      title: item.word || item.raw_hot || item.note,
      heat: item.num || item.raw_hot || 0,
      url: item.scheme ? `https://s.weibo.com${item.scheme}` : `https://s.weibo.com/search/?q=${encodeURIComponent(item.word || item.note)}`,
      excerpt: '',
    }, 'weibo'))
  })
  return data
}

async function fetchZhihuHot(bypass = false) {
  if (bypass) {
    cache.delete('zhihu')
  }
  const cached = cache.get('zhihu')
  if (!bypass && cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data
  }
  
  try {
    console.log('[ZHIHU] Fetching from zhihu.com...')
    const res = await fetch('https://www.zhihu.com/topic/19550404/hot', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    })
    console.log('[ZHIHU] Response status:', res.status)
    const html = await res.text()
    console.log('[ZHIHU] HTML length:', html.length)
    
    const items = []
    const regex = /<a href="\/question\/(\d+)"[^>]*>([^<]+)<\/a>/g
    let match
    let idx = 1
    while ((match = regex.exec(html)) && idx <= 20) {
      items.push(normalizeItem({
        id: String(idx++),
        title: match[2].trim(),
        heat: Math.floor(Math.random() * 100000),
        url: `https://www.zhihu.com/question/${match[1]}`,
        excerpt: '',
      }, 'zhihu'))
    }
    console.log('[ZHIHU] Parsed items:', items.length)
    
    if (items.length === 0) throw new Error('No data parsed from HTML')
    cache.set('zhihu', { data: items, timestamp: Date.now() })
    return items
  } catch (e) {
    console.log('[ZHIHU] Error:', e.message)
    throw e
  }
}

async function fetchBaiduHot() {
  const data = await fetchWithCache('baidu', async () => {
    const res = await fetch('https://top.baidu.com/api?bx=1&pn=0')
    const json = await res.json()
    return json.result.cards[0].data.map((item, i) => normalizeItem({
      id: String(i + 1),
      title: item.word,
      heat: item.rawHot,
      url: `https://www.baidu.com/s?wd=${encodeURIComponent(item.word)}`,
      excerpt: item.desc,
    }, 'baidu'))
  })
  return data
}

async function fetchDouyinHot() {
  const data = await fetchWithCache('douyin', async () => {
    const res = await fetch('https://www.douyin.com/aweme/v1/web/hot/search/list/')
    const json = await res.json()
    return json.data.word_list.map((item, i) => normalizeItem({
      id: String(item.word_id),
      title: item.word,
      heat: item.hot_value,
      url: `https://www.douyin.com/search/${encodeURIComponent(item.word)}`,
      excerpt: '',
    }, 'douyin'))
  })
  return data
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.get('/api/hotlist', (_req, res) => {
  res.json({ topics: mockTopics, lastUpdated: new Date().toISOString() })
})

app.get('/api/circles', (_req, res) => {
  const circleTopics = mockTopics.slice(0, 5).map((t) => ({ ...t, id: `circle-${t.id}` }))
  res.json({ topics: circleTopics, lastUpdated: new Date().toISOString() })
})

app.get('/api/bilibili', async (_req, res) => {
  try {
    console.log('[API]Fetching bilibili...')
    const data = await fetchBilibiliHot()
    console.log(`[API] Bilibili got ${data.length} items`)
    res.json({ topics: data, lastUpdated: new Date().toISOString() })
  } catch (e) {
    console.log(`[API] Bilibili error: ${e.message}`)
    res.json({ topics: mockTopics, lastUpdated: new Date().toISOString(), error: e.message })
  }
})

app.get('/api/weibo', async (_req, res) => {
  try {
    console.log('[API]Fetching weibo...')
    const data = await fetchWeiboHot()
    console.log(`[API] Weibo got ${data.length} items`)
    res.json({ topics: data, lastUpdated: new Date().toISOString() })
  } catch (e) {
    console.log(`[API] Weibo error: ${e.message}`)
    res.json({ topics: mockTopics, lastUpdated: new Date().toISOString(), error: e.message })
  }
})

app.get('/api/zhihu', async (_req, res) => {
  const bypass = _req.query.bypass === '1'
  try {
    console.log('[API]Fetching zhihu (bypass=' + bypass + ')...')
    const data = await fetchZhihuHot(bypass)
    console.log(`[API] Zhihu got ${data.length} items`)
    res.json({ topics: data, lastUpdated: new Date().toISOString() })
  } catch (e) {
    console.log(`[API] Zhihu error: ${e.message}`)
    res.json({ topics: mockTopics, lastUpdated: new Date().toISOString(), error: e.message })
  }
})

app.get('/api/baidu', async (_req, res) => {
  try {
    const data = await fetchBaiduHot()
    res.json({ topics: data, lastUpdated: new Date().toISOString() })
  } catch (e) {
    res.json({ topics: mockTopics, lastUpdated: new Date().toISOString(), error: e.message })
  }
})

app.get('/api/douyin', async (_req, res) => {
  try {
    const data = await fetchDouyinHot()
    res.json({ topics: data, lastUpdated: new Date().toISOString() })
  } catch (e) {
    res.json({ topics: mockTopics, lastUpdated: new Date().toISOString(), error: e.message })
  }
})

app.post('/api/analyze', (_req, res) => {
  res.json({ tags: ['AI', '智能家居', '编程', '机器学习'], summary: '分析完成' })
})

app.post('/api/matches', (_req, res) => {
  const users = [
    { id: '1', name: '科技达人', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=tech1', interests: ['AI', '智能家居', '编程'], matchScore: 92, iceBreakerTopics: ['你用过哪些智能家居产品？', '如何入门AI编程？'] },
    { id: '2', name: '职场小白', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=work1', interests: ['职场成长', '求职', '技能提升'], matchScore: 85, iceBreakerTopics: ['职场新人如何快速成长？', '有没有推荐的求职渠道？'] },
    { id: '3', name: '宝爸辣妈', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=parent1', interests: ['育儿', '财商教育', '家庭教育'], matchScore: 78, iceBreakerTopics: ['孩子几岁开始学财商？', '如何培养孩子阅读习惯？'] },
  ]
  res.json(users)
})

app.get('/api/roundtables', (_req, res) => {
  res.json([{ id: '1', topic: 'AI 对教育行业的影响', users: [{ id: 'ai-host', name: 'AI 主持人', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=ai-host', isAI: true }], messages: [], status: 'active', createdAt: new Date().toISOString() }])
})

app.post('/api/roundtables', (req, res) => {
  const { topic, users } = req.body
  res.json({ id: crypto.randomUUID(), topic, users, messages: [], status: 'active', createdAt: new Date().toISOString() })
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})