import { useState, useCallback, useMemo } from 'react'
import HeatmapUniverse from '../components/HeatmapUniverse'
import { TopicDetailPanel } from '../components/TopicDetailPanel'
import { useAutoRefresh } from '../hooks/useAutoRefresh'
import { fetchHotList, fetchCircleList } from '../services/heatmap'
import type { Topic } from '../types/heatmap'

export default function HeatmapUniversePage() {
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null)

  const hotData = useAutoRefresh(fetchHotList, 60000)
  const circleData = useAutoRefresh(fetchCircleList, 60000)

  const allTopics = useMemo(() => {
    const hotTopics = hotData.data?.topics || []
    const circleTopics = circleData.data?.topics || []
    const combined = [...hotTopics, ...circleTopics]
    const seen = new Map<string, Topic>()
    combined.forEach((t) => {
      if (!seen.has(t.id)) seen.set(t.id, t)
    })
    return Array.from(seen.values())
  }, [hotData.data, circleData.data])

  const handleTopicClick = useCallback((topic: Topic) => {
    setSelectedTopic(topic)
  }, [])

  const handleClosePanel = useCallback(() => {
    setSelectedTopic(null)
  }, [])

  if (hotData.loading && !hotData.data) {
    return (
      <div style={{ width: '100%', height: '100vh', background: '#0a0a1a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: '#4fc3f7', fontSize: 18 }}>加载中...</div>
      </div>
    )
  }

  return (
    <div style={{ width: '100%', height: '100vh', position: 'relative' }}>
      <HeatmapUniverse topics={allTopics} onTopicClick={handleTopicClick} />
      <TopicDetailPanel topic={selectedTopic} onClose={handleClosePanel} />
      {hotData.lastUpdated && (
        <div style={{ position: 'absolute', bottom: 20, left: 20, color: '#666', fontSize: 12 }}>
          最后更新: {hotData.lastUpdated.toLocaleTimeString()}
        </div>
      )}
    </div>
  )
}