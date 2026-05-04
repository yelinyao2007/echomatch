import { useState } from 'react'
import type { UserInterest, MatchedUser } from '../types/matching'

interface InterestInputProps {
  onSubmit: (interest: UserInterest) => void
  loading: boolean
}

export function InterestInput({ onSubmit, loading }: InterestInputProps) {
  const [topics, setTopics] = useState('')
  const [question, setQuestion] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!topics.trim() && !question.trim()) return
    onSubmit({
      id: crypto.randomUUID(),
      topics: topics.split(',').map((t) => t.trim()).filter(Boolean),
      questions: [question].filter(Boolean),
      tags: [],
    })
  }

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 500, margin: '0 auto', padding: 24 }}>
      <h2 style={{ color: '#fff', marginBottom: 24, textAlign: 'center' }}>兴趣匹配舱</h2>
      <div style={{ marginBottom: 20 }}>
        <label style={{ display: 'block', color: '#aaa', marginBottom: 8 }}>你感兴趣的话题（逗号分隔）</label>
        <input
          type="text"
          value={topics}
          onChange={(e) => setTopics(e.target.value)}
          placeholder="如：AI、职场、育儿、旅行"
          style={{
            width: '100%',
            padding: '12px 16px',
            background: 'rgba(40, 40, 60, 0.8)',
            border: '1px solid rgba(79, 195, 247, 0.3)',
            borderRadius: 8,
            color: '#fff',
            fontSize: 16,
          }}
        />
      </div>
      <div style={{ marginBottom: 20 }}>
        <label style={{ display: 'block', color: '#aaa', marginBottom: 8 }}>你想问的问题（可选）</label>
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="如：如何入门AI编程？"
          rows={3}
          style={{
            width: '100%',
            padding: '12px 16px',
            background: 'rgba(40, 40, 60, 0.8)',
            border: '1px solid rgba(79, 195, 247, 0.3)',
            borderRadius: 8,
            color: '#fff',
            fontSize: 16,
            resize: 'vertical',
          }}
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        style={{
          width: '100%',
          padding: '14px 0',
          background: loading ? 'rgba(79, 195, 247, 0.5)' : 'linear-gradient(135deg, #4fc3f7, #29b6f6)',
          border: 'none',
          borderRadius: 8,
          color: '#fff',
          fontSize: 16,
          fontWeight: 'bold',
          cursor: loading ? 'not-allowed' : 'pointer',
        }}
      >
        {loading ? '分析中...' : '寻找同频陌生人'}
      </button>
    </form>
  )
}

interface MatchResultCardProps {
  user: MatchedUser
}

export function MatchResultCard({ user }: MatchResultCardProps) {
  return (
    <div
      style={{
        background: 'rgba(30, 30, 50, 0.9)',
        borderRadius: 12,
        padding: 20,
        border: '1px solid rgba(79, 195, 247, 0.3)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
        <img
          src={user.avatar}
          alt={user.name}
          style={{ width: 56, height: 56, borderRadius: '50%', background: '#222' }}
        />
        <div>
          <h4 style={{ margin: 0, color: '#fff' }}>{user.name}</h4>
          <div style={{ color: '#4fc3f7', fontSize: 14 }}>
            匹配度 {user.matchScore}%
          </div>
        </div>
      </div>
      <div style={{ marginBottom: 12 }}>
        <div style={{ color: '#888', fontSize: 12, marginBottom: 6 }}>共同兴趣</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {user.interests.map((interest) => (
            <span
              key={interest}
              style={{
                padding: '4px 10px',
                background: 'rgba(79, 195, 247, 0.2)',
                borderRadius: 12,
                fontSize: 12,
                color: '#4fc3f7',
              }}
            >
              {interest}
            </span>
          ))}
        </div>
      </div>
      <div>
        <div style={{ color: '#888', fontSize: 12, marginBottom: 6 }}>破冰话题</div>
        {user.iceBreakerTopics.map((topic) => (
          <div
            key={topic}
            style={{
              padding: '8px 12px',
              background: 'rgba(60, 60, 80, 0.5)',
              borderRadius: 6,
              marginBottom: 6,
              fontSize: 13,
              color: '#ddd',
              cursor: 'pointer',
            }}
          >
            💬 {topic}
          </div>
        ))}
      </div>
    </div>
  )
}

interface MatchResultsProps {
  users: MatchedUser[]
  onRestart: () => void
}

export function MatchResults({ users, onRestart }: MatchResultsProps) {
  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: 24 }}>
      <h2 style={{ color: '#fff', marginBottom: 8, textAlign: 'center' }}>找到 {users.length} 位同频陌生人</h2>
      <p style={{ color: '#888', textAlign: 'center', marginBottom: 24 }}>
        与你兴趣相投的人都在这里
      </p>
      <div style={{ display: 'grid', gap: 16 }}>
        {users.map((user) => (
          <MatchResultCard key={user.id} user={user} />
        ))}
      </div>
      <button
        onClick={onRestart}
        style={{
          width: '100%',
          padding: '14px 0',
          background: 'transparent',
          border: '1px solid rgba(79, 195, 247, 0.5)',
          borderRadius: 8,
          color: '#4fc3f7',
          fontSize: 16,
          marginTop: 20,
          cursor: 'pointer',
        }}
      >
        重新匹配
      </button>
    </div>
  )
}