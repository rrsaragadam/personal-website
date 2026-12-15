'use client'

import { Suspense, useRef } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import {
  Bloom,
  EffectComposer,
  Noise,
  SMAA,
  Vignette,
} from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { Constellation } from '@/features/eggs/Constellation'
import { Headlamp } from '@/features/sky/Headlamp'
import { SkyClock } from '@/features/sky/SkyClock'
import { SkyDome } from '@/features/sky/SkyDome'
import { SkyLights } from '@/features/sky/SkyLights'
import { Weather } from '@/features/sky/Weather'
import { Camp } from './Camp'
import { Summit } from './Summit'
import { Forest } from './Forest'
import { Hiker } from './Hiker'
import { Lake } from './Lake'
import { MapCamera } from './MapCamera'
import { Pins } from './Pins'
import { Terrain } from './Terrain'
import { heightAt } from './terrain'
import { TrailLine } from './TrailLine'

// The homepage: a living topo map of the valley, lit by the visitor's own
// sky.
export function MapScene() {
  const focus = useRef(new THREE.Vector3())
  return (
    <div className="fixed inset-0">
      <Canvas
        dpr={[1, 2]}
        shadows="soft"
        camera={{ position: [30, 30, 50], fov: 38, near: 0.1, far: 900 }}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
        }}
      >
        <SkyClock />
        <Suspense fallback={null}>
          <SkyDome />
          <Constellation />
          <SkyLights focus={focus} shadowSize={28} distance={60} fog={0.0065} />
          <Terrain />
          <Lake />
          <Forest />
          <TrailLine />
          <Pins />
          <Hiker />
          <Camp />
          <Summit />
          <Weather area={170} cloudHeight={24} />
          <Headlamp surface={heightAt} range={45} />
          <MapCamera focus={focus} />
          <EffectComposer multisampling={0}>
            <Bloom mipmapBlur luminanceThreshold={0.9} intensity={0.35} />
            <Vignette offset={0.3} darkness={0.45} />
            <Noise
              premultiply
              blendFunction={BlendFunction.SOFT_LIGHT}
              opacity={0.1}
            />
            <SMAA />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  )
}
