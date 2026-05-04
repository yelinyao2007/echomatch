import { useRef, useState, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Text, Line } from '@react-three/drei'
import * as THREE from 'three'
import type { Topic } from '../types/heatmap'

interface TopicSphereProps {
  topic: Topic
  position: [number, number, number]
  onClick: (topic: Topic) => void
}

function TopicSphere({ topic, position, onClick }: TopicSphereProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)

  const radius = useMemo(() => {
    const minRadius = 0.3
    const maxRadius = 1.5
    const maxHeat = 10000
    const heatRatio = Math.min(topic.heat / maxHeat, 1)
    return minRadius + heatRatio * (maxRadius - minRadius)
  }, [topic.heat])

  const color = useMemo(() => {
    const hue = 0.6 - (topic.heat / 10000) * 0.3
    return new THREE.Color().setHSL(hue, 0.8, 0.6)
  }, [topic.heat])

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005
    }
  })

  return (
    <mesh
      ref={meshRef}
      position={position}
      onClick={() => onClick(topic)}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <sphereGeometry args={[radius, 32, 32]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={hovered ? 0.5 : 0.2}
        roughness={0.3}
        metalness={0.5}
      />
      <Text
        position={[0, radius + 0.2, 0]}
        fontSize={0.2}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        {topic.title.slice(0, 15)}
      </Text>
    </mesh>
  )
}

interface GravityLineProps {
  start: [number, number, number]
  end: [number, number, number]
  opacity: number
}

function GravityLine({ start, end, opacity }: GravityLineProps) {
  return (
    <Line
      points={[start, end]}
      color="#4fc3f7"
      lineWidth={opacity * 2}
      transparent
      opacity={opacity * 0.5}
    />
  )
}

interface SceneProps {
  topics: Topic[]
  onTopicClick: (topic: Topic) => void
}

function Scene({ topics, onTopicClick }: SceneProps) {
  const positions = useMemo(() => {
    const count = topics.length
    return topics.map((_, i) => {
      const phi = Math.acos(-1 + (2 * i) / count)
      const theta = Math.sqrt(count * Math.PI) * phi
      const radius = 5
      return [
        radius * Math.cos(theta) * Math.sin(phi),
        radius * Math.sin(theta) * Math.sin(phi),
        radius * Math.cos(phi),
      ] as [number, number, number]
    })
  }, [topics])

  const lines = useMemo(() => {
    const result: { start: [number, number, number]; end: [number, number, number]; opacity: number }[] = []
    for (let i = 0; i < topics.length; i++) {
      for (let j = i + 1; j < topics.length; j++) {
        const heatDiff = Math.abs(topics[i].heat - topics[j].heat)
        const opacity = Math.max(0.1, 1 - heatDiff / 10000)
        if (opacity > 0.3) {
          result.push({
            start: positions[i],
            end: positions[j],
            opacity,
          })
        }
      }
    }
    return result
  }, [topics, positions])

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -10]} intensity={0.5} />
      <OrbitControls
        enablePan={false}
        minDistance={3}
        maxDistance={15}
        autoRotate
        autoRotateSpeed={0.5}
      />
      {topics.map((topic, i) => (
        <TopicSphere
          key={topic.id}
          topic={topic}
          position={positions[i]}
          onClick={onTopicClick}
        />
      ))}
      {lines.map((line, i) => (
        <GravityLine key={i} start={line.start} end={line.end} opacity={line.opacity} />
      ))}
    </>
  )
}

interface HeatmapUniverseProps {
  topics: Topic[]
  onTopicClick: (topic: Topic) => void
}

export default function HeatmapUniverse({ topics, onTopicClick }: HeatmapUniverseProps) {
  return (
    <div style={{ width: '100%', height: '100vh', background: '#0a0a1a' }}>
      <Canvas camera={{ position: [0, 0, 12], fov: 60 }}>
        <Scene topics={topics} onTopicClick={onTopicClick} />
      </Canvas>
    </div>
  )
}