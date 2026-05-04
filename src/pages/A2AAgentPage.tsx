import { useState, useEffect } from 'react'
import { generateDigitalAgent, startPreCommunication, evaluateCommunication } from '../services/agent'
import type { UserHistory, DigitalAgent, PreCommunication } from '../types/agent'

const mockHistory: UserHistory = {
  userId: 'current',
  answers: ['我认为AI会改变教育行业', '职场新人需要不断学习新技能', '育儿需要耐心和方法'],
  comments: ['说得对', '很有道理', '我也这么觉得'],
  followingTopics: ['AI', '职场', '育儿'],
  upvotes: ['技术', '职业发展'],
}

export default function A2AAgentPage() {
  const [step, setStep] = useState<'history' | 'generating' | 'matching' | 'pre-comm' | 'evaluating' | 'result'>('history')
  const [history, setHistory] = useState<UserHistory | null>(null)
  const [userAgent, setUserAgent] = useState<DigitalAgent | null>(null)
  const [matchAgent, setMatchAgent] = useState<DigitalAgent | null>(null)
  const [preComm, setPreComm] = useState<PreCommunication | null>(null)
  const [qualityScore, setQualityScore] = useState<number | null>(null)

  useEffect(() => {
    setHistory(mockHistory)
  }, [])

  const handleGenerate = async () => {
    if (!history) return
    setStep('generating')
    const agent = await generateDigitalAgent(history)
    setUserAgent(agent)
    setStep('matching')
    const match = await generateDigitalAgent({
      ...mockHistory,
      userId: 'match',
    })
    setMatchAgent(match)
    setStep('pre-comm')
    if (agent && match) {
      const comm = await startPreCommunication(agent, match, 'AI对教育的影响')
      setPreComm(comm)
      setTimeout(() => {
        setPreComm((prev) => {
          if (!prev) return prev
          return {
            ...prev,
            messages: [
              ...prev.messages,
              {
                agentId: match.id,
                content: '很高兴认识你！我对这个问题也有一些思考...',
                timestamp: new Date().toISOString(),
              },
            ],
          }
        })
      }, 1000)
    }
  }

  const handleEvaluate = async () => {
    if (!preComm) return
    setStep('evaluating')
    const score = await evaluateCommunication(preComm)
    setQualityScore(score)
    setStep('result')
  }

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: 24, minHeight: '100vh', background: '#0a0a1a' }}>
      <h2 style={{ color: '#fff', marginBottom: 24 }}>A2A 数字分身</h2>

      {step === 'history' && history && (
        <div>
          <div style={{ color: '#888', marginBottom: 12 }}>用户历史内容分析</div>
          <div style={{ background: 'rgba(30,30,50,0.9)', borderRadius: 12, padding: 16, marginBottom: 20 }}>
            <div style={{ marginBottom: 8 }}>
              <span style={{ color: '#888' }}>回答:</span>
              <span style={{ color: '#ddd', marginLeft: 8 }}>{history.answers.length} 条</span>
            </div>
            <div style={{ marginBottom: 8 }}>
              <span style={{ color: '#888' }}>评论:</span>
              <span style={{ color: '#ddd', marginLeft: 8 }}>{history.comments.length} 条</span>
            </div>
            <div>
              <span style={{ color: '#888' }}>关注话题:</span>
              <span style={{ color: '#ddd', marginLeft: 8 }}>{history.followingTopics.join('、')}</span>
            </div>
          </div>
          <button
            onClick={handleGenerate}
            style={{
              width: '100%',
              padding: '14px 0',
              background: 'linear-gradient(135deg,#4fc3f7,#29b6f6)',
              border: 'none',
              borderRadius: 8,
              color: '#fff',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            生成数字分身
          </button>
        </div>
      )}

      {step === 'generating' && (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <div style={{ color: '#4fc3f7', marginBottom: 12 }}>正在生成数字分身...</div>
          <div style={{ color: '#666' }}>分析用户历史，生成 AI 分身</div>
        </div>
      )}

      {step === 'matching' && (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <div style={{ color: '#4fc3f7', marginBottom: 12 }}>正在匹配数字分身...</div>
          <div style={{ color: '#666' }}>寻找合适的匹配对象</div>
        </div>
      )}

      {step === 'pre-comm' && preComm && matchAgent && (
        <div>
          <div style={{ color: '#888', marginBottom: 12 }}>预交流进行中</div>
          <div style={{ background: 'rgba(30,30,50,0.9)', borderRadius: 12, padding: 16, marginBottom: 20 }}>
            {preComm.messages.map((msg, i) => (
              <div
                key={i}
                style={{
                  padding: '12px 16px',
                  background: 'rgba(60,60,80,0.5)',
                  borderRadius: 8,
                  marginBottom: 8,
                  color: '#ddd',
                }}
              >
                {msg.agentId === userAgent?.id ? '你: ' : '对方: '}
                {msg.content}
              </div>
            ))}
          </div>
          <button
            onClick={handleEvaluate}
            style={{
              width: '100%',
              padding: '14px 0',
              background: 'linear-gradient(135deg,#ff6b6b,#ff4757)',
              border: 'none',
              borderRadius: 8,
              color: '#fff',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            结束预交流并评估
          </button>
        </div>
      )}

      {step === 'evaluating' && (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <div style={{ color: '#ffc864', marginBottom: 12 }}>正在评估交流质量...</div>
        </div>
      )}

      {step === 'result' && qualityScore !== null && (
        <div>
          <div style={{ textAlign: 'center', padding: 24 }}>
            <div style={{ fontSize: 48, color: qualityScore >= 70 ? '#4fc3f7' : '#ff6b6b', marginBottom: 12 }}>
              {qualityScore}
            </div>
            <div style={{ color: qualityScore >= 70 ? '#4fc3f7' : '#ff6b6b', fontSize: 18, marginBottom: 24 }}>
              {qualityScore >= 70 ? '匹配成功!' : '需要更多交流'}
            </div>
            <div style={{ color: '#888', padding: '16px 24px', background: 'rgba(30,30,50,0.9)', borderRadius: 12 }}>
              {qualityScore >= 70
                ? '你们的数字分身已经进行了愉快的交流，点击下方按钮进入真人对接环节。'
                : '预交流质量不够高，建议重新进行测试。'}
            </div>
          </div>
          {qualityScore >= 70 && (
            <button
              style={{
                width: '100%',
                padding: '14px 0',
                background: 'linear-gradient(135deg,#4fc3f7,#29b6f6)',
                border: 'none',
                borderRadius: 8,
                color: '#fff',
                fontWeight: 'bold',
                cursor: 'pointer',
                marginTop: 20,
              }}
            >
              进入真人匹配
            </button>
          )}
          <button
            onClick={() => setStep('history')}
            style={{
              width: '100%',
              padding: '14px 0',
              background: 'transparent',
              border: '1px solid rgba(79,195,247,0.5)',
              borderRadius: 8,
              color: '#4fc3f7',
              marginTop: 12,
              cursor: 'pointer',
            }}
          >
            重新测试
          </button>
        </div>
      )}
    </div>
  )
}