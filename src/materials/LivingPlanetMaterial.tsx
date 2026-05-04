import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const vertexShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  
  uniform float uTime;
  uniform float uBreathing;
  
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    
    float breathe = sin(uTime * 1.5) * 0.5 + 0.5;
    float scale = 0.95 + breathe * 0.1;
    
    vec3 transformed = position * scale;
    
    vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
    vViewPosition = -mvPosition.xyz;
    
    gl_Position = projectionMatrix * mvPosition;
  }
`

const fragmentShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uIntensity;
  
  // Simplex noise functions
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }
  
  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                       -0.577350269189626, 0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1;
    i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
                   + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy),
                         dot(x12.zw,x12.zw)), 0.0);
    m = m*m;
    m = m*m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }
  
  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for(int i = 0; i < 4; i++) {
      value += amplitude * snoise(p);
      p *= 2.0;
      amplitude *= 0.5;
    }
    return value;
  }
  
  void main() {
    vec3 viewDir = normalize(vViewPosition);
    vec3 normal = normalize(vNormal);
    
    // Fresnel for edge bloom
    float fresnel = 1.0 - abs(dot(viewDir, normal));
    fresnel = pow(fresnel, 2.0);
    
    // Base color
    vec3 baseColor = uColor * uIntensity;
    
    // Animated glow ring - sin(time + uv.x * 10.0)
    float glowRing = sin(uTime * 2.0 + vUv.x * 10.0) * 0.5 + 0.5;
    glowRing = smoothstep(0.3, 0.7, glowRing);
    
    // Surface noise texture
    vec2 noiseCoord = vUv * 3.0 + uTime * 0.1;
    float noise = fbm(noiseCoord) * 0.5 + 0.5;
    
    // Combine effects
    vec3 color = baseColor * (0.6 + noise * 0.4);
    
    // Add glow ring
    color += baseColor * glowRing * 0.3;
    
    // Add fresnel edge bloom
    color += vec3(0.4, 0.8, 1.0) * fresnel * uIntensity;
    
    // Atmosphere transparency
    float alpha = 0.85 + fresnel * 0.15;
    alpha = mix(alpha, alpha * 0.3, fresnel);
    
    gl_FragColor = vec4(color, alpha);
  }
`

export interface LivingPlanetProps {
  color?: THREE.Color | string | number
  intensity?: number
}

export function LivingPlanetMaterial({
  color = '#0d7377',
  intensity = 1.0,
}: LivingPlanetProps) {
  const materialRef = useRef<THREE.ShaderMaterial>(null)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uIntensity: { value: intensity },
    }),
    [color, intensity]
  )

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime
    }
  })

  return (
    <shaderMaterial
      ref={materialRef}
      vertexShader={vertexShader}
      fragmentShader={fragmentShader}
      uniforms={uniforms}
      transparent
      side={THREE.FrontSide}
    />
  )
}

export function useLivingPlanetMaterial(options: LivingPlanetProps = {}) {
  const { color = '#0d7377', intensity = 1.0 } = options

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uIntensity: { value: intensity },
    }),
    [color, intensity]
  )

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms,
        transparent: true,
        side: THREE.FrontSide,
      }),
    [uniforms]
  )

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime
  })

  return material
}

export function LivingPlanet({
  color = '#0d7377',
  intensity = 1.0,
}: LivingPlanetProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const material = useLivingPlanetMaterial({ color, intensity })

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1, 64, 64]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}