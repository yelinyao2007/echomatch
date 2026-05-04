import type { ReactNode } from 'react'

interface LoadingProps {
  message?: string
}

export function Loading({ message = '加载中...' }: LoadingProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 40,
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          border: '3px solid rgba(79, 195, 247, 0.2)',
          borderTopColor: '#4fc3f7',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
        }}
      />
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
      <div style={{ color: '#4fc3f7', marginTop: 16 }}>{message}</div>
    </div>
  )
}

interface SkeletonProps {
  width?: string | number
  height?: string | number
}

export function Skeleton({ width = '100%', height = 20 }: SkeletonProps) {
  return (
    <div
      style={{
        width,
        height,
        background: 'linear-gradient(90deg, rgba(60,60,80,0.3) 25%, rgba(80,80,100,0.5) 50%, rgba(60,60,80,0.3) 75%)',
        backgroundSize: '200% 100%',
        animation: 'shimmer 1.5s infinite',
        borderRadius: 4,
      }}
    >
      <style>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  )
}

interface PageTransitionProps {
  children: ReactNode
}

export function PageTransition({ children }: PageTransitionProps) {
  return (
    <div
      style={{
        animation: 'fadeIn 0.3s ease-out',
      }}
    >
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
      {children}
    </div>
  )
}