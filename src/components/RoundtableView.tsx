import { useState, useEffect, useRef } from 'react'
import type { Roundtable, Message, RoundtableUser } from '../types/roundtable'
import { getMessages, sendMessage, generateAISummary } from '../services/roundtable'

interface RoundtableViewProps {
  roundtable: Roundtable
  currentUser: RoundtableUser
}

export function RoundtableView({ roundtable, currentUser }: RoundtableViewProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [summary, setSummary] = useState(roundtable.aiSummary || '')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    getMessages(roundtable.id).then(setMessages)
  }, [roundtable.id])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim()) return
    setLoading(true)
    const msg = await sendMessage(roundtable.id, currentUser.id, input)
    setMessages((prev) => [...prev, msg])
    setInput('')
    setLoading(false)
  }

  const handleEnd = async () => {
    const sum = await generateAISummary(roundtable.id)
    setSummary(sum)
  }

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: 24, minHeight: '100vh', background: '#0a0a1a' }}>
      <div style={{ borderBottom: '1px solid rgba(79,195,247,0.2)', paddingBottom: 16, marginBottom: 16 }}>
        <h2 style={{ color: '#fff', margin: 0 }}>{roundtable.topic}</h2>
        <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
          {roundtable.users.map((u) => (
            <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <img src={u.avatar} alt={u.name} style={{ width: 24, height: 24, borderRadius: '50%' }} />
              <span style={{ color: '#888', fontSize: 12 }}>{u.name}</span>
              {u.isAI && <span style={{ background: '#4fc3f7', color: '#000', fontSize: 10, padding: '2px 6px', borderRadius: 4 }}>AI</span>}
            </div>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', marginBottom: 16 }}>
        {messages.map((msg) => {
          const user = roundtable.users.find((u) => u.id === msg.userId)
          const isMe = msg.userId === currentUser.id
          return (
            <div
              key={msg.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: isMe ? 'flex-end' : 'flex-start',
                marginBottom: 16,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <img src={user?.avatar} alt={user?.name} style={{ width: 20, height: 20, borderRadius: '50%' }} />
                <span style={{ color: '#888', fontSize: 12 }}>{user?.name}</span>
              </div>
              <div
                style={{
                  maxWidth: '70%',
                  padding: '12px 16px',
                  background: isMe ? 'rgba(79,195,247,0.3)' : msg.isAIOpinion ? 'rgba(255,200,100,0.2)' : 'rgba(40,40,60,0.8)',
                  borderRadius: 12,
                  color: '#fff',
                  lineHeight: 1.5,
                }}
              >
                {msg.content}
              </div>
            </div>
          )
        })}
        <div ref={messagesEndRef} />
      </div>

      {summary && (
        <div style={{ padding: 16, background: 'rgba(255,200,100,0.1)', borderRadius: 8, marginBottom: 16, border: '1px solid rgba(255,200,100,0.3)' }}>
          <div style={{ color: '#ffc864', fontWeight: 'bold', marginBottom: 8 }}>���� 总结</div>
          <div style={{ color: '#ddd', lineHeight: 1.6 }}>{summary}</div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 12 }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
          placeholder="输入你的观点..."
          style={{
            flex: 1,
            padding: '12px 16px',
            background: 'rgba(40,40,60,0.8)',
            border: '1px solid rgba(79,195,247,0.3)',
            borderRadius: 8,
            color: '#fff',
            fontSize: 14,
          }}
        />
        <button
          onClick={handleSend}
          disabled={loading || !input.trim()}
          style={{
            padding: '12px 24px',
            background: loading ? 'rgba(79,195,247,0.5)' : 'linear-gradient(135deg,#4fc3f7,#29b6f6)',
            border: 'none',
            borderRadius: 8,
            color: '#fff',
            fontWeight: 'bold',
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          发送
        </button>
        {!summary && (
          <button
            onClick={handleEnd}
            style={{
              padding: '12px 24px',
              background: 'transparent',
              border: '1px solid rgba(255,100,100,0.5)',
              borderRadius: 8,
              color: '#ff6b6b',
              cursor: 'pointer',
            }}
          >
            结束
          </button>
        )}
      </div>
    </div>
  )
}