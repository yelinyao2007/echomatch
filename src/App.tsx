import { useState } from 'react'
import HeatmapUniversePage from './pages/HeatmapUniversePage'
import InterestMatchingPage from './pages/InterestMatchingPage'
import RoundtablePage from './pages/RoundtablePage'
import A2AAgentPage from './pages/A2AAgentPage'

type Page = 'heatmap' | 'matching' | 'roundtable' | 'agent'

const navItems: { id: Page; label: string }[] = [
  { id: 'heatmap', label: '热力宇宙' },
  { id: 'matching', label: '兴趣匹配舱' },
  { id: 'roundtable', label: 'AI圆桌' },
  { id: 'agent', label: 'A2A数字分身' },
]

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('heatmap')

  const renderPage = () => {
    switch (currentPage) {
      case 'heatmap':
        return <HeatmapUniversePage />
      case 'matching':
        return <InterestMatchingPage />
      case 'roundtable':
        return <RoundtablePage />
      case 'agent':
        return <A2AAgentPage />
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a1a' }}>
      <nav
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: 8,
          padding: '16px 0',
          background: 'rgba(20, 20, 40, 0.9)',
          borderBottom: '1px solid rgba(79, 195, 247, 0.2)',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setCurrentPage(item.id)}
            style={{
              padding: '8px 20px',
              background: currentPage === item.id
                ? 'linear-gradient(135deg, #4fc3f7, #29b6f6)'
                : 'transparent',
              border: currentPage === item.id ? 'none' : '1px solid rgba(79, 195, 247, 0.3)',
              borderRadius: 20,
              color: '#fff',
              fontSize: 14,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            {item.label}
          </button>
        ))}
      </nav>
      <main>{renderPage()}</main>
    </div>
  )
}