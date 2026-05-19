'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import * as THREE from 'three'

interface WaveProps {
  position: [number, number, number]
  rotation: [number, number, number]
  color: string
  speed: number
  scale: number
}

function Wave({ position, rotation, color, speed, scale }: WaveProps) {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += speed * 0.001
      meshRef.current.rotation.y += speed * 0.0005
      meshRef.current.position.z = Math.sin(clock.elapsedTime * speed * 0.5) * 2
    }
  })

  return (
    <mesh ref={meshRef} position={position} rotation={rotation} scale={scale}>
      <torusGeometry args={[4, 2, 100, 100]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.5}
        wireframe={false}
        metalness={0.8}
        roughness={0.2}
      />
    </mesh>
  )
}

export function AnimatedBg3D() {
  return (
    <Canvas
      className="absolute inset-0 pointer-events-none"
      camera={{ position: [0, 0, 20], fov: 75 }}
      style={{ background: 'transparent' }}
      gl={{ alpha: true, antialias: true }}
    >
      <ambientLight intensity={0.6} />
      <pointLight position={[10, 10, 10]} intensity={0.8} color="#6366f1" />
      <pointLight position={[-10, -10, 10]} intensity={0.6} color="#ec4899" />
      <pointLight position={[0, 0, -20]} intensity={0.4} color="#8b5cf6" />

      <Wave
        position={[-8, 0, 0]}
        rotation={[0, 0, 0]}
        color="#6366f1"
        speed={0.5}
        scale={1}
      />
      <Wave
        position={[0, 0, -5]}
        rotation={[Math.PI / 3, 0, 0]}
        color="#ec4899"
        speed={0.7}
        scale={0.8}
      />
      <Wave
        position={[8, 0, 5]}
        rotation={[0, Math.PI / 4, 0]}
        color="#8b5cf6"
        speed={0.6}
        scale={0.6}
      />
    </Canvas>
  )
}
