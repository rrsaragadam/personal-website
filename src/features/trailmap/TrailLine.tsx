'use client'

import { useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { live } from '@/features/sky/live'
import { heightAt } from './terrain'
import { LENGTH, PATH } from './trail'
import { useTrail } from './useTrail'

const WIDTH = 0.16

// The route, inked onto the land like a map: red dashes ahead of you, a
// solid line behind where you've walked. A ribbon draped on the terrain.
export function TrailLine() {
  const geometry = useMemo(() => {
    const pos: number[] = []
    const along: number[] = []
    const index: number[] = []
    const side = new THREE.Vector3()
    const up = new THREE.Vector3(0, 1, 0)
    PATH.forEach((p, i) => {
      const a = PATH[Math.max(0, i - 1)]
      const b = PATH[Math.min(PATH.length - 1, i + 1)]
      side
        .subVectors(b, a)
        .setY(0)
        .normalize()
        .cross(up)
        .multiplyScalar(WIDTH / 2)
      for (const s of [-1, 1]) {
        const x = p.x + side.x * s
        const z = p.z + side.z * s
        pos.push(x, Math.max(heightAt(x, z), p.y) + 0.05, z)
        along.push(i / (PATH.length - 1))
      }
      if (i > 0) {
        const k = i * 2
        index.push(k - 2, k - 1, k, k - 1, k + 1, k)
      }
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('along', new THREE.Float32BufferAttribute(along, 1))
    g.setIndex(index)
    return g
  }, [])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        uniforms: {
          progress: { value: 0 },
          length: { value: LENGTH },
          light: { value: 1 },
          time: { value: 0 },
          summit: { value: 0 },
        },
        vertexShader: /* glsl */ `
          attribute float along;
          varying float vAlong;
          void main() {
            vAlong = along;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float progress, length, light, time, summit;
          varying float vAlong;
          void main() {
            float walked = step(vAlong, progress);
            float dash = step(0.45, fract(vAlong * length / 0.7));
            float a = mix(dash * 0.85, 0.7, walked);
            vec3 ahead = vec3(0.78, 0.2, 0.16);
            vec3 behind = vec3(0.86, 0.42, 0.2);
            vec3 col = mix(ahead, behind, walked) * light;
            // At the top, a warm glow runs up the whole route you walked.
            float run = fract(time * 0.12);
            float pulse = exp(-pow((vAlong - run) * 14.0, 2.0));
            col += vec3(1.0, 0.75, 0.4) * walked * summit * (0.35 + pulse * 1.6);
            a = max(a, walked * summit);
            gl_FragColor = vec4(col, a);
            #include <colorspace_fragment>
          }
        `,
      }),
    []
  )

  useFrame(({ clock }) => {
    const t = useTrail.getState().progress
    material.uniforms.progress.value = t
    material.uniforms.time.value = clock.elapsedTime
    material.uniforms.summit.value = THREE.MathUtils.smoothstep(t, 0.95, 1)
    // Ink isn't lit, but it should still sit in the scene's light.
    material.uniforms.light.value = 0.35 + live.palette.ambient * 0.7
  })

  return <mesh geometry={geometry} material={material} renderOrder={2} />
}
