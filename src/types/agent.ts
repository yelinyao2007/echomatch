export interface UserHistory {
  userId: string
  answers: string[]
  comments: string[]
  followingTopics: string[]
  upvotes: string[]
}

export interface DigitalAgent {
  id: string
  name: string
  avatar: string
  personality: string
  interests: string[]
  viewpoints: Record<string, string>
  communicationStyle: 'friendly' | 'professional' | 'humorous'
}

export interface PreCommunication {
  id: string
  agentAId: string
  agentBId: string
  messages: { agentId: string; content: string; timestamp: string }[]
  qualityScore?: number
  status: 'preparing' | 'communicating' | 'evaluated' | 'cancelled'
}