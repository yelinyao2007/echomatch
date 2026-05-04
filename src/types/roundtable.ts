export interface RoundtableUser {
  id: string
  name: string
  avatar: string
  isAI?: boolean
}

export interface Message {
  id: string
  userId: string
  content: string
  timestamp: string
  isAIOpinion?: boolean
}

export interface Roundtable {
  id: string
  topic: string
  users: RoundtableUser[]
  messages: Message[]
  status: 'waiting' | 'active' | 'ended'
  aiSummary?: string
  createdAt: string
}