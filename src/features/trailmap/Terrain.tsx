'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { live } from '@/features/sky/live'
import { useSky } from '@/features/sky/useSky'
import { DRESS } from './seasons'
import { heightAt, SIZE } from './terrain'

const SEGMENTS = 320

// The land as a living topo map: painted by height and slope (meadow,
// forest, scree, snow), with contour lines inked every 50 m and a bolder
// index line every 250 m. Snow creeps down when it's snowing for real.
export function Terrain() {
  const season = useSky((s) => s.sky.season)

  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(SIZE, SIZE, SEGMENTS, SEGMENTS)
    g.rotateX(-Math.PI / 2)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++)
      pos.setY(i, heightAt(pos.getX(i), pos.getZ(i)))
    g.computeVertexNormals()
    return g
  }, [])

  const uniforms = useMemo(
    () => ({
      meadow: { value: new THREE.Color() },
      forest: { value: new THREE.Color() },
      rock: { value: new THREE.Color() },
      snowLine: { value: 10 },
      wet: { value: 0 },
      ink: { value: 0.5 },
    }),
    []
  )

  const material = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.92 })
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms)
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying vec3 vWorld;\nvarying vec3 vUp;'
        )
        .replace(
          '#include <worldpos_vertex>',
          `#include <worldpos_vertex>
          vWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
          vUp = normalize(mat3(modelMatrix) * objectNormal);`
        )
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          varying vec3 vWorld;
          varying vec3 vUp;
          uniform vec3 meadow, forest, rock;
          uniform float snowLine, wet, ink;
          float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          float vn(vec2 p) {
            vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
            return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
          }`
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          float y = vWorld.y;
          float flat_ = vUp.y;
          float n = vn(vWorld.xz * 0.35) * 0.6 + vn(vWorld.xz * 1.7) * 0.4;
          vec3 land = mix(meadow, forest, smoothstep(1.2, 3.0, y + n * 1.4));
          land = mix(land, rock, smoothstep(8.0, 11.0, y + n * 2.0));
          land = mix(land, rock * 0.9, smoothstep(0.82, 0.62, flat_));
          land = mix(land, vec3(0.78, 0.72, 0.6), smoothstep(1.05, 0.7, y) * 0.6);
          float snow = smoothstep(snowLine - 0.6, snowLine + 0.6, y + n * 1.8) * smoothstep(0.55, 0.75, flat_);
          land = mix(land, vec3(0.93, 0.95, 0.97), snow);
          land *= mix(1.0, 0.72, wet);
          land *= 0.9 + n * 0.2;

          // Contours: thin every 0.5 units, bold every 2.5.
          float c = y / 0.5;
          float w = fwidth(c);
          float minor = 1.0 - smoothstep(0.0, w * 1.2, abs(fract(c - 0.5) - 0.5));
          float ci = y / 2.5;
          float wi = fwidth(ci);
          float major = 1.0 - smoothstep(0.0, wi * 2.2, abs(fract(ci - 0.5) - 0.5));
          float fade = 1.0 - smoothstep(30.0, 90.0, length(vWorld - cameraPosition));
          float line_ = max(minor * 0.45, major * 0.85) * fade * ink;
          land = mix(land, vec3(0.32, 0.22, 0.14), line_);
          diffuseColor.rgb = land;`
        )
    }
    return m
  }, [uniforms])

  const primed = useRef(false)
  useFrame((_, dt) => {
    const d = DRESS[season]
    // Seasons change slowly; the first frame snaps straight there.
    const k = primed.current ? 1 - Math.exp(-Math.min(dt, 0.1) * 3) : 1
    primed.current = true
    uniforms.meadow.value.lerp(new THREE.Color(d.meadow), k)
    uniforms.forest.value.lerp(new THREE.Color(d.forest), k)
    uniforms.rock.value.lerp(new THREE.Color(d.rock), k)
    // Fresh snow pulls the snow line down the mountain.
    const target = Math.min(d.snowLine, d.snowLine - live.snow * 6)
    uniforms.snowLine.value +=
      (Math.max(target, 1.2) - uniforms.snowLine.value) * k
    uniforms.wet.value = live.rain * 0.8
    // Ink lifts a little at night so the map still reads by headlamp.
    uniforms.ink.value = 0.55 + live.palette.night * 0.25
  })

  return (
    <mesh geometry={geometry} material={material} receiveShadow castShadow />
  )
}
