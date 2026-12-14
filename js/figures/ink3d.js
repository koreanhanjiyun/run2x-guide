/* ============================================================
   잉크 선 3D 그림 틀 (2026-11-26 시범)
   - 3단 명암 툰 재질 + 잉크 모서리선 + 화면 기준 두께가 일정한 외곽선 + 점선 숨은선(고스트)
   - 라벨: 그림 양옆 두 줄에 글자, 꺾인 연결선(진한 주황 + 흰 테두리)으로 부품 위 점에 이음
   - three.js r147 전역(THREE) 기준. 사이트 공통 시점 · 조작(V3D)과 같이 씀
   - 2026-11-30 사이트 부품 카드에 씀(js/figures/ink-figs.js 의 INK_FIGS). 화면에 보일 때만 그리고, destroy() 로 WebGL 을 놓음
   일부 코드는 아래 MIT 저작물을 옮겨 r147 · 사이트 양식에 맞게 고침
     Inkworks kit.js        — Copyright (c) 2026 exploraX (github.com/Moh4696/inkworks-skill), MIT License
     open-3d-skills Labels  — Copyright (c) 2026 exploraX (github.com/Moh4696/open-3d-skills), MIT License
   ============================================================ */
const INK3D = (() => {
  const INK_HEX = 0x161b26;

  function makeKit(canvas){
    const T = THREE, INK = new T.Color(INK_HEX);
    const renderer = new T.WebGLRenderer({canvas, antialias:true, alpha:true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setClearColor(0x000000, 0);
    const scene = new T.Scene();
    /* r147 은 예전 조명 단위 → Inkworks(r160대) 값 ÷ π */
    scene.add(new T.HemisphereLight(0xffffff, 0x8a96aa, 0.62)); const sun = new T.DirectionalLight(0xffffff, 0.78); sun.position.set(4, 8, 6); scene.add(sun);
    /* 3단 명암: 손으로 칠한 도면처럼 */
    const ramp = new T.DataTexture(new Uint8Array([150,150,150,255, 205,205,205,255, 255,255,255,255]), 3, 1);
    ramp.minFilter = ramp.magFilter = T.NearestFilter; ramp.needsUpdate = true;
    const toon = (hex, x) => new T.MeshToonMaterial(Object.assign({color:hex, gradientMap:ramp, polygonOffset:true, polygonOffsetFactor:1, polygonOffsetUnits:1}, x || {}));
    const M = { steel:toon(0xc3ccd8), alloy:toon(0xeef1f5), dark:toon(0xa4afbe), rubber:toon(0x9aa2b0), hero:toon(0xa57be6), hero2:toon(0xf0c98e) };
    const lineMat = new T.LineBasicMaterial({color:INK, transparent:true, opacity:0.85});
    const ghostLine = new T.LineDashedMaterial({color:INK, transparent:true, opacity:0.4, dashSize:0.012, gapSize:0.009});
    const ghostFill = new T.MeshBasicMaterial({color:0x6b8ab0, transparent:true, opacity:0.035, depthWrite:false, side:T.DoubleSide});
    /* 외곽선: 뒤집은 껍데기를 화면에서 일정한 픽셀만큼 법선 방향으로 밀어냄. uPx = 1 px 의 세계 길이(깊이 1 기준), 정투영이면 uOrtho = 1 */
    const outlineMat = new T.ShaderMaterial({
      uniforms:{ uColor:{value:INK.clone()}, uPx:{value:0.002}, uOrtho:{value:0} },
      vertexShader:`uniform float uPx; uniform float uOrtho;
        void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal);
          mv.xyz += n * uPx * mix(max(-mv.z, 0.1), 1.0, uOrtho); gl_Position = projectionMatrix * mv; }`,
      fragmentShader:`uniform vec3 uColor; void main(){ gl_FragColor = vec4(uColor, 1.0); }`,
      side:T.BackSide });
    /* 구운 메시(꼭짓점 공유 + 면 번호)의 모서리 선: 이웃한 두 면의 각이 deg 보다 크면 선. EdgesGeometry 는 점을 0.1 mm 로 묶어
       합집합 교선 근처의 아주 작은 · 가는 삼각형에서 선이 끊기거나 엉뚱한 선이 생기므로, 면 이웃(위상)으로 직접 셈. 높이가 0.2 mm 미만인 가는 면은 건너뜀 */
    const FE = new WeakMap();
    function featEdges(geo, deg){ const C = FE.get(geo) || {}; FE.set(geo, C); if(C[deg]) return C[deg];
      const I = geo.userData.inkPI, pos = geo.attributes.position.array, nf = I.length/3;   /* 꼭짓점 위치 = 지금 기하(옮긴 뒤)에서 그 꼭짓점을 쓰는 모서리 */
      let nv = 0; for(let i = 0; i < I.length; i++) if(I[i] >= nv) nv = I[i] + 1; const PP = new Float32Array(nv*3); for(let i = I.length - 1; i >= 0; i--){ PP[3*I[i]] = pos[3*i]; PP[3*I[i] + 1] = pos[3*i + 1]; PP[3*I[i] + 2] = pos[3*i + 2]; }
      return C[deg] = featEdgesPI(PP, I, nf, deg); }
    function featEdgesPI(P, I, nf, deg){ const N = new Float32Array(nf*3), ok = new Uint8Array(nf), E = new Map(), c = Math.cos(deg*Math.PI/180), out = [];
      for(let f = 0; f < nf; f++){ const a = 3*I[3*f], b = 3*I[3*f + 1], d = 3*I[3*f + 2], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[a], vy = P[d + 1] - P[a + 1], vz = P[d + 2] - P[a + 2];
        const nx = uy*vz - uz*vy, ny = uz*vx - ux*vz, nz = ux*vy - uy*vx, l = Math.hypot(nx, ny, nz), wx = P[d] - P[b], wy = P[d + 1] - P[b + 1], wz = P[d + 2] - P[b + 2];
        const Lm = Math.sqrt(Math.max(ux*ux + uy*uy + uz*uz, vx*vx + vy*vy + vz*vz, wx*wx + wy*wy + wz*wz)); if(l > 2e-4*Lm){   /* 높이(넓이×2 ÷ 가장 긴 변) 0.2 mm 미만의 가는 삼각형은 법선을 믿을 수 없어(좌표 저장 단위 µm) 건너뜀 */ ok[f] = 1; N[3*f] = nx/l; N[3*f + 1] = ny/l; N[3*f + 2] = nz/l; }
        for(let j = 0; j < 3; j++){ const p = I[3*f + j], q = I[3*f + (j + 1)%3], k = p < q ? p*4294967296 + q : q*4294967296 + p; const e = E.get(k); e ? e.push(f) : E.set(k, [p, q, f]); } }
      E.forEach(e => { const fs = e.slice(2).filter(f => ok[f]); if(fs.length !== 2){ if(fs.length !== 1 || e.length !== 3) return; }
        else if(N[3*fs[0]]*N[3*fs[1]] + N[3*fs[0] + 1]*N[3*fs[1] + 1] + N[3*fs[0] + 2]*N[3*fs[1] + 2] >= c) return;
        out.push(P[3*e[0]], P[3*e[0] + 1], P[3*e[0] + 2], P[3*e[1]], P[3*e[1] + 1], P[3*e[1] + 2]); });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(out, 3)); return g; }
    /* 부품: 툰 면 + 잉크 모서리 + 외곽선 */
    function part(geo, mat, o){ o = o || {}; const g = new T.Group(); g.add(new T.Mesh(geo, mat));
      if(o.edges !== 0) g.add(new T.LineSegments(geo.userData.inkPI ? featEdges(geo, o.edges || 30) : new T.EdgesGeometry(geo, o.edges || 30), lineMat));
      if(o.outline !== false) g.add(new T.Mesh(geo, outlineMat)); return g; }
    /* 숨은선 고스트: 거의 안 보이는 면 + 점선 모서리 (위치만 알려 주는 주변 부품) */
    function ghost(geo, th){ const g = new T.Group(); g.add(new T.Mesh(geo, ghostFill));
      const l = new T.LineSegments(new T.EdgesGeometry(geo, th || 30), ghostLine); l.computeLineDistances(); g.add(l); return g; }
    /* 두 점 사이 원통 (축 = 두 점 방향) */
    const Y = new T.Vector3(0, 1, 0);
    function cylBetween(a, b, r, seg){ const d = b.clone().sub(a), L = d.length(), g = new T.CylinderGeometry(r, r, L, seg || 24);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(Y, d.normalize())); g.translate((a.x+b.x)/2, (a.y+b.y)/2, (a.z+b.z)/2); return g; }
    /* 축이 X 인 원통 (피벗 · 로드엔드 눈) */
    const xCyl = (r, len, seg) => new T.CylinderGeometry(r, r, len, seg || 28).rotateZ(Math.PI/2);
    /* 단위 높이(+Y) 코일 스프링 — scale.y 로 눌림 · 늘어남 */
    function springGeo(r, turns, wire){ const pts = [], N = turns*24; for(let k = 0; k <= N; k++){ const a = k/N*turns*Math.PI*2; pts.push(new T.Vector3(Math.cos(a)*r, k/N, Math.sin(a)*r)); }
      return new T.TubeGeometry(new T.CatmullRomCurve3(pts), N*2, wire, 6); }
    /* 판 모양(앞에서 본 평면 z-y 의 다각형/곡선) → X 방향 두께 */
    function plate(shape, t){ const g = new T.ExtrudeGeometry(shape, {depth:t, bevelEnabled:false, curveSegments:20}); g.translate(0, 0, -t/2); g.rotateY(-Math.PI/2); return g; }   /* 모양 x→Z, y→Y, 두께→X */
    /* 카메라에 맞춰 외곽선 굵기(px) */
    function outlinePx(cam, px){ const h = renderer.domElement.clientHeight || 400;
      if(cam.isOrthographicCamera){ outlineMat.uniforms.uOrtho.value = 1; outlineMat.uniforms.uPx.value = px*(cam.top - cam.bottom)/h; }
      else { outlineMat.uniforms.uOrtho.value = 0; outlineMat.uniforms.uPx.value = px*2*Math.tan(cam.fov*Math.PI/360)/h; } }
    return { T, renderer, scene, INK, toon, M, lineMat, ghostLine, ghostFill, outlineMat, part, ghost, featEdges, cylBetween, xCyl, springGeo, plate, outlinePx };
  }

  /* 라벨: 기준점의 화면 위치에 따라 왼쪽 · 오른쪽 줄로 나누고, 줄 안에서는 위아래 순서를 지키며 겹침만 밀어냄 → 선이 엇갈리지 않음.
     범례(legend: true)는 연결선 없이 표시 바로 옆에 색 글자 */
  class Labels {
    constructor(box, canvas, o){ o = o || {}; this.box = box; this.canvas = canvas; this.margin = o.margin || 18; this.gap = o.gap || 8; this.items = [];
      this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.svg.setAttribute('class', 'ink-lead'); box.appendChild(this.svg); }
    add(obj, text, o){ o = o || {}; const el = document.createElement('div'); el.className = 'ink-lab' + (o.legend ? ' lg' : ''); el.textContent = text; if(/_\w/.test(text)) el.innerHTML = el.innerHTML.replace(/_(\w+)/g, '<sub>$1</sub>');   /* F_y → F 아래 첨자 y */ if(o.color) el.style.color = o.color; this.box.appendChild(el);
      const it = { obj, el, anchor:new THREE.Vector3(...(o.anchor || [0, 0, 0])), at:o.at || null, legend:!!o.legend, dx:o.dx || 0, dy:o.dy || 0, side:o.side || null, rot:!!o.rot, end:!!o.end };   /* end: 글 끝을 기준점에 맞춤 (축 제목을 화살표 끝에) */   /* rot: 세로축 제목처럼 90° 돌려 씀 */
      if(it.rot) el.style.transformOrigin = '0 0';
      if(!it.legend){ const NS = 'http://www.w3.org/2000/svg'; it.halo = document.createElementNS(NS, 'path'); it.halo.setAttribute('class', 'h'); it.line = document.createElementNS(NS, 'path'); it.dot = document.createElementNS(NS, 'circle'); it.dot.setAttribute('r', '3');
        this.svg.append(it.halo, it.line, it.dot); }
      this.items.push(it); return it; }
    update(cam){ const W = this.canvas.clientWidth, H = this.canvas.clientHeight, mid = W/2, v = new THREE.Vector3(), shown = [];
      for(const it of this.items){ if(it.at){ it.at(v); v.applyMatrix4(it.obj.matrixWorld); } else { v.copy(it.anchor); it.obj.localToWorld(v); } v.project(cam);
        const vis = it.obj.visible !== false && v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
        it.el.style.display = vis ? '' : 'none'; if(it.line){ [it.halo, it.line, it.dot].forEach(e => e.style.display = vis ? '' : 'none'); } if(!vis) continue;
        it.sx = (v.x*0.5 + 0.5)*W; it.sy = (-v.y*0.5 + 0.5)*H; it.h = it.el.offsetHeight || 18; it.w = it.el.offsetWidth || 60;
        if(it.legend){ it.el.style.transform = it.rot ? `translate(${Math.round(it.sx + it.dx - it.h)}px, ${Math.round(it.sy + it.dy + it.w)}px) rotate(-90deg)` : it.end ? `translate(${Math.round(it.sx + it.dx - it.w)}px, ${Math.round(it.sy + it.dy - it.h/2)}px)` : `translate(${Math.round(it.sx + it.dx)}px, ${Math.round(it.sy + it.dy - it.h/2)}px)`; continue; }
        shown.push(it); }
      /* 위 · 아래 줄(side 'T' · 'B'): 글자를 위 · 아래 가장자리에 두고 기준점까지 곧은 선. 겹치면 오른쪽으로 밀고, 넘치면 왼쪽으로 당김 */
      for(const sd of ['T', 'B']){ const row = shown.filter(it => it.side === sd).sort((a, b) => a.sx - b.sx); let x = this.margin;
        for(const it of row){ it.lx = Math.max(it.sx - it.w/2, x); x = it.lx + it.w + 14; }
        const over = x - 14 - (W - this.margin - (sd === 'B' ? (this.brW || 0) : 0)); if(over > 0) row.forEach(it => it.lx -= over);   /* 아래 줄은 오른쪽 아래 3D 배지 자리를 비움 */
        for(const it of row){ const y = sd === 'T' ? (this.topY || this.margin) : H - this.margin - (this.bot || 0) - it.h;   /* 위 줄은 단계 글(좌측 상단) 아래로 */ it.el.style.transform = `translate(${Math.round(it.lx)}px, ${Math.round(y)}px)`; it.el.style.textAlign = 'center';
          const ex = Math.min(Math.max(it.sx, it.lx + 8), it.lx + it.w - 8), ey = sd === 'T' ? y + it.h + 3 : y - 3, d = `M${ex.toFixed(1)},${ey.toFixed(1)} L${it.sx.toFixed(1)},${it.sy.toFixed(1)}`;
          it.halo.setAttribute('d', d); it.line.setAttribute('d', d); it.dot.setAttribute('cx', it.sx.toFixed(1)); it.dot.setAttribute('cy', it.sy.toFixed(1)); } }
      for(const left of [true, false]){ const col = shown.filter(it => it.side !== 'T' && it.side !== 'B' && (it.side ? it.side === 'L' : it.sx < mid) === left).sort((a, b) => a.sy - b.sy); let y = left ? (this.topY || this.margin) : this.margin;
        for(const it of col){ it.ly = Math.max(it.sy - it.h/2, y); y = it.ly + it.h + this.gap; }
        const over = y - this.gap - (H - this.margin - (left ? (this.bot || 0) : (this.brH || 0))); if(over > 0) col.forEach(it => it.ly -= over);
        for(const it of col){ const x = left ? this.margin : W - this.margin - it.w; it.el.style.transform = `translate(${Math.round(x)}px, ${Math.round(it.ly)}px)`; it.el.style.textAlign = left ? 'left' : 'right';
          const ex = left ? x + it.w + 6 : x - 6, ey = it.ly + it.h/2, bend = left ? ex + 16 : ex - 16, d = `M${ex.toFixed(1)},${ey.toFixed(1)} L${bend.toFixed(1)},${ey.toFixed(1)} L${it.sx.toFixed(1)},${it.sy.toFixed(1)}`;
          it.halo.setAttribute('d', d); it.line.setAttribute('d', d); it.dot.setAttribute('cx', it.sx.toFixed(1)); it.dot.setAttribute('cy', it.sy.toFixed(1)); } } }
  }
  /* 그림 하나 띄우기: box 안에 캔버스 · 라벨 · 조작 줄.
     o = { build(kit) → {root, callouts:[{name, at(v) | anchor, side}], legends:[{obj, text, color, dx, dy}], pose(u)},
           view:{target, th, ph, r, half, mode}, anim:{period}, real, px } */
  const VSYNC = {};   /* 시점 묶음: 이름 → 붙어 있는 그림들 */
  function mount(box, o){ const fig = document.createElement('div'); fig.className = 'ink-fig'; const cv = document.createElement('canvas'), lb = document.createElement('div'); lb.className = 'labs'; fig.append(cv, lb); box.appendChild(fig);
    const kit = makeKit(cv), T = THREE; if(o.real !== false) V3D.mirror(kit.scene); const m = o.build(kit);
    const orb = V3D.orbit(T, kit.renderer, Object.assign({real:o.real !== false, fovH:329, rMin:((o.view && o.view.r) || 6)*0.04}, o.view));   /* 처음 거리의 4 % 까지 확대 (약 25배) */ if(o.view && o.view.mode) orb.set(o.view.mode); kit.view = orb.st;   /* 12-11: 그림이 지금 확대 정도(kit.view.r)를 보고 라벨을 켜고 끌 수 있게 */
    const labs = new Labels(lb, cv, {margin:o.margin || 12, gap:6}); (m.callouts || []).forEach(c => labs.add(c.obj || m.root, c.name, {at:c.at, anchor:c.anchor, side:c.side}));
    (m.legends || []).forEach(l => { l.el = labs.add(l.obj, l.text, {legend:true, color:l.color, dx:l.dx, dy:l.dy, anchor:l.anchor, rot:l.rot, end:l.end}).el; });   /* l.el: 그림 쪽에서 글을 바꿀 수 있게 (움직이는 숫자) */
    let dirty = true, play = !!o.anim, t = 0, last = performance.now(), u = 0;
    if(m.overlay) lb.insertAdjacentHTML('beforeend', m.overlay);   /* 색 막대 등 고정 글 */
    /* 단계 글 (m.stages = 글 목록, m.stage(u) = 지금 단계 번호): 그림 좌측 상단에 고정 (3D 물체를 따라다니지 않음) */
    let stEl = null, stI = -1; if(m.stages){ stEl = document.createElement('div'); stEl.className = 'ink-lab lg ink-stage'; lb.appendChild(stEl); labs.topY = (o.margin || 12) + 26; }
    const ctl = document.createElement('div'); ctl.className = 'ink-ctl'; if(o.controls !== false) box.appendChild(ctl);   /* controls:false = 버튼 줄 없음 */
    ctl.innerHTML = (o.anim ? '<button type="button" data-k="play" aria-pressed="true">❚❚ 멈춤</button>' : '') + V3D.viewBtns(orb.st.mode).replace(/^<div[^>]*>|<\/div>$/g, '') + '<button type="button" data-k="cam">시점 값</button><code class="ink-cam"></code>';
    const sync = () => ctl.querySelectorAll('[data-v3v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v3v === orb.st.mode)));
    const camTxt = ctl.querySelector('.ink-cam'); camTxt.hidden = true;
    ctl.addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return;
      if(b.dataset.v3v){ orb.set(b.dataset.v3v); sync(); dirty = true; }
      else if(b.dataset.k === 'play'){ play = !play; b.setAttribute('aria-pressed', String(play)); b.textContent = play ? '❚❚ 멈춤' : '▶ 움직임'; }
      else if(b.dataset.k === 'cam'){ camTxt.hidden = !camTxt.hidden; dirty = true; } });
    /* 돌릴 수 있는 그림만 오른쪽 아래에 3D 배지 (2026-11-30, 시점 고정 그림과 구분) */
    if(!o.fixed && !o.panZoom){ labs.brW = 86; labs.brH = 40; const bd = document.createElement('div'); bd.className = 'ink-3d'; bd.setAttribute('aria-hidden', 'true');
      bd.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14"><path d="M13.2 6.2A5.4 5.4 0 0 0 3 5.1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M2.6 2.4v3.1h3.1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.8 9.8A5.4 5.4 0 0 0 13 10.9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M13.4 13.6v-3.1h-3.1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span>3D</span>';
      fig.insertBefore(bd, lb); }   /* 라벨 층 아래: 돌리다 라벨이 겹쳐도 글자가 위 */
    /* 영상 막대 (o.player, 2026-12-03 업라이트 그림 2 전용): 그림 아래쪽에 재생 · 멈춤 + 위치 막대(단계 눈금) + 시간 + 속도(0.5 → 1 → 2×) 한 줄.
       이 그림은 페이지 공통 시계 대신 자기 시계로 돎. 막대를 끄는 동안 멈추고, 놓으면 원래 재생 상태로 */
    let clock = 0, speed = 1, plUI = null;
    if(o.player && o.anim){ const P = o.anim.period, PH = 32; labs.bot = PH; labs.brH = (labs.brH || 0) + PH; const bd = fig.querySelector('.ink-3d'); if(bd) bd.style.bottom = (PH + 8) + 'px';
      const el = document.createElement('div'); el.className = 'ink-player'; fig.appendChild(el);
      const ic = { play:'<svg viewBox="0 0 16 16" width="14" height="14"><path d="M4.5 2.8v10.4L13 8z" fill="currentColor"/></svg>', pause:'<svg viewBox="0 0 16 16" width="14" height="14"><rect x="3.6" y="2.8" width="3" height="10.4" rx=".6" fill="currentColor"/><rect x="9.4" y="2.8" width="3" height="10.4" rx=".6" fill="currentColor"/></svg>' };
      el.innerHTML = `<button type="button" class="pl-btn" aria-label="멈춤"></button><div class="pl-track" role="slider" aria-label="재생 위치" aria-valuemin="0" aria-valuemax="${P}" tabindex="0"><div class="pl-rail"></div><div class="pl-fill"></div>${(o.player.ticks || []).map(f => `<i class="pl-tick" style="left:${(f*100).toFixed(2)}%"></i>`).join('')}<div class="pl-thumb"></div></div><span class="pl-time"></span><button type="button" class="pl-spd" aria-label="재생 속도">1×</button>`;
      const btn = el.querySelector('.pl-btn'), tr = el.querySelector('.pl-track'), fill = el.querySelector('.pl-fill'), th = el.querySelector('.pl-thumb'), tm = el.querySelector('.pl-time'), sp = el.querySelector('.pl-spd');
      const mmss = s => `${Math.floor(s/60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
      const setBtn = () => { btn.innerHTML = play ? ic.pause : ic.play; btn.setAttribute('aria-label', play ? '멈춤' : '재생'); };
      btn.addEventListener('click', () => { play = !play; setBtn(); });
      sp.addEventListener('click', () => { speed = speed === 0.5 ? 1 : speed === 1 ? 2 : 0.5; sp.textContent = speed + '×'; });
      const seek = e => { const r = tr.getBoundingClientRect(), f = Math.min(1, Math.max(0, (e.clientX - r.left)/r.width)); clock = f*P*0.9999; u = clock/P; dirty = true; };
      let was = null; tr.addEventListener('pointerdown', e => { was = play; play = false; setBtn(); tr.setPointerCapture(e.pointerId); seek(e); });
      tr.addEventListener('pointermove', e => { if(was !== null) seek(e); });
      const up = () => { if(was === null) return; play = was; was = null; setBtn(); }; tr.addEventListener('pointerup', up); tr.addEventListener('pointercancel', up);
      tr.addEventListener('keydown', e => { const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if(!k) return; e.preventDefault(); clock = Math.min(P*0.9999, Math.max(0, clock + k*0.5)); u = clock/P; dirty = true; });
      plUI = () => { const f = u; fill.style.width = th.style.left = (f*100).toFixed(2) + '%'; tm.textContent = `${mmss(f*P)} / ${mmss(P)}`; tr.setAttribute('aria-valuenow', (f*P).toFixed(1)); };
      setBtn(); }
    /* 시점 묶음 (o.syncView = 묶음 이름, 2026-12-03 「차체란?」 두 그림): 한 그림을 돌리 · 옮기 · 확대하면 같은 묶음 그림도 같은 시점. 새로 붙는 그림은 묶음의 지금 시점을 따름 */
    const vg = o.syncView ? (VSYNC[o.syncView] = VSYNC[o.syncView] || []) : null, me = { orb, poke:() => { dirty = true; } };
    if(vg){ if(vg.length){ Object.assign(orb.st, vg[0].orb.st); orb.pv.copy(vg[0].orb.pv); } vg.push(me); }
    const share = () => { if(vg) vg.forEach(x => { if(x === me) return; Object.assign(x.orb.st, orb.st); x.orb.pv.copy(orb.pv); x.poke(); }); };
    /* 축 상자 그래프 (m.box = [최소, 최대] 모서리, m.root 좌표, 2026-12-10): MATLAB 3D 플롯처럼 상자 중심을 축으로 돌기만 함(이동 없음).
       각도마다 상자 여덟 꼭짓점이 화면에 들어오게 배율을 다시 맞추되, 처음 시점(정면 2D)에서는 지금 크기 그대로. 3D 배지를 누르면 처음 시점으로 정확히 돌아감 */
    let fit = null; if(m.box){ kit.scene.updateMatrixWorld(true); const [a, b] = m.box, C = [];
      for(const x of [a.x, b.x]) for(const y of [a.y, b.y]) for(const z of [a.z, b.z]) C.push(new T.Vector3(x, y, z).applyMatrix4(m.root.matrixWorld));
      orb.tg.copy(C.reduce((q, p) => q.add(p), new T.Vector3()).multiplyScalar(1/8)); orb.pv.set(0, 0, 0);
      const need = () => { orb.st.k = 1; const c = orb.cam(); c.updateMatrixWorld(); const iv = c.matrixWorldInverse, asp = (cv.width/cv.height) || 1.6, q = new T.Vector3(); let h = 0;
        C.forEach(p => { q.copy(p).applyMatrix4(iv); h = Math.max(h, Math.abs(q.y), Math.abs(q.x)/asp); }); return h; };
      let base = 0; fit = () => { if(!base){ const s0 = {th:orb.st.th, ph:orb.st.ph, r:orb.st.r}; orb.set('iso'); base = need(); Object.assign(orb.st, s0); } orb.st.k = need()/base; };
      const bd = fig.querySelector('.ink-3d'); if(bd){ bd.style.pointerEvents = 'auto'; bd.style.cursor = 'pointer'; bd.title = '처음 시점으로'; bd.removeAttribute('aria-hidden'); bd.setAttribute('role', 'button');
        bd.addEventListener('click', () => { orb.set('iso'); dirty = true; }); } }
    if(o.panZoom){ const bd = document.createElement('div'); bd.className = 'ink-3d'; bd.setAttribute('role', 'button'); bd.title = '끌기 = 이동, 휠 = 확대 · 누르면 처음 화면'; bd.style.pointerEvents = 'auto'; bd.style.cursor = 'pointer'; labs.brW = 86; labs.brH = 40;   /* 12-14: 확대 가능 칩 (3D 칩과 같은 자리 · 모양) */
      bd.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14"><circle cx="6.8" cy="6.8" r="4.3" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 10l3.6 3.6M4.9 6.8h3.8M6.8 4.9v3.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><span>확대</span>';
      fig.insertBefore(bd, lb); bd.addEventListener('click', () => { orb.set(o.view.mode); dirty = true; }); }
    if(o.panZoom){ cv.style.cursor = 'grab'; cv.title = '끌기 = 이동, 휠 = 확대, 두 번 누르기 = 처음 화면'; cv.addEventListener('dblclick', () => { orb.set(o.view.mode); dirty = true; }); }   /* 12-14 */
    let unbind = null; if(o.fixed) cv.style.cursor = 'default'; else unbind = V3D.controls(cv, { rot:(dx, dy) => { if(o.panZoom){ orb.pan(dx, dy); dirty = true; return; } orb.rot(dx, dy); sync(); dirty = true; share(); },   /* panZoom (12-14): 돌리기 없이 끌면 평행 이동, 휠 = 확대 */ pan:(dx, dy) => { if(fit) return; orb.pan(dx, dy); dirty = true; share(); }, zoom:f => { orb.zoom(f); dirty = true; share(); } });
    const size = () => { kit.renderer.setSize(fig.clientWidth, fig.clientHeight, false); dirty = true; }; addEventListener('resize', size); size();
    if(typeof ResizeObserver !== 'undefined') new ResizeObserver(size).observe(fig);   /* 칸 높이가 글 높이를 따라 바뀌는 카드 */
    /* 화면 밖이면 그리지 않음 */
    let seen = true, raf = 0, dead = false; const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { seen = es[0].isIntersecting; if(seen) dirty = true; }) : null; if(io) io.observe(fig);
    function frame(now){ if(dead) return; const dt0 = (now - last)/1000, dt = Math.min(0.05, dt0); last = now; raf = requestAnimationFrame(frame); if(!seen) return;
      if(play && plUI){ clock = (clock + Math.min(0.25, dt0)*speed) % o.anim.period;   /* 그림이 무거워 초당 그림 수가 낮아도 실제 시간대로 (탭 전환 뒤 큰 건너뜀만 막음) */ u = clock/o.anim.period; dirty = true; }
      else if(play){ t = now/1000; u = (t % o.anim.period)/o.anim.period; dirty = true; }   /* 페이지 공통 시계: 같은 주기의 그림끼리 맞물려 움직임 (2026-12-01) */
      if(dirty){ dirty = false; if(m.pose) m.pose(u); if(stEl){ const i = m.stage(u); if(i !== stI){ stI = i; stEl.textContent = m.stages[i]; } } if(fit) fit(); const cam = orb.cam(); kit.outlinePx(cam, o.px || 1.2); kit.renderer.render(kit.scene, cam); labs.update(cam); if(plUI) plUI();
        if(!camTxt.hidden){ const st = orb.st; camTxt.textContent = `${st.mode} th ${st.th.toFixed(2)} ph ${st.ph.toFixed(2)} r ${st.r.toFixed(2)}`; } } }
    /* 시점 값 줄 (2026-12-08): 시범 페이지(pilot/)에서만 그림 아래에 지금 시점을 view 설정 그대로 보여 줌. 돌려 보고 첫 시점을 정할 때 씀 (누르면 복사) */
    let vi = null; if(/\/pilot\//.test(location.pathname)){ vi = document.createElement('code'); vi.className = 'ink-viewinfo'; vi.title = '누르면 복사'; box.appendChild(vi);
      const f = x => (+x.toFixed(3)).toString(), txt = () => { const st = orb.st, q = orb.tg.clone().add(orb.pv), sz = orb.real ? -1 : 1;
        return st.mode === 'iso' ? `view:{ target:new THREE.Vector3(${f(q.x)}, ${f(q.y)}, ${f(sz*q.z)}), th:${f(sz*st.th)}, ph:${f(st.ph)}, r:${f(st.r)}, ortho:true }` : `${st.mode} · zoom ${f(st.zoom)}`; };
      let prev = ''; const tick = () => { if(dead) return; const s = txt(); if(s !== prev){ prev = s; vi.textContent = s; } setTimeout(tick, 150); }; tick();
      vi.addEventListener('click', () => { if(navigator.clipboard) navigator.clipboard.writeText(vi.textContent); vi.classList.add('ok'); setTimeout(() => vi.classList.remove('ok'), 600); }); }
    raf = requestAnimationFrame(frame);
    function destroy(){ if(dead) return; dead = true; if(vg){ const i = vg.indexOf(me); if(i >= 0) vg.splice(i, 1); } cancelAnimationFrame(raf); if(io) io.disconnect(); if(unbind) unbind(); removeEventListener('resize', size);
      kit.scene.traverse(x => { if(x.geometry) x.geometry.dispose(); });
      kit.renderer.dispose(); try{ kit.renderer.forceContextLoss(); }catch(e){} fig.remove(); ctl.remove(); if(vi) vi.remove(); }
    return { kit, orb, m, set(v){ play = false; u = v; dirty = true; }, destroy }; }
  return { makeKit, Labels, mount };
})();
