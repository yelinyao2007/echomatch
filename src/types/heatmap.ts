export interface Topic {
  id: string
  title: string
  heat: number
  excerpt?: string
  url?: string
  relatedTopics?: string[]
  createdAt?: string
}

export interface HeatmapData {
  topics: Topic[]
  lastUpdated: string
}