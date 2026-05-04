import { useState, useEffect } from 'react'

interface LiuKaShanProps {
  show: boolean
  onComplete?: () => void
}

export function LiuKaShan({ show, onComplete }: LiuKaShanProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (show) {
      setVisible(true)
      const timer = setTimeout(() => {
        setVisible(false)
        onComplete?.()
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [show, onComplete])

  if (!visible && !show) return null

  return (
    <div
      style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 9999,
        animation: show ? 'appear 0.5s ease-out' : 'disappear 0.5s ease-in',
        pointerEvents: 'none',
      }}
    >
      <style>{`
        @keyframes appear {
          0% { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
          50% { transform: translate(-50%, -50%) scale(1.1); }
          100% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        }
        @keyframes disappear {
          0% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
          100% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
        }
      `}</style>
      <img
        src="https://pic1.zhimg.com/80/v2-8f8d1c5e2a4b3c4d5e6f7a8b9c0d1e2f.webp"
        alt="刘看山"
        style={{
          width: 200,
          height: 200,
          objectFit: 'contain',
        }}
      />
    </div>
  )
}