import type { Topic } from '../types/heatmap'

export interface HeatWeightConfig {
  viewWeight: number
  answerWeight: number
  upvoteWeight: number
  commentWeight: number
}

export interface CorrelationResult {
  topicIdA: string
  topicIdB: string
  correlation: number
}

export interface PersonalizedScore {
  topic: Topic
  personalizedScore: number
  baseHeat: number
  interestBoost: number
}

const DEFAULT_CONFIG: HeatWeightConfig = {
  viewWeight: 1,
  answerWeight: 3,
  upvoteWeight: 2,
  commentWeight: 1.5,
}

export function calculateHeatWeight(
  metrics: { views?: number; answers?: number; upvotes?: number; comments?: number },
  config: HeatWeightConfig = DEFAULT_CONFIG
): number {
  const { views = 0, answers = 0, upvotes = 0, comments = 0 } = metrics
  return (
    views * config.viewWeight +
    answers * config.answerWeight +
    upvotes * config.upvoteWeight +
    comments * config.commentWeight
  )
}

export function discoverHiddenHot(
  topics: Topic[],
  timeWindowHours: number = 24
): Topic[] {
  const now = Date.now()
  const windowMs = timeWindowHours * 60 * 60 * 1000
  return topics
    .filter((t) => {
      const createdAt = t.createdAt ? new Date(t.createdAt).getTime() : now
      const age = (now - createdAt) / windowMs
      const isNew = age < 1
      const trendScore = isNew ? (t.heat / age) : 0
      return trendScore > 100 && isNew
    })
    .sort((a, b) => b.heat - a.heat)
    .slice(0, 5)
}

export function adjustPersonalizedWeight(
  topic: Topic,
  userInterests: string[],
  baseWeight: number = 1.0
): number {
  const topicLower = topic.title.toLowerCase()
  let boost = 0
  userInterests.forEach((interest) => {
    if (topicLower.includes(interest.toLowerCase())) {
      boost += 0.2
    }
  })
  return Math.min(baseWeight + boost, 2.0)
}

export function calculateTopicCorrelation(topicA: Topic, topicB: Topic): number {
  const keywordsA = new Set(topicA.title.split(/[,，?？!！]/).filter(Boolean).map((w: string) => w.trim().toLowerCase()))
  const keywordsB = new Set(topicB.title.split(/[,，?？!！]/).filter(Boolean).map((w: string) => w.trim().toLowerCase()))
  const intersection = [...keywordsA].filter((w) => w && keywordsB.has(w))
  return Math.min(intersection.length / Math.max(keywordsA.size, keywordsB.size), 1)
}

export function updateDynamicCorrelation(
  correlations: CorrelationResult[],
  newInteraction: { topicIdA: string; topicIdB: string }
): CorrelationResult[] {
  const existing = correlations.findIndex(
    (c) =>
      (c.topicIdA === newInteraction.topicIdA && c.topicIdB === newInteraction.topicIdB) ||
      (c.topicIdA === newInteraction.topicIdB && c.topicIdB === newInteraction.topicIdA)
  )
  if (existing >= 0) {
    const updated = [...correlations]
    updated[existing] = {
      ...updated[existing],
      correlation: Math.min(updated[existing].correlation + 0.1, 1),
    }
    return updated
  }
  return [
    ...correlations,
    { topicIdA: newInteraction.topicIdA, topicIdB: newInteraction.topicIdB, correlation: 0.5 },
  ]
}

export function personalizedRanking(
  topics: Topic[],
  userInterests: string[]
): PersonalizedScore[] {
  return topics
    .map((topic) => {
      const baseHeat = topic.heat
      const interestBoost = adjustPersonalizedWeight(topic, userInterests)
      const personalizedScore = baseHeat * interestBoost
      return { topic, personalizedScore, baseHeat, interestBoost }
    })
    .sort((a, b) => b.personalizedScore - a.personalizedScore)
}