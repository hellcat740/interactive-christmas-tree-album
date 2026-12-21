import * as THREE from 'three';
import { TIMELINE, smoothstep } from './constants.js';

/**
 * Gently falling 3D winter snowflakes with soft hexagonal crystal / bokeh shader.
 */
export function createFallingSnow() {
  const count = 950;
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  const sizes = new Float32Array(count);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 26;
    positions[i * 3 + 1] = Math.random() * 14.5;
    positions[i * 3 + 2] = (Math.random() - 0.35) * 18; // Foreground & background depth layers

    speeds[i] = 0.42 + Math.random() * 0.72;
    sizes[i] = 1.6 + Math.pow(Math.random(), 1.9) * 4.4;
    seeds[i] = Math.random() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    },
    vertexShader: /* glsl */ `
      attribute float aSpeed;
      attribute float aSize;
      attribute float aSeed;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vAlpha;
      varying float vSeed;

      void main() {
        vec3 pos = position;
        // Seamless vertical wrap from y = 14.5 down to y = -0.3
        float fall = mod(pos.y - uTime * aSpeed + 14.5, 14.8) - 0.3;
        pos.y = fall;

        // Gentle horizontal winter breeze sway
        pos.x += sin(uTime * (0.45 + fract(aSeed) * 0.4) + aSeed * 5.0) * 0.65;
        pos.z += cos(uTime * 0.38 + aSeed * 3.7) * 0.32;

        vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPos;

        // Fade near top ceiling & right above the lake surface
        float edgeFade = smoothstep(-0.2, 1.2, pos.y) * (1.0 - smoothstep(12.2, 14.5, pos.y));
        vAlpha = edgeFade * (0.45 + 0.35 * sin(uTime * 1.4 + aSeed * 8.0));
        vSeed = aSeed;

        gl_PointSize = aSize * uPixelRatio * (26.0 / max(-mvPos.z, 2.0));
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying float vAlpha;
      varying float vSeed;

      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;

        // Subtle 6-petal crystal glint inside a soft snowy bokeh disc
        float ang = atan(uv.y, uv.x) + vSeed;
        float crystal = 0.78 + 0.22 * cos(ang * 6.0);
        float disc = smoothstep(0.5, 0.08, d) * crystal;
        float center = exp(-d * d * 18.0) * 0.65;

        vec3 col = mix(vec3(0.84, 0.93, 1.0), vec3(1.0, 1.0, 1.0), center);
        gl_FragColor = vec4(col, (disc * 0.72 + center) * vAlpha * uOpacity);
      }
    `,
  });

  const points = new THREE.Points(geo, mat);

  return {
    points,
    update(elapsed, seqTime) {
      mat.uniforms.uTime.value = elapsed;
      // Snow starts drifting down softly during Stage 4 & stays throughout Stage 5
      mat.uniforms.uOpacity.value = smoothstep(TIMELINE.snowFallStart, TIMELINE.snowFallStart + 2.8, seqTime) * 0.88;
    },
    setPixelRatio(pr) {
      mat.uniforms.uPixelRatio.value = pr;
    },
  };
}
