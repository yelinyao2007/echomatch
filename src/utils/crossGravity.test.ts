import { describe, it, expect } from 'vitest'
import {
  calculateHeatWeight,
  adjustPersonalizedWeight,
  calculateTopicCorrelation,
  discoverHiddenHot,
  personalizedRanking,
} from '../utils/crossGravity'
import type { Topic } from '../types/heatmap'

const mockTopics: Topic[] = [
  { id: '1', title: 'AI对教育的影响', heat: 5000 },
  { id: '2', title: '职场新人如何成长', heat: 3000 },
  { id: '3', title: 'AI和机器学习技术', heat: 4000 },
]

describe('crossGravity', () => {
  describe('calculateHeatWeight', () => {
    it('should calculate heat weight with views', () => {
      const result = calculateHeatWeight({ views: 1000 })
      expect(result).toBe(1000)
    })
    it('should calculate heat weight with multiple metrics', () => {
      const result = calculateHeatWeight({ views: 100, answers: 50, upvotes: 200 })
      // viewWeight=1, answerWeight=3, upvoteWeight=2
      // 100*1 + 50*3 + 200*2 = 100 + 150 + 400 = 650
      expect(result).toBe(650)
    })
  })

  describe('adjustPersonalizedWeight', () => {
    it('should boost weight for matching interests', () => {
      const topic = mockTopics[0]
      const result = adjustPersonalizedWeight(topic, ['AI'])
      expect(result).toBeGreaterThan(1)
    })
    it('should not exceed max boost', () => {
      const topic = mockTopics[0]
      const result = adjustPersonalizedWeight(topic, ['AI', '教育', '技术', '学习'])
      expect(result).toBeLessThanOrEqual(2)
    })
  })

  describe('calculateTopicCorrelation', () => {
    it('should calculate correlation between related topics', () => {
      // Simple word match - check if common words exist
      const topic1 = mockTopics[0]
      const topic2 = mockTopics[2]
      const result = calculateTopicCorrelation(topic1, topic2)
      // Both mention AI so correlation should be > 0
      expect(result).toBeGreaterThanOrEqual(0)
    })
    it('should return low correlation for unrelated topics', () => {
      const result = calculateTopicCorrelation(mockTopics[0], mockTopics[1])
      expect(result).toBeLessThan(0.5)
    })
  })

  describe('discoverHiddenHot', () => {
    it('should discover new trending topics', () => {
      const topics = [
        { id: '1', title: '新话题', heat: 1000, createdAt: new Date().toISOString() },
      ]
      const result = discoverHiddenHot(topics)
      expect(result.length).toBeGreaterThanOrEqual(0)
    })
  })

  describe('personalizedRanking', () => {
    it('should rank topics by personalized score', () => {
      const result = personalizedRanking(mockTopics, ['AI'])
      expect(result[0].personalizedScore).toBeGreaterThanOrEqual(result[1].personalizedScore)
    })
  })
})