import { useState, useEffect } from 'react'
import { RoundtableView } from '../components/RoundtableView'
import { getRoundtables } from '../services/roundtable'
import type { Roundtable, RoundtableUser } from '../types/roundtable'

const currentUser: RoundtableUser = {
  id: 'user-main',
  name: '我',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=me',
}

export default function RoundtablePage() {
  const [roundtables, setRoundtables] = useState<Roundtable[]>([])
  const [selected, setSelected] = useState<Roundtable | null>(null)
  const [creating, setCreating] = useState(false)
  const [newTopic, setNewTopic] = useState('')

  useEffect(() => {
    getRoundtables().then(setRoundtables)
  }, [])

  const handleCreate = async () => {
    if (!newTopic.trim()) return
    setCreating(true)
    const rt = await import('../services/roundtable').then((m) => m.createRoundtable(newTopic, [currentUser]))
    setSelected(rt)
    setNewTopic('')
    setCreating(false)
  }

  if (selected) {
    return <RoundtableView roundtable={selected} currentUser={currentUser} />
  }

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: 24, minHeight: '100vh', background: '#0a0a1a' }}>
      <h2 style={{ color: '#fff', marginBottom: 24 }}>AI 圆桌主持人</h2>

      <div style={{ marginBottom: 32 }}>
        <div style={{ color: '#888', marginBottom: 8 }}>创建新圆桌</div>
        <div style={{ display: 'flex', gap: 12 }}>
          <input
            type="text"
            value={newTopic}
            onChange={(e) => setNewTopic(e.target.value)}
            placeholder="输入讨论话题..."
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
            onClick={handleCreate}
            disabled={creating || !newTopic.trim()}
            style={{
              padding: '12px 24px',
              background: creating ? 'rgba(79,195,247,0.5)' : 'linear-gradient(135deg,#4fc3f7,#29b6f6)',
              border: 'none',
              borderRadius: 8,
              color: '#fff',
              fontWeight: 'bold',
              cursor: creating ? 'not-allowed' : 'pointer',
            }}
          >
            {creating ? '创建中...' : '创建'}
          </button>
        </div>
      </div>

      <div>
        <div style={{ color: '#888', marginBottom: 12 }}>进行中的圆桌</div>
        {roundtables.length === 0 ? (
          <div style={{ color: '#666', textAlign: 'center', padding: 40 }}>暂无进行中的圆桌</div>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {roundtables.map((rt) => (
              <div
                key={rt.id}
                onClick={() => setSelected(rt)}
                style={{
                  padding: 16,
                  background: 'rgba(30,30,50,0.9)',
                  borderRadius: 12,
                  border: '1px solid rgba(79,195,247,0.3)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ color: '#fff', fontWeight: 'bold', marginBottom: 8 }}>{rt.topic}</div>
                <div style={{ display: 'flex', gap: 12, color: '#888', fontSize: 12 }}>
                  <span>{rt.users.length} 位参与者</span>
                  <span>状态: {rt.status === 'active' ? '进行中' : rt.status === 'waiting' ? '等待中' : '已结束'}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}