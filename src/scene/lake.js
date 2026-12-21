import * as THREE from 'three';

/**
 * Dark reflective winter lake beneath the Christmas tree.
 * Renders shimmering aurora & tree-light reflections plus
 * expanding concentric luminous water rings radiating from the tree base.
 */
export function createLake() {
  const geo = new THREE.CircleGeometry(42, 128);
  geo.rotateX(-Math.PI / 2);

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    uniforms: {
      uTime: { value: 0 },
      uTreeGlow: { value: 0 },
      uStarGlow: { value: 1 },
      uRingIntensity: { value: 0 },
      uPulseWave: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uTreeGlow;
      uniform float uStarGlow;
      uniform float uRingIntensity;
      uniform float uPulseWave;
      varying vec3 vWorldPos;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        vec2 p = vWorldPos.xz;
        float r = length(p);

        // Gentle lake surface ripples
        float w1 = noise(vec2(p.x * 1.15 + uTime * 0.14, p.y * 2.6 - uTime * 0.22));
        float w2 = noise(vec2(p.x * 2.8 - uTime * 0.18, p.y * 5.2 + uTime * 0.3));
        float wave = (w1 * 0.65 + w2 * 0.35) - 0.5;

        // Deep dark reflective midnight lake base
        vec3 baseCol = mix(vec3(0.012, 0.036, 0.088), vec3(0.004, 0.014, 0.042), smoothstep(1.5, 22.0, r));

        // Subtle reflected aurora curtains on the water
        float auroraBand = sin(p.x * 0.28 + wave * 2.4 + uTime * 0.18) * 0.5 + 0.5;
        float auroraFade = exp(-r * 0.08) * smoothstep(-2.0, 12.0, p.y + 8.0);
        vec3 auroraRefl = mix(vec3(0.08, 0.45, 0.42), vec3(0.14, 0.34, 0.68), auroraBand);
        baseCol += auroraRefl * (0.14 + 0.12 * wave) * auroraFade;

        // Warm-silver reflection directly under the hovering star (Stage 1)
        float starRefl = exp(-r * r * 0.48) * uStarGlow;
        baseCol += vec3(0.55, 0.72, 0.95) * starRefl * (0.45 + 0.18 * wave);

        // Soft glowing reflection of the illuminated Christmas tree (controlled so center never blows out)
        float treeReflWidth = exp(-p.x * p.x * 0.16) * exp(-max(p.y - 0.2, 0.0) * 0.34) * smoothstep(-3.0, 0.5, p.y);
        float treeCorePool = exp(-r * r * 0.18);
        vec3 treeReflCol = mix(vec3(0.08, 0.34, 0.32), vec3(0.58, 0.48, 0.28), 0.38 + 0.28 * sin(p.y * 1.4 - uTime * 1.1));
        baseCol += treeReflCol * (treeCorePool * 0.34 + treeReflWidth * 0.18) * uTreeGlow * (0.82 + 0.35 * wave);

        // Expanding concentric luminous light rings radiating outward from the tree base
        if (uRingIntensity > 0.001) {
          float ringSum = 0.0;
          float maxRadius = 11.0;

          for (int i = 0; i < 4; i++) {
            float offset = float(i) * 0.25;
            float phase = fract(uTime * 0.135 + offset);
            float ringR = 1.85 + phase * maxRadius;
            float dist = abs(r - ringR + wave * 0.14);
            // Crisp slender luminous water ripple with soft trailing sheen
            float sharp = exp(-dist * dist * (26.0 - phase * 10.0));
            float glow  = exp(-dist * dist * 4.5) * 0.22;
            float lifeFade = smoothstep(0.0, 0.08, phase) * pow(1.0 - phase, 1.65);
            ringSum += (sharp + glow) * lifeFade;
          }

          // Subtle slender inner halo ring hugging the base of the tree
          float baseRingDist = abs(r - (2.42 + sin(uTime * 1.3) * 0.06));
          float baseHalo = exp(-baseRingDist * baseRingDist * 14.0) * 0.38;

          vec3 ringColor = mix(vec3(0.62, 0.86, 1.0), vec3(0.95, 0.86, 0.64), 0.24 + 0.22 * sin(r * 0.8 - uTime));
          baseCol += ringColor * (ringSum * 0.78 + baseHalo) * uRingIntensity;
        }

        // Extra initial ignition shockwave ring when tree top star lights up
        if (uPulseWave > 0.001 && uPulseWave < 1.0) {
          float waveR = 0.8 + uPulseWave * 13.0;
          float d = abs(r - waveR);
          float shock = exp(-d * d * 8.0) * (1.0 - uPulseWave);
          baseCol += vec3(0.82, 0.94, 1.05) * shock * 0.95;
        }

        // Distance fog fade seamlessly blending horizon into deep blue night sky
        float distFade = 1.0 - smoothstep(11.0, 34.0, r);
        vec3 horizonFog = vec3(0.024, 0.072, 0.17);
        vec3 finalCol = mix(horizonFog, baseCol, distFade);

        // Gentle foreground vignette right beneath "Merry Christmas" text for crisp readability
        float fgDarken = 1.0 - smoothstep(4.5, 11.5, p.y) * 0.42;
        finalCol *= fgDarken;

        gl_FragColor = vec4(finalCol, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.0;

  return {
    mesh,
    update(elapsed, { treeGlow, starGlow, ringIntensity, pulseWave }) {
      mat.uniforms.uTime.value = elapsed;
      mat.uniforms.uTreeGlow.value = treeGlow;
      mat.uniforms.uStarGlow.value = starGlow;
      mat.uniforms.uRingIntensity.value = ringIntensity;
      mat.uniforms.uPulseWave.value = pulseWave;
    },
  };
}
