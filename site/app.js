// DayWrap v10.0 Public Website — Interactive Engine
// Features:
//  - 4 Complete Design Themes (cyber-zen, editorial-amber, cobalt-glass, sage-sanctuary)
//  - Exact reference monk artwork animated as a subtle WebGL 2.5D scene; no character redesign
//  - 5-Second Narration Cadence with live progress bar, pause/resume & 5 voices
//  - Interactive Telemetry Sandbox (Focus/Calm/Strain, Story Arc Chapter, Focus vs. Rabbit-Hole X-Ray, EWMA Time-Capsule)
//  - Focus Capsule & Tab Sanctuary Rituals + Web Audio gentle singing-bowl bell
//  - Live JSON & XML Submenu Export/Import Previewer

const THEMES = {
  "editorial-amber": {
    eyebrow: "01 // AMBER CREAM EDITION",
    headline: "DayWrap v10.0 — The Mindful Browser Companion",
    quote: "“One clear thought becomes unstoppable when the page is uncluttered.”",
    oneliner: "Amber Cream · Warm Daylight Focus · Story Arc Chapter IV"
  },
  "cyber-zen": {
    eyebrow: "02 // TERRACOTTA EDITION",
    headline: "DayWrap v10.0 — The Mindful Browser Companion",
    quote: "“One clear thought becomes unstoppable when the page is uncluttered.”",
    oneliner: "Terracotta · Warm Daylight Focus · Story Arc Chapter IV"
  },
  "cobalt-glass": {
    eyebrow: "03 // COBALT EDITION",
    headline: "DayWrap v10.0 — The Mindful Browser Companion",
    quote: "“One clear thought becomes unstoppable when the page is uncluttered.”",
    oneliner: "Cobalt · Warm Daylight Focus · Story Arc Chapter IV"
  },
  "sage-sanctuary": {
    eyebrow: "04 // SAGE EDITION",
    headline: "DayWrap v10.0 — The Mindful Browser Companion",
    quote: "“One clear thought becomes unstoppable when the page is uncluttered.”",
    oneliner: "Sage · Warm Daylight Focus · Story Arc Chapter IV"
  }
};

const THEME_ORDER = ["editorial-amber", "cyber-zen", "cobalt-glass", "sage-sanctuary"];


function applyTheme(themeKey) {
  if (!THEMES[themeKey]) return;
  document.documentElement.setAttribute("data-theme", themeKey);
  localStorage.setItem("daywrap_site_theme_v2", themeKey);

  const meta = THEMES[themeKey];
  const eyebrowEl = document.getElementById("theme-eyebrow");
  const headlineEl = document.getElementById("hero-headline");
  const quoteEl = document.getElementById("hero-daily-quote");
  const onelinerEl = document.getElementById("hero-daily-oneliner");

  if (eyebrowEl) eyebrowEl.textContent = meta.eyebrow;
  if (headlineEl) headlineEl.textContent = meta.headline;
  if (quoteEl) quoteEl.textContent = meta.quote;
  if (onelinerEl) onelinerEl.textContent = meta.oneliner;

  document.querySelectorAll("[data-set-theme]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-set-theme") === themeKey);
  });
  document.querySelectorAll("[data-card-theme]").forEach((card) => {
    card.classList.toggle("active", card.getAttribute("data-card-theme") === themeKey);
  });
}

// --------------------------------------------------------------------------
// Reference-accurate monk artwork renderer (WebGL 2.5D plane, pixel halo, 3D leaf sprites)
// --------------------------------------------------------------------------
function removePaperWashFromMonk(image) {
  const process = () => {
    if (!image.naturalWidth || image.dataset.paperCleaned === "1") return;
    try {
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(image, 0, 0);
      const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const { data, width, height } = frame;
      const total = width * height;
      const seen = new Uint8Array(total);
      const queue = new Int32Array(total);
      let read = 0, write = 0;
      const isPaper = (index) => {
        const p = index * 4;
        const r = data[p], g = data[p + 1], b = data[p + 2];
        const hi = Math.max(r, g, b), lo = Math.min(r, g, b);
        const saturation = hi ? (hi - lo) / hi : 0;
        return hi > 185 && saturation < .56 && r >= g - 60 && g >= b - 80;
      };
      const seed = (index) => {
        if (!seen[index] && isPaper(index)) {
          seen[index] = 1;
          queue[write++] = index;
        }
      };
      for (let x = 0; x < width; x++) {
        seed(x); seed((height - 1) * width + x);
      }
      for (let y = 0; y < height; y++) {
        seed(y * width); seed(y * width + width - 1);
      }
      while (read < write) {
        const index = queue[read++];
        const x = index % width;
        const y = (index / width) | 0;
        if (x > 0) seed(index - 1);
        if (x + 1 < width) seed(index + 1);
        if (y > 0) seed(index - width);
        if (y + 1 < height) seed(index + width);
      }
      for (let i = 0; i < total; i++) {
        const p = i * 4;
        if (seen[i]) data[p + 3] = 0;
        else {
          const x = i % width, y = (i / width) | 0;
          const nearPaper =
            (x > 0 && seen[i - 1]) || (x + 1 < width && seen[i + 1]) ||
            (y > 0 && seen[i - width]) || (y + 1 < height && seen[i + width]);
          if (nearPaper && data[p] > 210 && data[p + 1] > 180) data[p + 3] = Math.min(data[p + 3], 150);
        }
      }
      ctx.putImageData(frame, 0, 0);
      image.src = canvas.toDataURL("image/png");
      image.dataset.paperCleaned = "1";
      image.classList.add("paper-wash-removed");
    } catch (error) {
      console.warn("DayWrap monk paper-wash cleanup skipped:", error);
    }
  };
  if (image.complete && image.naturalWidth) process();
  else image.addEventListener("load", process, { once: true });
}

function heroDecorMarkup() {
  // DOM/CSS decorations are deliberately independent of WebGL so they remain visible
  // when a browser blocks external modules or cannot create a graphics context.
  return '<span class="monk-halo-fallback" aria-hidden="true"></span>' +
    '<span class="monk-robe-tint" aria-hidden="true"></span>';
}

// Lightweight WebGL 1 fallback for browsers where the external Three.js renderer
// cannot initialize. The monk remains the original PNG; both luminous effects are GLSL.
function startNativePixelShaderFallback(canvas, mount) {
  const gl = canvas.getContext("webgl", { alpha:true, antialias:false, premultipliedAlpha:false, powerPreference:"low-power" });
  if (!gl) return false;
  const vertexSource = `
    attribute vec2 aPosition;
    varying vec2 vUv;
    void main(){ vUv = aPosition * .5 + .5; gl_Position = vec4(aPosition, 0.0, 1.0); }
  `;
  const fragmentSource = `
    precision mediump float;
    uniform vec2 uResolution;
    uniform float uTime;
    uniform vec3 uColor;
    varying vec2 vUv;
    const float PI = 3.14159265359;
    float angleDelta(float a,float b){return mod(a-b+PI,2.0*PI)-PI;}
    void main(){
      vec2 pixelUv = floor(vUv*uResolution/2.0)*2.0/uResolution;
      vec2 p = (pixelUv-vec2(.5,.75))*vec2(uResolution.x/uResolution.y,1.0);
      float r=length(p);
      float a=atan(p.y,p.x);
      float radius=.285+.002*sin(a*3.0+uTime*.28);
      float d=abs(r-radius);
      float core=1.0-smoothstep(.009,.018,d);
      float glow=exp(-pow(d/.045,2.0))*.12;
      float glint=0.0;
      for(int i=0;i<3;i++){
        float phase=float(i)*2.0943951+uTime*.34;
        float da=abs(angleDelta(a,phase));
        float pulse=.42+.58*pow(.5+.5*sin(uTime*2.0+float(i)*2.1),8.0);
        glint=max(glint,exp(-pow(da/.03,2.0))*exp(-pow((r-radius)/.014,2.0))*pulse);
      }
      vec3 gold=mix(uColor,vec3(1.0,.965,.82),clamp(glint+core*.2,0.0,1.0));
      float alpha=core*.40+glow+glint*.68;
      gl_FragColor=vec4(gold,clamp(alpha,0.0,.82));
    }
  `;
  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) || "GLSL compile failed");
    return shader;
  };
  try {
    const program = gl.createProgram();
    gl.attachShader(program,compile(gl.VERTEX_SHADER,vertexSource));
    gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragmentSource));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || "GLSL link failed");
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program,"aPosition");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
    const resolution = gl.getUniformLocation(program,"uResolution");
    const time = gl.getUniformLocation(program,"uTime");
    const color = gl.getUniformLocation(program,"uColor");
    const parseColor = value => {
      const match = /^#?([0-9a-f]{6})$/i.exec(value.trim());
      if (!match) return [230/255,173/255,72/255];
      const n = parseInt(match[1],16);
      return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];
    };
    const recolor = () => {
      const value = getComputedStyle(document.documentElement).getPropertyValue("--monk-halo").trim() || "#e6ad48";
      gl.useProgram(program);
      gl.uniform3fv(color,parseColor(value));
    };
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1,1.5);
      const width = Math.max(1,Math.round(mount.clientWidth*ratio));
      const height = Math.max(1,Math.round(mount.clientHeight*ratio));
      if (canvas.width !== width || canvas.height !== height) { canvas.width=width; canvas.height=height; }
      gl.viewport(0,0,width,height);
      gl.useProgram(program);
      gl.uniform2f(resolution,width,height);
    };
    const observer = new MutationObserver(recolor);
    observer.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    recolor(); resize();
    const started = performance.now();
    const draw = now => {
      if (!mount.isConnected) { observer.disconnect(); resizeObserver.disconnect(); gl.deleteProgram(program); gl.deleteBuffer(buffer); return; }
      gl.useProgram(program);
      gl.uniform1f(time,(now-started)*.001);
      gl.clearColor(0,0,0,0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
      gl.drawArrays(gl.TRIANGLES,0,6);
      requestAnimationFrame(draw);
    };
    mount.classList.remove("webgl-unavailable");
    mount.classList.add("webgl-ready");
    mount.dataset.pixelShaderFallback = "1";
    requestAnimationFrame(draw);
    return true;
  } catch (error) {
    console.warn("DayWrap native pixel shader fallback could not initialize:",error);
    return false;
  }
}

async function mountSittingMonk() {
  const mount = document.getElementById("hero-monk-mount");
  if (!mount || mount.dataset.webglReady === "1") return;
  mount.dataset.webglReady = "1";
  mount.innerHTML = '<img class="monk-reference-fallback" src="assets/hero/reference-monk.png" alt="Original DayWrap reference monk seated cross-legged in a golden robe on a woven mat" />' + '<canvas class="monk-webgl" aria-hidden="true"></canvas>' + heroDecorMarkup();
  removePaperWashFromMonk(mount.querySelector(".monk-reference-fallback"));
  const canvas = mount.querySelector("canvas");
  try {
    const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js");
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-2.55, 2.55, 1.78, -1.78, 0.1, 30);
    camera.position.set(0, 0, 10);

    const loader = new THREE.TextureLoader();
    const loadTexture = (url) => new Promise((resolve, reject) => loader.load(url, resolve, undefined, reject));
    const [monkTexture, leafA, leafB] = await Promise.all([
      loadTexture("assets/hero/reference-monk.png"),
      loadTexture("assets/hero/leaf-gold-left.png"),
      loadTexture("assets/hero/leaf-gold-right.png")
    ]);
    [monkTexture, leafA, leafB].forEach(t => { t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; });

    // Original reference artwork is the character source: no procedural face, robe, glasses or body reconstruction.
    // A subdivided image plane permits only extremely small shader-driven breathing and head sway.
    const characterMaterial = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uMap: { value: monkTexture }, uTime: { value: 0 }, uTint: { value: new THREE.Color("#d99a36") } },
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main(){
          vUv=uv;
          vec3 p=position;
          float bodyMask=smoothstep(.08,.22,uv.y)*(1.0-smoothstep(.52,.67,uv.y));
          float headMask=smoothstep(.58,.70,uv.y);
          p.y += sin(uTime*1.35)*.0065*bodyMask;
          p.x += sin(uTime*.62)*.0045*headMask;
          p.y += sin(uTime*.78+uv.x*2.0)*.0025*headMask;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);
        }`,
      fragmentShader: `
        #include <common>
        #include <tonemapping_pars_fragment>
        #include <colorspace_pars_fragment>
        uniform sampler2D uMap; uniform vec3 uTint; varying vec2 vUv;
        void main(){
          vec2 uv=vUv;
          float head=smoothstep(.56,.68,uv.y);
          float sway=(1.0-head)*sin(uv.y*8.0)*.00035;
          uv.x += sway;
          vec4 tex=texture2D(uMap,uv);
          float robeZone=smoothstep(.16,.25,vUv.y)*(1.0-smoothstep(.53,.64,vUv.y));
          float goldPixels=smoothstep(.07,.20,tex.r-tex.b)*smoothstep(.025,.12,tex.g-tex.b);
          float robeMask=robeZone*goldPixels*.24;
          tex.rgb=mix(tex.rgb,mix(tex.rgb,uTint,.28),robeMask);
          gl_FragColor=tex;
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    const character = new THREE.Mesh(new THREE.PlaneGeometry(3.15, 2.98, 64, 64), characterMaterial);
    character.position.set(0, -.02, .12);
    character.renderOrder = 2;
    // The original reference PNG remains the single visible character layer.
    // WebGL is reserved for the independent pixel-shader halo and bright glints.
    character.visible = false;
    scene.add(character);

    // Pixel-quantized GLSL halo sits over the original painted halo, with a restrained luminous edge.
    const haloMaterial = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color("#e6ad48") } },
      vertexShader: `varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
      fragmentShader: `
        uniform float uTime; uniform vec3 uColor; varying vec2 vUv;
        const float PI=3.14159265359;
        float angleDelta(float a,float b){return mod(a-b+PI,2.0*PI)-PI;}
        void main(){
          vec2 p=(vUv-.5)*2.0;
          float r=length(p);
          float a=atan(p.y,p.x);
          float radius=.465 + .0025*sin(a*3.0+uTime*.28);
          float distanceToRim=abs(r-radius);
          // A real halo is a continuous, narrow annular band, not a filled disc.
          float core=1.0-smoothstep(.010,.019,distanceToRim);
          float innerLip=1.0-smoothstep(.018,.030,abs(r-(radius-.014)));
          float outerLip=1.0-smoothstep(.018,.030,abs(r-(radius+.014)));
          float softGlow=exp(-pow(distanceToRim/.052,2.0))*.13;
          // Three restrained travelling specular glints, with a tiny cross-shaped sparkle.
          float glint=0.0;
          for(int i=0;i<3;i++){
            float phase=float(i)*2.0943951 + uTime*.34;
            float da=abs(angleDelta(a,phase));
            float angular=exp(-pow(da/.030,2.0));
            float radial=exp(-pow((r-radius)/.014,2.0));
            float pulse=.42+.58*pow(.5+.5*sin(uTime*2.0+float(i)*2.1),8.0);
            glint=max(glint,angular*radial*pulse);
          }
          float alpha=core*.42 + softGlow + glint*.68 + innerLip*.045 + outerLip*.045;
          vec3 gold=mix(uColor,vec3(1.0,.965,.82),clamp(glint*.95+core*.18,0.0,1.0));
          gl_FragColor=vec4(gold,clamp(alpha,0.0,.82));
        }`
    });
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 1.92), haloMaterial);
    // Compact head halo, centered behind the skull; canvas itself sits beneath the PNG.
    halo.position.set(0, .84, -.04);
    halo.renderOrder = 1;
    scene.add(halo);

    // Separate pixel-quantized sparkle shader: crisp, bright square glints orbit the halo.
    const sparkleMaterial = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color("#fff2c7") } },
      vertexShader: `varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
      fragmentShader: `
        uniform float uTime; uniform vec3 uColor; varying vec2 vUv;
        float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        void main(){
          vec2 pixel=floor(vUv*112.0);
          vec2 uv=(pixel+.5)/112.0;
          vec2 p=uv-.5;
          float r=length(p);
          float ringBand=1.0-smoothstep(.006,.022,abs(r-.425));
          float seed=hash(pixel);
          float phase=hash(pixel+vec2(17.0,31.0))*6.28318;
          float pulse=.35+.65*pow(.5+.5*sin(uTime*2.0+phase),5.0);
          float square=step(.997,seed)*ringBand;
          float occasional=step(.999,hash(pixel+floor(uTime*1.0)));
          float bright=max(square*pulse,occasional*ringBand);
          float core=step(.985,seed)*ringBand;
          vec3 color=mix(uColor,vec3(1.0),clamp(core+occasional*.85,0.0,1.0));
          gl_FragColor=vec4(color,clamp(bright*.46,0.0,1.0));
        }`
    });
    const sparkles = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 1.92), sparkleMaterial);
    sparkles.position.set(0, .84, .015);
    sparkles.renderOrder = 3;
    scene.add(sparkles);

    // The two botanical leaf sprites are cropped from the reference itself and rendered as 3D planes.
    const leafMats = [leafA, leafB].map(map => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: THREE.DoubleSide, color: 0xffffff }));
    const leaves = [];
    for (let i = 0; i < 2; i++) {
      const material = leafMats[i % leafMats.length].clone();
      const size = .15;
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size * 1.35, size), material);
      mesh.position.set(i === 0 ? -1.62 : 1.62, i === 0 ? .52 : .12, .55);
      mesh.rotation.set(.12, i === 0 ? -.18 : .18, i === 0 ? -.42 : .72);
      mesh.userData = { seed: i * 2.7, speed: .075 + i * .018, sway: .065, baseSize: size };
      mesh.renderOrder = 5;
      scene.add(mesh); leaves.push(mesh);
    }

    const recolor = () => {
      const css = getComputedStyle(document.documentElement);
      const robeColor = css.getPropertyValue("--monk-robe").trim() || "#d99a36";
      const haloColor = css.getPropertyValue("--monk-halo").trim() || "#e6ad48";
      characterMaterial.uniforms.uTint.value.set(robeColor);
      haloMaterial.uniforms.uColor.value.set(haloColor);
      sparkleMaterial.uniforms.uColor.value.set("#fff2c7");
    };
    recolor();
    const themeObserver = new MutationObserver(recolor);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const resize = () => {
      const w = Math.max(1, mount.clientWidth), h = Math.max(1, mount.clientHeight);
      renderer.setSize(w, h, false);
      const aspect = w / h, viewH = 3.56, viewW = viewH * aspect;
      camera.left = -viewW / 2; camera.right = viewW / 2; camera.top = viewH / 2; camera.bottom = -viewH / 2;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize); ro.observe(mount); resize();
    const clock = new THREE.Clock();
    const animate = () => {
      if (!mount.isConnected) { ro.disconnect(); themeObserver.disconnect(); renderer.dispose(); return; }
      const t = clock.getElapsedTime();
      {
        characterMaterial.uniforms.uTime.value = t;
        haloMaterial.uniforms.uTime.value = t;
        sparkleMaterial.uniforms.uTime.value = t;
        halo.scale.setScalar(1 + Math.sin(t * .72) * .012);
        leaves.forEach((leaf, i) => {
          const d = leaf.userData;
          leaf.position.y -= d.speed * .016;
          leaf.position.x += Math.sin(t * .62 + d.seed) * d.sway * .006;
          leaf.rotation.x = Math.sin(t * .9 + d.seed) * .48;
          leaf.rotation.y = Math.cos(t * .72 + d.seed) * .42;
          leaf.rotation.z += .0028 + (i % 3) * .0008;
          if (leaf.position.y < -.72) {
            leaf.position.y = .72 + i * .24;
            leaf.position.x = i === 0 ? -1.62 : 1.62;
          }
        });
      }
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };
    animate();
    mount.classList.add("webgl-ready");
  } catch (err) {
    mount.dataset.webglReady = "0";
    mount.innerHTML = '<img class="monk-reference-fallback" src="assets/hero/reference-monk.png" alt="Original DayWrap reference monk seated cross-legged in a golden robe on a woven mat" />' + '<canvas class="monk-webgl" aria-hidden="true"></canvas>' + heroDecorMarkup();
    removePaperWashFromMonk(mount.querySelector(".monk-reference-fallback"));
    const fallbackCanvas = mount.querySelector("canvas");
    if (!fallbackCanvas || !startNativePixelShaderFallback(fallbackCanvas,mount)) {
      mount.classList.add("webgl-unavailable");
      mount.innerHTML = '<img class="monk-reference-fallback" src="assets/hero/reference-monk.png" alt="Original DayWrap reference monk seated cross-legged in a golden robe on a woven mat" />' +
        heroDecorMarkup();
    }
    console.warn("DayWrap Three.js renderer used the native GLSL fallback:", err);
  }
}
// --------------------------------------------------------------------------
// 60fps Animation Engine (Monk breathing + Ambient Canvas Particles)
// --------------------------------------------------------------------------
function start60FpsLoop() {
  const canvas = document.getElementById("ambient-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  let w = 0, h = 0;
  const particles = Array.from({ length: 12 }, (_, i) => ({
    x: (i * 97) % 1400,
    y: (i * 61) % 900,
    r: 1.4 + (i % 3) * 0.9,
    vx: ((i % 5) - 2) * 0.12,
    vy: -0.15 - (i % 4) * 0.06,
    phase: i * 0.7
  }));

  function resize() {
    if (!canvas) return;
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  function frame(ts) {
    const t = ts * 0.001;
    const bodyG = document.getElementById("monk-body-group");
    const headG = document.getElementById("monk-head-group");
    if (bodyG) {
      const floatY = Math.sin(t * 1.8) * 3.2;
      bodyG.setAttribute("transform", `translate(0, ${floatY.toFixed(2)})`);
    }
    if (headG) {
      const tilt = Math.sin(t * 1.1) * 1.6;
      headG.setAttribute("transform", `rotate(${tilt.toFixed(2)} 120 82)`);
    }

    if (ctx && w && h) {
      ctx.clearRect(0, 0, w, h);
      const rgb = getComputedStyle(document.documentElement).getPropertyValue("--particle-rgb").trim() || "45, 212, 191";
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) p.y = h + 10;
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        const alpha = 0.14 + 0.14 * Math.sin(t * 1.5 + p.phase);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// --------------------------------------------------------------------------
// 5-Second Speech Bubble Cadence & Voice Selector
// --------------------------------------------------------------------------
const VOICE_LINES = {
  zen: [
    "“Four tabs open, steady breathing. Your focus arc is clean—guard this quiet window.”",
    "“Every closed rabbit-hole tab returns a drop of stillness to your afternoon.”",
    "“Story Arc Chapter IV is unfolding cleanly. Keep one primary intention in view.”"
  ],
  coach: [
    "“68 minutes of deep focus locked in! Keep domain hops under 20 to hit peak velocity.”",
    "“Tab sprawl detected? Hit Tab Sanctuary and protect your sprint block.”",
    "“Focus vs. Rabbit-Hole X-Ray is at 84% signal—finish your anchor task now.”"
  ],
  poet: [
    "“Few open windows / Morning light on steady work / Quiet mind prevails.”",
    "“Across twenty links / One lantern lights the clear path / Breathe and let go.”",
    "“A capsule of dusk / Gathers scattered thoughts to rest / Peace in every tab.”"
  ],
  wit: [
    "“Only 4 tabs open? Are you sure this is the same browser from last Tuesday?”",
    "“Your Rabbit-Hole X-Ray confirms: zero accidental 2-hour Wikipedia detours today.”",
    "“Export your vault in JSON or XML—your future self will thank you.”"
  ],
  oracle: [
    "“EWMA Time-Capsule: Your 7-day calm baseline rises +11% when tabs stay below 8.”",
    "“Plot-Twist Forecast: A 20-minute Focus Capsule now prevents evening strain.”",
    "“Pattern match: High focus-to-hop ratio aligns with your Minimalist Monk archetype.”"
  ]
};

let currentVoice = "zen";
let bubbleIndex = 0;
let cadencePaused = false;
let cadenceElapsed = 0;
const CADENCE_MS = 5000;

function updateBubbleDisplay() {
  const lines = VOICE_LINES[currentVoice] || VOICE_LINES.zen;
  const textEl = document.getElementById("speech-bubble-text");
  if (textEl) textEl.textContent = lines[bubbleIndex % lines.length];
}

function stepBubble(delta) {
  const lines = VOICE_LINES[currentVoice] || VOICE_LINES.zen;
  bubbleIndex = (bubbleIndex + delta + lines.length) % lines.length;
  cadenceElapsed = 0;
  updateBubbleDisplay();
}

function startCadenceTimer() {
  let last = performance.now();
  setInterval(() => {
    const now = performance.now();
    const dt = now - last;
    last = now;
    if (cadencePaused) return;
    cadenceElapsed += dt;
    if (cadenceElapsed >= CADENCE_MS) {
      stepBubble(1);
    }
    const fill = document.getElementById("cadence-progress-fill");
    if (fill) {
      fill.style.width = `${Math.min(100, (cadenceElapsed / CADENCE_MS) * 100)}%`;
    }
  }, 100);
}

// --------------------------------------------------------------------------
// Interactive Session Simulator + JSON/XML Vault Generator
// --------------------------------------------------------------------------
function computeTelemetryState() {
  const tabs = Number(document.getElementById("sim-tabs")?.value || 4);
  const focusMins = Number(document.getElementById("sim-focus-mins")?.value || 68);
  const hops = Number(document.getElementById("sim-hops")?.value || 18);

  const focusIndex = Math.max(12, Math.min(99, Math.round(45 + focusMins * 0.34 - tabs * 0.45 - hops * 0.14)));
  const calmIndex = Math.max(18, Math.min(99, Math.round(98 - tabs * 1.15 - hops * 0.25)));
  const strainIndex = Math.max(5, Math.min(95, Math.round(100 - calmIndex + hops * 0.18)));
  const focusShare = Math.max(22, Math.min(95, Math.round((focusMins / (focusMins + hops * 0.85)) * 100)));
  const driftShare = 100 - focusShare;

  let archetype = "🧘 Minimalist Monk";
  let chapter = "Chapter IV — The Unbroken Thread";
  let oneliner = `${tabs} focused tabs and low tab churn kept your cognitive surface mirror-still.`;
  let quote = "“Where attention goes, calm energy flows.”";

  if (tabs >= 20 || driftShare >= 48) {
    archetype = "🐇 Rabbit-Hole Explorer";
    chapter = "Chapter VII — The Winding Labyrinth";
    oneliner = `${tabs} open tabs and ${hops} domain switches sparked wide curiosity—consider Tab Sanctuary.`;
    quote = "“Curiosity opens doors; intention chooses which room to stay in.”";
  } else if (focusMins >= 95 && tabs <= 12) {
    archetype = "🏛️ Deep Architect";
    chapter = "Chapter VI — Cathedrals of Focus";
    oneliner = `${focusMins} minutes of sustained deep work forged an unbroken architectural flow.`;
    quote = "“Deep work is built brick by quiet brick.”";
  }

  return {
    tabs,
    focusMins,
    hops,
    focusIndex,
    calmIndex,
    strainIndex,
    focusShare,
    driftShare,
    archetype,
    chapter,
    oneliner,
    quote
  };
}

function syncSandboxUI() {
  const s = computeTelemetryState();

  document.getElementById("sim-tabs-val").textContent = `${s.tabs} tabs`;
  document.getElementById("sim-focus-mins-val").textContent = `${s.focusMins} min`;
  document.getElementById("sim-hops-val").textContent = `${s.hops} hops`;

  // Hero HUD sync
  document.getElementById("hud-focus").textContent = s.focusIndex;
  document.getElementById("hud-calm").textContent = `${s.calmIndex}%`;
  document.getElementById("hud-strain").textContent = `${s.strainIndex}%`;
  document.getElementById("hud-tabs").textContent = s.tabs;
  document.getElementById("hud-hops").textContent = s.hops;
  document.getElementById("hud-archetype").textContent = s.archetype.replace(/^[^\w]+/, "");
  document.getElementById("hud-xray-badge").textContent = `X-Ray: ${s.focusShare}% Flow`;
  document.getElementById("hero-chapter-pill").textContent = `Story Arc: ${s.chapter.split("—")[0].trim()}`;

  // Demo Popup sync
  document.getElementById("demo-kpi-focus").textContent = s.focusIndex;
  document.getElementById("demo-kpi-calm").textContent = `${s.calmIndex}%`;
  document.getElementById("demo-kpi-strain").textContent = `${s.strainIndex}%`;
  document.getElementById("demo-archetype-pill").textContent = s.archetype.toUpperCase();
  document.getElementById("demo-arc-pill").textContent = s.chapter;
  document.getElementById("demo-oneliner").textContent = s.oneliner;
  document.getElementById("demo-quote").textContent = s.quote;
  document.getElementById("demo-xray-ratio").textContent = `${s.focusShare}% Deep Focus · ${s.driftShare}% Drift`;
  document.getElementById("demo-xray-bar").style.width = `${s.focusShare}%`;

  document.getElementById("arc-detail-title").textContent = s.chapter;
  document.getElementById("arc-detail-desc").textContent = s.oneliner;
  document.getElementById("xray-detail-title").textContent = `Signal-to-Noise Ratio: ${(s.focusShare / Math.max(1, s.driftShare)).toFixed(1)}×`;
  document.getElementById("xray-detail-desc").textContent = `Primary focus held ${s.focusShare}% of active dwell time across ${s.tabs} tabs and ${s.hops} domain hops.`;

  const codeEl = document.getElementById("io-live-code");
  if (codeEl && !codeEl.dataset.customXml) {
    codeEl.textContent = JSON.stringify({
      version: "10.0",
      exportedAt: new Date().toISOString(),
      archetype: s.archetype,
      demo: { tabs: s.tabs, focusMins: s.focusMins, hops: s.hops },
      metrics: {
        focusIndex: s.focusIndex,
        calmIndex: s.calmIndex,
        strainIndex: s.strainIndex,
        openTabs: s.tabs,
        domainHops: s.hops
      },
      storyArcChapter: s.chapter,
      focusVsRabbitHoleXray: `${s.focusShare}% Focus / ${s.driftShare}% Drift`
    }, null, 2);
  }
}

function buildDemoVaultPayload() {
  const state = computeTelemetryState();
  return {
    version: "10.0",
    exportedAt: new Date().toISOString(),
    demo: { tabs: state.tabs, focusMins: state.focusMins, hops: state.hops },
    metrics: { focusIndex: state.focusIndex, calmIndex: state.calmIndex, strainIndex: state.strainIndex,
      openTabs: state.tabs, domainHops: state.hops },
    archetype: state.archetype, storyArcChapter: state.chapter
  };
}

function applyDemoVaultPayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new Error("The file must contain a DayWrap object.");
  const demo = payload.demo || {};
  const metrics = payload.metrics || {};
  const values = {
    tabs: Number(demo.tabs ?? metrics.openTabs ?? payload.openTabs ?? 4),
    focusMins: Number(demo.focusMins ?? payload.focusMins ?? 68),
    hops: Number(demo.hops ?? metrics.domainHops ?? payload.domainHops ?? 18)
  };
  if (!Number.isFinite(values.tabs) || !Number.isFinite(values.focusMins) || !Number.isFinite(values.hops)) throw new Error("The demo metrics must be valid numbers.");
  values.tabs = Math.max(1, Math.min(40, Math.round(values.tabs)));
  values.focusMins = Math.max(5, Math.min(240, Math.round(values.focusMins)));
  values.hops = Math.max(0, Math.min(100, Math.round(values.hops)));
  const controls = [["sim-tabs", values.tabs], ["sim-focus-mins", values.focusMins], ["sim-hops", values.hops]];
  for (const [id, value] of controls) {
    const input = document.getElementById(id);
    if (!input) throw new Error(`Missing demo control: ${id}`);
    input.value = String(value);
  }
  delete document.getElementById("io-live-code")?.dataset.customXml;
  syncSandboxUI();
  try { localStorage.setItem("daywrap_demo_vault_v1", JSON.stringify(buildDemoVaultPayload())); } catch (_) {}
}

function restoreDemoVault() {
  try {
    const saved = localStorage.getItem("daywrap_demo_vault_v1");
    if (saved) applyDemoVaultPayload(JSON.parse(saved));
  } catch (_) {
    localStorage.removeItem("daywrap_demo_vault_v1");
  }
}

function playGentleBell() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.65);
  } catch (_) {}
}

function triggerDownloadBlob(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}

// --------------------------------------------------------------------------
// Anonymous public counters (first-party browser token; no IP or browsing data)
// --------------------------------------------------------------------------
const PUBLIC_METRICS_KEY = "daywrap_public_visitor_id_v1";
const PUBLIC_DOWNLOAD_ASSET = "daywrap-v10.0-io-fixed.zip";

function getPublicVisitorId() {
  try {
    let id = localStorage.getItem(PUBLIC_METRICS_KEY);
    if (!id || !/^[a-f0-9-]{32,36}$/i.test(id)) {
      id = crypto.randomUUID();
      localStorage.setItem(PUBLIC_METRICS_KEY, id);
    }
    return id;
  } catch (_) {
    return crypto.randomUUID();
  }
}

function renderPublicMetrics(counts) {
  const visitorPanel = document.getElementById("public-visitor-count");
  const visitorValue = document.getElementById("public-visitor-count-value");
  const downloadPanel = document.getElementById("public-download-count");
  const downloadValue = document.getElementById("public-download-count-value");
  if (visitorPanel && visitorValue && Number.isFinite(Number(counts.visitorCount))) {
    visitorValue.textContent = Number(counts.visitorCount).toLocaleString();
    visitorPanel.hidden = false;
  }
  if (downloadPanel && downloadValue && Number.isFinite(Number(counts.downloadCount))) {
    const total = Number(counts.downloadCount);
    downloadValue.textContent = total.toLocaleString();
    downloadPanel.hidden = total <= 10;
  }
}

async function sendPublicMetric(event, asset) {
  try {
    const response = await fetch("/api/metrics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event, asset, visitorId: getPublicVisitorId() }),
      keepalive: true
    });
    if (!response.ok) return false;
    renderPublicMetrics(await response.json());
    return true;
  } catch (_) { return false; }
}

async function loadPublicMetrics() {
  if (await sendPublicMetric("visit")) return;
  try {
    const response = await fetch("/api/metrics", { cache: "no-store" });
    if (response.ok) renderPublicMetrics(await response.json());
  } catch (_) {}
}

function wireTrackedDownloads() {
  document.querySelectorAll('a[download][href*="daywrap-v10.0-io-fixed.zip"]').forEach(link => {
    link.addEventListener("click", async event => {
      if (link.dataset.metricsDownloadBusy === "1") { event.preventDefault(); return; }
      event.preventDefault();
      link.dataset.metricsDownloadBusy = "1";
      const originalLabel = link.getAttribute("aria-label");
      link.setAttribute("aria-busy", "true");
      try {
        const response = await fetch(link.href, { cache: "no-store" });
        if (!response.ok) throw new Error("Download unavailable");
        const file = await response.blob();
        await sendPublicMetric("download", PUBLIC_DOWNLOAD_ASSET);
        const objectUrl = URL.createObjectURL(file);
        const trigger = document.createElement("a");
        trigger.href = objectUrl;
        trigger.download = link.getAttribute("download") || PUBLIC_DOWNLOAD_ASSET;
        document.body.appendChild(trigger);
        trigger.click();
        trigger.remove();
        setTimeout(() => URL.revokeObjectURL(objectUrl), 30000);
      } catch (_) {
        // Preserve a working download if the metrics endpoint or fetch path is unavailable.
        window.location.assign(link.href);
      } finally {
        delete link.dataset.metricsDownloadBusy;
        link.removeAttribute("aria-busy");
        if (originalLabel) link.setAttribute("aria-label", originalLabel);
      }
    });
  });
}

// --------------------------------------------------------------------------
// Wire Events on DOM Ready
// --------------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  const savedTheme = localStorage.getItem("daywrap_site_theme_v2") || "editorial-amber";
  applyTheme(savedTheme);
  mountSittingMonk();
  start60FpsLoop();
  startCadenceTimer();
  syncSandboxUI();
  restoreDemoVault();
  loadPublicMetrics();
  wireTrackedDownloads();

  // Theme switchers & keyboard shortcuts 1-4
  document.querySelectorAll("[data-set-theme]").forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.getAttribute("data-set-theme")));
  });

  document.getElementById("cycle-theme-btn")?.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") || "editorial-amber";
    const next = THEME_ORDER[(THEME_ORDER.indexOf(cur) + 1) % THEME_ORDER.length];
    applyTheme(next);
  });

  document.addEventListener("keydown", (e) => {
    if (["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
    if (e.key === "1") applyTheme("editorial-amber");
    if (e.key === "2") applyTheme("cyber-zen");
    if (e.key === "3") applyTheme("cobalt-glass");
    if (e.key === "4") applyTheme("sage-sanctuary");
    if (e.altKey && e.key.toLowerCase() === "n") stepBubble(1);
  });

  // Speech controls
  document.getElementById("speech-prev-btn")?.addEventListener("click", () => stepBubble(-1));
  document.getElementById("speech-next-btn")?.addEventListener("click", () => stepBubble(1));
  document.getElementById("speech-pause-btn")?.addEventListener("click", (e) => {
    cadencePaused = !cadencePaused;
    e.currentTarget.textContent = cadencePaused ? "▶" : "⏸";
  });

  // Session sliders & presets
  ["sim-tabs", "sim-focus-mins", "sim-hops"].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", () => {
      const codeEl = document.getElementById("io-live-code");
      if (codeEl) delete codeEl.dataset.customXml;
      syncSandboxUI();
    });
  });

  document.getElementById("sim-voice")?.addEventListener("change", (e) => {
    currentVoice = e.target.value;
    const label = e.target.options[e.target.selectedIndex].text.split("—")[0].trim();
    document.getElementById("sim-voice-val").textContent = label.replace(/^[^\w]+/, "");
    document.getElementById("speech-voice-tag").textContent = `${label} Voice`;
    stepBubble(0);
  });

  const PRESETS = {
    monk: { tabs: 4, focus: 68, hops: 18 },
    architect: { tabs: 8, focus: 125, hops: 14 },
    rabbit: { tabs: 29, focus: 28, hops: 64 },
    nightowl: { tabs: 15, focus: 82, hops: 36 }
  };

  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const p = PRESETS[btn.dataset.preset];
      if (!p) return;
      document.getElementById("sim-tabs").value = p.tabs;
      document.getElementById("sim-focus-mins").value = p.focus;
      document.getElementById("sim-hops").value = p.hops;
      const codeEl = document.getElementById("io-live-code");
      if (codeEl) delete codeEl.dataset.customXml;
      syncSandboxUI();
    });
  });

  // Ritual triggers
  const toast = document.getElementById("ritual-toast");
  document.getElementById("demo-capsule-btn")?.addEventListener("click", () => {
    playGentleBell();
    if (toast) toast.textContent = "🌙 Focus Capsule activated: 25-minute distraction shield & breathing cadence engaged.";
  });

  document.getElementById("demo-sanctuary-btn")?.addEventListener("click", () => {
    document.getElementById("sim-tabs").value = 3;
    document.getElementById("sim-hops").value = 8;
    syncSandboxUI();
    if (toast) toast.textContent = "🕊️ Tab Sanctuary opened: excess tabs shelved safely; Calm Index restored above 90%.";
  });

  document.getElementById("demo-chime-btn")?.addEventListener("click", () => {
    playGentleBell();
    if (toast) toast.textContent = "🔔 528 Hz singing-bowl bell played.";
  });

  // Mini browser tabs
  document.querySelectorAll(".mini-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".mini-tab").forEach((t) => t.classList.remove("active"));
      document.querySelectorAll(".demo-tab-pane").forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(`pane-${tab.dataset.demoTab}`)?.classList.add("active");
    });
  });

  // Save + Import Submenu + Export Submenu inside Live Demo
  const impSub = document.getElementById("site-import-submenu");
  const expSub = document.getElementById("site-export-submenu");
  const codeEl = document.getElementById("io-live-code");

  document.getElementById("site-save-btn")?.addEventListener("click", () => {
    impSub?.classList.add("hidden");
    expSub?.classList.add("hidden");
    const payload = buildDemoVaultPayload();
    try {
      localStorage.setItem("daywrap_demo_vault_v1", JSON.stringify(payload));
      if (toast) toast.textContent = "💾 Demo session saved locally in this browser.";
    } catch (_) {
      if (toast) toast.textContent = "Could not save locally. Check browser storage permissions.";
    }
  });

  document.getElementById("site-import-menu-btn")?.addEventListener("click", () => {
    const open = impSub?.classList.contains("hidden");
    impSub?.classList.add("hidden");
    expSub?.classList.add("hidden");
    if (open) impSub?.classList.remove("hidden");
  });

  document.getElementById("site-export-menu-btn")?.addEventListener("click", () => {
    const open = expSub?.classList.contains("hidden");
    impSub?.classList.add("hidden");
    expSub?.classList.add("hidden");
    if (open) expSub?.classList.remove("hidden");
  });

  document.querySelectorAll("[data-io-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const act = btn.dataset.ioAction;
      const s = computeTelemetryState();
      impSub?.classList.add("hidden");
      expSub?.classList.add("hidden");

      if (act === "export-json") {
        delete codeEl.dataset.customXml;
        syncSandboxUI();
        triggerDownloadBlob("daywrap-v10-sample-vault.json", codeEl.textContent, "application/json");
        if (toast) toast.textContent = "📄 Exported JSON sample vault via Export → Submenu → JSON.";
      } else if (act === "export-xml") {
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<daywrapVault version="10.0">
  <archetype>${s.archetype}</archetype>
  <focusIndex>${s.focusIndex}</focusIndex>
  <calmIndex>${s.calmIndex}</calmIndex>
  <strainIndex>${s.strainIndex}</strainIndex>
  <openTabs>${s.tabs}</openTabs>
  <focusMins>${s.focusMins}</focusMins>
  <domainHops>${s.hops}</domainHops>
  <storyArcChapter>${s.chapter}</storyArcChapter>
</daywrapVault>`;
        codeEl.dataset.customXml = "1";
        codeEl.textContent = xml;
        triggerDownloadBlob("daywrap-v10-sample-vault.xml", xml, "application/xml");
        if (toast) toast.textContent = "🧾 Exported XML sample vault via Export → Submenu → XML.";
      } else if (act === "import-json" || act === "import-xml") {
        const picker = document.getElementById("site-import-file");
        if (picker) {
          picker.dataset.expectedFormat = act === "import-json" ? "json" : "xml";
          picker.value = "";
          picker.click();
        }
      }
    });
  });

  document.getElementById("site-import-file")?.addEventListener("change", async (event) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    try {
      const raw = await file.text();
      const ext = file.name.toLowerCase().split(".").pop();
      if (ext === "json") {
        const parsed = JSON.parse(raw);
        applyDemoVaultPayload(parsed);
      } else if (ext === "xml") {
        const xml = new DOMParser().parseFromString(raw, "application/xml");
        if (xml.querySelector("parsererror")) throw new Error("The XML file is malformed.");
        const payloadNode = xml.querySelector("PayloadJson");
        if (payloadNode?.textContent?.trim()) {
          applyDemoVaultPayload(JSON.parse(payloadNode.textContent.trim()));
        } else {
          const read = (name) => xml.querySelector(name)?.textContent?.trim();
          applyDemoVaultPayload({
            version: "10.0",
            demo: { tabs: Number(read("openTabs") || 4), focusMins: Number(read("focusMins") || 68), hops: Number(read("domainHops") || 18) }
          });
        }
      } else {
        throw new Error("Choose a JSON or XML DayWrap demo export.");
      }
      if (toast) toast.textContent = "Import validated. Demo controls restored locally; nothing was sent to the extension or server.";
    } catch (error) {
      if (toast) toast.textContent = `Import failed: ${error.message || "Invalid DayWrap demo file."}`;
    }
  });

  // Private feedback form: send only details explicitly entered by the visitor.
  const feedbackDialog = document.getElementById("feedback-dialog");
  document.getElementById("open-feedback")?.addEventListener("click", () => feedbackDialog?.showModal());
  document.getElementById("close-feedback")?.addEventListener("click", () => feedbackDialog?.close());
  feedbackDialog?.addEventListener("click", (event) => { if (event.target === feedbackDialog) feedbackDialog.close(); });
  document.getElementById("feedback-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const status = document.getElementById("feedback-status");
    const submit = document.getElementById("feedback-submit");
    const data = Object.fromEntries(new FormData(form).entries());
    data.theme = document.documentElement.getAttribute("data-theme") || "amber-cream";
    data.page = location.pathname;
    submit.disabled = true;
    status.textContent = "Sending your feedback…";
    try {
      const response = await fetch("/api/feedback", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(data) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Feedback could not be sent.");
      status.textContent = "Thank you — your feedback has been sent privately.";
      form.reset();
      setTimeout(() => feedbackDialog?.close(), 1800);
    } catch (error) {
      status.textContent = error.message || "Something went wrong. Please try again.";
    } finally { submit.disabled = false; }
  });

  // Copy chrome://extensions helper
  document.getElementById("copy-install-cmd")?.addEventListener("click", async () => {
    const fb = document.getElementById("copy-feedback");
    try {
      await navigator.clipboard.writeText("chrome://extensions");
      if (fb) fb.textContent = "Copied chrome://extensions to clipboard — paste it into your browser address bar.";
    } catch (_) {
      if (fb) fb.textContent = "Open a new tab and type chrome://extensions in the address bar.";
    }
  });
});
