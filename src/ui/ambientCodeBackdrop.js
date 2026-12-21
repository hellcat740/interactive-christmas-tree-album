/**
 * Populates the softly blurred peripheral scrolling WebGL shader source code (left flank)
 * and winter scene runtime logs (right flank).
 */
export function initAmbientCodeBackdrop() {
  const leftTrack = document.getElementById('ambient-code-left');
  const rightTrack = document.getElementById('ambient-code-right');
  if (!leftTrack || !rightTrack) return;

  const leftCodeLines = [
    '<span class="ck">import</span> * <span class="ck">as</span> THREE <span class="ck">from</span> <span class="cs">\'three\'</span>;',
    '<span class="ck">const</span> <span class="cv">TREE</span> = { height: <span class="cn">7.15</span>, turns: <span class="cn">5.75</span> };',
    '<span class="cc">// Deep Nordic night sky &amp; aurora curtain shader</span>',
    '<span class="ck">float</span> <span class="cf">fbm</span>(vec2 p) {',
    '  <span class="ck">float</span> v = <span class="cn">0.0</span>, a = <span class="cn">0.5</span>;',
    '  <span class="ck">for</span> (<span class="ck">int</span> i = <span class="cn">0</span>; i &lt; <span class="cn">4</span>; i++) {',
    '    v += a * <span class="cf">noise</span>(p);',
    '    p = p * <span class="cn">2.02</span> + vec2(<span class="cn">1.7</span>, <span class="cn">9.2</span>);',
    '    a *= <span class="cn">0.5</span>;',
    '  }',
    '  <span class="ck">return</span> v;',
    '}',
    '',
    '<span class="cc">// Six-pointed silver star spiral trajectory</span>',
    '<span class="ck">export function</span> <span class="cf">getSpiralPoint</span>(u, target) {',
    '  <span class="ck">const</span> theta = u * TREE.turns * Math.PI * <span class="cn">2</span>;',
    '  <span class="ck">const</span> radius = coneRadius * launchBlend * topTaper;',
    '  <span class="ck">return</span> target.<span class="cf">set</span>(sin(theta) * radius, y, cos(theta) * radius);',
    '}',
    '',
    '<span class="cc">// Conical evergreen particle gather</span>',
    'vec3 col = <span class="cf">mix</span>(deepPine, auroraTeal, outerTip);',
    '<span class="ck">float</span> twinkle = <span class="cn">0.64</span> + <span class="cn">0.36</span> * <span class="cf">sin</span>(uTime * speed + aSeed);',
    '<span class="ck">float</span> rays6 = <span class="cf">pow</span>(<span class="cf">abs</span>(<span class="cf">cos</span>(angle * <span class="cn">3.0</span>)), <span class="cn">18.0</span>);',
    '',
    '<span class="cc">// Expanding luminous ripples across midnight lake</span>',
    '<span class="ck">for</span> (<span class="ck">int</span> i = <span class="cn">0</span>; i &lt; <span class="cn">4</span>; i++) {',
    '  <span class="ck">float</span> phase = <span class="cf">fract</span>(uTime * <span class="cn">0.135</span> + <span class="ck">float</span>(i) * <span class="cn">0.25</span>);',
    '  <span class="ck">float</span> ringR = <span class="cn">1.85</span> + phase * <span class="cn">11.0</span>;',
    '  ringSum += <span class="cf">exp</span>(-dist * dist * <span class="cn">24.0</span>) * lifeFade;',
    '}',
    '',
    '<span class="ck">const</span> bloomPass = <span class="ck">new</span> <span class="cf">UnrealBloomPass</span>(res, <span class="cn">0.48</span>, <span class="cn">0.52</span>, <span class="cn">0.84</span>);',
    '<span class="cf">mountPolaroids</span>(TREE_PHOTOS, { count: <span class="cn">12</span>, radius: <span class="cn">360</span> });',
    '<span class="cf">mountGramophone3D</span>({ records: <span class="cn">6</span>, autoNext: <span class="ck">true</span> });',
    'gl_FragColor = vec4(starlight * intensity, alpha);',
  ];

  const rightLogLines = [
    '<span class="lt">[BOOT]</span> <span class="ls">aurora-tree.webgl</span> initialized @ 60fps',
    '<span class="lt">[SKY]</span>  northern_lights.glsl compiled · 0 warnings',
    '<span class="lt">[STAR]</span> hexagram_core hovering at (0.00, 0.92, 0.35)',
    '<span class="lt">[PATH]</span> spiral_ascent -&gt; radius: 2.52 -&gt; 0.00m',
    '<span class="lt">[TREE]</span> gathered 8,350 luminous pine &amp; fairy particles',
    '<span class="lt">[NEON]</span> white_spiral_ribbon wrapped 6.2 turns',
    '<span class="lt">[APEX]</span> summit starlight burst ignited <span class="lo">OK</span>',
    '<span class="lt">[LAKE]</span> concentric light ripples expanding...',
    '<span class="lt">[SNOW]</span> 950 winter crystal flakes drifting gently',
    '',
    '<span class="lt">[TREE]</span> mounted 12 Polaroid frames around 360°',
    '<span class="lt">[GIFT]</span> velvet_tray sealed 2 physical wax letters',
    '<span class="lt">[GIFT]</span> scattered 6 holiday gift boxes on ground',
    '<span class="lt">[BOOK]</span> bound 2 gold-foil 3D page-flip albums <span class="lo">OK</span>',
    '<span class="lt">[DECK]</span> 3D antique brass gramophone &amp; 6 vinyls ready',
    '<span class="lt">[SYNC]</span> bloom_threshold=0.84 · tone=ACESFilmic',
    '<span class="lt">[WISH]</span> <span class="lo">Merry Christmas</span> ✦',
  ];

  const leftHTML = `<pre class="ambient-code-block">${leftCodeLines.join('\n')}\n\n</pre>`;
  const rightHTML = `<pre class="ambient-code-block">${rightLogLines.join('\n')}\n\n</pre>`;

  leftTrack.innerHTML = leftHTML + leftHTML;
  rightTrack.innerHTML = rightHTML + rightHTML;
}
