import * as THREE from 'three';

/**
 * Creates the deep blue night sky dome, distant twinkling starfield,
 * and slowly undulating multi-ribbon aurora borealis curtains.
 */
export function createSkyAndAurora() {
  const group = new THREE.Group();

  // 1. Deep Blue Night Sky Dome
  const skyGeo = new THREE.SphereGeometry(72, 48, 32);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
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
      varying vec3 vWorldPos;
      uniform float uTime;

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);

        // Deep rich Nordic night sky palette
        vec3 horizon = vec3(0.032, 0.095, 0.215);
        vec3 midSky  = vec3(0.015, 0.045, 0.135);
        vec3 zenith  = vec3(0.004, 0.012, 0.048);

        vec3 col = mix(horizon, midSky, smoothstep(0.46, 0.64, h));
        col = mix(col, zenith, smoothstep(0.62, 0.92, h));

        // Subtle atmospheric horizon band glow
        float horizonGlow = exp(-abs(dir.y - 0.02) * 14.0);
        col += vec3(0.025, 0.09, 0.18) * horizonGlow * (0.85 + 0.15 * sin(uTime * 0.2));

        // Soft indigo nebula hint behind upper tree
        float nebula = exp(-length(dir.xy - vec2(0.0, 0.28)) * 2.8);
        col += vec3(0.018, 0.055, 0.12) * nebula;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  group.add(skyMesh);

  // 2. Distant Twinkling Starfield
  const starCount = 1400;
  const starPositions = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  const starSizes = new Float32Array(starCount);
  const starPhases = new Float32Array(starCount);

  const palette = [
    new THREE.Color('#dcecff'),
    new THREE.Color('#ffffff'),
    new THREE.Color('#b6d8ff'),
    new THREE.Color('#fff1d4'),
    new THREE.Color('#9be3ff'),
  ];

  for (let i = 0; i < starCount; i++) {
    // Distribute across upper hemisphere mostly behind & around the scene
    const u = Math.random();
    const v = Math.random();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(0.04 + v * 0.94); // Above horizon
    const r = 46 + Math.random() * 18;

    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.cos(phi) - 1.5;
    starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const c = palette[Math.floor(Math.random() * palette.length)];
    starColors[i * 3] = c.r;
    starColors[i * 3 + 1] = c.g;
    starColors[i * 3 + 2] = c.b;

    starSizes[i] = Math.pow(Math.random(), 2.2) * 3.2 + 0.7;
    starPhases[i] = Math.random() * Math.PI * 2;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('aColor', new THREE.BufferAttribute(starColors, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));
  starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhases, 1));

  const starMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPos;
        float twinkle = 0.55 + 0.45 * sin(uTime * (0.9 + fract(aPhase) * 1.6) + aPhase * 6.2831);
        vColor = aColor;
        vAlpha = twinkle * smoothstep(-1.0, 4.0, position.y);
        gl_PointSize = aSize * uPixelRatio * (38.0 / -mvPos.z);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        float core = exp(-d * d * 24.0);
        float halo = smoothstep(0.5, 0.0, d) * 0.45;
        gl_FragColor = vec4(vColor, (core + halo) * vAlpha);
      }
    `,
  });
  const starField = new THREE.Points(starGeo, starMat);
  group.add(starField);

  // 3. Flowing Aurora Borealis Curtains (3 layered curved ribbons in upper night sky)
  const auroraMaterials = [];
      const auroraConfigs = [
    {
      width: 46,
      height: 11.5,
      y: 9.8,
      z: -22,
      curveDepth: 4.8,
      speed: 0.15,
      seed: 0.0,
      opacity: 0.34,
      colorA: new THREE.Color('#1ce8a8'),
      colorB: new THREE.Color('#1e88e5'),
      colorC: new THREE.Color('#7348f5'),
    },
    {
      width: 52,
      height: 13.0,
      y: 11.2,
      z: -28,
      curveDepth: 6.0,
      speed: 0.10,
      seed: 2.9,
      opacity: 0.26,
      colorA: new THREE.Color('#2ef2c4'),
      colorB: new THREE.Color('#1976d2'),
      colorC: new THREE.Color('#8e52ff'),
    },
    {
      width: 38,
      height: 9.0,
      y: 8.6,
      z: -17.5,
      curveDepth: 3.2,
      speed: 0.19,
      seed: 5.7,
      opacity: 0.20,
      colorA: new THREE.Color('#34e8c6'),
      colorB: new THREE.Color('#2f95f0'),
      colorC: new THREE.Color('#6560f0'),
    },
  ];

  const auroraVertexShader = /* glsl */ `
    uniform float uTime;
    uniform float uSpeed;
    uniform float uSeed;
    uniform float uCurveDepth;
    varying vec2 vUv;

    void main() {
      vUv = uv;
      vec3 pos = position;
      // Gentle S-curve curtain wave
      float wave1 = sin(uv.x * 5.2 + uTime * uSpeed + uSeed);
      float wave2 = cos(uv.x * 9.5 - uTime * uSpeed * 0.72 + uSeed * 1.4);
      pos.z += (wave1 * 0.65 + wave2 * 0.35) * uCurveDepth;
      pos.y += sin(uv.x * 3.8 + uTime * uSpeed * 0.6 + uSeed) * 0.9;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `;

  const auroraFragmentShader = /* glsl */ `
    uniform float uTime;
    uniform float uSpeed;
    uniform float uSeed;
    uniform float uOpacity;
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    uniform vec3 uColorC;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p = p * 2.02 + vec2(1.7, 9.2);
        a *= 0.5;
      }
      return v;
    }

    void main() {
      float t = uTime * uSpeed + uSeed;

      // Flowing curtain drapery striations
      float xFlow = vUv.x * 4.5 + t * 0.25;
      float n1 = fbm(vec2(xFlow, vUv.y * 1.15 - t * 0.08));
      float n2 = fbm(vec2(xFlow * 2.1 - t * 0.14, vUv.y * 0.55 + n1 * 0.7));

      // Vertical luminous rays characteristic of real aurora
      float rays = pow(clamp(sin(vUv.x * 38.0 + n1 * 7.5 + t * 0.65) * 0.5 + 0.5, 0.0, 1.0), 2.2);
      float curtain = smoothstep(0.24, 0.85, n1 * 0.65 + n2 * 0.55) * (0.58 + 0.42 * rays);

      // Soft lower luminous edge and ethereal top fade
      float bottomEdge = smoothstep(0.0, 0.26, vUv.y);
      float topFade = 1.0 - smoothstep(0.32, 1.0, vUv.y);
      float verticalMask = bottomEdge * topFade;

      // Soft horizontal fade at edges
      float horizMask = smoothstep(0.0, 0.18, vUv.x) * (1.0 - smoothstep(0.82, 1.0, vUv.x));

      // Color gradient from emerald/teal lower edge -> glacier blue -> soft violet crown
      vec3 col = mix(uColorA, uColorB, smoothstep(0.12, 0.58, vUv.y + (n2 - 0.5) * 0.2));
      col = mix(col, uColorC, smoothstep(0.52, 0.92, vUv.y));

      // Brighten lower dancing ridge gently without clipping to white
      float ridge = smoothstep(0.10, 0.22, vUv.y) * (1.0 - smoothstep(0.22, 0.44, vUv.y));
      col += uColorA * ridge * 0.22;

      float alpha = curtain * verticalMask * horizMask * uOpacity;
      gl_FragColor = vec4(col * 0.78, alpha);
    }
  `;

  for (const cfg of auroraConfigs) {
    const geo = new THREE.PlaneGeometry(cfg.width, cfg.height, 96, 20);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uSpeed: { value: cfg.speed },
        uSeed: { value: cfg.seed },
        uCurveDepth: { value: cfg.curveDepth },
        uOpacity: { value: cfg.opacity },
        uColorA: { value: cfg.colorA },
        uColorB: { value: cfg.colorB },
        uColorC: { value: cfg.colorC },
      },
      vertexShader: auroraVertexShader,
      fragmentShader: auroraFragmentShader,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(0, cfg.y, cfg.z);
    mesh.rotation.x = 0.08;
    group.add(mesh);
    auroraMaterials.push(mat);
  }

  return {
    group,
    update(elapsed) {
      skyMat.uniforms.uTime.value = elapsed;
      starMat.uniforms.uTime.value = elapsed;
      for (const m of auroraMaterials) {
        m.uniforms.uTime.value = elapsed;
      }
    },
    setPixelRatio(pr) {
      starMat.uniforms.uPixelRatio.value = pr;
    },
  };
}
