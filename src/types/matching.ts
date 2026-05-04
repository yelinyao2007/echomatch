export interface UserInterest {
  id: string
  topics: string[]
  questions: string[]
  tags: string[]
}

export interface MatchedUser {
  id: string
  name: string
  avatar: string
  interests: string[]
  matchScore: number
  iceBreakerTopics: string[]
}