import { useState, useCallback } from 'react'
import { InterestInput, MatchResults } from '../components/InterestMatching'
import { analyzeInterests, findMatches } from '../services/matching'
import type { UserInterest, MatchedUser } from '../types/matching'

export default function InterestMatchingPage() {
  const [step, setStep] = useState<'input' | 'results'>('input')
  const [users, setUsers] = useState<MatchedUser[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = useCallback(async (interest: UserInterest) => {
    setLoading(true)
    setError(null)
    try {
      const [analysis, matches] = await Promise.all([
        analyzeInterests(interest),
        findMatches(interest),
      ])
      console.log('Analysis:', analysis)
      setUsers(matches)
      setStep('results')
    } catch (e) {
      setError('匹配服务暂时不可用，请稍后再试')
    } finally {
      setLoading(false)
    }
  }, [])

  const handleRestart = useCallback(() => {
    setStep('input')
    setUsers([])
  }, [])

  return (
    <div style={{ width: '100%', minHeight: '100vh', background: '#0a0a1a', paddingTop: 40 }}>
      {error && (
        <div style={{ maxWidth: 500, margin: '0 auto 20px', padding: 12, background: 'rgba(255,100,100,0.2)', borderRadius: 8, color: '#ff6b6b', textAlign: 'center' }}>
          {error}
        </div>
      )}
      {step === 'input' ? (
        <InterestInput onSubmit={handleSubmit} loading={loading} />
      ) : (
        <MatchResults users={users} onRestart={handleRestart} />
      )}
    </div>
  )
}