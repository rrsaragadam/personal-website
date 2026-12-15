'use client'

import { useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { live } from './live'

// A painted dome: zenith-to-horizon gradient, a soft sun with a halo that
// widens at golden hour, a moon with its phase, and stars that come out as
// the light goes. Drawn behind everything and follows the camera.
export function SkyDome({ radius = 400 }: { radius?: number }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          zenith: { value: new THREE.Color() },
          horizon: { value: new THREE.Color() },
          sunColor: { value: new THREE.Color() },
          sunDir: { value: new THREE.Vector3() },
          moonDir: { value: new THREE.Vector3() },
          phase: { value: 0.5 },
          night: { value: 0 },
          gloom: { value: 0 },
          time: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            gl_Position = p.xyww;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 zenith, horizon, sunColor, sunDir, moonDir;
          uniform float phase, night, gloom, time;
          varying vec3 vDir;

          float hash(vec3 p) {
            p = fract(p * 0.3183099 + 0.1);
            p *= 17.0;
            return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
          }

          void main() {
            vec3 d = normalize(vDir);
            float y = max(d.y, 0.0);
            vec3 col = mix(horizon, zenith, pow(y, 0.55));
            // Below the horizon fade to a darker band; the terrain covers it.
            col = mix(col, horizon * 0.7, smoothstep(0.0, -0.2, d.y));

            // Sun: a crisp disc and two halos, warmer and wider when low.
            float s = max(dot(d, sunDir), 0.0);
            float low = 1.0 - smoothstep(0.0, 0.35, sunDir.y);
            float vis = smoothstep(-0.08, 0.02, sunDir.y) * (1.0 - gloom * 0.85);
            col += sunColor * pow(s, mix(900.0, 300.0, low)) * 6.0 * vis;
            col += sunColor * pow(s, 18.0) * (0.25 + low * 0.35) * vis;
            col += sunColor * pow(s, 3.0) * 0.12 * low * vis;

            // Stars: a hashed grid of tiny points, twinkling, hidden by cloud.
            vec3 g = d * 260.0;
            vec3 cell = floor(g);
            float h = hash(cell);
            float star = step(0.9965, h) * smoothstep(0.42, 0.05, length(fract(g) - 0.5));
            star *= 0.55 + 0.45 * sin(time * (1.0 + h * 3.0) + h * 40.0);
            col += vec3(0.85, 0.9, 1.0) * star * night * (1.0 - gloom) * smoothstep(0.0, 0.15, d.y);

            // Moon: a disc lit on the side facing the sun.
            float m = dot(d, moonDir);
            float r = 0.022;
            float disc = smoothstep(cos(r), cos(r * 0.9), m);
            vec3 east = normalize(cross(moonDir, vec3(0.0, 1.0, 0.0)) + 1e-4);
            vec3 local = d - moonDir * m;
            float x = dot(local, east) / r;
            vec3 north = cross(east, moonDir);
            float yy = dot(local, north) / r;
            float k = cos(phase * 6.2831) * sqrt(max(0.0, 1.0 - yy * yy));
            float side = phase < 0.5 ? x : -x;
            float lit = smoothstep(-0.12, 0.12, side - k);
            float moonVis = smoothstep(-0.02, 0.05, moonDir.y) * (1.0 - gloom * 0.9);
            col += vec3(0.95, 0.93, 0.85) * disc * (0.12 + lit * 0.88) * moonVis * mix(0.35, 1.0, night);
            col += vec3(0.55, 0.62, 0.8) * pow(max(m, 0.0), 400.0) * 0.4 * moonVis * night;

            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      }),
    []
  )

  const mesh = useMemo(() => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 24), material)
    m.frustumCulled = false
    m.renderOrder = -1
    return m
  }, [material, radius])

  useFrame(({ camera, clock }) => {
    const u = material.uniforms
    const p = live.palette
    u.zenith.value.copy(p.zenith)
    u.horizon.value.copy(p.horizon)
    u.sunColor.value.copy(p.sun)
    u.sunDir.value.copy(live.sunDir)
    u.moonDir.value.copy(live.moonDir)
    u.phase.value = live.phase
    u.night.value = p.night
    u.gloom.value = p.gloom
    u.time.value = clock.elapsedTime
    mesh.position.copy(camera.position)
  })

  return <primitive object={mesh} />
}
