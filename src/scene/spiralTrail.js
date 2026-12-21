import * as THREE from 'three';
import { TIMELINE, clamp01, smoothstep, easeInOutCubic, getSpiralPoint } from './constants.js';

/**
 * Silver-white ascending particle light ribbon (银白粒子光带)
 * that trails behind the rising star (from thin to luminous bright)
 * while scattering glittering stardust outward along its spiral path.
 */
export function createSpiralTrail() {
  const group = new THREE.Group();

  // 1. Sampled smooth spiral curve matching the hero star's exact flight path
  const sampleCount = 260;
  const curvePoints = [];
  for (let i = 0; i <= sampleCount; i++) {
    curvePoints.push(getSpiralPoint(i / sampleCount, new THREE.Vector3()));
  }
  const spiralCurve = new THREE.CatmullRomCurve3(curvePoints);

  // Core luminous ribbon tube — progressively revealed behind the star, transitioning from thin to bright
  const tubeGeo = new THREE.TubeGeometry(spiralCurve, 320, 0.068, 10, false);
  const tubeMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uHead: { value: 0 },
      uRibbonFade: { value: 1 },
    },
    vertexShader: /* glsl */ `
      uniform float uHead;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        // Ribbon starts delicate/thin and thickens & brightens as it climbs (光带由细变亮)
        float widthScale = mix(0.26, 1.32, smoothstep(0.0, 0.85, uv.x));
        // Slight taper right at the leading head tip
        float headTaper = 1.0 - smoothstep(uHead - 0.04, uHead, uv.x) * 0.35;
        vec3 displaced = position + normal * ((widthScale * headTaper - 1.0) * 0.045);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uHead;
      uniform float uRibbonFade;
      varying vec2 vUv;

      void main() {
        if (uHead <= 0.002 || vUv.x > uHead) discard;

        // Progressive luminance from thin delicate tail to bright luminous spiral
        float climbBright = mix(0.35, 1.65, smoothstep(0.0, 0.82, vUv.x));
        // Glowing comet head right behind the star
        float distFromHead = uHead - vUv.x;
        float cometBoost = exp(-distFromHead * 14.0) * 1.45;
        float trailBody = smoothstep(0.0, 0.06, vUv.x) * (0.45 + 0.55 * exp(-distFromHead * 2.2));

        // Radial core-to-edge soft glow
        float radial = sin(vUv.y * 3.14159265);
        float core = pow(max(radial, 0.0), 0.7);

        // Subtle shimmering pulse along the ribbon
        float shimmer = 0.85 + 0.15 * sin(vUv.x * 55.0 - uTime * 6.0);

        vec3 col = mix(vec3(0.74, 0.89, 1.0), vec3(1.0, 1.0, 1.0), clamp(climbBright * 0.6 + cometBoost * 0.5, 0.0, 1.0));
        float alpha = (trailBody * climbBright + cometBoost) * core * shimmer * uRibbonFade;

        gl_FragColor = vec4(col * (1.1 + cometBoost * 0.6), clamp(alpha, 0.0, 1.0));
      }
    `,
  });
  const ribbonMesh = new THREE.Mesh(tubeGeo, tubeMat);
  group.add(ribbonMesh);

  // 2. Scattered Stardust Particles spawned along the spiral trajectory (粒子星尘沿路散开)
  const particleCount = 2100;
  const positions = new Float32Array(particleCount * 3);
  const velocities = new Float32Array(particleCount * 3);
  const pathU = new Float32Array(particleCount);
  const sizes = new Float32Array(particleCount);
  const seeds = new Float32Array(particleCount);

  const pt = new THREE.Vector3();
  const radialDir = new THREE.Vector3();

  for (let i = 0; i < particleCount; i++) {
    const u = Math.random();
    getSpiralPoint(u, pt);

    // Slight jitter around ribbon core
    const jitter = 0.08 + u * 0.14;
    positions[i * 3] = pt.x + (Math.random() - 0.5) * jitter;
    positions[i * 3 + 1] = pt.y + (Math.random() - 0.5) * jitter;
    positions[i * 3 + 2] = pt.z + (Math.random() - 0.5) * jitter;

    // Outward scatter drift vector (horizontal radial + gentle drift)
    radialDir.set(pt.x, 0, pt.z);
    if (radialDir.lengthSq() < 0.001) {
      const a = Math.random() * Math.PI * 2;
      radialDir.set(Math.cos(a), 0, Math.sin(a));
    } else {
      radialDir.normalize();
    }

    const scatterSpeed = 0.25 + Math.pow(Math.random(), 1.3) * 1.15;
    velocities[i * 3] = radialDir.x * scatterSpeed + (Math.random() - 0.5) * 0.55;
    velocities[i * 3 + 1] = (Math.random() - 0.35) * 0.55;
    velocities[i * 3 + 2] = radialDir.z * scatterSpeed + (Math.random() - 0.5) * 0.55;

    pathU[i] = u;
    sizes[i] = (0.9 + Math.pow(Math.random(), 1.8) * 3.1) * (0.65 + u * 0.65);
    seeds[i] = Math.random() * 6.28318;
  }

  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  dustGeo.setAttribute('aVelocity', new THREE.BufferAttribute(velocities, 3));
  dustGeo.setAttribute('aPathU', new THREE.BufferAttribute(pathU, 1));
  dustGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

  const dustMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uHead: { value: 0 },
      uSeqElapsed: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aVelocity;
      attribute float aPathU;
      attribute float aSize;
      attribute float aSeed;
      uniform float uTime;
      uniform float uHead;
      uniform float uSeqElapsed;
      uniform float uPixelRatio;
      varying float vAlpha;
      varying float vBright;

      void main() {
        // Particle wakes up the moment the star passes aPathU
        float isAwake = step(aPathU, uHead);
        float age = max(0.0, uHead - aPathU) * 5.2 + max(0.0, uSeqElapsed - 7.4);

        // Decelerating outward scatter (粒子星尘沿路散开)
        float driftFactor = 1.0 - exp(-age * 0.72);
        vec3 pos = position + aVelocity * driftFactor * 1.18;

        // Gentle perpetual floating swirl in the night breeze
        pos.x += sin(uTime * 0.75 + aSeed) * 0.08 * driftFactor;
        pos.y += cos(uTime * 0.62 + aSeed * 1.3) * 0.07 * driftFactor;

        vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPos;

        // Bright burst on birth, then settling into twinkling ambient stardust
        float birthFlash = exp(-age * 2.2) * 1.15;
        float linger = 0.18 + 0.14 * sin(uTime * (1.8 + fract(aSeed) * 2.0) + aSeed * 5.0);
        float pathBrightness = mix(0.42, 1.05, smoothstep(0.0, 0.85, aPathU));

        vAlpha = isAwake * (birthFlash + linger) * pathBrightness;
        vBright = clamp(birthFlash * 0.6 + pathBrightness * 0.4, 0.0, 1.0);

        float popSize = aSize * (1.0 + birthFlash * 0.4);
        gl_PointSize = isAwake * popSize * uPixelRatio * (24.0 / -mvPos.z);
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vAlpha;
      varying float vBright;
      void main() {
        if (vAlpha <= 0.004) discard;
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        float core = exp(-d * d * 24.0);
        float halo = smoothstep(0.5, 0.0, d) * 0.42;
        vec3 col = mix(vec3(0.76, 0.90, 1.0), vec3(1.0, 0.99, 0.97), vBright);
        gl_FragColor = vec4(col * 1.25, (core + halo) * vAlpha);
      }
    `,
  });

  const dustPoints = new THREE.Points(dustGeo, dustMat);
  group.add(dustPoints);

  return {
    group,
    update(elapsed, seqTime) {
      tubeMat.uniforms.uTime.value = elapsed;
      dustMat.uniforms.uTime.value = elapsed;
      dustMat.uniforms.uSeqElapsed.value = seqTime;

      if (seqTime < TIMELINE.ascentStart) {
        tubeMat.uniforms.uHead.value = 0;
        dustMat.uniforms.uHead.value = 0;
        tubeMat.uniforms.uRibbonFade.value = 0;
      } else {
        const rawU = clamp01((seqTime - TIMELINE.ascentStart) / (TIMELINE.ascentEnd - TIMELINE.ascentStart));
        const head = easeInOutCubic(rawU);
        tubeMat.uniforms.uHead.value = head;
        dustMat.uniforms.uHead.value = head;

        // After the white neon tree ribbon takes over, softly settle this flight trail into a subtle sheen
        const postFade = 1.0 - smoothstep(TIMELINE.ascentEnd + 0.2, TIMELINE.ascentEnd + 2.2, seqTime) * 0.72;
        tubeMat.uniforms.uRibbonFade.value = postFade;
      }
    },
    setPixelRatio(pr) {
      dustMat.uniforms.uPixelRatio.value = pr;
    },
  };
}
