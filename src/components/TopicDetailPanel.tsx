import type { Topic } from '../types/heatmap'

interface TopicDetailPanelProps {
  topic: Topic | null
  onClose: () => void
}

export function TopicDetailPanel({ topic, onClose }: TopicDetailPanelProps) {
  if (!topic) return null

  return (
    <div
      style={{
        position: 'absolute',
        top: 20,
        right: 20,
        width: 320,
        background: 'rgba(20, 20, 40, 0.95)',
        borderRadius: 12,
        padding: 20,
        color: '#fff',
        boxShadow: '0 4px 24px rgba(0,0,0,0.5)',
        border: '1px solid rgba(79, 195, 247, 0.3)',
      }}
    >
      <button
        onClick={onClose}
        style={{
          position: 'absolute',
          top: 12,
          right: 12,
          background: 'transparent',
          border: 'none',
          color: '#888',
          fontSize: 20,
          cursor: 'pointer',
        }}
      >
        ×
      </button>
      <h3 style={{ margin: '0 0 12px', color: '#4fc3f7' }}>{topic.title}</h3>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <span style={{ color: '#ff6b6b', fontWeight: 'bold' }}>🔥 {topic.heat.toLocaleString()}</span>
        <span style={{ color: '#666' }}>热度</span>
      </div>
      <p style={{ color: '#aaa', fontSize: 14, lineHeight: 1.6 }}>{topic.excerpt}</p>
      <button
        style={{
          width: '100%',
          padding: '12px 0',
          background: 'linear-gradient(135deg, #4fc3f7, #29b6f6)',
          border: 'none',
          borderRadius: 8,
          color: '#fff',
          fontWeight: 'bold',
          cursor: 'pointer',
          marginTop: 12,
        }}
      >
        参与讨论
      </button>
    </div>
  )
}