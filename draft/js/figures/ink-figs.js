/* ============================================================
   부품 카드 잉크 선 3D 그림 (INK3D.mount 로 띄움). 카드 id → 그림 목록 = INK_FIGS (맨 아래)
   프레임 시스템 · 강관 스페이스 프레임 카드 그림 2장 (2026-11-30 확정)
   - 그림 1: 일반 FS 강관 스페이스 프레임 (REF4 아님, 흔한 FS 배치). 좌표 = 사이트 차량 좌표(X 앞 · Y 위 · Z 왼쪽, m)
   - 그림 2: 사각형 칸 vs 대각 부재를 넣은 칸, 같은 옆 하중 (움직임 = 원리 → 애니메이션)
   ============================================================ */
/* --- 그림 1 --- */
/* 노드 배치 · 비율 = REF4 프레임(사이트 img/3d/ref4s.glb 의 frame 메시를 세 방향 도면으로 읽은 값, m).
   뒤 차축 x = 0 · 앞 차축 x = 1.61 · 메인 롤후프 x = 0.67 · 프론트 롤후프 x = 1.42 · 앞 벌크헤드 x = 2.18.
   관 끝은 모두 노드에서 만나게 정리 (가공 브래킷 · 작은 보강관은 뺌) */
const FRAME_NODES = {
  Zb:[-0.10, 0.10, 0.18], Zt:[-0.10, 0.33, 0.18],                     // 맨 뒤 (뒤 서스 · 구동계 받침)
  Rb:[0.13, 0.07, 0.23], Rt:[0.13, 0.36, 0.23],                       // 메인 롤후프 버팀이 내려오는 뒤 노드
  Qb:[0.27, 0.07, 0.29],                                              // 뒤 바닥 노드
  Mb:[0.67, 0.07, 0.29], Ms:[0.67, 0.36, 0.33], Mt:[0.67, 1.02, 0.15],   // 메인 롤후프 (아래 · 측면 충격 높이 · 버팀 노드)
  Fb:[1.42, 0.14, 0.20], Fs:[1.42, 0.36, 0.21], Ft:[1.42, 0.58, 0.19],   // 프론트 롤후프
  Ab:[1.77, 0.14, 0.18], As:[1.77, 0.36, 0.18],                       // 앞 서스 뒤쪽 A암 받침 칸
  Ut:[1.60, 0.565, 0.185],                                            // 프론트 롤후프 버팀 중간 노드
  Bb:[2.18, 0.17, 0.18], Bt:[2.18, 0.52, 0.18],                       // 앞 벌크헤드
};
/* A암 (왼쪽, [안쪽 끝, 바깥 끝], m): 안쪽 = 프레임 노드 · 세로 부재 위 받침, 바깥 = 바퀴 안 볼조인트 (REF4 서스 위치를 읽은 값). 앞 4개 · 뒤 4개 */
function ARM_PTS(){ const N = FRAME_NODES, lerpY = (a, b, y) => { const A = N[a], B = N[b], t = (y - A[1])/(B[1] - A[1]); return A.map((v, k) => v + (B[k] - v)*t); };
  const fL = [1.62, 0.15, 0.55], fU = [1.60, 0.37, 0.50], rL = [0.0, 0.16, 0.52], rU = [0.0, 0.36, 0.49];
  return [[N.Fb, fL], [N.Ab, fL], [lerpY('Fb', 'Fs', 0.30), fU], [lerpY('Ab', 'As', 0.30), fU], [N.Zb, rL], [N.Rb, rL], [N.Zt, rU], [N.Rt, rU]]; }
function GHOST_ARMS(kit, root){ const T = kit.T;
  [1, -1].forEach(sg => ARM_PTS().forEach(([a, b]) => { const g = kit.ghost(kit.cylBetween(new T.Vector3(a[0], a[1], sg*a[2]), new T.Vector3(b[0], b[1], sg*b[2]), 0.009, 10), 20);
    g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.45; root.add(g); })); }

/* 프레임 노드 · 관 (그림 1 · 카울 그림이 같이 씀) */
function FRAME_GEO(T){
  const P = (x, y, z) => new T.Vector3(x, y, z);
  /* 왼쪽(z > 0) 노드. 오른쪽은 z 를 뒤집어 씀 */
  const N = FRAME_NODES;
  const L = k => P(N[k][0], N[k][1], N[k][2]), Rr = k => P(N[k][0], N[k][1], -N[k][2]);
  const r1 = 0.0127, r2 = 0.0105;
  const tubes = [];
  const both = (a, b) => { tubes.push([L(a), L(b), r2]); tubes.push([Rr(a), Rr(b), r2]); };
  const across = (a, b) => tubes.push([L(a), Rr(b || a), r2]);
  /* 옆면: 뒤 칸 */
  ['Zb-Zt', 'Zb-Rb', 'Zt-Rt', 'Zb-Rt', 'Rb-Rt', 'Rb-Qb', 'Qb-Mb', 'Rt-Ms', 'Rt-Qb', 'Qb-Ms'].forEach(s => both(...s.split('-')));
  both('Mt', 'Rt');                                                     // 메인 롤후프 버팀
  /* 옆면: 측면 충격 구조 (메인 ↔ 프론트 롤후프) */
  ['Ms-Fs', 'Mb-Fb', 'Mb-Fs', 'Ms-Ft'].forEach(s => both(...s.split('-')));
  /* 옆면: 앞 칸 (프론트 롤후프 ↔ 벌크헤드) */
  ['Fb-Ab', 'Ab-Bb', 'Fs-As', 'Ab-As', 'Ft-Ut', 'Ut-Bt', 'Fs-Ut', 'Ut-As', 'As-Bt', 'As-Bb', 'Fb-As', 'Bb-Bt'].forEach(s => both(...s.split('-')));
  /* 가로 */
  ['Zb', 'Zt', 'Rb', 'Rt', 'Qb', 'Mb', 'Fb', 'Ab', 'As', 'Ut', 'Bb', 'Bt'].forEach(k => across(k));
  across('Zb', 'Zt'); across('Rb', 'Rt'); across('Qb', 'Mb'); across('Mb', 'Fb'); across('Fb', 'Ab'); across('Bb', 'Bt');   // 칸마다 대각 하나
  /* 롤후프 (굽힌 관 하나) */
  const hoop = (ks, apex) => { const pts = ks.map(L).concat([apex], ks.slice().reverse().map(Rr)); return capTube(T, new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.15), 200, r1, 16), 16); };
  /* 용접 구조 한 덩어리: 관 목록 + 롤후프('M' · 'F') 를 합집합으로 구운 기하 (key 마다 한 번) */
  const weld = (key, list, hoops, seg) => bakeGeo(T, key, () => ({ add:list.map(([a, b, r]) => cylBetweenG(T, a, b, r, seg || 16))
    .concat((hoops || []).map(h => h === 'M' ? hoop(['Mb', 'Ms', 'Mt'], P(0.67, 1.135, 0)) : hoop(['Fb', 'Fs', 'Ft'], P(1.42, 0.625, 0)))) }));
  return { P, N, L, Rr, tubes, hoop, weld, r1, r2 };
}
/* 두 점 사이 원통 (kit.cylBetween 과 같음, kit 없이 씀) */
function cylBetweenG(T, a, b, r, seg){ const d = b.clone().sub(a), L = d.length(), g = new T.CylinderGeometry(r, r, L, seg || 24);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); g.translate((a.x + b.x)/2, (a.y + b.y)/2, (a.z + b.z)/2); return g; }
/* 관(TubeGeometry) 양 끝을 막음: 합집합은 닫힌 입체만 받음. 끝 고리 점을 복제해 막으므로 옆면 법선은 그대로 */
function capTube(T, g, rs){ const p = Array.from(g.attributes.position.array), idx = Array.from(g.index.array), rn = rs + 1, rings = p.length/3/rn;
  const ctr = ri => { const c = [0, 0, 0]; for(let j = 0; j < rs; j++) for(let k = 0; k < 3; k++) c[k] += p[3*(ri*rn + j) + k]/rs; return c; };
  [[0, 1], [rings - 1, rings - 2]].forEach(([ri, rin]) => { const c = ctr(ri), ci = ctr(rin), out = [c[0] - ci[0], c[1] - ci[1], c[2] - ci[2]];
    const base = p.length/3; p.push(...c); for(let j = 0; j <= rs; j++) for(let k = 0; k < 3; k++) p.push(p[3*(ri*rn + j) + k]);
    for(let j = 0; j < rs; j++){ let a = base + 1 + j, b = base + 2 + j; const A = [p[3*a] - c[0], p[3*a + 1] - c[1], p[3*a + 2] - c[2]], B = [p[3*b] - c[0], p[3*b + 1] - c[1], p[3*b + 2] - c[2]];
      const n = [A[1]*B[2] - A[2]*B[1], A[2]*B[0] - A[0]*B[2], A[0]*B[1] - A[1]*B[0]]; if(n[0]*out[0] + n[1]*out[1] + n[2]*out[2] < 0){ const t = a; a = b; b = t; } idx.push(base, a, b); } });
  const h = new T.BufferGeometry(); h.setAttribute('position', new T.Float32BufferAttribute(p, 3)); h.setIndex(idx); h.computeVertexNormals(); return h; }

function FRAME_BUILD(kit){
  const { T, scene, M, part, ghost, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const { P, L, tubes, weld } = FRAME_GEO(T);
  const steel = M.steel;
  /* 프레임 = 관 + 롤후프를 용접한 한 덩어리 (합집합으로 구움). 주인공 대각 부재는 굵게 · 색을 달리해 그 위에 겹침 */
  root.add(part(weld('frame_all', tubes, ['M', 'F']), steel, {edges:0}));
  /* 주인공: 측면 충격 구조 대각 하나 · 노드 하나 (메인 롤후프 측면 충격 높이 = 관 다섯 개가 만나는 점) */
  const heroA = L('Mb'), heroB = L('Fs');
  tubes.forEach(([a, b, r]) => { if(a.equals(heroA) && b.equals(heroB)) root.add(part(cylBetween(a, b, r*1.25, 16), M.hero, {edges:0})); });
  const nodeK = 'Ms', node = part(new T.SphereGeometry(0.042, 24, 16), M.hero, {edges:0}); node.position.copy(L(nodeK)); root.add(node);
  /* 바퀴 (고스트): REF4 위치 · 크기 */
  [[1.61, 0.60, 0.24], [1.61, -0.60, 0.24], [0.0, 0.57, 0.22], [0.0, -0.57, 0.22]].forEach(([x, z, w]) => { const g = ghost(new T.CylinderGeometry(0.262, 0.262, w, 40, 1).rotateX(Math.PI/2), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.22; g.position.set(x, 0.262, z); root.add(g); });
  /* A암 (고스트): 안쪽 끝 = 프레임 노드 · 세로 부재 위 받침, 바깥 끝 = 바퀴 안 볼조인트 (REF4 서스 위치를 읽은 값) */
  GHOST_ARMS(kit, root);
  return { root,
    callouts:[
      { name:'노드 (관 여러 개가 만나는 점)', at:v => v.copy(L(nodeK)), side:'T' },
      { name:'대각 부재 (칸을 삼각형으로)', at:v => v.copy(heroA).lerp(heroB, 0.55), side:'T' },
    ] };
}

/* --- 그림 2: 화면 좌표(u 오른쪽, v 위)로 만들고 3D 에 놓음 (옆 시점 = 차 앞이 화면 왼쪽 → u = −X) --- */
function CELL_BUILD(kit){
  const { T, scene, M, part, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const S = (u, v) => new T.Vector3(-u, v, 0);
  const r = 0.028, A = 1.0;   /* 관 반지름 · 칸 크기 */
  const cT = 0x2f7de1, cC = 0xe5482f;   /* 인장 파랑 · 압축 빨강 (범례 글자와 같은 색) */
  /* 응력 색 (유한요소 결과처럼 무지개 색): v = |부재 힘| / 최대(√2 P) → 파랑 → 하늘 → 초록 → 노랑 → 빨강. 부재 하나 안은 축력이 같으므로 한 색 */
  const jet = v => { const x = 0.12 + 0.88*Math.min(1, Math.max(0, v)), f = a => Math.min(1, Math.max(0, 1.5 - Math.abs(4*x - a)));
    const c = new T.Color(f(3), f(2), f(1)), h = {}; c.getHSL(h); return c.setHSL(h.h, 0.42, 0.68); };   /* 채도 · 밝기를 눌러 눈부심 줄임 */
  const own = () => kit.toon(0xffffff);
  function ground(u0){ const g = new T.Group(); const bar = part(new T.BoxGeometry(A + 0.5, 0.05, 0.12).translate(0, -0.025 - r, 0), M.dark, {edges:30}); g.add(bar);
    for(let k = 0; k < 12; k++){ const h = part(cylBetween(S(-0.7 + k*0.13, -r - 0.05), S(-0.78 + k*0.13, -r - 0.15), 0.008, 8), M.dark, {edges:0}); g.add(h); }
    g.position.copy(S(u0 + A/2, 0)); root.add(g); }
  /* 막대: 매 프레임 위치를 다시 잡는 원통 (길이 1 → scale.y) */
  const Y = new T.Vector3(0, 1, 0), q = new T.Quaternion();
  function bar(mat){ const g = part(new T.CylinderGeometry(r, r, 1, 20), mat, {edges:0}); root.add(g); g.userData.mat = mat; return g; }
  function place(g, a, b){ const d = b.clone().sub(a), Lz = d.length(); g.position.copy(a).add(b).multiplyScalar(0.5); g.quaternion.copy(q.setFromUnitVectors(Y, d.normalize())); g.scale.set(1, Lz, 1); }
  function pin(){ const s = part(new T.SphereGeometry(r*1.7, 20, 14), M.alloy, {edges:0}); root.add(s); return s; }
  /* 사각형 칸 (왼쪽): 아래 두 핀 고정, 위가 옆으로 밀려 평행사변형 */
  const u1 = 0, u2 = 1.7;
  ground(u1); ground(u2);
  const sq = { L:bar(own()), R:bar(own()), T:bar(own()), B:bar(own()), p:[pin(), pin(), pin(), pin()] };
  const tr = { L:bar(own()), R:bar(own()), T:bar(own()), B:bar(own()), D:bar(own()), p:[pin(), pin(), pin(), pin()] };
  /* 힘 0 = 기존 강관 회백색, 힘이 붙을수록 무지개 색으로 (0 ~ 0.15 사이에서 섞임) */
  const STEEL = M.steel.color.clone(), mix = v => STEEL.clone().lerp(jet(v), Math.min(1, Math.max(0, v/0.15)));
  const paint = (g, v) => g.userData.mat.color.copy(mix(v));
  /* 옆 하중 화살표 (범례형): 왼쪽 위 노드를 오른쪽으로 */
  const arrow = mk => { const g = new T.Group(); const red = new T.MeshBasicMaterial({color:0x3a4550}); const sh = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.3, 12), red); sh.rotation.z = Math.PI/2; sh.position.x = 0.15; g.add(sh);
    const c = new T.Mesh(new T.ConeGeometry(0.04, 0.09, 16), red); c.rotation.z = Math.PI/2; c.position.x = -0.015; g.add(c); root.add(g); return g; };
  const ar1 = arrow(), ar2 = arrow();
  /* u: 0 → 1 → 0 한 주기. 하중 크기 k = 0.5 − 0.5 cos(2πu) */
  function pose(u){ const k = 0.5 - 0.5*Math.cos(2*Math.PI*u);
    { const a = 0.32*k, b0 = S(u1, 0), b1 = S(u1 + A, 0), t0 = S(u1 + A*Math.sin(a), A*Math.cos(a)), t1 = S(u1 + A + A*Math.sin(a), A*Math.cos(a));   /* 기둥이 핀에서 돌아 위가 옆으로 */
      place(sq.B, b0, b1); place(sq.L, b0, t0); place(sq.R, b1, t1); place(sq.T, t0, t1); [b0, b1, t1, t0].forEach((p, i) => sq.p[i].position.copy(p));
      ar1.position.copy(t0); ar1.position.x += 0.1; ar1.scale.setScalar(0.4 + 0.6*k); }
    { const b0 = S(u2, 0), b1 = S(u2 + A, 0), t0 = S(u2, A), t1 = S(u2 + A, A);   /* 대각 부재가 있으면 모양 유지 (변형 무시할 만큼 작음) */
      place(tr.B, b0, b1); place(tr.L, b0, t0); place(tr.R, b1, t1); place(tr.T, t0, t1); place(tr.D, b0, t1); [b0, b1, t1, t0].forEach((p, i) => tr.p[i].position.copy(p));
      ar2.position.copy(t0); ar2.position.x += 0.1; ar2.scale.setScalar(0.4 + 0.6*k);
      /* 정역학: 대각 √2 P 인장, 위 · 오른쪽 P 압축, 왼쪽 · 아래 0 → 최대 √2 P 로 나눈 값 */
      paint(tr.D, k); paint(tr.T, k/Math.SQRT2); paint(tr.R, k/Math.SQRT2); paint(tr.L, 0); paint(tr.B, 0); }
    /* 사각형 칸은 축력으로 버티지 못하고 돌기만 함 → 부재 힘 0 */
    [sq.L, sq.R, sq.T, sq.B].forEach(g => paint(g, 0)); }
  pose(0);
  const mid = (g) => v => v.copy(g.position);
  const bar5 = [0, 0.15, 0.4, 0.7, 1].map(v => '#' + mix(v).getHexString()).join(',');
  const overlay = `<div class="ink-cbar"><b>부재 힘</b><span>0</span><i style="background:linear-gradient(to right,${bar5})"></i><span>큼</span></div>`;
  return { root, pose, overlay,
    callouts:[
      { name:'사각형 칸: 각도만 바뀌며 찌그러짐', at:v => v.copy(sq.B.position), side:'B' },
      { name:'대각 부재를 넣은 칸: 모양 유지', at:v => v.copy(tr.B.position), side:'B' },
      { name:'대각 부재: 당겨짐 (인장)', at:v => v.copy(tr.D.position).lerp(tr.T.position, 0.15), side:'T' },
      { name:'위 · 오른쪽 부재: 눌림 (압축)', at:v => v.copy(tr.T.position).lerp(tr.R.position, 0.5), side:'T' },
    ],
    legends:[ { obj:ar1, text:'옆 하중', color:'#3a4550', anchor:[0.2, 0, 0], dx:-22, dy:-20 }, { obj:ar2, text:'같은 옆 하중', color:'#3a4550', anchor:[0.2, 0, 0], dx:-36, dy:-20 } ] };
}

/* ============================================================
   프레임 시스템 · 카울 카드 그림 2장 (2026-11-30 확정)
   - 그림 1: 프레임(강관) 위 노즈 · 사이드 · 언더 카울. 하중을 받지 않는 껍데기라 떼었다 붙임 → 애니메이션
   - 그림 2: 옆에서 본 공기 흐름. 위 = 카울 없음(관에 부딪혀 흩어짐), 아래 = 카울 있음(노즈에서 위 · 아래로 갈라져 매끄럽게)
   치수는 FRAME_GEO 프레임을 덮는 값 (노즈 끝 x 2.47, 노즈 반경 35 mm 이상)
   ============================================================ */
/* 노즈 단면: x, 반폭 w, 아래 yb, 위 yt, 초타원 지수 n */
const NOSE_SEC = [[2.47, 0.035, 0.205, 0.275, 2.2], [2.445, 0.09, 0.15, 0.33, 2.8], [2.39, 0.15, 0.11, 0.40, 3.4], [2.29, 0.205, 0.08, 0.48, 4],
  [2.18, 0.24, 0.065, 0.55, 4.5], [1.95, 0.25, 0.055, 0.60, 4.5], [1.70, 0.255, 0.05, 0.64, 4.5], [1.42, 0.262, 0.05, 0.67, 4.5]];
function noseAt(x){ const S = NOSE_SEC; if(x >= S[0][0]) return S[0]; for(let i = 1; i < S.length; i++){ if(x >= S[i][0]){ const a = S[i], b = S[i-1], t = (x - a[0])/(b[0] - a[0]); return a.map((v, k) => v + (b[k] - v)*t); } } return S[S.length - 1]; }
/* 초타원 단면을 x 방향으로 이은 껍데기. 두께 6 mm (바깥 면 · 안쪽 면 · 뒤 테두리), 뒤(x 1.42)는 열려 속이 비어 보임 */
function noseGeo(T){ const NX = 140, NA = 96, TH = 0.006, pos = [], idx = [], RING = (NX + 1)*NA;
  for(const t0 of [0, TH]) for(let i = 0; i <= NX; i++){ const t = i/NX, x = 1.42 + (2.47 - 1.42)*(1 - Math.pow(1 - t, 1.3)); const [, w0, yb, yt, n] = noseAt(x), yc = (yb + yt)/2;
    const tip = i === NX, w = tip ? 0 : Math.max(0.001, w0 - t0), h = tip ? 0 : Math.max(0.001, (yt - yb)/2 - t0);
    for(let j = 0; j < NA; j++){ const a = j/NA*Math.PI*2, c = Math.cos(a), s = Math.sin(a), e = 2/n;
      pos.push(x + (tip ? (t0 ? -0.004 : 0.012) : 0), yc + h*Math.sign(s)*Math.pow(Math.abs(s), e), w*Math.sign(c)*Math.pow(Math.abs(c), e)); } }
  for(let i = 0; i < NX; i++) for(let j = 0; j < NA; j++){ const a = i*NA + j, b = i*NA + (j + 1)%NA, c = a + NA, d = b + NA;
    idx.push(a, c, b, b, c, d); idx.push(RING + a, RING + b, RING + c, RING + b, RING + d, RING + c); }   /* 안쪽 면은 감는 방향 반대 (법선이 안으로) */
  for(let j = 0; j < NA; j++){ const a = j, b = (j + 1)%NA; idx.push(a, b, RING + a, b, RING + b, RING + a); }   /* 뒤 테두리 */
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
/* 사이드 카울 (왼쪽): 메인 롤후프 x 0.69 → 프론트 롤후프 1.42. 프레임 옆면(아래 Mb → Fb, 위 Ms → Ft 부재)에서 3 cm 바깥을 따라
   바닥(y 0.05)부터 윗 옆 부재까지 덮고, 그 관 위를 넘어 콕핏 쪽으로 감쌈. 두께 6 mm */
function sideGeo(T, sg){ const NX = 40, NY = 22, pos = [], idx = [], N = FRAME_NODES, OFF = 0.03;
  const X0 = 0.69, lx = (A, B, x) => A + (B - A)*(x - 0.67)/0.75;
  const prof = (x, v, th) => { const yT = lx(N.Ms[1], N.Ft[1], x), zT = lx(N.Ms[2], N.Ft[2], x), zB = lx(N.Mb[2], N.Fb[2], x);   /* 윗 옆 부재 높이 · 옆 위치, 아래 부재 옆 위치 */
    if(v <= 0.8){ const k = v/0.8, y = 0.05 + (yT - 0.05)*k; return [y, zB + (zT - zB)*Math.min(1, (y - 0.07)/(yT - 0.07)) + OFF + th]; }   /* 옆면 */
    const a = (v - 0.8)/0.2*Math.PI*0.75, R = OFF + th;   /* 관을 중심으로 바깥 → 위 → 안쪽으로 135° 감쌈 */
    return [yT + R*Math.sin(a), zT + R*Math.cos(a)]; };
  const W = NY + 1, NN = (NX + 1)*W, q = (a, b, c, d, f) => f ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c);
  for(const th of [0, -0.006]) for(let i = 0; i <= NX; i++){ const x = X0 + (1.42 - X0)*i/NX; for(let j = 0; j <= NY; j++){ const [y, z] = prof(x, j/NY, th); pos.push(x, y, sg*z); } }
  const f = sg > 0;
  for(let i = 0; i < NX; i++) for(let j = 0; j < NY; j++){ const a = i*W + j, b = a + 1, c = a + W, d = c + 1; q(a, b, c, d, f); q(NN + a, NN + b, NN + c, NN + d, !f); }
  for(let i = 0; i < NX; i++){ [0, NY].forEach((j, k) => { const a = i*W + j, c = a + W; q(a, NN + a, c, NN + c, k ? f : !f); }); }   /* 아래 · 안쪽 테두리 */
  for(let j = 0; j < NY; j++){ [0, NX].forEach((i, k) => { const a = i*W + j, b = a + 1; q(a, b, NN + a, NN + b, k ? f : !f); }); }   /* 앞 · 뒤 테두리 */
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
/* 언더 카울: 윗면에서 본 바닥 판 (뒤 x −0.05 → 노즈 밑면이 바닥에 닿는 x 2.18, 앞에 턱을 만들지 않음), 두께 8 mm, 윗면 y = 0.045 */
function underGeo(T){ const hw = x => x <= 1.42 ? 0.33 : noseAt(x)[1]*0.92; const sh = new T.Shape(), xs = [];
  for(let k = 0; k <= 40; k++) xs.push(-0.05 + (2.18 + 0.05)*k/40);
  sh.moveTo(xs[0], -hw(xs[0])); xs.forEach(x => sh.lineTo(x, -hw(x))); xs.slice().reverse().forEach(x => sh.lineTo(x, hw(x))); sh.closePath();
  const g = new T.ExtrudeGeometry(sh, {depth:0.008, bevelEnabled:false, curveSegments:8}); g.rotateX(Math.PI/2); g.translate(0, 0.045, 0); return g; }   /* (x, y) → (x, ·, z=y) : rotateX(+90°) 가 y → z */

function BODY_BUILD(kit){
  const { T, scene, M, part, ghost } = kit;
  const root = new T.Group(); scene.add(root);
  const F = FRAME_GEO(T);
  /* 프레임: 스페이스 프레임 그림과 같은 강관 (카울과 구분되게 실선) */
  root.add(part(F.weld('frame_all', F.tubes, ['M', 'F']), M.steel, {edges:0}));   /* 용접한 한 덩어리 */
  GHOST_ARMS(kit, root);
  /* 바퀴 (고스트) */
  [[1.61, 0.60, 0.24], [1.61, -0.60, 0.24], [0.0, 0.57, 0.22], [0.0, -0.57, 0.22]].forEach(([x, z, w]) => { const g = ghost(new T.CylinderGeometry(0.262, 0.262, w, 40, 1).rotateX(Math.PI/2), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.22; g.position.set(x, 0.262, z); root.add(g); });
  /* 카울 세 장: 같은 계열 색, 판마다 명도만 다름 */
  const cN = kit.toon(0x6f86c2, {side:T.DoubleSide}), cS = kit.toon(0x93a6d6, {side:T.DoubleSide}), cU = kit.toon(0x56679a, {side:T.DoubleSide});
  const nose = new T.Group(); nose.add(part(noseGeo(T), cN, {edges:0})); root.add(nose);
  const sideL = new T.Group(), sideR = new T.Group(); sideL.add(part(sideGeo(T, 1), cS, {edges:0})); sideR.add(part(sideGeo(T, -1), cS, {edges:0})); root.add(sideL, sideR);
  const under = new T.Group(); under.add(part(underGeo(T), cU, {edges:35})); root.add(under);
  /* 떼었다 붙이기: 머묾 → 떨어짐 → 머묾 → 붙음 (한 주기 u 0 → 1) */
  const ease = t => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2;
  function pose(u){ const e = u < 0.18 ? 0 : u < 0.45 ? ease((u - 0.18)/0.27) : u < 0.68 ? 1 : u < 0.95 ? 1 - ease((u - 0.68)/0.27) : 0;
    nose.position.set(0.55*e, 0, 0); sideL.position.set(0, 0, 0.42*e); sideR.position.set(0, 0, -0.42*e); under.position.set(0, -0.28*e, 0); }   /* 노즈 = 앞(+x), 사이드 = 옆(±z), 언더 = 아래(−y) 로만 */
  pose(0);
  const at = (g, x, y, z) => v => v.set(x, y, z).add(g.position);
  return { root, pose,
    callouts:[
      { name:'노즈 카울', at:at(nose, 2.30, 0.47, 0.10), side:'T' },
      { name:'사이드 카울', at:at(sideL, 1.05, 0.25, 0.28), side:'B' },
      { name:'언더 카울 (바닥 판)', at:at(under, 2.05, 0.045, 0.16), side:'B' },
    ] };
}

/* 그림 2: 옆에서 본 흐름 두 줄. 위 줄(높이 +1.15) = 카울 없음, 아래 줄 = 카울 있음. 앞 = 화면 왼쪽, 공기는 왼쪽 → 오른쪽 */
function FLOW_BUILD(kit){
  const { T, scene, M, part, ghost, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const F = FRAME_GEO(T), DY = 1.24, ZF = 0.75;   /* 흐름 선 · 알갱이는 차보다 카메라 쪽(z 0.75)에 */
  const top = new T.Group(); top.position.y = DY; root.add(top);
  /* 위 줄: 프레임 (얇은 관) */
  top.add(part(F.weld('frame_all', F.tubes, ['M', 'F']), M.steel, {edges:0}));   /* 용접한 한 덩어리 */
  /* 아래 줄: 카울 */
  const bot = new T.Group(); root.add(bot);
  const cN = kit.toon(0x6f86c2, {side:T.DoubleSide}), cS = kit.toon(0x93a6d6, {side:T.DoubleSide}), cU = kit.toon(0x56679a, {side:T.DoubleSide});
  bot.add(part(noseGeo(T), cN, {edges:0}), part(sideGeo(T, 1), cS, {edges:0}), part(sideGeo(T, -1), cS, {edges:0}), part(underGeo(T), cU, {edges:35}));
  GHOST_ARMS(kit, top); GHOST_ARMS(kit, bot);
  /* 아래 줄에도 같은 프레임 (카울 안쪽 뼈대) */
  bot.add(part(F.weld('frame_all', F.tubes, ['M', 'F']), M.steel, {edges:0}));
  /* 바퀴 · 땅 (두 줄 모두, 위치만) */
  [top, bot].forEach(g => { [[1.61, 0.24], [0.0, 0.22]].forEach(([x, w]) => { const c = ghost(new T.CylinderGeometry(0.262, 0.262, w, 40, 1).rotateX(Math.PI/2), 20); c.children[1].material = kit.ghostLine.clone(); c.children[1].material.opacity = 0.3; c.position.set(x, 0.262, 0.6); g.add(c); });
    const gr = new T.Mesh(new T.BoxGeometry(3.6, 0.006, 0.01), new T.MeshBasicMaterial({color:0xb8bfca})); gr.position.set(1.15, -0.003, ZF); g.add(gr); });
  /* 흐름 선: 몸체 윗선 Tt(x) · 아랫선 Bt(x) (가운데 단면) */
  const X0 = 3.05, XE = -0.35, Tt = x => x > 2.47 ? 0.24 : x >= 1.42 ? noseAt(x)[3] : 0.67, Bt = x => x > 2.47 ? 0.24 : x >= 1.42 ? Math.max(0.045, noseAt(x)[2]) : 0.045;
  const tipC = 0.24;
  const paths = { top:[], bot:[] };
  /* 카울 있음: 노즈 끝 높이보다 위에서 온 선은 윗선을 타고 넘고(콕핏 앞 x 1.25 에서 끝), 아래에서 온 선은 바닥과 땅 사이로 좁혀져 뒤까지 */
  [0.33, 0.45, 0.60, 0.78].forEach(y0 => { const ps = []; for(let x = X0; x >= 1.25; x -= 0.025){ const k = Math.exp(-(y0 - tipC)/0.5), lift = (Tt(x) - Tt(X0))*k, y = Math.max(y0 + lift, Tt(x) + (y0 - tipC)*0.55);
      ps.push(new T.Vector3(x, y, ZF)); } paths.bot.push({ps, sp:0.9}); });
  [0.17, 0.10].forEach(y0 => { const ps = []; for(let x = X0; x >= XE; x -= 0.025){ const y = y0*Math.min(1, Bt(x)/tipC)*(x < 2.47 ? 0.85 : 1); ps.push(new T.Vector3(x, Math.min(y, Bt(x) - 0.012), ZF)); } paths.bot.push({ps, sp:1.25}); });
  /* 카울 없음: 같은 높이에서 와서 벌크헤드(x 2.18) 부근에서 관에 부딪혀 흩어짐 (갈수록 크게 흔들리고 느려짐) */
  let seed = 7; const rnd = () => (seed = (seed*16807) % 2147483647)/2147483647;
  [0.17, 0.33, 0.45, 0.60, 0.10, 0.78].forEach((y0, n) => { const ps = [], ph = rnd()*6, f1 = 9 + rnd()*5, f2 = 17 + rnd()*7;
    for(let x = X0; x >= 0.2; x -= 0.02){ const d = Math.max(0, 2.22 - x), a = Math.min(0.11, d*0.16); ps.push(new T.Vector3(x, y0 + a*(Math.sin(f1*x + ph) + 0.5*Math.sin(f2*x + 2*ph)), ZF)); }
    paths.top.push({ps, sp:0.65, slow:true}); });
  const lineM = new T.LineBasicMaterial({color:0x2f7de1, transparent:true, opacity:0.55});
  const dotG = new T.SphereGeometry(0.016, 10, 8), dotM = new T.MeshBasicMaterial({color:0x1d5fb8});
  const flows = [];
  [['top', top], ['bot', bot]].forEach(([k, g]) => paths[k].forEach(p => { const geo = new T.BufferGeometry().setFromPoints(p.ps); g.add(new T.Line(geo, lineM));
    const cum = [0]; for(let i = 1; i < p.ps.length; i++) cum.push(cum[i-1] + p.ps[i].distanceTo(p.ps[i-1])); const L = cum[cum.length - 1];
    const dots = []; for(let j = 0; j < 5; j++){ const m = new T.Mesh(dotG, dotM); g.add(m); dots.push(m); } flows.push({p, cum, L, dots}); }));
  const along = (f, s) => { const d = s*f.L, c = f.cum; let i = 1; while(i < c.length - 1 && c[i] < d) i++; const t = (d - c[i-1])/((c[i] - c[i-1]) || 1); return f.p.ps[i-1].clone().lerp(f.p.ps[i], t); };
  function pose(u){ flows.forEach((f, n) => f.dots.forEach((m, j) => { let s = ((u*f.p.sp*2 + j/5 + n*0.13) % 1); if(f.p.slow) s = Math.pow(s, 1.35);   /* 흩어지는 쪽은 뒤로 갈수록 느려짐 */
      m.position.copy(along(f, s)); })); }
  pose(0);
  return { root, pose,
    legends:[
      { obj:top, text:'카울 없음: 공기가 관에 부딪혀 흩어짐', color:'#3a4550', anchor:[3.02, 0.93, ZF], dx:0, dy:0 },
      { obj:bot, text:'카울 있음: 노즈에서 위 · 아래로 갈라져 매끄럽게', color:'#3a4550', anchor:[3.02, 0.93, ZF], dx:0, dy:0 },
    ] };
}

/* ============================================================
   프레임 시스템 · 모노코크 카드 그림 2장 (2026-12-01 확정)
   - 그림 1: 탄소 샌드위치 풀 모노코크(뒤 벌크헤드 x −0.12 → 앞 벌크헤드 2.18, 앞 · 뒤 막힘, 앞부분은 노즈 카울 모양) + 강관 롤후프 둘 · 메인 롤후프 지지대(뒤에서 받침)
             + 서스 체결 금속 인서트. 콕핏 가장자리는 외피로 감싼 마감, 옆면만 계단식으로 깎아 외피 · 벌집 코어(속 빈 정육각 칸) · 내피를 보임
   - 그림 2: 같은 외피 두 장을 바로 붙인 판 vs 사이에 허니콤 코어를 끼운 판, 같은 가운데 하중 (움직임 = 원리 → 애니메이션)
   ============================================================ */
/* 풀 모노코크 통 단면: x, 반폭 w, 아래 yb, 위 yt, 초타원 지수 n (뒤는 각지게 8, 앞은 노즈와 같은 4.6).
   뒤 벌크헤드 x −0.12 → 메인 롤후프 0.67 → 프론트 롤후프 1.42 (롤후프가 통 안에 들고 내피 위가 롤후프 꼭대기에 닿음) → 앞 벌크헤드 2.18. 앞부분은 노즈 카울과 같은 모양을 벌크헤드에서 자른 것 */
/* 메인 롤후프 뒤: 스페이스 프레임 뒤 칸(Zb · Zt · Rb · Rt · Qb · Mb 노드, 관 바깥면까지)이 내피 안에 들어가는 크기 */
const MONO_SEC = [[-0.12, 0.25, 0.02, 0.39, 8], [0.13, 0.30, 0.02, 0.41, 8], [0.30, 0.375, 0.02, 0.42, 8], [0.67, 0.395, 0.02, 0.43, 7], [1.05, 0.33, 0.04, 0.55, 5],
  [1.42, 0.262, 0.05, 0.675, 4.6], [1.70, 0.255, 0.05, 0.63, 4.6], [1.95, 0.25, 0.055, 0.575, 4.6], [2.18, 0.24, 0.065, 0.52, 4.6]];
const MONO_X0 = -0.12, MONO_X1 = 2.18;
const MONO_L = [0.005, 0.03, 0.035];   /* 외피 바깥 → 외피 안 · 코어 안 · 내피 안 (보이도록 과장, 전체 35 mm) */
function monoAt(x){ const S = MONO_SEC; if(x <= S[0][0]) return S[0]; for(let i = 1; i < S.length; i++){ if(x <= S[i][0]){ const a = S[i-1], b = S[i], t = (x - a[0])/(b[0] - a[0]); return a.map((v, k) => v + (b[k] - v)*t); } } return S[S.length - 1]; }
/* 안쪽으로 off 들어간 면 위 (x, y) 의 옆 위치 z (왼쪽) · (x, z) 의 윗면 높이 y */
function monoZ(x, y, off){ off = off || 0; const [, w, yb, yt, n] = monoAt(x), h = (yt - yb)/2 - off, q = Math.min(1, Math.abs((y - (yb + yt)/2)/h)); return (w - off)*Math.pow(1 - Math.pow(q, n), 1/n); }
function monoTop(x, z){ const [, w, yb, yt, n] = monoAt(x), q = Math.min(1, Math.abs(z/w)); return (yb + yt)/2 + (yt - yb)/2*Math.pow(1 - Math.pow(q, n), 1/n); }
/* 콕핏 구멍: x 0.69 → 1.41, 이 높이 위를 잘라 냄 (앞으로 갈수록 올라가 프론트 롤후프 꼭대기에서 닫힘) */
const MONO_CK = [0.67, 1.40];   /* 콕핏 구멍 뒤 · 앞 끝. 앞 끝 = 프론트 롤후프 관 뒷면(1.407) 바로 뒤 */
const monoCut = x => { const t = Math.min(1, Math.max(0, (x - 0.69)/0.71)); return 0.40 + 0.08*t*t; };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a)/(b - a))); return t*t*(3 - 2*t); };
/* 단면 x 에서 콕핏 구멍이 벌어진 각(윗면 가운데에서 잰 반각). 앞 · 뒤 끝 0.05 m 에서 0 으로 둥글게 */
function monoGap(x, off){ const [, w, yb, yt, n] = monoAt(x), yc = (yb + yt)/2, h = (yt - yb)/2 - off;
  const env = smooth(MONO_CK[0], MONO_CK[0] + 0.05, x)*(1 - smooth(MONO_CK[1] - 0.04, MONO_CK[1], x)); if(env <= 0) return 0;
  const yc2 = yt - (yt - monoCut(x))*env, r = Math.min(1, Math.max(0, (yc2 - off - yc)/h)); return Math.acos(Math.pow(r, n/2)); }
/* 옆면 계단식 절개 (왼쪽): 큰 타원 = 외피를 벗김, 작은 타원 = 코어까지 벗겨 내피가 보임 */
const MONO_WS = 1;   /* 절개하는 옆면 (기본 시점에서 보이는 쪽) */
const MONO_WIN = { x:1.06, y:0.25, ax:0.29, ay:0.14, bx:0.16, by:0.075 };
const winE = (x, y, ax, ay) => Math.pow((x - MONO_WIN.x)/ax, 2) + Math.pow((y - MONO_WIN.y)/ay, 2);
function monoGeo(T){ const NX = 300, NA = 200, [L0, L1, L2] = MONO_L;
  const xs = []; for(let i = 0; i <= NX; i++) xs.push(MONO_X0 + (MONO_X1 - MONO_X0)*i/NX);
  const gap = xs.map(x => monoGap(x, 0));
  /* 고리 i 의 j 번째 점: 윗면 가운데에서 잰 각 θ = gap → 2π − gap (구멍 가장자리가 j = 0 · NA 선에 정확히 놓임) */
  /* 양 끝 고리의 안쪽 겹(off > 0)은 벽 두께만큼 안으로 들여서, 벌크헤드가 두께 있는 벽으로 막히게 함 */
  const P = (i, j, off) => { const x = xs[i] + (i === 0 ? off : i === NX ? -off : 0), [, w0, yb, yt, n] = monoAt(xs[i]), yc = (yb + yt)/2, th = gap[i] + (2*Math.PI - 2*gap[i])*j/NA, a = Math.PI/2 + th, c = Math.cos(a), s = Math.sin(a), e = 2/n;
    return [x, yc + ((yt - yb)/2 - off)*Math.sign(s)*Math.pow(Math.abs(s), e), (w0 - off)*Math.sign(c)*Math.pow(Math.abs(c), e)]; };
  const cen = (i, j) => { const A = P(i, j, 0), B = P(i + 1, j + 1, 0); return [(A[0] + B[0])/2, (A[1] + B[1])/2, (A[2] + B[2])/2]; };
  const O = [];   /* O = 외피가 있음 (옆면 절개창 아님) */
  for(let i = 0; i < NX; i++){ O.push([]); for(let j = 0; j < NA; j++){ const [x, y, z] = cen(i, j); O[i].push(!(MONO_WS*z > 0.05 && winE(x, y, MONO_WIN.ax, MONO_WIN.ay) < 1)); } }   /* (벌집 코어 위치 참고용) */
  const B = { carbon:[], inner:[], back:[] };   /* back = 내피 안쪽 면 · 안쪽 판 (외곽선 없이: 외곽선이 바깥 판을 뚫고 비치지 않게) */
  const quad = (o, a, b, c, d) => o.push(...a, ...b, ...c, ...a, ...c, ...d);
  const band = (pa, pb, o0, o1, tgt) => quad(tgt, pa(o0), pb(o0), pb(o1), pa(o1));
  for(let i = 0; i < NX; i++) for(let j = 0; j < NA; j++){
    quad(B.back, P(i, j + 1, L2), P(i + 1, j + 1, L2), P(i + 1, j, L2), P(i, j, L2));                               /* 내피 안쪽 면 */
    const cs = [P(i, j, 0), P(i + 1, j, 0), P(i + 1, j + 1, 0), P(i, j + 1, 0)], inW = c => MONO_WS*c[2] > 0.05 && winE(c[0], c[1], MONO_WIN.ax, MONO_WIN.ay) < 1, nIn = cs.filter(inW).length;
    if(nIn === 0) quad(B.carbon, ...cs);                                                                           /* 외피 */
    else if(nIn === 4) quad(B.inner, P(i, j, L1), P(i + 1, j, L1), P(i + 1, j + 1, L1), P(i, j + 1, L1));          /* 절개창: 내피 바깥 면 (벌집 칸 바닥) */
    else { const S = 8, q0 = [P(i, j, L1), P(i + 1, j, L1), P(i + 1, j + 1, L1), P(i, j + 1, L1)];                    /* 경계 칸: 잘게 나눠 안 · 밖 */
      const bl = (Q, u, v) => [0, 1, 2].map(k => (1 - u)*(1 - v)*Q[0][k] + u*(1 - v)*Q[1][k] + u*v*Q[2][k] + (1 - u)*v*Q[3][k]);
      for(let a = 0; a < S; a++) for(let b = 0; b < S; b++){ const u0 = a/S, u1 = (a + 1)/S, v0 = b/S, v1 = (b + 1)/S, m = bl(cs, (u0 + u1)/2, (v0 + v1)/2), Q = inW(m) ? q0 : cs;
        quad(inW(m) ? B.inner : B.carbon, bl(Q, u0, v0), bl(Q, u1, v0), bl(Q, u1, v1), bl(Q, u0, v1)); } } }
  /* 절개창 가장자리 = 외피 두께 띠, 타원을 그대로 따라감 */
  { const W = MONO_WIN, n = 240, pt = (t, o) => { const x = W.x + W.ax*Math.cos(t), y = W.y + W.ay*Math.sin(t); return [x, y, MONO_WS*monoZ(x, y, o)]; };
    for(let k = 0; k < n; k++){ const t0 = k/n*2*Math.PI, t1 = (k + 1)/n*2*Math.PI; band(o => pt(t0, o), o => pt(t1, o), 0, L0, B.carbon); } }
  /* 콕핏 가장자리 = 외피로 감싼 마감 (j = 0 · NA 선을 따라 0 → L2 한 장, 매끄러운 곡선) */
  for(let i = 0; i < NX; i++){ if(!gap[i] && !gap[i + 1]) continue; [0, NA].forEach(j => band(o => P(i, j, o), o => P(i + 1, j, o), 0, L2, B.carbon)); }
  /* 앞 · 뒤 벌크헤드: 바깥 판(x 끝)과 안쪽 판(벽 두께만큼 안) 두 장 = 두께 있는 벽 */
  [[0, -1], [NX, 1]].forEach(([i, sg]) => { const [, , yb, yt] = monoAt(xs[i]);
    [[0, sg], [L2, -sg]].forEach(([off, f]) => { const c = [xs[i] - sg*off, (yb + yt)/2, 0];
      const tg = off ? B.back : B.carbon; for(let j = 0; j < NA; j++){ const A = P(i, j, off), Bp = P(i, j + 1, off); if(f > 0) tg.push(...c, ...A, ...Bp); else tg.push(...c, ...Bp, ...A); } }); });
  /* 벌집 코어: 같은 크기 정육각형이 모서리를 나눠 갖는 벽만 (속은 빔). 절개창 두 타원 사이에만, 벽 높이 = 외피 안 → 코어 안 */
  const R = 0.026, H3 = Math.sqrt(3), wall = [], top = [], seen = new Set(), key = (x, y) => Math.round(x*2e4) + ',' + Math.round(y*2e4);
  const W = MONO_WIN;
  for(let r = -8; r <= 8; r++) for(let q = -12; q <= 12; q++){ const cx = W.x + q*H3*R + (r & 1 ? H3*R/2 : 0), cy = W.y + r*1.5*R;
    const v = []; for(let k = 0; k < 6; k++){ const t = Math.PI/6 + k*Math.PI/3; v.push([cx + R*Math.cos(t), cy + R*Math.sin(t)]); }
    for(let k = 0; k < 6; k++){ const p1 = v[k], p2 = v[(k + 1)%6], mx = (p1[0] + p2[0])/2, my = (p1[1] + p2[1])/2, id = key(mx, my);
      if(seen.has(id)) continue; seen.add(id);
      if(winE(mx, my, W.ax, W.ay) > 0.97 || winE(mx, my, W.bx, W.by) < 1) continue;
      const zz = (p, o) => MONO_WS*monoZ(p[0], p[1], o), a0 = [p1[0], p1[1], zz(p1, L0)], b0 = [p2[0], p2[1], zz(p2, L0)], a1 = [p1[0], p1[1], zz(p1, L1)], b1 = [p2[0], p2[1], zz(p2, L1)];
      quad(wall, a0, b0, b1, a1); top.push(...a0, ...b0, ...a1, ...b1); } }
  const mk = arr => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(arr, 3)); g.computeVertexNormals(); return g; };
  const tl = new T.BufferGeometry(); tl.setAttribute('position', new T.Float32BufferAttribute(top, 3));
  return { carbon:mk(B.carbon), back:mk(B.back), inner:mk(B.inner), wall:mk(wall), wallLine:tl }; }

function MONO_BUILD(kit){
  const { T, scene, M, part, ghost, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const F = FRAME_GEO(T);
  const carbon = kit.toon(0x4b525e, {side:T.DoubleSide}), innerM = kit.toon(0x6b7380, {side:T.DoubleSide}), coreM = kit.toon(0xe2c97f, {side:T.DoubleSide});
  const G = monoGeo(T);
  root.add(part(G.carbon, carbon, {edges:0}), part(G.back, carbon, {edges:0, outline:false}), part(G.inner, innerM, {edges:0}), part(G.wall, coreM, {edges:0, outline:false}));
  root.add(new T.LineSegments(G.wallLine, new T.LineBasicMaterial({color:0x7d6228})));
  /* 강관: 프론트 롤후프 · 메인 롤후프 · 메인 롤후프 지지대 (뒤에서 받침) */
  /* 지지대 연결점: 통 윗면에 금속 판(인서트 위) + 두 귀(클레비스) + 볼트, 지지대 끝은 그 사이에 */
  const braceEnds = [], braces = [];
  /* 클레비스 = 판 + 두 귀를 한 덩어리로 (합집합으로 구움). 지역 좌표: 판 밑면 가운데 = 원점 */
  const clevis = () => bakeGeo(T, 'mono_clevis', () => ({ add:[new T.BoxGeometry(0.09, 0.008, 0.06).translate(0, 0.004, 0)].concat([-1, 1].map(e => new T.BoxGeometry(0.035, 0.04, 0.006).translate(0, 0.0275, e*0.016))) }));
  [1, -1].forEach(sg => { const xb = 0.10, zb = 0.15, yb = monoTop(xb, zb), top = F.P(0.67, 0.99, sg*0.155), foot = F.P(xb, yb + 0.035, sg*zb);
    braces.push([top, foot, 0.0105]);
    const cl = part(clevis(), M.alloy, {edges:30}); cl.position.set(xb, yb, sg*zb); root.add(cl);
    const pin = part(new T.CylinderGeometry(0.007, 0.007, 0.05, 12).rotateX(Math.PI/2), M.dark, {edges:0}); pin.position.set(xb, yb + 0.035, sg*zb); root.add(pin);
    if(sg === MONO_WS) braceEnds.push(foot, top); });
  root.add(part(F.weld('mono_steel', braces, ['M', 'F'], 12), M.steel, {edges:0}));   /* 두 롤후프 + 메인 롤후프 지지대 = 용접한 한 덩어리 */
  /* 바퀴 (고스트) */
  [[1.61, 0.60, 0.24], [1.61, -0.60, 0.24], [0.0, 0.57, 0.22], [0.0, -0.57, 0.22]].forEach(([x, z, w]) => { const g = ghost(new T.CylinderGeometry(0.262, 0.262, w, 40, 1).rotateX(Math.PI/2), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.22; g.position.set(x, 0.262, z); root.add(g); });
  /* A암 (고스트, 앞 · 뒤) + 통 겉면의 금속 인서트 (안쪽 끝 = 통 겉면) */
  const ins = [];
  [1, -1].forEach(sg => ARM_PTS().forEach(([a, b]) => { const z = monoZ(a[0], a[1]), A = new T.Vector3(a[0], a[1], sg*z), Bv = new T.Vector3(b[0], b[1], sg*b[2]);
    const g = ghost(cylBetween(A, Bv, 0.009, 10), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.45; root.add(g);
    const d = part(new T.CylinderGeometry(0.03, 0.03, 0.012, 20).rotateX(Math.PI/2), M.alloy, {edges:30}); d.position.set(a[0], a[1], sg*(z + 0.005)); root.add(d); if(sg === MONO_WS) ins.push(d); }));
  const W = MONO_WIN, [L0, L1] = MONO_L;
  return { root,
    callouts:[
      { name:'모노코크 (탄소 샌드위치)', at:v => v.set(1.85, 0.40, MONO_WS*monoZ(1.85, 0.40)), side:'T' },
      { name:'메인 롤후프 · 지지대 (강관)', at:v => v.copy(braceEnds[0]).lerp(braceEnds[1], 0.5), side:'T' },
      { name:'내피', at:v => v.set(W.x, W.y, MONO_WS*monoZ(W.x, W.y, L1)), side:'T' },
      { name:'외피', at:v => v.set(W.x - W.ax - 0.06, W.y - 0.04, MONO_WS*monoZ(W.x - W.ax - 0.06, W.y - 0.04)), side:'B' },
      { name:'허니콤 코어', at:v => { const x = W.x + (W.ax + W.bx)/2, y = W.y - 0.02; return v.set(x, y, MONO_WS*(monoZ(x, y, L0) - 0.004)); }, side:'B' },
      { name:'금속 인서트 (서스 체결)', at:v => v.copy(ins[3].position), side:'B' },
    ] };
}

/* 그림 2: 옆에서 본 두 판, 같은 가운데 하중. 왼쪽 = 외피 두 장을 바로 붙인 판, 오른쪽 = 같은 외피 사이에 허니콤 코어.
   그린 치수(외피 0.03, 코어 0.15)로 계산: 굽힘 강성비 I_s / I_l = ((0.21³ − 0.15³)/12) / (0.06³/12) ≈ 27 → 처짐은 1/27,
   외피 힘(응력) 비 ≈ (0.105/I_s) / (0.03/I_l) ≈ 0.13 (코어 강성은 무시) */
function SAND_BUILD(kit){
  const { T, scene, M, part } = kit;
  const root = new T.Group(); scene.add(root);
  const S = (u, v) => new T.Vector3(-u, v, 0);
  const LEN = 1.3, tS = 0.03, tC = 0.15, u1 = 0, u2 = 1.75, D0 = 0.13;
  const Il = Math.pow(2*tS, 3)/12, Is = (Math.pow(2*tS + tC, 3) - Math.pow(tC, 3))/12;
  const jet = v => { const x = 0.12 + 0.88*Math.min(1, Math.max(0, v)), f = a => Math.min(1, Math.max(0, 1.5 - Math.abs(4*x - a)));
    const c = new T.Color(f(3), f(2), f(1)), h = {}; c.getHSL(h); return c.setHSL(h.h, 0.42, 0.68); };
  const CARB = new T.Color(0x5d6470), mix = v => CARB.clone().lerp(jet(v), Math.min(1, Math.max(0, v/0.15)));   /* 힘 0 = 탄소 외피 회색 */
  const shape = xi => { const t = xi <= 0.5 ? xi : 1 - xi; return 3*t - 4*t*t*t; };   /* 가운데 하중 단순 지지 처짐 (가운데 = 1) */
  const mom = xi => (xi <= 0.5 ? xi : 1 - xi)*2;                                       /* 굽힘 모멘트 (가운데 = 1) */
  /* 층 하나: 앞면만 보이는 얇은 판 (x 60칸 × 두께 4칸), 꼭짓점 색 = 외피 힘 */
  const layers = [];
  function layer(u0, y0, y1, mat, colorFn){ const nx = 60, ny = 4, g = new T.BoxGeometry(LEN, y1 - y0, 0.3, nx, ny, 1); g.translate(0, (y0 + y1)/2, 0);
    const base = g.attributes.position.array.slice(); if(colorFn) g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(base.length), 3));
    const m = part(g, mat, {edges:0}); m.position.copy(S(u0 + LEN/2, 0)); root.add(m); layers.push({g, base, colorFn}); return m; }
  const lamM = kit.toon(0xffffff, {vertexColors:true}), skM = kit.toon(0xffffff, {vertexColors:true}), coreM = kit.toon(0xe9d59c);
  const yc = 0.5;
  /* 왼쪽: 외피 두 장 (가운데 y 0.5) */
  const lamSig = (xi, y) => mom(xi)*Math.abs(y - yc)/Il, sigMax = (2*tS/2)/Il;
  const swSig = (xi, y) => mom(xi)*Math.abs(y - yc)/Is;
  const lam = [layer(u1, yc - tS, yc, lamM, lamSig), layer(u1, yc, yc + tS, lamM, lamSig)];
  const sw = [layer(u2, yc - tC/2 - tS, yc - tC/2, skM, swSig), layer(u2, yc - tC/2, yc + tC/2, coreM, null), layer(u2, yc + tC/2, yc + tC/2 + tS, skM, swSig)];
  /* 코어 벽 (옆에서 보면 세로 선) */
  const wallN = 26, wallG = new T.BufferGeometry(), wallP = new Float32Array(wallN*6); wallG.setAttribute('position', new T.BufferAttribute(wallP, 3));
  const walls = new T.LineSegments(wallG, new T.LineBasicMaterial({color:0xa88f4f})); root.add(walls);
  /* 받침 (세모) · 하중 화살표 */
  const sup = u => { const c = part(new T.ConeGeometry(0.05, 0.08, 3), M.dark, {edges:30}); c.position.copy(S(u, 0)); root.add(c); return c; };
  const arrow = () => { const g = new T.Group(), mt = new T.MeshBasicMaterial({color:0x3a4550}); const sh = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.26, 12), mt); sh.position.y = 0.2; g.add(sh);
    const c = new T.Mesh(new T.ConeGeometry(0.04, 0.09, 16), mt); c.rotation.z = Math.PI; c.position.y = 0.045; g.add(c); root.add(g); return g; };
  const sups = [[u1, yc - tS], [u1 + LEN, yc - tS], [u2, yc - tC/2 - tS], [u2 + LEN, yc - tC/2 - tS]].map(([u, y]) => { const c = sup(u); c.position.y = y - 0.04; return c; });
  const ar1 = arrow(), ar2 = arrow();
  function pose(u){ const k = 0.5 - 0.5*Math.cos(2*Math.PI*u), dL = D0*k, dS = D0*k*Il/Is;
    layers.forEach((L, n) => { const p = L.g.attributes.position.array, isLam = n < 2, d = isLam ? dL : dS;
      for(let i = 0; i < p.length; i += 3){ const xi = (L.base[i] + LEN/2)/LEN; p[i + 1] = L.base[i + 1] - d*shape(xi); }
      L.g.attributes.position.needsUpdate = true; L.g.computeVertexNormals();
      if(L.colorFn){ const c = L.g.attributes.color.array; for(let i = 0; i < p.length; i += 3){ const xi = (L.base[i] + LEN/2)/LEN, col = mix(k*L.colorFn(xi, L.base[i + 1])/sigMax); c[i] = col.r; c[i + 1] = col.g; c[i + 2] = col.b; } L.g.attributes.color.needsUpdate = true; } });
    for(let w = 0; w < wallN; w++){ const xi = (w + 0.5)/wallN, x = S(u2 + xi*LEN, 0).x, dy = -dS*shape(xi); wallP.set([x, yc - tC/2 + dy, 0.151, x, yc + tC/2 + dy, 0.151], w*6); }
    wallG.attributes.position.needsUpdate = true;
    const s = 0.5 + 0.5*k; ar1.position.copy(S(u1 + LEN/2, yc + tS - dL)); ar1.scale.setScalar(s); ar2.position.copy(S(u2 + LEN/2, yc + tC/2 + tS - dS)); ar2.scale.setScalar(s); }
  pose(0);
  const bar5 = [0, 0.15, 0.4, 0.7, 1].map(v => '#' + mix(v).getHexString()).join(',');
  const overlay = `<div class="ink-cbar"><b>외피 힘</b><span>0</span><i style="background:linear-gradient(to right,${bar5})"></i><span>큼</span></div>`;
  return { root, pose, overlay,
    callouts:[
      { name:'외피 두 장을 바로 붙인 판', at:v => v.copy(S(u1 + LEN*0.82, yc - tS - 0.05)), side:'B' },
      { name:'같은 외피 사이에 허니콤 코어', at:v => v.copy(S(u2 + LEN*0.3, yc - tC/2 - tS)), side:'B' },
      { name:'허니콤 코어', at:v => v.copy(S(u2 + LEN*0.8, yc)), side:'T' },
    ],
    legends:[ { obj:ar1, text:'같은 하중', color:'#3a4550', anchor:[0, 0.3, 0], dx:12, dy:0 }, { obj:ar2, text:'같은 하중', color:'#3a4550', anchor:[0, 0.3, 0], dx:12, dy:0 },
      { obj:lam[1], text:'위 면: 줄어듦', color:'#c0392b', anchor:[0.60, 0.66, 0], dx:0, dy:0 }, { obj:lam[0], text:'아래 면: 늘어남', color:'#2f6fd0', anchor:[0.60, 0.30, 0], dx:0, dy:0 } ] };
}

/* 그림 2 (A안): 스페이스 프레임 그림 2와 같은 옆 하중. 왼쪽 = 대각 부재 칸 (힘이 관을 따라 선으로), 오른쪽 = 모노코크 벌집 판 정면 (힘이 판 전체에 면으로).
   판 정면 오른쪽 아래 모서리는 외피를 벗겨 벌집(속 빈 정육각 칸)이 보이고, 판 오른쪽에 같은 판의 단면(외피 · 코어 · 내피).
   색: 칸 = 부재 힘 (정역학, 그림 2 스페이스 프레임과 같음), 판 = 전단으로 판 전체가 고르게 받는다는 것만 보이는 정성 색 (한 색) */
function PANEL_BUILD(kit){
  const { T, scene, M, part, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const S = (u, v, z) => new T.Vector3(-u, v, z || 0);
  const r = 0.028, A = 1.0, u1 = 0, u2 = 1.7;
  const jet = v => { const x = 0.12 + 0.88*Math.min(1, Math.max(0, v)), f = a => Math.min(1, Math.max(0, 1.5 - Math.abs(4*x - a)));
    const c = new T.Color(f(3), f(2), f(1)), h = {}; c.getHSL(h); return c.setHSL(h.h, 0.42, 0.68); };
  const STEEL = M.steel.color.clone(), CARB = new T.Color(0x5d6470);
  const mixS = v => STEEL.clone().lerp(jet(v), Math.min(1, Math.max(0, v/0.15))), mixC = v => CARB.clone().lerp(jet(v), Math.min(1, Math.max(0, v/0.15)));
  function ground(u0){ const g = new T.Group(); g.add(part(new T.BoxGeometry(A + 0.5, 0.05, 0.12).translate(0, -0.025 - r, 0), M.dark, {edges:30}));
    for(let k = 0; k < 12; k++) g.add(part(cylBetween(S(-0.7 + k*0.13, -r - 0.05), S(-0.78 + k*0.13, -r - 0.15), 0.008, 8), M.dark, {edges:0}));
    g.position.copy(S(u0 + A/2, 0)); root.add(g); }
  ground(u1); ground(u2);
  /* 왼쪽: 대각 부재 칸 */
  const bar = (a, b) => { const m = kit.toon(0xffffff), g = part(cylBetween(a, b, r, 20), m, {edges:0}); root.add(g); g.userData.mat = m; return g; };
  const b0 = S(u1, 0), b1 = S(u1 + A, 0), t0 = S(u1, A), t1 = S(u1 + A, A);
  const tr = { B:bar(b0, b1), L:bar(b0, t0), R:bar(b1, t1), T:bar(t0, t1), D:bar(b0, t1) };
  [b0, b1, t0, t1].forEach(p => { const s = part(new T.SphereGeometry(r*1.7, 20, 14), M.alloy, {edges:0}); s.position.copy(p); root.add(s); });
  /* 오른쪽: 벌집 판 정면 (두께 0.03), 오른쪽 아래 모서리는 외피를 벗김 */
  const PT = 0.03, PEEL = (x, y) => Math.pow((x - (u2 + A))/0.42, 2) + Math.pow(y/0.36, 2) < 1;   /* x, y = 판 위 (u, v) */
  const skinM = kit.toon(0xffffff, {side:2}), pos = [], N = 60;
  for(let i = 0; i < N; i++) for(let j = 0; j < N; j++){ const ua = u2 + A*i/N, ub = u2 + A*(i + 1)/N, va = A*j/N, vb = A*(j + 1)/N; if(PEEL((ua + ub)/2, (va + vb)/2)) continue;
    const q = [S(ua, va, PT/2), S(ub, va, PT/2), S(ub, vb, PT/2), S(ua, vb, PT/2)]; [0, 2, 1, 0, 3, 2].forEach(k => pos.push(q[k].x, q[k].y, q[k].z)); }
  const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); fg.computeVertexNormals();
  const skin = part(fg, skinM, {edges:0, outline:false}); root.add(skin);
  /* 판 테두리 (두께가 보이는 옆면 대신 외곽선) */
  const rim = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(A, A, PT)), new T.LineBasicMaterial({color:0x2b3038})); rim.position.copy(S(u2 + A/2, A/2)); root.add(rim);
  /* 벗긴 곳: 내피 (칸 바닥) + 벌집 벽 (정면에서 보면 같은 크기 정육각형이 모서리를 나눔) */
  const back = new T.Mesh(new T.PlaneGeometry(A, A), kit.toon(0x6b7380)); back.position.copy(S(u2 + A/2, A/2, -PT/2 + 0.002)); root.add(back);
  const R = 0.045, H3 = Math.sqrt(3), wall = [], seen = new Set(), W2 = 0.006;
  for(let rr = -1; rr <= 10; rr++) for(let qq = -1; qq <= 14; qq++){ const cx = u2 + A - qq*H3*R - (rr & 1 ? H3*R/2 : 0), cy = rr*1.5*R;
    for(let k = 0; k < 6; k++){ const ta = Math.PI/6 + k*Math.PI/3, tb = ta + Math.PI/3, p1 = [cx + R*Math.cos(ta), cy + R*Math.sin(ta)], p2 = [cx + R*Math.cos(tb), cy + R*Math.sin(tb)];
      const mx = (p1[0] + p2[0])/2, my = (p1[1] + p2[1])/2, id = Math.round(mx*1e4) + ',' + Math.round(my*1e4); if(seen.has(id)) continue; seen.add(id);
      if(!PEEL(mx, my) || mx > u2 + A || my < 0) continue;
      const dx = p2[0] - p1[0], dy = p2[1] - p1[1], L = Math.hypot(dx, dy), nx = -dy/L*W2/2, ny = dx/L*W2/2;
      const q = [S(p1[0] + nx, p1[1] + ny, 0.004), S(p2[0] + nx, p2[1] + ny, 0.004), S(p2[0] - nx, p2[1] - ny, 0.004), S(p1[0] - nx, p1[1] - ny, 0.004)];
      [0, 1, 2, 0, 2, 3].forEach(k => wall.push(q[k].x, q[k].y, q[k].z)); } }
  const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(wall, 3));
  const coreFill = new T.MeshBasicMaterial({color:0xc9ad5f, side:T.DoubleSide}); root.add(new T.Mesh(wg, coreFill));
  /* 벗긴 가장자리 (외피 끝선) */
  { const pts = []; for(let k = 0; k <= 60; k++){ const t = Math.PI/2 + k/60*Math.PI/2, x = u2 + A + 0.42*Math.cos(t), y = 0.36*Math.sin(t); pts.push(S(Math.max(u2, x), Math.max(0, y), PT/2 + 0.001)); }
    root.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({color:0x2b3038}))); }
  /* 판 오른쪽: 같은 판의 단면 (외피 · 벌집 코어 · 내피, 세로로 자른 면) */
  const sx = u2 + A + 0.16, tS = 0.022, tC = 0.09, sec = new T.Group(); root.add(sec);
  const slab = (x0, x1, mat) => { const m = part(new T.BoxGeometry(x1 - x0, A, 0.02), mat, {edges:30}); m.position.copy(S((x0 + x1)/2, A/2)); sec.add(m); return m; };
  const secSkin = kit.toon(0x5d6470), secCore = kit.toon(0xe2c97f);
  slab(sx, sx + tS, secSkin); const coreSlab = slab(sx + tS, sx + tS + tC, secCore); slab(sx + tS + tC, sx + 2*tS + tC, secSkin);
  { const ls = []; for(let k = 1; k < 14; k++){ const y = A*k/14; ls.push(S(sx + tS, y, 0.011), S(sx + tS + tC, y, 0.011)); }   /* 벽 단면 (가로 줄) */
    sec.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(ls), new T.LineBasicMaterial({color:0x7d6228}))); }
  /* 옆 하중 화살표 (범례형): 왼쪽 위 모서리를 오른쪽으로 */
  const arrow = () => { const g = new T.Group(), m = new T.MeshBasicMaterial({color:0x3a4550}); const sh = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.3, 12), m); sh.rotation.z = Math.PI/2; sh.position.x = 0.15; g.add(sh);
    const c = new T.Mesh(new T.ConeGeometry(0.04, 0.09, 16), m); c.rotation.z = Math.PI/2; c.position.x = -0.015; g.add(c); root.add(g); return g; };
  const ar1 = arrow(), ar2 = arrow();
  const PANEL_V = 0.45;   /* 판 색 (정성): 같은 하중이 판 전체로 퍼짐 */
  function pose(u){ const k = 0.5 - 0.5*Math.cos(2*Math.PI*u);
    ar1.position.copy(t0); ar1.position.x += 0.1; ar1.scale.setScalar(0.4 + 0.6*k);
    ar2.position.copy(S(u2, A)); ar2.position.x += 0.1; ar2.scale.setScalar(0.4 + 0.6*k);
    const paint = (g, v) => g.userData.mat.color.copy(mixS(v));
    paint(tr.D, k); paint(tr.T, k/Math.SQRT2); paint(tr.R, k/Math.SQRT2); paint(tr.L, 0); paint(tr.B, 0);
    skinM.color.copy(mixC(PANEL_V*k)).multiplyScalar(0.8); }   /* 넓은 평면은 툰 밝은 단에 걸려 관보다 밝게 보여 낮춤 */
  pose(0);
  const bar5 = [0, 0.15, 0.4, 0.7, 1].map(v => '#' + mixS(v).getHexString()).join(',');
  const overlay = `<div class="ink-cbar"><b>받는 힘</b><span>0</span><i style="background:linear-gradient(to right,${bar5})"></i><span>큼</span></div>`;
  return { root, pose, overlay,
    callouts:[
      { name:'스페이스 프레임: 관을 따라 선으로', at:v => v.copy(tr.B.position), side:'B' },
      { name:'모노코크: 판 전체가 면으로', at:v => v.copy(S(u2 + 0.35, 0.02, PT/2)), side:'B' },
      { name:'외피를 벗긴 벌집 코어', at:v => v.copy(S(u2 + A - 0.12, 0.10, 0.005)), side:'T' },
      { name:'단면: 외피 · 코어 · 내피', at:v => v.copy(coreSlab.position).setY(A*0.8), side:'T' },
    ],
    legends:[ { obj:ar1, text:'옆 하중', color:'#3a4550', anchor:[0.2, 0, 0], dx:-22, dy:-20 }, { obj:ar2, text:'같은 옆 하중', color:'#3a4550', anchor:[0.2, 0, 0], dx:-36, dy:-20 } ] };
}

/* ============================================================
   프레임 시스템 · 브래킷 카드 그림 2장 (2026-12-01 확정)
   - 그림 1: 왼쪽 아래 A암 안쪽 고정점 둘(노드 Fb · Ab). 너트 → 볼트 → A암 순서로 분해했다가 거꾸로 조립 (반복 애니메이션). 수평 브래킷 두 장을 세로 관 모양대로 깎아(노칭) 감싸 용접(아래 판은 가로 관 위),
             A암 로드엔드를 스페이서와 함께 그 사이에 끼우고 세로 볼트가 두 장을 모두 지남(이중 전단). 같은 쪽 다른 A암 다리 · 주변 관은 고스트
   - 그림 2: 그림 1 체결부를 앞에서 본 모습. 같은 하중에서 한 장(단일 전단) vs 두 장(이중 전단). 볼트 처짐 · 굽힘 색 = 보 이론
   ============================================================ */
function hull2(P){ P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0])*(b[1] - o[1]) - (a[1] - o[1])*(b[0] - o[0]);
  const lo = [], up = []; for(const p of P){ while(lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for(const p of P.slice().reverse()){ while(up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return lo.slice(0, -1).concat(up.slice(0, -1)); }
/* 여러 형상을 한 메시로 합침 (볼트 머리 + 몸통 + 나사산 = 한 솔리드, 외곽선도 하나) */
function mergeGeo(T, geos){ const pos = []; geos.forEach(g => { const n = g.index ? g.toNonIndexed() : g, a = n.attributes.position.array; for(let i = 0; i < a.length; i++) pos.push(a[i]); });   /* 펼쳐 넣기(...)는 큰 메시에서 호출 스택이 넘침 */
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; }
/* ============================================================
   한 부품 합치기 (2026-12-02): 실제로 한 부품인데 조각(회전체 · 판 · 원통)으로 그린 것은 겹친 안쪽 면과 조각마다의 외곽선이
   이음선처럼 보이므로, 조각을 불리언 합집합(− 빼기)으로 미리 구워 INK_BAKED(js/figures/ink-baked.js)에 넣어 둠.
   bakeGeo(T, key, build): build() = { add:[조각…], sub:[파낼 조각…] }. 구운 것이 있으면 그것(복제본), 없으면 조각을 그냥 겹침.
   굽기: node tools/cad/bake_dump.js → python tools/cad/bake_union.py (조각 · 치수를 바꾸면 다시 구울 것)
   ============================================================ */
const BAKED_GEO = {};
function bakedDecode(T, key){ if(BAKED_GEO[key]) return BAKED_GEO[key];
  const e = INK_BAKED[key], s = atob(e.d), b = new Uint8Array(s.length); for(let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  const dv = new DataView(b.buffer), nv = dv.getUint32(0, true), nf = dv.getUint32(4, true), P = new Float32Array(nv*3), I = new Uint32Array(nf*3);
  for(let i = 0; i < nv*3; i++) P[i] = dv.getInt16(8 + 2*i, true)*(e.s || 1e-5) + e.o[i % 3];
  let o = 8 + nv*6; o += (4 - o % 4) % 4; const big = nv > 65535; for(let i = 0; i < nf*3; i++) I[i] = big ? dv.getUint32(o + 4*i, true) : dv.getUint16(o + 2*i, true);
  const g = creasedGeo(T, P, I, 30); g.userData.inkPI = I; return BAKED_GEO[key] = g; }
/* 면 법선을 모서리 각(deg) 기준으로 나눠 평균 (평면 · 곡면은 매끈, 꺾인 모서리는 날카롭게) → 꼭짓점을 공유하지 않는 기하 */
function creasedGeo(T, P, I, deg){ const nf = I.length/3, FN = new Float32Array(nf*3), FA = new Float32Array(nf), adj = new Map(), c = Math.cos(deg*Math.PI/180);
  for(let f = 0; f < nf; f++){ const a = I[3*f]*3, b = I[3*f + 1]*3, d = I[3*f + 2]*3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[a], vy = P[d + 1] - P[a + 1], vz = P[d + 2] - P[a + 2];
    let nx = uy*vz - uz*vy, ny = uz*vx - ux*vz, nz = ux*vy - uy*vx; const l = Math.hypot(nx, ny, nz) || 1; FN[3*f] = nx/l; FN[3*f + 1] = ny/l; FN[3*f + 2] = nz/l; FA[f] = l;
    for(let j = 0; j < 3; j++){ const v = I[3*f + j]; if(!adj.has(v)) adj.set(v, []); adj.get(v).push(f); } }
  const pos = new Float32Array(nf*9), nor = new Float32Array(nf*9);
  for(let f = 0; f < nf; f++) for(let j = 0; j < 3; j++){ const v = I[3*f + j]; let sx = 0, sy = 0, sz = 0;
    adj.get(v).forEach(g => { if(FN[3*f]*FN[3*g] + FN[3*f + 1]*FN[3*g + 1] + FN[3*f + 2]*FN[3*g + 2] >= c){ sx += FN[3*g]*FA[g]; sy += FN[3*g + 1]*FA[g]; sz += FN[3*g + 2]*FA[g]; } });   /* 넓이 가중: 가는 삼각형의 엉뚱한 법선이 음영을 흐리지 않게 */
    if(!(sx || sy || sz)){ sx = FN[3*f]; sy = FN[3*f + 1]; sz = FN[3*f + 2]; }
    const l = Math.hypot(sx, sy, sz) || 1, k = 9*f + 3*j; pos[k] = P[3*v]; pos[k + 1] = P[3*v + 1]; pos[k + 2] = P[3*v + 2]; nor[k] = sx/l; nor[k + 1] = sy/l; nor[k + 2] = sz/l; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); return g; }
function bakeGeo(T, key, build){
  if(typeof window !== 'undefined' && window.__BAKE){ const r = build(), arr = gs => (gs || []).map(g => { const n = g.index ? g.toNonIndexed() : g; return Array.from(n.attributes.position.array, x => Math.round(x*1e7)/1e7); });
    window.__BAKE[key] = { add:arr(r.add), sub:arr(r.sub) }; return mergeGeo(T, r.add); }
  if(typeof INK_BAKED !== 'undefined' && INK_BAKED[key]){ const g = bakedDecode(T, key).clone(); g.userData.inkPI = BAKED_GEO[key].userData.inkPI; return g; }   /* inkPI = 면 번호: 모서리 선을 위상으로 셈 (ink3d.js featEdges) */
  return mergeGeo(T, build().add); }
/* 육각 너트: 마주 보는 면 사이 2·r·cos30°, 가운데 볼트 구멍, 축 = y, 가운데 y = yc */
function hexNut(T, r, h, rHole, yc){ const s = new T.Shape(); for(let k = 0; k < 6; k++){ const a = k*Math.PI/3; k ? s.lineTo(r*Math.cos(a), r*Math.sin(a)) : s.moveTo(r, 0); } s.closePath();
  const ho = new T.Path(); ho.absarc(0, 0, rHole, 0, Math.PI*2, true); s.holes.push(ho);
  const g = new T.ExtrudeGeometry(s, {depth:h, bevelEnabled:false, curveSegments:24}); g.translate(0, 0, -h/2); g.rotateX(-Math.PI/2); g.translate(0, yc, 0); return g; }
/* 볼트 (축 = y): 육각 머리(y0 → y0 + hh, 위쪽이 머리면 up = 1) + 몸통 + 나사산 고리(피치 p, 구간 t0 → t1) */
function boltGeo(T, r, yBot, yTop, headAtTop, rh, hh, p, t0, t1){ const gs = [new T.CylinderGeometry(r, r, yTop - yBot, 20, 60).translate(0, (yBot + yTop)/2, 0)];
  const hy = headAtTop ? yTop + hh/2 : yBot - hh/2; gs.push(new T.CylinderGeometry(rh, rh, hh, 6).rotateY(Math.PI/6).translate(0, hy, 0));
  for(let y = t0; y <= t1 + 1e-9; y += p) gs.push(new T.TorusGeometry(r, r*0.09, 6, 24).rotateX(Math.PI/2).translate(0, y, 0));
  return mergeGeo(T, gs); }
/* 로드엔드 (수 나사, 구면 베어링). 지역 좌표: X = 나사 몸통 방향, Z = 볼트 축, 원점 = 볼 중심. sc = 크기 배율 (그림 1 = 1, m)
   볼(폭 14.4 mm, 볼트 구멍) · 하우징(폭 10 mm, 눈 + 목이 좁아지는 물방울 모양) · 나사 몸통(골 표시) · 고정 너트(육각) */
function ROD_END(kit, sc){ const { T, M, part } = kit; const g = new T.Group(), k = sc || 1;
  const RO = 0.0125*k, RB = 0.0088*k, WB = 0.0072*k, WH = 0.005*k, RS = 0.0058*k;
  /* 하우징: 눈(원) + 목(사다리꼴)의 볼록 껍질, 가운데 볼 자리 구멍 */
  const pts = []; for(let i = 0; i < 48; i++){ const t = i/48*Math.PI*2; pts.push([RO*Math.cos(t), RO*Math.sin(t)]); } pts.push([0.026*k, 0.0068*k], [0.026*k, -0.0068*k]);
  const hl = hull2(pts), sh = new T.Shape(); sh.moveTo(hl[0][0], hl[0][1]); hl.slice(1).forEach(q => sh.lineTo(q[0], q[1])); sh.closePath();
  const hole = new T.Path(); hole.absarc(0, 0, RB*0.96, 0, Math.PI*2, true); sh.holes.push(hole);
  const X = (r, x0, x1, n) => new T.CylinderGeometry(r, r, x1 - x0, n || 20).rotateZ(-Math.PI/2).translate((x0 + x1)/2, 0, 0);
  /* 하우징 + 나사 몸통 + 나사산 = 한 부품 (합집합으로 구움) */
  g.add(part(bakeGeo(T, 'rodend_' + k, () => { const hg = new T.ExtrudeGeometry(sh, {depth:2*WH, bevelEnabled:true, bevelThickness:0.0008*k, bevelSize:0.0008*k, bevelSegments:2, curveSegments:40}); hg.translate(0, 0, -WH);
    const add = [hg, X(RS, 0.024*k, 0.06*k)]; for(let x = 0.044*k; x < 0.06*k; x += 0.0028*k) add.push(new T.TorusGeometry(RS, 0.00045*k, 6, 24).rotateY(Math.PI/2).translate(x, 0, 0)); return { add }; }), M.alloy, {edges:35}));
  /* 볼: 구를 양면에서 자른 띠 + 볼트 구멍 (Z 축 회전체) */
  const pr = [], zr = Math.asin(WB/RB); pr.push(new T.Vector2(0.0052*k, -WB)); for(let i = 0; i <= 24; i++){ const t = -zr + 2*zr*i/24; pr.push(new T.Vector2(RB*Math.cos(t), RB*Math.sin(t))); } pr.push(new T.Vector2(0.0052*k, WB), new T.Vector2(0.0052*k, -WB));
  g.add(part(new T.LatheGeometry(pr, 40).rotateX(Math.PI/2), M.steel, {edges:0}));
  /* 고정 너트 */
  g.add(part(X(0.0098*k, 0.034*k, 0.041*k, 6), M.dark, {edges:30}));
  return g; }
/* 로드엔드 놓기: 위치 p, 볼트 축 ax, 몸통 방향 dir (ax 에 수직으로 맞춤) */
function placeRod(T, g, p, ax, dir){ const Z = ax.clone().normalize(), Xd = dir.clone().addScaledVector(Z, -dir.dot(Z)).normalize(), Y = Z.clone().cross(Xd);
  g.matrixAutoUpdate = true; g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(Xd, Y, Z)); g.position.copy(p); }
function BRACKET_BUILD(kit){
  const { T, scene, M, part, ghost, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const F = FRAME_GEO(T), N = FRAME_NODES, RT = F.r2;
  const ZC = 0.036, TP = 0.004, GAP = 0.0105, RTIP = 0.0125, WB = 0.0072;
  const fL = new T.Vector3(1.62, 0.15, 0.55);   /* 아래 A암 바깥 끝 (볼조인트) */
  /* 고정점 두 곳: 아래 A암 뒷다리 = 노드 Fb (위로 프론트 롤후프 다리), 앞다리 = 노드 Ab (위로 세로 관 Ab → As) */
  const PIV = [N.Fb, N.Ab];
  const nodes = PIV.map(n => new T.Vector3(...n));
  /* 프레임: 두 노드에 모이는 관은 실선, 0.2 m 안의 나머지는 고스트 */
  const near = (a, b) => nodes.some(n => a.distanceTo(n) < 1e-6 || b.distanceTo(n) < 1e-6);
  const far = (a, b) => nodes.every(n => a.distanceTo(n) > 0.2 && b.distanceTo(n) > 0.2 && a.clone().lerp(b, 0.5).distanceTo(n) > 0.2);
  const gT = (a, b, r, op, to) => { const g = ghost(cylBetween(a, b, r, 10), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = op || 0.18; (to || root).add(g); return g; };
  F.tubes.forEach(([a, b, r]) => near(a, b) || far(a, b) ? null : gT(a, b, r));
  root.add(part(F.weld('br_frame', F.tubes.filter(([a, b]) => near(a, b)), ['F'], 24), M.steel, {edges:0}));   /* 두 노드에 모이는 관 + 프론트 롤후프(Fb 에서 위로) = 용접한 한 덩어리 */
  /* 판 모양 (x' · z', 세로 관 중심 기준): 세로 관을 관 반지름대로 깎아(노칭) 감싸고, 바깥 끝은 둥글게 + 볼트 구멍 */
  const bShape = () => { const s = new T.Shape(), f0 = 100*Math.PI/180; const at = f => [RT*Math.sin(f), RT*Math.cos(f)];
    s.moveTo(...at(f0)); for(let k = 1; k <= 48; k++) s.lineTo(...at(f0 - 2*f0*k/48));
    for(let k = 0; k <= 32; k++){ const t = Math.PI*(1 - k/32); s.lineTo(RTIP*Math.cos(t), ZC + RTIP*Math.sin(t)); }   /* 둥근 끝: 같은 점을 두 번 넣지 않음 (닫을 때 첫 점으로) */
    const h = new T.Path(); h.absarc(0, ZC, 0.0052, 0, Math.PI*2, true); s.holes.push(h); return s; };
  const arm = new T.Group(); root.add(arm);   /* A암 (로드엔드 둘 · 스페이서 · 관): 분해 때 바깥(+z)으로 빠짐 */
  const parts = PIV.map(n => {
    const PY = n[1] + RT + TP + 0.0105 - 0.0005, PZ = n[2] + ZC, yLo = PY - GAP - TP/2, yHi = PY + GAP + TP/2;
    const plate = y => { const g = new T.ExtrudeGeometry(bShape(), {depth:TP, bevelEnabled:false, curveSegments:32}); g.translate(0, 0, -TP/2); g.rotateX(Math.PI/2); g.translate(n[0], y, n[2]); return part(g, M.hero, {edges:30}); };
    const pHi = plate(yHi); root.add(plate(yLo), pHi);
    const yC = (r, y0, y1, k) => new T.CylinderGeometry(r, r, y1 - y0, k || 16).rotateY(Math.PI/6).translate(n[0], (y0 + y1)/2, PZ);
    /* 볼트 + 머리 (위에서 빠짐), 너트 (아래로 빠짐) */
    const yNb = yLo - TP/2 - 0.008, yEnd = yNb - 0.0065;   /* 너트 아래면, 볼트 끝 = 너트 밖으로 4 피치(1.5 mm × 4 ≈ 6 mm). 나사부는 끝에서 26 mm(2d + 6) */
    const bolt = new T.Group(); bolt.add(part(boltGeo(T, 0.005, yEnd, yHi + TP/2, true, 0.0095, 0.007, 0.0015, yEnd + 0.0008, yEnd + 0.026).translate(n[0], 0, PZ), M.dark, {edges:0})); root.add(bolt);
    const nut = part(hexNut(T, 0.0095, 0.008, 0.0051, yNb + 0.004).translate(n[0], 0, PZ), M.dark, {edges:30}); root.add(nut);
    [[yLo + TP/2, PY - WB], [PY + WB, yHi - TP/2]].forEach(([a, b]) => arm.add(part(yC(0.0078, a, b, 20), M.steel, {edges:0})));
    const P = new T.Vector3(n[0], PY, PZ), rod = ROD_END(kit, 1); arm.add(rod); placeRod(T, rod, P, new T.Vector3(0, 1, 0), fL.clone().sub(P));
    const dh = fL.clone().sub(P).setY(0).normalize(); gT(P.clone().addScaledVector(dh, 0.06), fL, 0.0095, 0.5, arm);
    return { P, dh, yHi, bolt, nut, pHi, n }; });
  /* 위 A암 (고스트, 위치만) */
  ARM_PTS().slice(2, 4).forEach(([a, b]) => gT(new T.Vector3(...a), new T.Vector3(...b), 0.0095, 0.3));
  /* 분해 → 조립 (한 주기 u 0 → 1): 머묾 → 너트 아래 · 볼트 위로 동시에 → A암 바깥으로 → 머묾 → 거꾸로 */
  const ease = t => t < 0 ? 0 : t > 1 ? 1 : t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2;
  const seg = (u, a, b) => ease((u - a)/(b - a));
  function pose(u){ const o = u < 0.5 ? u : 1 - u;   /* 앞 반은 분해, 뒤 반은 같은 길을 거꾸로 */
    const eN = seg(o, 0.08, 0.22), eB = eN, eA = seg(o, 0.24, 0.38);   /* 너트(아래) · 볼트(위) 동시에, 그다음 A암 */
    parts.forEach(q => { q.nut.position.y = -0.045*eN; q.bolt.position.y = 0.06*eB; });
    arm.position.set(0, 0, 0.10*eA); }
  pose(0);
  const [qF, qA] = parts;
  return { root, pose,
    callouts:[
      { name:'브래킷', at:v => v.set(qF.n[0], qF.yHi + TP/2, qF.n[2] + ZC + 0.008), side:'T' },   /* 뒤 고정점(Fb) 위 판 끝 */
      { name:'볼트 · 너트', at:v => v.set(qA.n[0] + 0.006, qA.yHi + TP/2 + 0.004, qA.P.z + 0.004).add(qA.bolt.position), side:'T' },   /* 앞 고정점(Ab) 볼트 머리 */
      { name:'A암 로드엔드', at:v => v.copy(qA.P).addScaledVector(qA.dh, 0.03).setY(qA.P.y + 0.0055).add(arm.position), side:'B' },
      { name:'노드 (관 여러 개가 만나는 점)', at:v => v.set(qA.n[0] - 0.006, qA.n[1] + RT, qA.n[2] - 0.016), side:'B' },   /* Ab: 가로 관 · 세로 관 · 가로지르는 관이 만나는 윗면 (브래킷 안쪽) */
    ] };
}

/* 그림 2: 그림 1 체결부를 앞에서 본 단면(세로 = 볼트 축, 가로 = 차 바깥쪽). 왼쪽 세로 관에 수평 브래킷, 로드엔드는 그림 1과 같은 모양(5배).
   같은 하중 F (A암이 로드엔드를 바깥으로 당김).
   왼쪽 = 한 장(단일 전단): 판 윗면에서 볼트가 외팔보, 하중은 볼 가운데(a = 판 면 → 볼 가운데) → 처짐 F a³/(3EI), 최대 굽힘 F a
   오른쪽 = 두 장(이중 전단): 스페이서 · 볼 · 스페이서가 두 판 사이를 채워 하중이 볼트 길이 전체에 퍼지고, 너트로 조여 양 끝이 잡힌 보
            → 처짐 F L³/(384EI), 최대 굽힘 F L/12 (L = 두 판 가운데 사이). 그린 치수에서 처짐 비 ≈ 2.1, 굽힘 비 ≈ 3.0 */
function SHEAR_BUILD(kit){
  const { T, scene, M, part } = kit;
  const root = new T.Group(); scene.add(root);
  const W = (sx, sy, z) => new T.Vector3(-sx, sy, z || 0);   /* 화면 오른쪽 = +sx */
  const K = 5, RBo = 0.025, BX = 0.42, D0 = 0.008, tp = 0.05;   /* D0 = 한 장 쪽 볼 가운데 처짐 (보이도록 과장, 기울기와 같은 배율) */
  const ballW = 2*0.0072*K, gapS = 0.03, a = gapS + ballW/2;
  const spD = 0.069, L = tp + 2*spD + ballW;
  const ratioW = (L*L*L/384)/(a*a*a/3), ratioM = (L/12)/a;
  const jet = v => { const x = 0.12 + 0.88*Math.min(1, Math.max(0, v)), f = q => Math.min(1, Math.max(0, 1.5 - Math.abs(4*x - q)));
    const c = new T.Color(f(3), f(2), f(1)), h = {}; c.getHSL(h); return c.setHSL(h.h, 0.42, 0.68); };
  const DARK = new T.Color(0x6b7380), mix = v => DARK.clone().lerp(jet(v), Math.min(1, Math.max(0, v/0.15)));
  function makeCase(ox, kind){ const G = new T.Group(); G.position.copy(W(ox, 0)); root.add(G);
    const box = (x0, x1, y0, y1, mat) => { const m = part(new T.BoxGeometry(x1 - x0, y1 - y0, 0.1), mat, {edges:30}); m.position.copy(W((x0 + x1)/2, (y0 + y1)/2)); G.add(m); return m; };
    const yCyl = (r, y0, y1, n, mat, e) => { const m = part(new T.CylinderGeometry(r, r, y1 - y0, n || 20).rotateY(Math.PI/6), mat, {edges:e == null ? 30 : e}); m.userData.u = (y0 + y1)/2; m.position.copy(W(BX, m.userData.u)); G.add(m); return m; };   /* 가운데 기준 → 볼트 따라 움직이고 돎 */
    /* 세로 관 (단면이 아니라 옆모습) */
    const tube = part(new T.CylinderGeometry(0.05, 0.05, 0.62, 24).translate(0, 0.14, 0), M.steel, {edges:0}); tube.position.copy(W(0, 0)); G.add(tube);
    const plates = kind === 1 ? [[0, tp]] : [[0, tp], [tp + 2*spD + ballW, 2*tp + 2*spD + ballW]];
    /* 판 = 관 면에 맞춰 깎아(노칭) 용접: 상자에서 관 원통을 빼서 구움 (관에 파묻히지 않음). 관 축이 세로라 높이만 옮겨 씀 */
    const plG = bakeGeo(T, 'shear_plate', () => ({ add:[new T.BoxGeometry(BX + 0.07 - 0.04, tp, 0.1).translate(-(0.04 + BX + 0.07)/2, tp/2, 0)], sub:[new T.CylinderGeometry(0.05, 0.05, tp + 0.02, 24).translate(0, tp/2, 0)] }));
    const pl = plates.map(([y0]) => { const m = part(plG.clone(), M.hero, {edges:30}); m.position.copy(W(0, y0)); G.add(m); return m; });
    let uc, u0, u1, wFn, mFn, spacers;
    let nb;   /* 너트 밑면 = 맨 위 판 또는 볼 윗면 */
    if(kind === 1){ uc = tp + gapS + ballW/2; nb = tp + gapS + ballW; u0 = 0; u1 = nb + 0.035 + 0.03; spacers = [[tp, tp + gapS]];
      wFn = u => { const s = u - tp; if(s <= 0) return 0; if(s <= a) return s*s*(3*a - s)/(2*a*a*a); return 1 + 1.5*(s - a)/a; };
      mFn = u => { const s = u - tp; return s > 0 && s < a ? (a - s)/a : 0; }; }
    else { uc = tp + spD + ballW/2; nb = 2*tp + 2*spD + ballW; u0 = 0; u1 = nb + 0.035 + 0.03; spacers = [[tp, tp + spD], [tp + spD + ballW, tp + 2*spD + ballW]];
      const xa = tp/2; wFn = u => { const x = (u - xa)/L; return x <= 0 || x >= 1 ? 0 : ratioW*16*x*x*(1 - x)*(1 - x); };
      mFn = u => { const x = (u - xa)/L; return x <= 0 || x >= 1 ? 0 : ratioM*Math.abs(6*x - 1 - 6*x*x); }; }
    /* 볼트: 세로 원통 80칸, 하중 방향(+sx)으로 휨, 꼭짓점 색 = 굽힘 응력 */
    const PIT = 0.0075;   /* M10 피치 1.5 mm × 그림 배율 */
    const bg = boltGeo(T, RBo, u0, u1, false, 0.048, 0.035, PIT, u1 - 0.13, u1 - 0.003), base = bg.attributes.position.array.slice();   /* 머리 = 아래 판 밑면, 나사부 = 끝에서 26 mm × 5, 너트 밖 4 피치 */
    bg.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(base.length), 3));
    const bolt = part(bg, kit.toon(0xffffff, {vertexColors:true}), {edges:0}); bolt.position.copy(W(BX, 0, 0.07)); G.add(bolt);
    const nut = new T.Group(), AF = 0.048*Math.cos(Math.PI/6);   /* 너트 단면: 볼트 축을 지나는 면으로 자른 두 조각 (맞변 거리 / 2 → 구멍) */
    [-1, 1].forEach(sd => { const w = AF - RBo, b = part(new T.BoxGeometry(w, 0.035, 0.02), M.dark, {edges:30}); b.position.set(sd*(RBo + w/2), 0, 0); nut.add(b); });
    nut.userData.u = nb + 0.0175; nut.position.copy(W(BX, nut.userData.u, 0.07)); G.add(nut);   /* 너트 = 맨 위에 맞닿음, 볼트와 같은 축 */
    const sp = spacers.map(([y0, y1]) => yCyl(0.039, y0, y1, 20, M.steel, 0));
    /* 로드엔드 (그림 1과 같은 모양, 5배): 볼트 축 = 세로, 몸통 = 화면 오른쪽 */
    const rod = ROD_END(kit, K); G.add(rod);
    const ar = (() => { const g = new T.Group(), m = new T.MeshBasicMaterial({color:0x3a4550}); const s = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.14, 12).rotateZ(Math.PI/2).translate(-0.07, 0, 0), m); g.add(s);
      const c = new T.Mesh(new T.ConeGeometry(0.035, 0.08, 16).rotateZ(Math.PI/2).translate(-0.17, 0, 0), m); g.add(c); G.add(g); return g; })();   /* −x = 화면 오른쪽 */
    function pose(k){ const p = bg.attributes.position.array, c = bg.attributes.color.array;
      for(let i = 0; i < p.length; i += 3){ const u = base[i + 1]; p[i] = base[i] - k*D0*wFn(u); const col = mix(k*mFn(u)*Math.abs(base[i])/RBo); c[i] = col.r; c[i + 1] = col.g; c[i + 2] = col.b; }
      bg.attributes.position.needsUpdate = true; bg.attributes.color.needsUpdate = true; bg.computeVertexNormals();
      const slope = u => (wFn(u + 0.002) - wFn(u - 0.002))/0.004*k*D0;
      placeRod(T, rod, W(BX + k*D0*wFn(uc), uc), new T.Vector3(-slope(uc), 1, 0), new T.Vector3(-1, 0, 0));
      [nut].concat(sp).forEach(m => { const u = m.userData.u; m.position.copy(W(BX + k*D0*wFn(u), u, m === nut ? 0.07 : 0)); m.rotation.z = slope(u); });
      ar.position.copy(W(BX + k*D0*wFn(uc) + 0.33, uc)); ar.scale.setScalar(0.5 + 0.5*k); }
    return { G, pose, pl, rod, uc, bolt, u1 }; }
  const cA = makeCase(0, 1), cB = makeCase(1.3, 2);
  function pose(u){ const k = 0.5 - 0.5*Math.cos(2*Math.PI*u); cA.pose(k); cB.pose(k); }
  pose(0);
  const bar5 = [0, 0.15, 0.4, 0.7, 1].map(v => '#' + mix(v).getHexString()).join(',');
  const overlay = `<div class="ink-cbar"><b>볼트 굽힘</b><span>0</span><i style="background:linear-gradient(to right,${bar5})"></i><span>큼</span></div>`;
  const wp = (c, sx, sy, z) => v => c.G.localToWorld(v.copy(W(sx, sy, z || 0)));
  return { root, pose, overlay,
    callouts:[
      { name:'한 장: 굽힘이 판 면에 몰림', at:wp(cA, BX - 0.12, 0.025), side:'B' },
      { name:'두 장: 볼트 굽힘이 훨씬 작음', at:wp(cB, BX - 0.12, 0.025), side:'B' },
      { name:'A암 로드엔드', at:v => cB.rod.localToWorld(v.set(0.2, 0, 0.03)), side:'T' },
      { name:'볼트', at:wp(cB, BX, cB.u1 - 0.02, 0.1), side:'T' },
    ],
    legends:[ { obj:cA.G.children[cA.G.children.length - 1], text:'하중', color:'#3a4550', anchor:[-0.12, 0.06, 0], dx:0, dy:-6 }, { obj:cB.G.children[cB.G.children.length - 1], text:'같은 하중', color:'#3a4550', anchor:[-0.12, 0.06, 0], dx:0, dy:-6 } ] };
}

/* ============================================================
   프레임 시스템 · 메인 롤후프 · 프론트 롤후프 카드 그림 2장 (2026-12-01 확정)
   - 그림 1: 스페이스 프레임(고스트) 위 메인 · 프론트 롤후프(주인공), 브레이스(메인 = 뒤로 Mt → Rt, 프론트 = 앞으로 Ft → Ut → Bt 벌크헤드까지), 앞 벌크헤드(닫힌 사각 틀), 드라이버(고스트)
   - 그림 2: 옆에서 본 두 경우. 뒤집혔을 때의 땅이 내려와 맨 먼저 닿는 곳에 멈춤.
             왼쪽 = 두 롤후프 꼭대기를 잇는 선 아래에 헬멧 → 땅이 두 꼭대기에 닿고 헬멧과 땅 사이에 틈.
             오른쪽 = 메인 롤후프만 낮춘 경우 → 땅이 헬멧에 먼저 닿음. (움직임 = 원리 → 애니메이션)
   드라이버 치수(대략, m): 헬멧 가운데 (0.80, 0.86) 반지름 0.13 → 꼭대기 0.99. 선 높이(x 0.80) = 1.047 → 틈 약 57 mm
   ============================================================ */
const HELM = { x:0.80, y:0.86, r:0.13 };
/* 드라이버 (실선): 헬멧(바이저) · 몸통 · 팔 · 다리 · 핸들. turned = 핸들을 90° 돌려 왼손이 핸들 맨 위, 오른손이 맨 아래 */
const WHEEL = { x:1.27, y:0.53, r:0.13, tilt:0.35 };   /* 핸들 가운데 · 반지름 · 뒤로 기운 각(rad) */
function wheelPt(a){ /* 핸들 둘레 점: a = 0 맨 위, 핸들 면은 y–z 면을 tilt 만큼 뒤로 기울임 */ const yy = WHEEL.r*Math.cos(a), zz = WHEEL.r*Math.sin(a); return [WHEEL.x - yy*Math.sin(WHEEL.tilt), WHEEL.y + yy*Math.cos(WHEEL.tilt), zz]; }
function DRIVER(kit, o){ o = o || {}; const { T, M, part, cylBetween } = kit; const g = new T.Group();
  const P = (x, y, z) => new T.Vector3(x, y, z || 0);
  const suit = kit.toon(0x8fa0c4), skin = kit.toon(0xe9edf3);
  const head = new T.Group(); g.add(head);   /* 목 · 헬멧 · 바이저 (머리만 돌리는 그림용) */
  const limb = (a, b, r, m, tg) => { tg = tg || g; const q = part(cylBetween(a, b, r, 16), m || suit, {edges:0}); tg.add(q); [a, b].forEach(p => { const j = part(new T.SphereGeometry(r, 16, 12).translate(p.x, p.y, p.z), m || suit, {edges:0}); tg.add(j); }); return q; };
  const hip = o.hip ? P(...o.hip) : P(0.95, 0.17), sh = o.sh ? P(...o.sh) : P(0.79, 0.60), neck = o.neck ? P(...o.neck) : P(0.79, 0.72), HM = o.helm || HELM;   /* o.hip · sh · neck · helm: 시트에 맞춘 자세 (시트 카드) */
  limb(hip, sh, 0.11); limb(sh, neck, 0.045, null, head);
  const hands = [];
  [1, -1].forEach(sd => { const s0 = o.sh ? P(sh.x, sh.y - 0.02, sd*0.17) : P(0.79, 0.58, sd*0.17);
    const hp = o.turned ? (sd > 0 ? wheelPt(0) : wheelPt(Math.PI)) : wheelPt(sd*Math.PI/2);   /* 돌린 자세: 왼손 맨 위, 오른손 맨 아래 */
    const hd = P(...hp), el = s0.clone().lerp(hd, 0.5).add(new T.Vector3(0.02, -0.09, sd*0.05));
    limb(s0, el, 0.04); limb(el, hd, 0.035); const hand = part(new T.SphereGeometry(0.042, 16, 12).translate(hd.x, hd.y, hd.z), skin, {edges:0}); g.add(hand); hands.push(hand);
    const hq = P(hip.x, hip.y, sd*0.1), kn = P(1.45, 0.34, sd*0.11), an = P(1.95, 0.24, sd*0.09);
    limb(hq, kn, 0.065); limb(kn, an, 0.05); });
  const helmet = part(new T.SphereGeometry(HM.r, 32, 24).translate(HM.x, HM.y, 0), kit.toon(0xf4f6fa), {edges:0}); head.add(helmet);
  const vz = part(new T.SphereGeometry(HM.r*1.01, 32, 12, Math.PI - 0.6, 1.2, 1.2, 0.5).translate(HM.x, HM.y, 0), kit.toon(0x2b3038), {edges:0}); head.add(vz);   /* 바이저: 앞(+x)을 봄 (phi = π 가 +x) */
  g.add(part(new T.TorusGeometry(WHEEL.r, 0.012, 8, 40).rotateY(Math.PI/2).rotateZ(WHEEL.tilt).translate(WHEEL.x, WHEEL.y, 0), kit.toon(0x5b6270), {edges:0}));
  g.add(part(cylBetween(P(WHEEL.x, WHEEL.y), P(1.55, 0.42), 0.012, 10), kit.toon(0x5b6270), {edges:0}));   /* 조향축 */
  g.userData = { helmet, hands, head }; return g; }

function HOOPS_BUILD(kit){
  const { T, scene, M, part, ghost, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const F = FRAME_GEO(T), N = FRAME_NODES;
  const isK = (v, k) => [1, -1].some(sg => Math.abs(v.x - N[k][0]) < 1e-6 && Math.abs(v.y - N[k][1]) < 1e-6 && Math.abs(v.z - sg*N[k][2]) < 1e-6);
  const tubeIs = (a, b, k1, k2) => (isK(a, k1) && isK(b, k2)) || (isK(a, k2) && isK(b, k1));
  const brace = (a, b) => tubeIs(a, b, 'Mt', 'Rt') || tubeIs(a, b, 'Ft', 'Ut') || tubeIs(a, b, 'Ut', 'Bt');
  const bulk = (a, b) => ['Bb', 'Bt'].every(k => isK(a, k) || isK(b, k)) || (isK(a, 'Bb') && isK(b, 'Bb')) || (isK(a, 'Bt') && isK(b, 'Bt'));
  F.tubes.forEach(([a, b, r]) => { if(brace(a, b) || bulk(a, b)) return; const g = ghost(cylBetween(a, b, r, 10), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.3; root.add(g); });
  /* 지지대 · 벌크헤드 = 각각 용접한 한 덩어리 (색으로 구분) */
  root.add(part(F.weld('hp_brace', F.tubes.filter(([a, b]) => brace(a, b)).map(([a, b, r]) => [a, b, r*1.15])), M.hero2, {edges:0}));
  root.add(part(F.weld('hp_bulk', F.tubes.filter(([a, b]) => bulk(a, b)).map(([a, b, r]) => [a, b, r*1.1])), M.steel, {edges:0}));
  const mh = part(F.hoop(['Mb', 'Ms', 'Mt'], F.P(0.67, 1.135, 0)), M.hero, {edges:0}), fh = part(F.hoop(['Fb', 'Fs', 'Ft'], F.P(1.42, 0.625, 0)), M.hero, {edges:0});
  root.add(mh, fh);
  [[1.61, 0.60, 0.24], [1.61, -0.60, 0.24], [0.0, 0.57, 0.22], [0.0, -0.57, 0.22]].forEach(([x, z, w]) => { const g = ghost(new T.CylinderGeometry(0.262, 0.262, w, 40, 1).rotateX(Math.PI/2), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.22; g.position.set(x, 0.262, z); root.add(g); });
  root.add(DRIVER(kit));
  const L = k => new T.Vector3(...N[k]);
  return { root,
    callouts:[
      { name:'메인 롤후프', at:v => v.set(0.67, 1.11, 0.06), side:'T' },
      { name:'메인 롤후프 지지대 (뒤로)', at:v => v.copy(L('Mt')).lerp(L('Rt'), 0.5), side:'T' },
      { name:'프론트 롤후프', at:v => v.set(1.42, 0.62, 0.05), side:'T' },
      { name:'프론트 롤후프 지지대 (앞으로, 벌크헤드까지)', at:v => v.copy(L('Ut')).lerp(L('Bt'), 0.5), side:'B' },
      { name:'앞 벌크헤드', at:v => v.copy(L('Bb')).lerp(L('Bt'), 0.4), side:'B' },
    ] };
}

/* 그림 2: 차 + 드라이버가 옆으로 굴러 뒤집힘 (땅 고정). 매 순간 차의 가장 낮은 점이 땅(y 0)에 닿도록 높이를 맞춤.
   뒤집힌 뒤에는 메인 롤후프 꼭대기와 앞 벌크헤드 위가 땅에 닿음(차 윗면의 볼록 껍질로 계산). 두 롤후프 꼭대기를 잇는 선(점선) 안쪽에
   헬멧과, 핸들을 90° 돌려 가장 높이 올라간 손이 남는 것을 보임. 핸들을 돌린 자세로 고정 */
function TIP_BUILD(kit){
  const { T, scene, M, part, ghost, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const F = FRAME_GEO(T), N = FRAME_NODES;
  /* 땅 */
  const gnd = part(new T.BoxGeometry(4.6, 0.03, 1.8).translate(1.0, -0.016, 0), kit.toon(0xc9ced8), {edges:30}); root.add(gnd);   /* 땅 (얇은 판) */
  const car = new T.Group(); root.add(car);
  F.tubes.forEach(([a, b, r]) => { const g = ghost(cylBetween(a, b, r, 10), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.3; car.add(g); });   /* 프레임은 고스트: 헬멧 · 손 · 선이 잘 보이게 */
  car.add(part(F.hoop(['Mb', 'Ms', 'Mt'], F.P(0.67, 1.135, 0)), M.hero, {edges:0}), part(F.hoop(['Fb', 'Fs', 'Ft'], F.P(1.42, 0.625, 0)), M.hero, {edges:0}));
  const wheels = [[1.61, 0.60, 0.24], [1.61, -0.60, 0.24], [0.0, 0.57, 0.22], [0.0, -0.57, 0.22]];
  wheels.forEach(([x, z, w]) => { const g = ghost(new T.CylinderGeometry(0.262, 0.262, w, 40, 1).rotateX(Math.PI/2).translate(x, 0.262, z), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.4; car.add(g); });   /* 바퀴는 고스트 (안이 보이게) */
  const drv = DRIVER(kit, {turned:true}); car.add(drv);
  /* 두 롤후프 꼭대기를 잇는 선 (점선, 양쪽 조금 늘림) */
  const Mt = new T.Vector3(0.67, 1.135 + 0.0127, 0), Ft = new T.Vector3(1.42, 0.625 + 0.0127, 0), dl = Ft.clone().sub(Mt).normalize();
  const lnG = new T.BufferGeometry().setFromPoints([Mt.clone().addScaledVector(dl, -0.2), Ft.clone().addScaledVector(dl, 0.35)]);
  const ln = new T.Line(lnG, new T.LineDashedMaterial({color:0xe8590c, dashSize:0.05, gapSize:0.035})); ln.computeLineDistances(); car.add(ln);
  /* 땅에 닿는지 볼 점: 프레임 노드(양쪽) · 롤후프 꼭대기 · 바퀴 둘레 */
  const pts = []; Object.values(N).forEach(([x, y, z]) => pts.push(new T.Vector3(x, y, z), new T.Vector3(x, y, -z)));
  pts.push(Mt, Ft); wheels.forEach(([x, z, w]) => { for(let k = 0; k < 24; k++){ const a = k/24*Math.PI*2; [-w/2, w/2].forEach(dz => pts.push(new T.Vector3(x + 0.262*Math.cos(a), 0.262 + 0.262*Math.sin(a), z + dz))); } });
  /* 뒤집힌 자세: x 축으로 180° 돌린 뒤, 메인 꼭대기와 앞 벌크헤드 위(Bt)가 같은 높이가 되게 z 축으로 기울임 */
  const Bt = new T.Vector3(...N.Bt), qRoll = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI);
  const m1 = Mt.clone().applyQuaternion(qRoll), b1 = Bt.clone().applyQuaternion(qRoll), th = Math.atan2(-(b1.y - m1.y), b1.x - m1.x);   /* 뒤집은 뒤 z 축으로 th 만큼 돌려 두 점 높이를 같게 */
  const qEnd = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), th).multiply(qRoll), q0 = new T.Quaternion(), q = new T.Quaternion(), v = new T.Vector3();
  const ease = t => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2;
  function pose(u){ const e = u < 0.08 ? 0 : u < 0.45 ? ease((u - 0.08)/0.37) : u < 0.86 ? 1 : 1 - ease((u - 0.86)/0.14);
    q.slerpQuaternions(q0, qEnd, e); car.quaternion.copy(q); car.position.set(0, 0, 0); car.updateMatrixWorld(true);
    let lo = Infinity; pts.forEach(p => { v.copy(p).applyQuaternion(q); lo = Math.min(lo, v.y); }); car.position.y = -lo; }
  pose(0);
  const H = drv.userData, at = (obj, x, y, z) => vv => { obj.updateMatrixWorld(true); return obj.localToWorld(vv.set(x, y, z)); };
  const hp = wheelPt(0);
  return { root, pose,
    callouts:[
      { name:'헬멧', at:at(car, HELM.x, HELM.y + HELM.r*0.7, HELM.r*0.7), side:'T' },
      { name:'핸들을 90° 돌려 가장 높이 올라간 손', at:at(car, hp[0], hp[1] + 0.03, hp[2] + 0.02), side:'T' },
      { name:'메인 롤후프', at:at(car, 0.67, 0.95, 0.12), side:'T' },
      { name:'프론트 롤후프', at:at(car, 1.42, 0.50, 0.15), side:'T' },
    ],
    legends:[ { obj:ln, text:'두 꼭대기를 잇는 선: 안쪽이 안전 지대', color:'#c4500a', anchor:[(Mt.x + Ft.x)/2, (Mt.y + Ft.y)/2, 0], dx:-20, dy:52 } ]   /* 선 가운데에서 땅 아래쪽 빈 곳으로 */ };
}

/* ============================================================
   프레임 시스템 · 측면 충격 구조 카드 그림 (2026-12-01 확정)
   - 그림 1장: 프레임(고스트) 옆면의 측면 충격 구조 세 부재(위 Ms → Fs · 아래 Mb → Fb · 대각 Mb → Fs, 양쪽)를 주인공으로,
             두 롤후프(실선) · 드라이버(실선). 옆에서 오는 물체가 위 부재를 밀어 보처럼 휘는 애니메이션
   ============================================================ */
function SIS_BUILD(kit){
  const { T, scene, M, part, ghost, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const F = FRAME_GEO(T), N = FRAME_NODES;
  const isK = (v, k) => [1, -1].some(sg => Math.abs(v.x - N[k][0]) < 1e-6 && Math.abs(v.y - N[k][1]) < 1e-6 && Math.abs(v.z - sg*N[k][2]) < 1e-6);
  const isT = (a, b, k1, k2) => (isK(a, k1) && isK(b, k2)) || (isK(a, k2) && isK(b, k1));
  const SIS = [['Ms', 'Fs'], ['Mb', 'Fb'], ['Mb', 'Fs']], heroT = [];
  F.tubes.forEach(([a, b, r]) => { const sis = SIS.some(([k1, k2]) => isT(a, b, k1, k2)) && a.z*b.z > 0;
    if(sis && a.z > 0 && (isT(a, b, 'Ms', 'Fs') || isT(a, b, 'Mb', 'Fs'))) return;   /* 왼쪽 위 · 대각 부재는 아래에서 휘는 형상으로 */
    if(sis) heroT.push([a, b, r*1.25]);
    else { const g = ghost(cylBetween(a, b, r, 10), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.3; root.add(g); } });
  root.add(part(F.weld('sis_hero', heroT), M.hero, {edges:0}));   /* 측면 충격 부재 (휘지 않는 쪽) = 용접한 한 덩어리 */
  root.add(part(F.hoop(['Mb', 'Ms', 'Mt'], F.P(0.67, 1.135, 0)), M.steel, {edges:0}), part(F.hoop(['Fb', 'Fs', 'Ft'], F.P(1.42, 0.625, 0)), M.steel, {edges:0}));
  [[1.61, 0.60, 0.24], [1.61, -0.60, 0.24], [0.0, 0.57, 0.22], [0.0, -0.57, 0.22]].forEach(([x, z, w]) => { const g = ghost(new T.CylinderGeometry(0.262, 0.262, w, 40, 1).rotateX(Math.PI/2), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.22; g.position.set(x, 0.262, z); root.add(g); });
  root.add(DRIVER(kit));
  /* 왼쪽 위 부재(Ms → Fs) · 대각 부재(Mb → Fs): 옆에서 오는 물체의 면이 밀고 들어간 만큼, 두 롤후프 노드에 양 끝이 잡힌 보처럼 안쪽으로 휨.
     물체 면은 위 부재 바깥면에서 시작해 D0 만큼 들어감. 대각 부재는 조금 안쪽에 있어 그만큼 늦게 · 덜 휨.
     처짐 모양 = 양단 고정보 가운데 하중, 색 = |굽힘| (끝 · 가운데 최대, 두 부재 같은 척도). 처짐은 보이도록 과장 */
  const R = F.r2*1.25, D0 = 0.075;
  const jet = v => { const x = 0.12 + 0.88*Math.min(1, Math.max(0, v)), f = q => Math.min(1, Math.max(0, 1.5 - Math.abs(4*x - q)));
    const c = new T.Color(f(3), f(2), f(1)), h = {}; c.getHSL(h); return c.setHSL(h.h, 0.42, 0.68); };
  const BASE = M.hero.color.clone(), mix = v => BASE.clone().lerp(jet(v), Math.min(1, Math.max(0, v/0.15)));
  const w = xi => { const t = xi <= 0.5 ? xi : 1 - xi; return 4*t*t*(3 - 4*t); }, m = xi => { const t = xi <= 0.5 ? xi : 1 - xi; return Math.abs(4*t - 1); };
  const A = new T.Vector3(...N.Ms), B = new T.Vector3(...N.Fs), dU = B.clone().sub(A).normalize(), nIn = new T.Vector3(dU.z, 0, -dU.x);   /* 미는 방향 = 위 부재의 안쪽 법선 */
  const midU = A.clone().lerp(B, 0.5);
  function bender(P, Q){ const Ln = P.distanceTo(Q), d = Q.clone().sub(P).normalize(), g = new T.CylinderGeometry(R, R, Ln, 16, 80); g.rotateZ(-Math.PI/2);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), d)); g.translate((P.x + Q.x)/2, (P.y + Q.y)/2, (P.z + Q.z)/2);
    const base = g.attributes.position.array.slice(); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(base.length), 3));
    root.add(part(g, kit.toon(0xffffff, {vertexColors:true}), {edges:0}));
    const off = P.clone().lerp(Q, 0.5).sub(midU).dot(nIn);   /* 위 부재보다 안쪽으로 들어가 있는 거리 */
    return depth => { const dd = Math.max(0, depth - off), kk = dd/D0, p = g.attributes.position.array, c = g.attributes.color.array, v = new T.Vector3(), ax = new T.Vector3();
      for(let i = 0; i < p.length; i += 3){ v.set(base[i], base[i + 1], base[i + 2]); const xi = Math.min(1, Math.max(0, v.clone().sub(P).dot(d)/Ln)); ax.copy(P).addScaledVector(d, xi*Ln); const rr = v.clone().sub(ax).dot(nIn)/R;
        v.addScaledVector(nIn, dd*w(xi)); p[i] = v.x; p[i + 1] = v.y; p[i + 2] = v.z; const col = mix(kk*m(xi)*Math.abs(rr)); c[i] = col.r; c[i + 1] = col.g; c[i + 2] = col.b; }
      g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals(); }; }
  const bends = [bender(A, B), bender(new T.Vector3(...N.Mb), B)];
  /* 부딪히는 물체 (다른 차 앞부분, 반투명): 높이 0.18 → 0.50 = 위 부재와 대각 부재에 걸침 */
  const imp = new T.Group(); root.add(imp);
  imp.add(part(new T.BoxGeometry(0.34, 0.32, 0.5).translate(0, 0.34 - midU.y, 0.25), kit.toon(0x8a93a3, {transparent:true, opacity:0.45, depthWrite:false}), {edges:30, outline:false}));
  const ease = t => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2;
  function pose(u){ const a = u < 0.1 ? 0 : u < 0.4 ? ease((u - 0.1)/0.3) : 1, k = u < 0.4 ? 0 : u < 0.55 ? ease((u - 0.4)/0.15) : u < 0.8 ? 1 : 1 - ease((u - 0.8)/0.2), back = u < 0.8 ? 0 : ease((u - 0.8)/0.2);
    bends.forEach(f => f(k*D0));
    const s0 = (1 - a)*0.55 + back*0.55;   /* 멀리서 다가와 위 부재에 닿고, 부재들과 같이 밀려 들어감 */
    imp.position.copy(midU).addScaledVector(nIn, -(R + s0) + k*D0); imp.quaternion.setFromUnitVectors(new T.Vector3(0, 0, -1), nIn); }
  pose(0);
  const bar5 = [0, 0.15, 0.4, 0.7, 1].map(v => '#' + mix(v).getHexString()).join(',');
  const overlay = `<div class="ink-cbar"><b>부재 굽힘</b><span>0</span><i style="background:linear-gradient(to right,${bar5})"></i><span>큼</span></div>`;
  const L = k => new T.Vector3(...N[k]);
  return { root, pose, overlay,
    callouts:[
      { name:'위 부재 (드라이버 몸통 높이)', at:v => v.copy(A).lerp(B, 0.18), side:'T' },
      { name:'대각 부재', at:v => v.copy(L('Mb')).lerp(L('Fs'), 0.82), side:'T' },
      { name:'아래 부재', at:v => v.copy(L('Mb')).lerp(L('Fb'), 0.3), side:'B' },
    ],
    legends:[ { obj:imp, text:'옆에서 오는 충격', color:'#3a4550', anchor:[0.17, 0, 0.4], dx:70, dy:0 } ] };
}

/* ============================================================
   프레임 시스템 · 충격 흡수 장치 · 안티 인트루전 플레이트 카드 그림 2장 (2026-12-01 확정)
   - 그림 1: 앞 벌크헤드(사각 틀) 앞에 안티 인트루전 플레이트, 그 앞에 충격 흡수 장치(블록). 벽이 와서 부딪히면 블록이 앞에서부터
             접히며 짧아지고(주름 = 조금 불룩), 플레이트 · 벌크헤드는 그대로. 블록 크기는 규정 예시 최소(폭 0.2 · 높이 0.1 · 깊이 0.2 m)보다 크게
   - 그림 2: 힘 – 찌그러진 거리. 같은 에너지(넓이)를 장치 없음(짧은 거리 · 큰 힘)과 장치 있음(긴 거리 · 거의 일정한 작은 힘)으로 비교
   ============================================================ */
/* 충격 흡수 장치 두 그림의 시간표 (s). ② 장면 안 시간 tb: 0.5 → 1.8 다가옴, 1.8 → 3.9 찌그러짐(거의 일정한 힘 → 점점 느려짐) */
const IA_T = { P:14, B:4, hit:1.8, tc:0.16, c0:1.8, cd:2.1, crush(tb){ const q = Math.min(1, Math.max(0, (tb - this.c0)/this.cd)); return 1 - Math.pow(1 - q, 2); } };
function IA_BUILD(kit){
  const { T, scene, M, part, ghost, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const F = FRAME_GEO(T), N = FRAME_NODES;
  const near = (a, b) => a.x > 1.41 && b.x > 1.41;   /* 프론트 롤후프부터 앞쪽 관은 모두 실선 */
  F.tubes.forEach(([a, b, r]) => { if(near(a, b)) return; const g = ghost(cylBetween(a, b, r, 10), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.28; root.add(g); });
  root.add(part(F.weld('ia_bay', F.tubes.filter(([a, b]) => near(a, b)), ['F'], 14), M.steel, {edges:0}));   /* 프론트 롤후프 + 앞쪽 관 = 용접한 한 덩어리 */
  [[1.61, 0.60, 0.24], [1.61, -0.60, 0.24]].forEach(([x, z, w]) => { const g = ghost(new T.CylinderGeometry(0.262, 0.262, w, 40, 1).rotateX(Math.PI/2), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.22; g.position.set(x, 0.262, z); root.add(g); });
  root.add(DRIVER(kit));
  /* 안티 인트루전 플레이트: 벌크헤드 앞면 (관 바깥) */
  const XB = N.Bb[0] + F.r2, TPL = 0.006, YC = (N.Bb[1] + N.Bt[1])/2;
  const plate = part(new T.BoxGeometry(TPL, N.Bt[1] - N.Bb[1] + 0.03, 2*N.Bb[2] + 0.03).translate(XB + TPL/2, YC, 0), kit.toon(0x9aa6b8), {edges:30}); root.add(plate);
  /* 충격 흡수 장치: 앞에서부터 접히는 조각 8개 (폭 0.30 · 높이 0.20 · 깊이 0.24) */
  const X0 = XB + TPL, DEP = 0.24, NS = 8, SL = DEP/NS, WZ = 0.30, HY = 0.20, CR = 0.22;   /* CR = 다 접힌 조각의 남는 길이 비 */
  const iaM = kit.toon(0xf0c98e);
  const slices = []; for(let i = 0; i < NS; i++){ const m = part(new T.BoxGeometry(1, HY, WZ), iaM, {edges:30}); root.add(m); slices.push(m); }
  /* 벽 (반투명) */
  const wall = part(new T.BoxGeometry(0.06, 0.7, 0.9), kit.toon(0x8a93a3, {transparent:true, opacity:0.45, depthWrite:false}), {edges:30, outline:false}); root.add(wall);
  const ease = t => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2;
  const MAXC = DEP*(1 - CR)*0.85;   /* 최대로 찌그러진 거리 (끝까지 다 접히기 전) */
  /* 장치 없음 장면: 벽이 플레이트에 바로 닿아 짧게 멈춤 → 닿은 곳에 큰 힘 표시(빨간 빗금, 번쩍임) */
  const hit = new T.Group(); root.add(hit); const hitM = new T.MeshBasicMaterial({color:0xe5482f});
  for(let k = 0; k < 9; k++){ const q = k/9*Math.PI*2; hit.add(new T.Mesh(cylBetween(new T.Vector3(0, 0.05*Math.cos(q), 0.05*Math.sin(q)), new T.Vector3(0.03, 0.13*Math.cos(q), 0.13*Math.sin(q)), 0.004, 6), hitM)); }
  hit.position.set(X0, YC, 0);
  const tagIA = new T.Object3D(), tagNo = new T.Object3D(), tagYes = new T.Object3D(); root.add(tagIA, tagNo, tagYes);
  /* u 0 → 0.5: 장치 없음, 0.5 → 1: 장치 있음. 각 장면 안의 시간 v 는 같은 틀 (0.1 → 0.35 다가옴, 0.35 닿음, 0.85 부터 물러남) */
  /* 한 바퀴 14 s (그림 2 와 같은 시간표, IA_T): ① 장치 없음 0 → 4 s, ② 장치 있음 4 → 14 s (끝의 6 s 는 「두 넓이 같음」을 읽는 시간) */
  function pose(u){ const t = u*IA_T.P, A = t < IA_T.B, tb = t - IA_T.B, cl = q => Math.min(1, Math.max(0, q));
    const a = cl(((A ? t : tb) - 0.5)/1.3);   /* 일정한 속도로 다가와 닿음 (닿기 전 감속 없음), 끝난 뒤 되돌아가지 않음 */
    slices.forEach(m => m.visible = !A); tagIA.visible = !A; tagNo.visible = A; tagYes.visible = !A;
    hit.visible = A && t >= IA_T.hit && t < IA_T.hit + 1.5; if(hit.visible){ const k = (t - IA_T.hit)/1.5; hit.scale.setScalar(0.6 + 0.9*Math.min(1, k*4)*(1 - 0.5*k)); }
    if(A){ const rb = 1 - Math.pow(1 - cl((t - IA_T.hit)/1.5), 3);   /* 닿자마자 튕겨 나감. 그림 2 빨간 곡선은 같은 순간부터 IA_T.tc 동안 오르내림 */
      wall.position.set(X0 + 0.03 + (1 - a)*0.5 + 0.14*rb, YC, 0); return; }
    const c = IA_T.crush(tb);
    let crush = c*MAXC, x = X0;   /* 뒤(플레이트)에서 앞으로 쌓아 감. 앞 조각부터 접힘 */
    const lens = []; for(let i = NS - 1; i >= 0; i--){ const take = Math.min(SL*(1 - CR), Math.max(0, crush)); crush -= take; lens[i] = SL - take; }
    for(let i = 0; i < NS; i++){ const L = lens[i], f = (SL - L)/(SL*(1 - CR)), m = slices[i]; m.scale.set(L, 1 + 0.12*f, 1 + 0.12*f); m.position.set(x + L/2, YC, 0); x += L; }   /* i = 0 이 플레이트 쪽 */
    const front = x; wall.position.set(front + 0.03 + (1 - a)*0.5, YC, 0); }
  pose(0);
  return { root, pose,
    callouts:[
      { name:'충격 흡수 장치 (찌그러지며 에너지 흡수)', obj:tagIA, at:v => v.copy(slices[NS - 1].position).add(new T.Vector3(0, HY/2, 0.06)), side:'T' },
      { name:'안티 인트루전 플레이트', at:v => v.set(XB + TPL, N.Bt[1] + 0.012, 0.15), side:'T' },
      { name:'앞 벌크헤드', at:v => v.set(N.Bb[0], (N.Bb[1] + N.Bt[1])/2 - 0.08, N.Bb[2]), side:'B' },
    ],
    legends:[ { obj:tagNo, text:'① 장치 없음: 바로 닿아 짧게 멈추고 튕김', color:'#c0392b', anchor:[2.75, 0.02, 0.3], dx:-20, dy:0 },
      { obj:tagYes, text:'② 장치 있음: 찌그러지며 길게 멈춤', color:'#2f6fd0', anchor:[2.75, 0.02, 0.3], dx:-20, dy:0 } ] };
}

/* 그림 2: 힘 – 찌그러진 거리 그래프 (정성, 축에 수치 없음). 두 곡선의 넓이(= 흡수한 에너지)가 같도록 계산.
   장치 없음: 거리 d1 = 0.28 안에 삼각형 꼴 큰 힘(꼭대기 H1), 넓이 = H1 d1 / 2.
   장치 있음: 0.08 동안 F2 까지 오르고 일정, 거리 d2 = 0.96 에서 끝 (사다리꼴), 넓이 = F2 (d2 − 0.04 − 0.04).
   F2 = 0.17 로 두고 H1 = 2 F2 (d2 − 0.08) / d1 */
function IA_GRAPH_BUILD(kit){
  const { T, scene } = kit;
  const root = new T.Group(); scene.add(root);
  const W = (x, y, z) => new T.Vector3(-x, y, z || 0);   /* 화면 오른쪽 = +x */
  /* F2 = 규정 평균 감속 20 g 에 해당하는 높이 (40 g = 2·F2). 장치 있음(파랑): 처음에 솟고 접힐 때마다 오르내리는 불규칙한 힘.
     넓이 ÷ 거리(거리 평균)가 정확히 F2(20 g), 봉우리 약 36 g, 가장 낮은 곳 약 12 g. 장치 없음(빨강): 같은 넓이를 짧은 거리 d1 에 */
  const d1 = 0.28, d2 = 0.96, F2 = 0.15, H1 = 2*F2*d2/d1;
  /* 장치 없음(빨강)도 실제처럼: 짧은 거리에서 가파르게 오르며 첫 충격 봉우리 + 구조가 버티다 꺾이는 출렁임. 넓이 = 파랑과 같음 (봉우리 약 108 g, 거리 평균 약 69 g) */
  const shR = x => { const u = x/d1, e = Math.min(1, Math.max(0, u/0.03))*Math.min(1, Math.max(0, (1 - u)/0.05)), sn = Math.pow(Math.sin(Math.PI*Math.min(1, Math.max(0, u))), 0.6);
    return e*sn*(1 + 0.20*Math.sin(2*Math.PI*4.6*u + 0.9) + 0.10*Math.sin(2*Math.PI*9.7*u + 2.1)) + 0.35*Math.exp(-(((u - 0.12)/0.03)**2)); };
  let sR = 0, xPk = 0, yPk = 0; { const n = 4000; for(let i = 0; i < n; i++){ const x0 = d1*i/n, y0 = shR(x0); sR += (y0 + shR(d1*(i + 1)/n))/2*d1/n; if(y0 > yPk){ yPk = y0; xPk = x0; } } }
  const kR = F2*d2/sR, rigid = x => x <= 0 || x >= d1 ? 0 : kR*shR(x);
  const shape = x => { const u = x/d2, e = Math.min(1, Math.max(0, u/0.02))*Math.min(1, Math.max(0, (1 - u)/0.04));
    return e*(1 + 0.26*Math.sin(2*Math.PI*7.3*u + 0.4) + 0.12*Math.sin(2*Math.PI*13.1*u + 1.3) + 0.08*Math.sin(2*Math.PI*3.1*u) + 0.62*Math.exp(-(((u - 0.04)/0.02)**2))); };
  let sA = 0; { const n = 4000; for(let i = 0; i < n; i++) sA += (shape(d2*i/n) + shape(d2*(i + 1)/n))/2*d2/n; }
  const kA = F2*d2/sA, att = x => x <= 0 || x >= d2 ? 0 : kA*shape(x);
  /* 규정 선: 평균 20 g · 최대 40 g (점선) */
  [[F2, 0x5b6270], [2*F2, 0xc0392b]].forEach(([y, c]) => { const l = new T.Line(new T.BufferGeometry().setFromPoints([W(0, y, 0.005), W(1.02, y, 0.005)]), new T.LineDashedMaterial({color:c, dashSize:0.018, gapSize:0.012})); l.computeLineDistances(); root.add(l); });
  const t20 = new T.Object3D(), t40 = new T.Object3D(); t20.position.copy(W(1.02, F2)); t40.position.copy(W(1.02, 2*F2)); root.add(t20, t40);
  /* 축 */
  const axM = new T.LineBasicMaterial({color:0x3a4550});
  root.add(new T.Line(new T.BufferGeometry().setFromPoints([W(0, 1.08), W(0, 0), W(1.08, 0)]), axM));
  [[W(1.08, 0), W(1.05, 0.015)], [W(1.08, 0), W(1.05, -0.015)], [W(0, 1.08), W(0.015, 1.05)], [W(0, 1.08), W(-0.015, 1.05)]].forEach(pq => root.add(new T.Line(new T.BufferGeometry().setFromPoints(pq), axM)));
  /* 곡선 + 넓이 (매 프레임 거리 p 까지 다시 그림) */
  function curve(fn, col){ const line = new T.Line(new T.BufferGeometry(), new T.LineBasicMaterial({color:col})); const fill = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({color:col, transparent:true, opacity:0.18, side:T.DoubleSide, depthWrite:false}));
    root.add(fill, line);
    return p => { const pts = [], tri = []; const n = 160; for(let i = 0; i <= n; i++){ const x = p*i/n; pts.push(W(x, fn(x), 0.01)); }
      for(let i = 0; i < n; i++){ const a = pts[i], b = pts[i + 1], a0 = W(-a.x, 0), b0 = W(-b.x, 0); tri.push(a0, a, b, a0, b, b0); }
      line.geometry.dispose(); line.geometry = new T.BufferGeometry().setFromPoints(pts);
      fill.geometry.dispose(); fill.geometry = new T.BufferGeometry().setFromPoints(tri); }; }
  const cR = curve(rigid, 0xe5482f), cA = curve(att, 0x2f6fd0);
  const pkR = new T.Object3D(); pkR.position.copy(W(xPk, kR*yPk)); root.add(pkR);
  const plA = new T.Object3D(); plA.position.copy(W(0.62, 2*F2)); root.add(plA);
  const arA = new T.Object3D(); arA.position.copy(W(0.31, F2*0.32)); root.add(arA);
  const axX = new T.Object3D(); axX.position.copy(W(1.08, 0)); root.add(axX);
  const axY = new T.Object3D(); axY.position.copy(W(0, 1.08)); root.add(axY);
  /* 그림 1과 같은 시계: u 0 → 0.5 장치 없음(벽이 닿는 v 0.35 → 0.45 에 짧게 그려짐), 0.5 → 1 장치 있음(v 0.35 → 0.7). 빨간 곡선은 남겨 두고 파란 곡선을 겹침 */
  function pose(u){ const t = u*IA_T.P, A = t < IA_T.B, tb = t - IA_T.B;
    const pR = A ? Math.min(d1, Math.max(0, d1*(t - IA_T.hit)/IA_T.tc)) : d1, pA = A ? 0 : IA_T.crush(tb);
    cR(pR); cA(pA); pkR.visible = pR > 0.6*d1; plA.visible = pA > 0.45; arA.visible = !A && tb >= IA_T.c0 + IA_T.cd; }
  pose(0.9);
  return { root, pose,
    legends:[
      { obj:pkR, text:'장치 없음: δ 짧음 → F 큼', color:'#c0392b', anchor:[0, 0, 0], dx:110, dy:-2 },
      { obj:plA, text:'장치 있음: δ 김 → F 작음 (오르내려도 40 g 아래)', color:'#2f6fd0', anchor:[0, 0, 0], dx:-60, dy:-16 },
      { obj:t20, text:'평균 20 g', color:'#5b6270', anchor:[0, 0, 0], dx:6, dy:0 },
      { obj:t40, text:'최대 40 g', color:'#c0392b', anchor:[0, 0, 0], dx:6, dy:0 },
      { obj:axX, text:'충돌 거리 δ', color:'#3a4550', anchor:[0, 0, 0], dx:0, dy:16, end:true },
      { obj:axY, text:'힘 F = ma', color:'#3a4550', anchor:[0, 0, 0], dx:-8, dy:0, rot:true },
      { obj:arA, text:'넓이 ∫F dδ = 흡수 에너지 E (둘이 같음)', color:'#3a4550', anchor:[0, 0, 0], dx:0, dy:0 },
    ] };
}

/* ============================================================
   프레임 시스템 · 방화벽 카드 그림 2장 (2026-12-01 시안)
   - 그림 1장: REF4 방화벽 셸 · 배터리 · 드라이버. 배터리 쪽 불, 닿은 판 · 접지선 · 프레임이 같은 전위(파란색 표시)
   ============================================================ */
/* REF4 방화벽 셸 (img/3d/ref4s.glb 의 cockpit 메시 = 방화벽 · 시트 · 헤드레스트 세 덩어리 중 방화벽만, m, 소수 셋째 자리): 등 뒤(기운 판) · 어깨(위 양옆 날개) · 옆(아래 옆 판) */
const FW_V = [0.759,0.323,-0.253,0.76,0.322,-0.249,0.762,0.32,-0.25,0.763,0.319,-0.25,0.763,0.319,-0.251,0.763,0.319,-0.251,0.763,0.319,-0.252,0.762,0.317,-0.252,0.762,0.318,-0.251,0.761,0.318,-0.251,0.761,0.318,-0.25,0.761,0.318,-0.25,0.76,0.319,-0.249,0.759,0.32,-0.249,0.759,0.32,-0.249,0.757,0.322,-0.251,0.989,0.108,-0.177,0.992,0.108,-0.174,0.99,0.109,-0.177,0.994,0.104,-0.178,0.989,0.108,-0.176,0.992,0.105,-0.174,0.912,0.179,-0.272,0.914,0.18,-0.272,0.913,0.18,-0.267,0.914,0.18,-0.27,0.912,0.179,-0.267,0.912,0.179,-0.27,0.986,0.111,-0.246,0.987,0.113,-0.246,0.975,0.123,-0.168,0.974,0.122,-0.168,0.678,0.397,-0.253,0.677,0.395,-0.253,1.012,0.087,-0.168,1.013,0.089,-0.168,0.976,0.12,-0.168,1.012,0.087,-0.215,1.001,0.097,-0.215,0.988,0.109,-0.224,0.988,0.112,-0.226,1.013,0.089,-0.215,0.997,0.103,-0.217,0.986,0.113,-0.236,0.985,0.111,-0.23,0.985,0.112,-0.238,0.936,0.156,-0.267,0.938,0.158,-0.267,0.935,0.158,-0.255,0.936,0.159,-0.255,0.919,0.175,-0.246,0.928,0.167,-0.245,0.93,0.163,-0.246,0.919,0.173,-0.246,0.914,0.18,-0.254,0.914,0.18,-0.26,0.913,0.178,-0.254,0.912,0.179,-0.261,0.737,0.34,-0.325,0.739,0.342,-0.325,0.737,0.341,-0.318,0.736,0.341,-0.314,0.737,0.343,-0.314,0.738,0.341,-0.322,0.738,0.342,-0.318,0.695,0.381,-0.321,0.734,0.345,-0.309,0.726,0.353,-0.304,0.713,0.365,-0.304,0.702,0.375,-0.311,0.733,0.344,-0.309,0.727,0.349,-0.305,0.717,0.358,-0.303,0.705,0.37,-0.307,0.698,0.376,-0.314,0.684,0.389,-0.308,0.672,0.402,-0.301,0.685,0.391,-0.308,0.673,0.402,-0.26,0.672,0.401,-0.259,0.675,0.398,-0.255,0.975,0.121,-0.168,0.932,0.16,-0.248,0.915,0.176,-0.248,0.914,0.177,-0.25,0.913,0.178,-0.252,0.735,0.342,-0.312,0.734,0.343,-0.31,0.758,0.321,-0.254,0.759,0.32,-0.255,0.759,0.32,-0.255,0.76,0.319,-0.255,0.76,0.319,-0.255,0.761,0.318,-0.255,0.761,0.318,-0.254,0.761,0.318,-0.254,0.762,0.318,-0.253,0.992,0.105,-0.18,0.99,0.107,-0.18,0.976,0.122,-0.168,0.987,0.113,-0.229,0.932,0.163,-0.247,0.934,0.162,-0.248,0.915,0.179,-0.252,0.916,0.178,-0.25,0.917,0.177,-0.248,0.736,0.344,-0.31,0.737,0.343,-0.312,0.676,0.4,-0.255,0.763,0.319,-0.253,0.763,0.319,-0.254,0.762,0.32,-0.255,0.762,0.32,-0.255,0.761,0.321,-0.255,0.761,0.321,-0.255,0.76,0.322,-0.255,0.991,0.109,-0.18,0.993,0.107,-0.18,0.995,0.105,-0.177,0.757,0.322,0.251,0.758,0.321,0.25,0.759,0.32,0.249,0.759,0.32,0.249,0.76,0.319,0.249,0.76,0.319,0.249,0.761,0.318,0.25,0.761,0.318,0.25,0.761,0.318,0.251,0.762,0.318,0.251,0.762,0.317,0.252,0.763,0.319,0.252,0.763,0.319,0.251,0.763,0.319,0.251,0.763,0.319,0.25,0.762,0.32,0.25,0.761,0.321,0.249,0.759,0.323,0.25,0.989,0.108,0.177,0.993,0.104,0.175,0.99,0.107,0.175,0.989,0.108,0.177,0.995,0.105,0.176,0.991,0.109,0.175,0.993,0.107,0.174,0.914,0.18,0.272,0.912,0.179,0.272,0.912,0.179,0.267,0.912,0.179,0.27,0.913,0.18,0.267,0.914,0.18,0.27,0.987,0.113,0.246,0.986,0.111,0.246,0.974,0.122,0.168,0.975,0.123,0.168,0.677,0.395,0.253,0.678,0.397,0.253,1.013,0.089,0.168,1.012,0.087,0.168,0.976,0.12,0.168,0.977,0.122,0.168,1.013,0.089,0.215,1.003,0.098,0.215,0.989,0.111,0.224,0.988,0.109,0.225,1.011,0.087,0.215,0.996,0.102,0.217,0.985,0.112,0.236,0.987,0.113,0.231,0.986,0.113,0.238,0.938,0.158,0.267,0.936,0.156,0.267,0.936,0.159,0.255,0.935,0.158,0.255,0.918,0.174,0.246,0.927,0.165,0.245,0.93,0.165,0.245,0.92,0.174,0.246,0.913,0.178,0.254,0.912,0.179,0.26,0.914,0.18,0.254,0.914,0.18,0.261,0.739,0.342,0.325,0.737,0.34,0.325,0.738,0.342,0.318,0.737,0.343,0.314,0.736,0.341,0.314,0.738,0.341,0.322,0.737,0.341,0.318,0.695,0.381,0.321,0.733,0.344,0.309,0.727,0.349,0.305,0.719,0.357,0.303,0.709,0.366,0.305,0.701,0.374,0.311,0.734,0.345,0.309,0.726,0.353,0.304,0.716,0.362,0.303,0.707,0.371,0.307,0.699,0.378,0.314,0.685,0.391,0.308,0.672,0.402,0.301,0.684,0.389,0.308,0.671,0.401,0.26,0.673,0.402,0.259,0.676,0.399,0.255,0.976,0.123,0.168,0.987,0.113,0.229,0.934,0.162,0.248,0.932,0.163,0.247,0.917,0.177,0.248,0.916,0.178,0.25,0.915,0.179,0.252,0.737,0.343,0.312,0.736,0.344,0.31,0.759,0.323,0.254,0.76,0.322,0.255,0.761,0.321,0.255,0.761,0.321,0.255,0.762,0.32,0.255,0.762,0.32,0.255,0.763,0.319,0.254,0.763,0.319,0.253,0.994,0.106,0.18,0.992,0.108,0.18,0.99,0.109,0.178,0.975,0.121,0.168,0.986,0.111,0.229,0.986,0.11,0.227,0.931,0.162,0.247,0.932,0.16,0.248,0.913,0.178,0.252,0.914,0.177,0.25,0.915,0.176,0.248,0.734,0.343,0.31,0.735,0.342,0.312,0.674,0.398,0.255,0.762,0.318,0.253,0.761,0.318,0.254,0.761,0.318,0.254,0.761,0.318,0.255,0.76,0.319,0.255,0.76,0.319,0.255,0.759,0.32,0.255,0.759,0.32,0.255,0.758,0.321,0.254,0.989,0.108,0.178,0.989,0.108,0.179,0.99,0.107,0.179,0.991,0.106,0.18,0.993,0.105,0.18,0.994,0.104,0.178,0.76,0.316,0.252,0.76,0.316,0.251,0.76,0.316,0.251,0.76,0.317,0.25,0.759,0.317,0.25,0.759,0.317,0.249,0.758,0.318,0.249,0.758,0.318,0.249,0.757,0.319,0.249,0.757,0.319,0.25,0.756,0.32,0.252,0.756,0.32,-0.251,0.76,0.316,-0.252,0.76,0.316,-0.253,0.76,0.316,-0.254,0.759,0.317,-0.255,0.757,0.319,-0.255,0.76,0.319,-0.255,0.988,0.106,-0.177,0.992,0.102,-0.178,0.991,0.103,-0.18,0.989,0.105,-0.18,0.988,0.106,-0.179,0.988,0.106,-0.179,0.988,0.106,-0.178,0.992,0.106,-0.18,0.99,0.107,-0.179,0.989,0.108,-0.179,0.989,0.108,-0.178,0.988,0.106,0.176,0.99,0.104,0.174,0.992,0.102,0.176,1.01,0.086,0.163,0.979,0.115,0.162,0.978,0.116,0.161,0.977,0.116,0.161,0.977,0.116,0.16,0.977,0.116,0.16,0.977,0.116,0.16,0.977,0.116,0.141,0.977,0.116,0.14,0.977,0.116,0.139,0.977,0.116,0.139,0.978,0.116,0.138,0.978,0.115,0.138,0.979,0.115,0.138,0.979,0.114,0.138,0.98,0.114,0.138,1.01,0.086,0.138,1.01,0.086,-0.138,0.98,0.114,-0.138,0.979,0.115,-0.138,0.978,0.115,-0.138,0.978,0.116,-0.139,0.977,0.116,-0.139,0.977,0.116,-0.14,0.977,0.116,-0.14,0.977,0.116,-0.141,0.977,0.116,-0.16,0.977,0.116,-0.16,0.977,0.116,-0.161,0.977,0.116,-0.161,0.978,0.116,-0.162,0.978,0.115,-0.162,0.979,0.115,-0.162,0.979,0.114,-0.162,0.98,0.114,-0.163,1.01,0.086,-0.163,1.01,0.086,-0.2,0.666,0.403,-0.299,0.666,0.403,0.299,1.01,0.086,0.2,0.757,0.319,0.255,0.759,0.317,0.255,0.76,0.316,0.254,0.76,0.316,0.253,0.757,0.319,-0.249,0.758,0.318,-0.249,0.758,0.318,-0.249,0.759,0.317,-0.249,0.759,0.317,-0.25,0.76,0.317,-0.25,0.76,0.316,-0.251,0.76,0.316,-0.251,0.992,0.103,0.179,0.99,0.105,0.181,0.988,0.106,0.179,0.988,0.106,0.179,0.988,0.106,0.178,0.988,0.106,-0.177,0.989,0.105,-0.175,0.991,0.103,-0.175,0.978,0.118,0.141,0.978,0.118,0.16,0.981,0.115,0.138,0.98,0.116,0.138,0.98,0.117,0.138,0.979,0.117,0.139,0.979,0.118,0.139,0.978,0.118,0.14,0.978,0.118,0.14,1.012,0.087,0.138,1.012,0.087,-0.138,0.981,0.115,-0.138,0.978,0.118,-0.141,0.978,0.118,-0.14,0.979,0.118,-0.139,0.979,0.117,-0.139,0.979,0.117,-0.138,0.98,0.117,-0.138,0.98,0.116,-0.138,0.981,0.116,-0.138,0.978,0.118,-0.16,0.981,0.116,-0.162,0.98,0.117,-0.162,0.979,0.117,-0.161,0.979,0.118,-0.161,0.978,0.118,-0.16,0.978,0.118,-0.16,1.012,0.087,-0.163,1.012,0.087,-0.2,0.668,0.404,-0.299,0.668,0.404,0.299,1.012,0.087,0.2,1.012,0.087,0.163,0.981,0.115,0.163,0.978,0.118,0.16,0.979,0.118,0.161,0.979,0.117,0.161,0.979,0.117,0.162,0.98,0.117,0.162,0.98,0.116,0.162,0.981,0.116,0.162,0.76,0.319,-0.249,0.989,0.108,-0.176,0.993,0.105,-0.175,0.638,0.452,0.271,0.641,0.447,0.269,0.64,0.448,0.268,0.64,0.449,0.268,0.639,0.45,0.268,0.643,0.447,0.271,0.64,0.451,0.269,0.641,0.45,0.268,0.642,0.449,0.268,0.642,0.448,0.269,0.638,0.452,-0.271,0.641,0.446,-0.272,0.64,0.448,-0.274,0.638,0.451,-0.274,0.643,0.447,-0.272,0.64,0.452,-0.273,0.641,0.449,-0.274,0.666,0.403,0.299,0.613,0.498,0.262,0.611,0.497,0.262,0.613,0.498,-0.262,0.611,0.497,-0.262,0.666,0.403,-0.299,0.642,0.449,0.274,0.64,0.451,0.274,0.64,0.453,0.272,0.642,0.448,-0.27,0.642,0.448,-0.269,0.642,0.449,-0.268,0.641,0.45,-0.268,0.64,0.452,-0.27,0.638,0.45,0.274,0.64,0.448,0.274,0.641,0.446,0.272,0.639,0.45,-0.268,0.64,0.448,-0.268,0.64,0.447,-0.269,0.641,0.446,-0.27,0.649,0.724,0.237,0.649,0.723,0.235,0.647,0.726,0.234,0.648,0.724,0.235,0.648,0.724,0.235,0.649,0.724,0.235,0.647,0.727,0.236,0.648,0.724,0.237,0.648,0.724,0.237,0.647,0.725,0.237,0.649,0.599,0.273,0.649,0.598,0.271,0.649,0.602,0.27,0.649,0.602,0.27,0.648,0.602,0.27,0.647,0.601,0.27,0.648,0.599,0.271,0.649,0.603,0.272,0.648,0.599,0.273,0.647,0.601,0.272,0.647,0.602,0.272,0.648,0.602,0.272,0.648,0.603,0.272,0.65,0.473,0.306,0.648,0.477,0.305,0.648,0.474,0.306,0.648,0.477,0.307,0.648,0.474,0.308,0.647,0.476,0.307,0.662,0.745,0.234,0.662,0.745,0.232,0.662,0.411,0.328,0.662,0.41,0.326,0.587,0.539,0.278,0.587,0.539,0.276,0.564,0.745,0.213,0.564,0.745,0.215,0.651,0.727,0.237,0.65,0.725,0.237,0.65,0.725,0.237,0.65,0.724,0.237,0.649,0.724,0.237,0.649,0.603,0.272,0.65,0.603,0.272,0.65,0.602,0.272,0.65,0.602,0.272,0.651,0.602,0.272,0.651,0.601,0.273,0.651,0.6,0.273,0.65,0.6,0.273,0.65,0.599,0.273,0.65,0.599,0.273,0.649,0.599,0.273,0.649,0.477,0.307,0.65,0.477,0.307,0.65,0.477,0.307,0.65,0.477,0.307,0.651,0.476,0.308,0.651,0.475,0.308,0.65,0.474,0.308,0.65,0.724,0.236,0.65,0.724,0.236,0.65,0.724,0.236,0.651,0.724,0.235,0.651,0.726,0.235,0.649,0.727,0.234,0.65,0.598,0.271,0.65,0.599,0.271,0.65,0.599,0.271,0.651,0.599,0.271,0.651,0.6,0.271,0.651,0.6,0.271,0.651,0.601,0.27,0.651,0.601,0.27,0.65,0.602,0.27,0.65,0.602,0.27,0.65,0.602,0.27,0.651,0.475,0.306,0.651,0.476,0.306,0.651,0.476,0.305,0.65,0.477,0.305,0.65,0.477,0.305,0.65,0.477,0.305,0.53,0.745,0.118,0.562,0.745,0.214,0.528,0.745,0.119,0.585,0.539,0.277,0.53,0.638,0.118,0.528,0.638,0.119,0.53,0.723,0.076,0.53,0.723,0.077,0.53,0.723,0.077,0.53,0.723,0.078,0.53,0.723,0.078,0.53,0.723,0.079,0.53,0.723,0.079,0.53,0.724,0.08,0.528,0.725,0.076,0.528,0.724,0.076,0.528,0.723,0.076,0.528,0.723,0.077,0.528,0.723,0.077,0.528,0.723,0.078,0.528,0.723,0.078,0.528,0.723,0.079,0.528,0.723,0.079,0.53,0.664,0.08,0.53,0.664,0.076,0.53,0.663,0.078,0.528,0.665,0.076,0.528,0.662,0.078,0.528,0.665,0.08,0.528,0.638,0.118,0.53,0.638,0.058,0.528,0.638,0.058,0.53,0.745,0.058,0.528,0.745,0.058,0.528,0.745,0.118,0.528,0.725,0.08,0.528,0.727,0.078,0.528,0.666,0.08,0.528,0.666,0.079,0.528,0.666,0.079,0.528,0.667,0.078,0.528,0.667,0.078,0.528,0.666,0.077,0.528,0.666,0.077,0.528,0.666,0.076,0.53,0.727,0.079,0.53,0.725,0.076,0.53,0.666,0.08,0.53,0.666,0.079,0.53,0.666,0.079,0.53,0.667,0.078,0.53,0.667,0.078,0.53,0.666,0.077,0.53,0.666,0.077,0.53,0.666,0.076,0.53,0.666,0.076,0.636,0.451,0.272,0.639,0.445,0.27,0.638,0.447,0.268,0.637,0.45,0.269,0.636,0.45,-0.272,0.639,0.445,-0.273,0.637,0.448,-0.274,0.528,0.637,-0.118,0.53,0.638,-0.118,0.528,0.637,0.118,0.66,0.409,0.326,0.585,0.538,0.276,0.66,0.409,0.276,0.662,0.41,0.276,0.618,0.481,0.248,0.62,0.482,0.248,0.618,0.481,-0.248,0.62,0.482,-0.248,0.66,0.409,-0.276,0.662,0.41,-0.276,0.66,0.409,-0.326,0.662,0.41,-0.326,0.585,0.538,-0.276,0.587,0.539,-0.276,0.637,0.448,0.274,0.639,0.446,0.273,0.636,0.45,-0.269,0.638,0.448,-0.268,0.639,0.446,-0.269,0.53,0.665,-0.076,0.53,0.662,-0.078,0.528,0.664,-0.08,0.528,0.664,-0.076,0.528,0.663,-0.078,0.53,0.725,-0.076,0.53,0.724,-0.076,0.53,0.723,-0.076,0.53,0.723,-0.077,0.53,0.723,-0.077,0.53,0.723,-0.078,0.53,0.723,-0.078,0.53,0.723,-0.079,0.53,0.723,-0.079,0.528,0.725,-0.08,0.528,0.724,-0.076,0.528,0.723,-0.076,0.528,0.723,-0.077,0.528,0.723,-0.077,0.528,0.723,-0.078,0.528,0.723,-0.078,0.528,0.723,-0.079,0.528,0.723,-0.079,0.528,0.745,-0.118,0.53,0.745,-0.118,0.53,0.745,-0.058,0.528,0.745,-0.058,0.53,0.638,-0.058,0.528,0.638,-0.058,0.528,0.638,-0.118,0.528,0.666,-0.08,0.528,0.666,-0.079,0.528,0.666,-0.079,0.528,0.667,-0.078,0.528,0.667,-0.078,0.528,0.666,-0.077,0.528,0.666,-0.077,0.528,0.666,-0.076,0.528,0.666,-0.076,0.528,0.727,-0.077,0.53,0.665,-0.08,0.53,0.666,-0.08,0.53,0.666,-0.079,0.53,0.666,-0.079,0.53,0.667,-0.078,0.53,0.667,-0.078,0.53,0.666,-0.077,0.53,0.666,-0.077,0.53,0.666,-0.076,0.53,0.725,-0.08,0.53,0.727,-0.078,0.649,0.724,-0.237,0.649,0.723,-0.235,0.65,0.724,-0.236,0.65,0.724,-0.236,0.65,0.724,-0.236,0.651,0.724,-0.235,0.651,0.726,-0.235,0.65,0.727,-0.234,0.648,0.728,-0.236,0.651,0.726,-0.237,0.65,0.725,-0.237,0.65,0.725,-0.237,0.65,0.724,-0.237,0.649,0.724,-0.237,0.648,0.598,-0.271,0.65,0.598,-0.271,0.65,0.599,-0.271,0.65,0.599,-0.271,0.651,0.599,-0.271,0.651,0.6,-0.271,0.651,0.6,-0.271,0.651,0.601,-0.27,0.651,0.601,-0.27,0.65,0.602,-0.27,0.65,0.602,-0.27,0.65,0.602,-0.27,0.649,0.602,-0.27,0.649,0.603,-0.272,0.649,0.603,-0.272,0.65,0.603,-0.272,0.65,0.602,-0.272,0.65,0.602,-0.272,0.651,0.602,-0.272,0.651,0.601,-0.273,0.651,0.6,-0.273,0.65,0.6,-0.273,0.65,0.599,-0.273,0.65,0.599,-0.273,0.649,0.599,-0.273,0.648,0.473,-0.306,0.651,0.474,-0.306,0.651,0.475,-0.306,0.651,0.476,-0.306,0.651,0.476,-0.305,0.65,0.477,-0.305,0.65,0.477,-0.305,0.65,0.477,-0.305,0.649,0.477,-0.305,0.649,0.478,-0.307,0.649,0.477,-0.307,0.65,0.477,-0.307,0.65,0.477,-0.307,0.65,0.477,-0.307,0.651,0.476,-0.308,0.651,0.476,-0.308,0.65,0.474,-0.308,0.662,0.411,-0.328,0.662,0.745,-0.234,0.662,0.745,-0.232,0.587,0.539,-0.278,0.564,0.745,-0.215,0.564,0.745,-0.213,0.648,0.724,-0.237,0.648,0.724,-0.237,0.647,0.725,-0.237,0.648,0.599,-0.273,0.647,0.601,-0.272,0.647,0.602,-0.272,0.648,0.602,-0.272,0.648,0.603,-0.272,0.647,0.474,-0.308,0.647,0.477,-0.307,0.647,0.726,-0.234,0.648,0.724,-0.235,0.648,0.724,-0.235,0.649,0.724,-0.235,0.649,0.602,-0.27,0.648,0.602,-0.27,0.647,0.601,-0.27,0.648,0.477,-0.305,0.647,0.475,-0.305,0.528,0.745,-0.119,0.562,0.745,-0.214,0.585,0.539,-0.277,0.528,0.638,-0.119];
const FW_F = [5,6,7,5,7,8,4,8,9,4,5,8,3,9,10,3,4,9,2,10,11,2,3,10,1,11,12,1,2,11,1,12,13,1,13,14,1,14,15,0,1,15,118,19,21,17,118,21,17,21,20,18,17,20,18,20,16,24,26,27,25,24,27,23,27,22,23,25,27,29,45,28,29,43,45,33,31,30,33,30,32,36,35,99,34,35,36,37,35,34,37,41,35,41,37,38,42,41,38,42,38,39,40,42,39,43,44,45,28,46,47,28,47,29,47,46,48,49,47,48,51,52,53,50,51,53,55,54,56,55,56,57,24,57,26,24,55,57,22,58,59,22,59,23,59,58,63,64,63,60,62,60,61,62,64,60,67,66,70,67,70,71,67,71,72,68,67,72,68,72,73,69,68,73,69,73,74,65,69,74,77,65,75,77,75,76,76,79,78,79,33,80,75,79,76,75,33,79,73,33,75,73,75,74,65,74,75,72,33,73,14,33,15,13,33,14,15,33,72,71,88,15,71,15,72,70,89,88,70,88,71,87,90,89,87,89,70,86,91,90,86,90,87,61,91,86,61,92,91,60,92,61,60,93,92,63,93,60,58,93,63,58,94,93,31,33,13,31,12,11,31,13,12,83,11,10,84,83,10,84,10,9,53,31,11,53,11,83,85,84,9,85,9,8,36,81,31,56,85,8,56,8,7,57,56,7,52,31,53,26,57,7,26,7,96,27,26,96,22,94,58,22,27,96,22,95,94,22,96,95,21,36,20,16,20,36,98,16,36,98,36,31,34,21,19,34,36,21,39,98,31,39,31,52,44,39,52,44,52,82,39,97,98,44,82,48,45,44,48,38,97,39,38,19,97,38,34,19,28,48,46,28,45,48,37,34,38,78,108,32,77,78,32,77,76,78,69,77,32,65,77,69,68,69,32,0,32,1,0,68,32,67,68,0,66,67,0,66,0,115,106,66,115,106,115,114,107,106,114,107,114,113,62,107,113,62,113,112,64,62,112,64,112,111,63,64,111,59,111,110,59,63,111,30,1,32,30,2,1,105,3,2,104,3,105,104,4,3,50,105,2,50,2,30,103,4,104,103,5,4,54,5,103,54,6,5,51,50,30,55,6,54,24,6,55,24,109,6,25,109,24,23,59,110,23,109,25,23,110,109,101,51,30,18,99,17,116,30,99,116,99,18,35,17,99,35,118,17,40,30,116,40,101,30,100,102,101,100,101,40,42,116,117,42,40,116,43,49,102,43,102,100,41,117,118,41,42,117,41,118,35,29,47,49,29,49,43,87,70,66,87,66,106,86,106,107,86,87,106,61,107,62,61,86,107,108,80,33,108,33,32,108,79,80,78,79,108,99,81,36,30,31,81,30,81,99,44,43,100,44,100,40,39,44,40,52,51,101,52,101,102,82,52,102,48,102,49,48,82,102,85,56,54,85,54,103,84,103,104,84,85,103,83,104,105,83,84,104,53,105,50,53,83,105,18,16,98,116,18,98,117,98,97,117,116,98,117,97,19,118,117,19,0,15,88,0,88,89,115,0,89,114,89,90,114,90,91,114,115,89,113,91,92,113,114,91,112,92,93,112,113,92,111,93,94,111,112,93,110,94,95,110,111,94,109,95,96,109,110,95,6,96,7,6,109,96,128,129,130,128,130,131,127,131,132,127,128,131,126,132,133,126,127,132,125,133,134,125,126,133,124,134,135,124,125,134,123,124,135,122,123,135,121,122,135,120,135,136,120,121,135,119,120,136,119,136,214,138,250,141,138,141,143,139,138,143,139,143,142,140,142,224,140,139,142,137,140,224,146,148,149,147,146,149,145,149,144,145,147,149,151,168,150,151,166,168,155,153,152,155,152,154,159,157,158,156,157,159,160,157,156,160,164,157,164,160,161,165,164,161,165,161,162,163,165,162,166,167,168,150,169,170,150,170,151,170,169,171,172,170,171,174,175,176,173,174,176,178,177,179,178,179,180,146,180,148,146,178,180,144,181,182,144,182,145,182,181,186,187,186,183,185,183,184,185,187,183,190,189,194,190,194,195,191,195,196,191,190,195,192,196,197,192,191,196,193,192,197,193,197,198,188,193,198,201,188,199,201,199,200,200,203,202,203,155,204,199,203,200,199,155,203,197,155,199,197,199,198,188,198,199,196,155,197,135,155,136,214,155,196,214,136,155,195,214,196,194,215,214,194,214,195,213,216,215,213,215,194,212,217,216,212,216,213,184,217,212,184,218,217,183,218,184,183,219,218,186,219,183,181,219,186,181,220,219,153,155,135,153,135,134,209,134,133,210,209,133,210,133,132,176,153,134,176,134,209,211,210,132,211,132,131,159,205,153,179,211,131,179,131,130,180,179,130,175,153,176,148,180,130,148,130,221,149,148,221,144,220,181,144,149,221,144,221,220,208,153,175,224,142,159,143,159,142,224,159,153,223,224,153,156,143,141,156,141,222,156,159,143,162,223,153,162,153,208,206,162,208,206,208,207,167,207,171,167,206,207,168,167,171,161,222,223,161,223,162,161,156,222,150,171,169,150,168,171,160,156,161,202,235,154,201,202,154,201,200,202,193,201,154,188,201,193,192,193,154,191,192,154,120,119,154,121,120,154,122,121,154,119,191,154,190,191,119,190,119,244,189,190,244,189,244,243,233,189,243,233,243,242,234,233,242,234,242,241,185,234,241,185,241,240,187,185,240,187,240,239,186,187,239,182,239,238,182,186,239,152,122,154,152,123,122,152,124,123,152,125,124,232,126,125,231,126,232,231,127,126,173,232,125,173,125,152,230,127,231,230,128,127,158,152,225,177,128,230,177,129,128,174,173,152,178,129,177,146,129,178,146,236,129,147,236,146,145,182,238,145,236,147,145,237,236,145,238,237,228,174,152,140,158,139,137,158,140,245,158,137,246,152,158,246,158,245,247,152,246,157,139,158,157,250,138,157,138,139,163,247,248,163,152,247,227,152,163,227,228,152,226,229,228,226,228,227,165,163,248,166,172,229,166,229,226,165,248,249,164,249,250,164,165,249,164,250,157,151,170,172,151,172,166,213,194,189,213,189,233,212,233,234,212,213,233,184,234,185,184,212,234,235,204,155,235,155,154,235,203,204,202,203,235,158,205,159,225,205,158,152,153,205,152,205,225,167,166,226,206,226,227,206,167,226,162,206,227,162,227,163,175,174,228,208,228,229,208,175,228,207,208,229,171,229,172,171,207,229,211,179,177,211,177,230,210,230,231,210,211,230,209,231,232,209,210,231,176,232,173,176,209,232,245,137,224,246,245,224,247,224,223,247,246,224,248,247,223,248,223,222,249,248,222,250,249,222,250,222,141,244,119,214,244,214,215,243,244,215,242,215,216,242,216,217,242,243,215,241,217,218,241,242,217,240,218,219,240,241,218,239,219,220,239,240,219,238,239,220,237,238,220,236,220,221,236,237,220,129,221,130,129,236,221,251,129,128,252,251,128,253,128,127,253,252,128,254,127,126,254,253,127,255,126,125,255,125,124,255,254,126,256,255,124,257,124,123,257,123,122,257,256,124,258,257,122,259,122,121,259,258,122,260,121,120,260,120,119,260,259,121,261,260,119,264,263,7,264,7,96,265,96,95,265,95,94,265,264,96,266,94,93,266,265,94,266,93,92,266,92,268,266,268,90,267,266,90,267,90,89,267,89,88,262,88,15,262,267,88,271,270,19,271,19,276,272,271,276,272,276,98,272,98,277,273,277,278,273,272,277,274,278,279,274,273,278,275,279,16,275,274,279,269,275,16,282,250,138,281,282,138,281,138,139,280,281,139,280,139,140,280,140,137,270,271,319,270,319,318,272,319,271,342,270,318,317,340,341,317,341,342,317,342,318,316,269,340,316,340,317,315,275,269,315,269,316,314,275,315,313,275,314,313,274,275,312,273,274,312,274,313,265,272,273,265,266,319,265,319,272,264,273,312,264,265,273,263,312,311,263,264,312,334,263,311,334,311,310,333,310,309,333,334,310,332,308,307,332,309,308,332,333,309,331,307,306,331,332,307,330,306,305,330,331,306,299,301,300,320,266,267,320,267,262,298,301,299,297,302,301,297,301,298,296,303,302,296,302,297,295,303,296,294,304,303,294,303,295,293,304,294,293,305,304,292,305,293,281,283,282,335,282,283,335,283,322,284,283,281,280,284,281,336,335,322,339,285,284,339,284,280,338,285,339,337,285,338,254,290,289,254,291,290,255,292,291,255,291,254,253,289,288,253,254,289,256,292,255,256,305,292,256,330,305,252,288,287,252,253,288,257,328,329,257,329,330,257,330,256,251,287,286,251,252,287,258,327,328,258,328,257,326,251,286,326,286,285,326,285,337,259,327,258,325,337,336,325,336,322,325,326,337,260,320,262,260,262,327,260,327,259,324,325,322,321,320,260,321,261,323,321,323,324,321,260,261,319,266,320,321,324,322,276,19,371,19,370,371,98,276,371,386,370,19,364,21,385,364,386,21,364,370,386,364,385,16,365,16,279,365,364,16,366,365,279,366,278,277,366,279,278,93,94,371,95,277,98,95,371,94,95,98,371,92,93,371,96,366,277,96,367,366,96,277,95,7,367,96,7,368,367,8,368,7,8,369,368,9,369,8,9,363,369,10,356,355,10,355,363,10,363,9,11,357,356,11,356,10,12,357,11,352,353,354,372,268,92,372,90,268,372,89,90,372,88,89,372,15,88,345,352,354,345,354,362,346,362,361,346,345,362,347,346,361,347,360,359,347,361,360,348,347,359,348,359,358,349,348,358,349,358,357,349,357,12,250,375,138,250,374,375,376,139,138,376,138,375,249,374,250,140,139,376,140,376,383,248,374,249,137,383,382,137,140,383,245,381,380,245,382,381,245,137,382,246,380,379,246,245,380,247,246,379,126,344,343,126,343,351,125,351,350,125,126,351,127,344,126,127,377,344,124,350,349,124,349,12,124,125,350,128,378,377,128,377,127,123,12,384,123,124,12,129,379,378,129,378,128,122,13,14,122,384,13,122,123,384,236,247,379,236,379,129,121,122,14,237,248,247,237,374,248,237,247,236,120,14,15,120,121,14,120,15,372,238,374,237,239,374,238,373,120,372,373,119,120,373,244,119,373,243,244,373,242,243,373,241,242,371,372,92,373,374,241,241,374,240,240,374,239,322,375,374,322,283,375,375,284,376,375,283,284,352,298,299,352,345,298,352,300,353,299,300,352,300,354,353,300,301,354,370,317,318,370,364,317,318,371,370,318,319,371,319,320,372,371,319,372,321,372,320,373,372,321,373,322,374,373,321,322,309,369,363,310,368,369,310,369,309,311,367,368,311,368,310,312,366,367,312,367,311,313,365,366,313,366,312,314,365,313,315,364,365,315,365,314,316,364,315,317,364,316,308,309,363,308,363,355,301,362,354,302,361,362,302,362,301,303,359,360,303,360,361,303,361,302,304,358,359,304,359,303,305,357,358,305,358,304,306,356,357,306,357,305,307,355,356,307,356,306,308,355,307,290,351,343,291,350,351,291,351,290,292,349,350,292,350,291,293,348,349,293,349,292,294,347,348,294,348,293,295,347,294,296,346,347,296,347,295,297,345,346,297,346,296,298,345,297,289,290,343,289,343,344,284,383,376,284,382,383,284,380,381,284,381,382,285,379,380,285,380,284,286,378,379,286,379,285,287,377,378,287,378,286,288,344,377,288,377,287,289,344,288,280,137,245,339,245,246,339,280,245,338,246,247,338,339,246,337,247,248,337,338,247,336,337,248,336,248,249,335,336,249,335,249,250,282,335,250,340,269,16,340,16,385,341,340,385,341,385,21,342,21,386,342,341,21,342,386,19,270,342,19,327,15,14,327,262,15,328,14,13,328,327,14,329,13,384,329,328,13,330,384,12,330,329,384,331,12,11,331,330,12,332,11,10,332,331,11,333,10,9,333,332,10,334,9,8,334,8,7,334,333,9,263,334,7,261,119,244,323,261,244,323,244,243,323,243,242,324,242,241,324,323,242,324,241,240,324,240,239,324,239,238,325,238,237,325,237,236,325,324,238,326,236,129,326,325,236,251,326,129,388,392,396,388,420,392,389,396,395,389,388,396,390,395,394,390,389,395,391,394,393,391,390,394,387,391,393,387,393,412,399,401,403,399,398,401,400,403,402,400,399,403,397,402,417,397,400,402,404,405,406,373,405,404,406,405,407,406,407,408,407,372,409,407,409,408,373,409,372,373,404,409,403,401,372,413,372,401,402,403,372,414,372,413,407,416,417,407,417,402,407,402,372,396,373,372,396,372,414,395,396,414,395,414,415,392,373,396,394,395,415,394,415,416,410,373,392,411,373,410,405,416,407,405,411,412,405,412,393,405,393,394,405,373,411,405,394,416,399,409,398,424,398,409,400,409,399,423,424,409,408,397,421,408,400,397,408,409,400,404,423,409,388,423,404,389,423,388,389,422,423,420,388,404,390,422,389,390,421,422,419,420,404,418,419,404,406,408,421,406,387,418,406,421,390,406,390,391,406,418,404,406,391,387,421,397,417,421,417,416,422,416,415,422,421,416,423,414,413,423,415,414,423,422,415,424,423,413,398,413,401,398,424,413,418,387,412,418,412,411,419,411,410,419,418,411,420,410,392,420,419,410,427,490,431,427,431,434,428,427,434,429,434,433,429,428,434,430,433,432,430,429,433,426,432,425,426,430,432,438,437,442,438,442,447,439,447,446,439,438,447,440,446,445,440,439,446,440,445,444,441,440,444,441,444,443,436,443,435,436,441,443,449,451,453,450,449,453,450,453,452,448,450,452,454,456,457,455,454,457,457,458,459,456,458,457,455,460,461,454,455,461,431,454,461,434,431,461,462,454,431,445,434,461,445,433,434,444,445,461,446,433,445,446,432,433,444,461,458,447,432,446,442,466,425,442,425,432,442,432,447,467,466,442,468,465,466,468,466,467,469,463,464,469,464,465,469,465,468,443,444,458,470,463,469,471,462,463,471,454,462,471,463,470,435,443,458,451,458,453,451,435,458,478,476,477,478,477,435,478,435,451,479,476,478,480,476,479,480,474,475,480,475,476,481,474,480,482,474,481,482,473,474,456,453,458,456,483,484,456,484,452,456,452,453,456,454,472,472,454,471,456,472,473,456,473,483,483,473,482,427,460,455,490,427,455,489,490,455,428,460,427,440,460,428,439,428,429,439,429,430,439,440,428,440,459,460,438,439,430,437,426,485,437,430,426,437,438,430,501,485,486,501,437,485,500,501,486,441,459,440,499,486,487,499,487,488,499,500,486,498,499,488,497,488,489,497,489,455,497,498,488,436,459,441,449,459,436,450,459,449,507,449,436,507,436,491,506,491,492,506,507,491,505,506,492,505,492,493,505,493,494,504,505,494,503,504,494,503,494,495,457,459,450,457,448,502,457,450,448,457,496,455,496,497,455,457,495,496,457,502,495,502,503,495,448,452,484,502,484,483,502,448,484,502,483,482,503,482,481,503,502,482,504,481,480,504,503,481,505,480,479,505,504,480,506,479,478,506,505,479,507,478,451,507,506,478,449,507,451,436,435,477,491,477,476,491,436,477,492,476,475,492,491,476,493,475,474,493,492,475,494,474,473,494,493,474,495,473,472,495,494,473,496,495,472,496,472,471,497,471,470,497,496,471,498,470,469,498,497,470,499,469,468,499,498,469,500,468,467,500,499,468,501,467,442,501,500,467,437,501,442,485,426,425,485,466,465,485,425,466,486,465,464,486,485,465,487,464,463,487,486,464,488,463,462,488,487,463,489,488,462,490,489,462,490,462,431,459,461,460,458,461,459,509,508,510,460,508,509,509,459,460,509,511,459,459,513,512,459,511,513,508,513,510,508,512,513,509,510,513,509,513,511,460,512,508,460,459,512,554,522,523,514,523,524,514,554,523,515,524,525,515,514,524,516,525,526,516,515,525,517,526,527,517,516,526,518,527,528,518,517,527,519,528,529,519,518,528,520,529,530,520,519,529,521,530,543,521,520,530,532,534,535,533,532,535,531,533,535,531,535,536,537,538,512,537,539,538,538,541,540,538,539,541,540,542,508,540,541,542,536,535,537,535,539,537,534,539,535,542,545,536,542,536,537,543,545,542,530,546,545,530,545,543,529,546,530,529,547,546,529,548,547,528,548,529,527,548,528,527,549,548,526,549,527,526,550,549,526,551,550,525,551,526,525,552,551,524,552,525,523,552,524,523,534,552,544,543,542,541,539,534,541,522,544,541,523,522,541,534,523,541,544,542,533,512,538,533,531,512,532,533,538,508,531,555,508,512,531,521,508,555,520,521,555,520,555,556,520,556,557,519,520,557,519,557,558,518,519,558,518,558,559,517,518,559,516,517,559,516,559,560,516,560,561,553,508,521,515,516,561,515,561,562,514,515,562,514,562,563,554,514,563,540,532,538,540,553,554,540,554,563,540,508,553,540,563,532,512,542,537,512,508,542,531,536,545,555,545,546,555,531,545,556,546,547,556,555,546,557,547,548,557,556,547,558,548,549,558,557,548,559,549,550,559,558,549,560,550,551,560,559,550,561,560,551,562,551,552,562,561,551,563,552,534,563,562,552,532,563,534,553,521,543,553,543,544,554,544,522,554,553,544,565,420,388,566,565,388,566,388,389,566,389,390,566,390,391,567,566,391,567,391,387,564,567,387,569,398,399,570,569,399,570,399,400,568,570,400,568,400,397,512,572,571,573,512,571,574,459,575,457,459,574,457,574,576,457,576,577,579,577,576,579,576,578,579,578,580,579,580,581,582,581,580,583,581,582,583,582,584,583,584,585,587,585,584,587,584,586,569,584,582,570,584,569,592,569,582,591,592,582,580,591,582,580,568,590,580,590,591,586,570,568,586,584,570,586,568,580,571,586,580,566,576,565,589,565,576,574,588,589,574,589,576,578,576,566,578,566,567,578,567,564,573,580,578,573,571,580,575,564,588,575,573,578,575,588,574,575,578,564,399,583,585,399,398,583,424,583,398,400,399,585,423,583,424,422,583,423,581,583,422,581,397,400,581,421,397,581,422,421,587,581,400,587,400,585,572,581,587,389,388,577,420,577,388,419,577,420,457,419,418,457,577,419,579,390,389,579,391,390,579,387,391,579,581,572,579,418,387,579,389,577,512,579,572,459,457,418,459,418,579,459,579,512,572,586,571,572,587,586,575,512,573,459,512,575,590,568,397,590,397,421,591,590,421,591,421,422,592,422,423,592,591,422,592,423,424,569,424,398,569,592,424,564,387,418,588,564,418,588,418,419,589,588,419,589,419,420,565,589,420,594,633,595,594,595,597,594,597,596,593,594,596,606,607,615,606,642,607,605,615,614,605,606,615,604,614,613,604,605,614,603,613,612,603,604,613,602,612,611,602,603,612,601,611,610,601,602,611,600,610,609,600,601,610,599,609,608,599,600,609,598,599,608,617,619,618,617,616,619,619,620,618,619,621,620,620,622,572,621,622,620,597,622,621,597,595,622,596,597,621,616,595,623,616,622,595,607,616,623,615,623,624,615,624,625,615,607,623,614,625,626,614,615,625,613,626,627,613,614,626,612,613,627,611,627,628,611,628,629,611,612,627,610,629,630,610,611,629,609,630,631,609,610,630,632,616,607,608,609,631,619,596,621,619,631,596,619,608,631,619,632,608,619,616,632,633,594,572,594,620,572,593,620,594,617,634,633,617,633,572,642,634,617,606,635,634,606,634,642,605,635,606,605,636,635,605,637,636,604,637,605,603,638,637,603,637,604,602,638,603,602,639,638,602,640,639,601,641,640,601,640,602,600,641,601,599,593,641,599,641,600,643,642,617,618,620,593,618,599,598,618,593,599,618,643,617,618,598,643,617,622,616,617,572,622,598,608,632,643,598,632,642,632,607,642,643,632,593,596,631,593,631,630,641,630,629,641,593,630,640,629,628,640,641,629,639,628,627,639,640,628,638,627,626,638,639,627,637,626,625,637,638,626,636,625,624,636,637,625,635,624,623,635,636,624,634,635,623,633,623,595,633,634,623,651,652,653,650,651,653,649,653,654,649,650,653,648,654,655,648,649,654,647,655,656,647,648,655,646,656,657,646,647,656,645,657,644,645,646,657,669,670,671,669,671,672,668,672,673,668,669,672,667,673,674,667,668,673,666,674,675,666,667,674,665,675,676,665,666,675,664,676,677,664,665,676,663,677,678,663,664,677,662,678,679,662,663,678,661,679,680,661,662,679,660,680,681,660,661,680,659,681,682,659,660,681,658,682,709,658,659,682,690,691,692,690,692,693,689,693,694,689,690,693,688,694,695,688,689,694,687,695,696,687,688,695,686,696,697,686,687,696,685,697,698,685,686,697,684,698,699,684,685,698,683,684,699,585,700,701,585,701,702,585,587,703,585,703,700,704,705,702,704,702,701,652,701,653,704,652,708,704,701,652,674,655,654,674,656,655,675,674,654,673,656,674,676,653,701,676,654,653,676,675,654,672,657,656,672,656,673,677,676,701,671,644,657,671,706,644,671,657,672,713,706,671,712,707,706,712,706,713,711,708,707,711,707,712,711,704,708,710,704,711,703,710,709,703,704,710,696,680,679,696,695,680,694,681,680,694,680,695,697,679,678,697,696,679,693,682,681,693,681,694,698,678,677,698,697,678,692,682,693,692,709,682,692,703,709,715,703,692,714,703,715,700,698,677,700,703,714,700,677,701,700,699,698,700,714,699,650,702,651,716,651,702,705,716,702,705,717,716,667,648,647,667,649,648,666,649,667,668,667,647,665,650,649,665,649,666,665,702,650,669,647,646,669,668,647,664,702,665,670,646,645,670,669,646,670,645,719,720,670,719,721,718,717,721,719,718,721,720,719,722,717,705,722,721,717,587,658,722,587,722,705,688,661,660,687,662,661,687,661,688,689,688,660,686,663,662,686,662,687,690,660,659,690,689,660,685,664,663,685,663,686,691,690,659,691,659,658,691,658,587,723,691,587,724,723,587,585,664,685,585,724,587,585,702,664,585,684,683,585,685,684,585,683,724,683,699,714,724,683,714,724,714,715,723,724,715,723,715,692,691,723,692,658,709,710,722,658,710,722,710,711,722,711,712,721,722,712,720,712,713,720,721,712,670,713,671,670,720,713,719,645,644,719,644,706,719,706,707,718,707,708,718,719,707,717,718,708,716,717,708,716,708,652,651,716,652,587,705,704,587,704,703,617,726,725,617,705,726,587,726,705,727,726,587,727,587,572,727,572,728,572,725,728,572,617,725,728,725,726,727,728,726,572,705,617,587,705,572];
/* 방화벽 셸에서 드라이버 쪽 면만 고른 삼각형 번호 (앞에 다른 면이 없고, 6 mm 안 뒤에 배터리 쪽 면이 있는 것): 절연층을 이 면에서 드라이버 쪽으로 띄움 */
const FW_IN = [1,4,7,9,11,14,18,129,130,131,132,133,134,135,136,137,138,139,140,141,142,144,145,146,148,149,150,151,152,154,155,156,157,158,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,195,196,240,246,247,248,251,253,255,259,262,279,307,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,327,328,329,330,332,333,334,335,336,338,339,340,341,342,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,490,491,492,502,504,517,518,521,522,525,527,529,530,542,558,561,662,665,684,686,689,695,696,697,698,699,700,701,702,704,705,706,710,713,718,720,723,729,730,738,739,740,747,748,749,752,778,779,835,858,865,866,867,870,871,874,875,878,880,883,895,898,900,902,903,908,918,919,920,921,922,923,924,925,926,927,928,929,930,931,932,933,934,935,936,937,938,940,941,964,966,967,968,969,970,972,978,979,987,994,1001,1004,1042,1056,1057,1058,1059,1060,1062,1063,1064,1065,1066,1070,1072,1074,1076,1078,1080,1081,1082,1083,1084,1089,1090,1093,1094,1095,1096,1099,1102,1103,1105,1110,1111,1125,1128,1129,1134,1145,1148,1158,1160,1161,1164,1165,1166,1167,1168,1169,1170,1173,1174,1177,1178,1182,1221,1222,1223,1224,1225,1226,1227,1228,1231,1232,1235,1236,1238,1240,1241,1244,1245,1246,1247,1248,1249,1250,1260,1263,1267,1269,1278,1281,1282,1327,1330,1337,1338,1339,1343,1344,1348,1351,1352,1353,1354,1355,1356,1357,1358,1359,1362,1367,1369,1371,1373,1375,1376,1382,1383,1386,1387,1390,1391,1392,1393,1394,1429,1430,1431,1432,1433,1434,1435,1436,1439,1440,1443,1444,1446,1448,1451,1452,1453,1454,1455,1456,1457,1458,1462,1463,1466,1469,1472,1483,1486,1487,1493,1501,1502,1504,1506,1516,1520,1525,1526,1533,1584,1585,1586,1587,1589,1590,1594,1598,1599,1603,1604,1605,1606,1607,1608,1610,1611,1619,1620,1621,1622,1623,1624,1625,1626,1627,1628,1629,1634,1640,1642,1652,1661,1662,1663,1666,1667];
/* 그림 1장: REF4 방화벽 + 배터리(REF4 acc 위치) + 드라이버. 배터리 쪽에서 불이 일렁이고, 닿은 판 · 접지선 · 프레임 접지점을 같은 전위로 파랗게 표시.
   두 층: 배터리 쪽 알루미늄(회색) = REF4 셸, 드라이버 쪽 절연층(황토색) = 같은 셸을 드라이버 쪽으로 조금 옮긴 것(두께 과장). 드라이버는 REF4 시트 자리에 맞게 앞으로 0.1 m */
function FW_BUILD(kit){
  const { T, scene, M, part, ghost, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const F = FRAME_GEO(T);
  F.tubes.forEach(([a, b, r]) => { const g = ghost(cylBetween(a, b, r, 10), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.25; root.add(g); });
  root.add(part(F.hoop(['Mb', 'Ms', 'Mt'], F.P(0.67, 1.135, 0)), M.steel, {edges:0}));
  [[1.61, 0.60, 0.24], [1.61, -0.60, 0.24], [0.0, 0.57, 0.22], [0.0, -0.57, 0.22]].forEach(([x, z, w]) => { const g = ghost(new T.CylinderGeometry(0.262, 0.262, w, 40, 1).rotateX(Math.PI/2), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.2; g.position.set(x, 0.262, z); root.add(g); });
  const drv = DRIVER(kit); drv.position.x = 0.10; root.add(drv);
  const xb = y => y < 0.403 ? 0.832 - 1.088*(y - 0.25) : 0.59 - 0.575*(y - 0.534);   /* 등 뒤 판 배터리 쪽 면의 x: REF4 아래 판(법선 0.68, 0.74) · 위 판(0.87, 0.50), y 0.403 에서 꺾임 */
  /* 방화벽: 알루미늄층(REF4 셸) + 절연층(드라이버 쪽으로 옮긴 복사) */
  const geo = () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(FW_V, 3)); g.setIndex(FW_F); g.computeVertexNormals(); return g; };
  root.add(part(geo(), kit.toon(0x9aa3b0, {side:T.DoubleSide}), {edges:25}));
  /* 절연층: 드라이버 쪽 면만 떼어 그 면의 법선(드라이버 쪽)으로 5 mm 띄움 → 판 뒤(배터리 쪽)로 나오지 않음 */
  { const D = new T.Vector3(1.0, 0.6, 0), P = i => new T.Vector3(FW_V[3*i], FW_V[3*i + 1], FW_V[3*i + 2]), acc = new Map(), idx = [];
    FW_IN.forEach(f => { const [a, b, c] = [FW_F[3*f], FW_F[3*f + 1], FW_F[3*f + 2]], A = P(a), B = P(b), C = P(c);
      const n = B.clone().sub(A).cross(C.clone().sub(A)).normalize(), ctr = A.clone().add(B).add(C).multiplyScalar(1/3); if(n.dot(D.clone().sub(ctr)) < 0) n.negate();
      [a, b, c].forEach(i => { if(!acc.has(i)) acc.set(i, new T.Vector3()); acc.get(i).add(n); }); idx.push(a, b, c); });
    const keys = [...acc.keys()], map = new Map(keys.map((k, j) => [k, j])), pos = [];
    keys.forEach(k => { const q = P(k).addScaledVector(acc.get(k).normalize(), 0.005); pos.push(q.x, q.y, q.z); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx.map(i => map.get(i))); g.computeVertexNormals();
    root.add(part(g, kit.toon(0xd8c08a, {side:T.DoubleSide}), {edges:0})); }
  /* 배터리 (REF4 acc 바깥 모양: 뒤 x 0.316 → 앞 0.66 높이 0.09 → 0.404, 앞쪽 아래 계단 x 0.66 → 0.716 높이 0.104 → 0.35, 폭 ±0.255 · 앞 계단 ±0.239)
     앞 위 모서리가 계단으로 깎여 있어 기운 방화벽 아래로 들어감 */
  const batM = kit.toon(0x6b7380);
  root.add(part(new T.BoxGeometry(0.344, 0.314, 0.51).translate(0.488, 0.247, 0), batM, {edges:30}));   /* 앞 계단은 빼서 기운 판 아래를 비움 (불이 나는 자리) */
  root.add(part(new T.BoxGeometry(0.004, 0.06, 0.14).translate(0.314, 0.30, 0), kit.toon(0xe8590c), {edges:0}));   /* 고전압 표지 (뒤쪽 면) */
  /* 저전압 배선: 배터리 윗면 → 위 판(법선 0.87, 0.50)을 수직으로 관통(그로밋, 판과 나란한 고리) → 콕핏 안 → 오른쪽 위 측면 부재(Ms → Fs) 안쪽을 따라 앞으로 */
  const nP = new T.Vector3(0.87, 0.50, 0).normalize(), gy = 0.51, gz = -0.19, G = new T.Vector3(xb(gy), gy, gz).addScaledVector(nP, 0.003);   /* 알루미늄 판 ~ 절연층 사이 가운데 */
  const sideIn = x => { const t = (x - 0.67)/0.75; return new T.Vector3(x, 0.375, -(0.33 - 0.12*t) + 0.03); };   /* 측면 부재 안쪽 3 cm, 부재 중심보다 1.5 cm 위 */
  root.add(part(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0.50, 0.400, -0.19), new T.Vector3(0.52, 0.45, -0.19), G.clone().addScaledVector(nP, -0.035), G.clone(), G.clone().addScaledVector(nP, 0.035), new T.Vector3(0.70, 0.47, -0.24), sideIn(0.80), sideIn(1.05), sideIn(1.36), new T.Vector3(1.42, 0.45, -0.17)], false, 'catmullrom', 0.3), 100, 0.006, 8), kit.toon(0x2b3038), {edges:0}));
  root.add(part(new T.TorusGeometry(0.015, 0.0085, 12, 28).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), nP)).translate(G.x, G.y, G.z), M.dark, {edges:0}));   /* 그로밋 (고리 면 = 판 면) */
  /* 불 (배터리 앞 위, 방화벽 뒤): 원뿔이 일렁임 */
  const flame = new T.Group(); root.add(flame); const fm = [kit.toon(0xf6b04a), kit.toon(0xf28c28)];
  /* 배터리 앞면(x 0.66)과 기운 아래 판 사이 빈 곳 바닥(y 0.09)에서. 판 배터리 쪽 면 x = 0.832 − 1.088(y − 0.25)
     불꽃 끝(최대 1.26 배)이 판에서 2 cm 넘게 떨어지게 높이를 줄 (x 0.70 → 0.20, 0.76 → 0.16, 0.82 → 0.11) */
  const cones = [[0.70, -0.18, 0.04, 0.19], [0.70, 0.0, 0.05, 0.20], [0.70, 0.17, 0.04, 0.18], [0.76, -0.10, 0.04, 0.16], [0.76, 0.09, 0.04, 0.15], [0.82, -0.20, 0.035, 0.11], [0.82, 0.0, 0.035, 0.11], [0.82, 0.19, 0.03, 0.10]].map(([x, z, r, h], i) => { const c = part(new T.ConeGeometry(r, h, 18).translate(0, h/2, 0), fm[i % 2], {edges:0}); c.position.set(x, 0.09, z); flame.add(c); return c; });
  /* 고전압 선: 배터리 윗면 → 방화벽 뒷면을 따라 올라가 → 배터리 위를 지나 뒤로. 판에 쓸린 곳의 피복이 벗겨져 구리선이 알루미늄층에 닿음(단락) */
  const yC = 0.53, zC = -0.15, C = new T.Vector3(xb(yC) - 0.008, yC, zC);   /* 닿은 곳 (판 배터리 쪽 면, 선 반지름만큼) */
  const hvM = kit.toon(0xe8590c), cuM = kit.toon(0xc77b3a);
  const seg1 = new T.CatmullRomCurve3([new T.Vector3(0.60, 0.400, zC), new T.Vector3(0.615, 0.44, zC), new T.Vector3(xb(0.48) - 0.024, 0.48, zC), C.clone().add(new T.Vector3(0.007, -0.013, 0))]);   /* 배터리 윗면에서 나와 판을 따라 올라감 */
  const seg2 = new T.CatmullRomCurve3([C.clone().add(new T.Vector3(-0.007, 0.013, 0)), new T.Vector3(xb(0.58) - 0.026, 0.58, zC), new T.Vector3(0.45, 0.56, zC), new T.Vector3(0.33, 0.50, zC), new T.Vector3(0.27, 0.42, zC)]);   /* 배터리 위를 지나 뒤(모터 쪽)로 */
  root.add(part(new T.TubeGeometry(seg1, 40, 0.007, 10), hvM, {edges:0}), part(new T.TubeGeometry(seg2, 40, 0.007, 10), hvM, {edges:0}));
  root.add(part(cylBetween(C.clone().add(new T.Vector3(0.008, -0.014, 0)), C.clone().add(new T.Vector3(-0.008, 0.014, 0)), 0.0045, 10), cuM, {edges:0}));   /* 벗겨진 구리선 */
  /* 불꽃 튐 (닿은 곳, 깜빡임) */
  const spark = new T.Group(); spark.position.copy(C); root.add(spark); const spM = new T.MeshBasicMaterial({color:0xffd23a});
  for(let k = 0; k < 7; k++){ const a = k/7*Math.PI*2; spark.add(new T.Mesh(cylBetween(new T.Vector3(0, 0, 0), new T.Vector3(-0.02, 0.028*Math.cos(a), 0.028*Math.sin(a)), 0.0018, 4), spM)); }
  /* 누설 전류: 닿은 곳 → 알루미늄층(배터리 쪽 면) → 어깨 날개 아래 끝 접지 탭 → 접지선 → 프레임 노드 Ms */
  /* 판 배터리 쪽 면에서 배터리 쪽으로 d 만큼 떨어진 점 (위 판 법선 0.87, 0.50 · 아래 판 0.68, 0.74, y 0.403 에서 꺾임) */
  const nU = new T.Vector3(0.87, 0.50, 0).normalize(), nL = new T.Vector3(0.68, 0.74, 0).normalize(), onB = (y, z, d) => new T.Vector3(xb(y), y, z).addScaledVector(y < 0.403 ? nL : nU, -d);
  const tab = onB(0.38, -0.20, 0.008), tubeP = new T.Vector3(0.67, 0.36, -0.33);   /* 접지 탭: 아래 판 배터리 쪽 면, 접지선은 배터리 쪽으로 프레임 노드 Ms 까지 */
  /* 같은 전위: 판 · 접지 탭 · 접지선 · 프레임 노드를 파랗게 함께 표시 (전류가 흐르는 모습이 아니라 이어져 있음을 보임) */
  const eqM = kit.toon(0x1d5fb8);
  root.add(part(new T.BoxGeometry(0.006, 0.03, 0.025).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), nL)).translate(tab.x, tab.y, tab.z), eqM, {edges:30}));
  root.add(part(cylBetween(tab, tubeP, 0.004, 8), eqM, {edges:0}));
  const eq = new T.Group(); root.add(eq);
  eq.add(part(new T.SphereGeometry(0.016, 14, 10).translate(tubeP.x, tubeP.y, tubeP.z), eqM, {edges:0}));   /* 프레임 접지점 */
  eq.add(part(new T.CircleGeometry(0.03, 24).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), nU.clone().negate())).translate(...C.clone().addScaledVector(nU, -0.004).toArray()), eqM, {edges:0, outline:false}));   /* 닿은 곳 (판 배터리 쪽 면) */
  function pose(u){ const t = u*2*Math.PI;
    cones.forEach((c, i) => c.scale.set(1, 1 + 0.18*Math.sin(3*t + i*1.7) + 0.08*Math.sin(7*t + i), 1));   /* 최대 1.26 배 */
    const fl = 0.5 + 0.5*Math.sin(23*t); spark.scale.setScalar(0.6 + 0.7*fl); spark.visible = fl > 0.25; }
  pose(0);
  return { root, pose,
    callouts:[
      { name:'배터리 쪽: 알루미늄 (차체 접지)', at:v => v.set(xb(0.58) - 0.004, 0.58, 0.18), side:'B' },
      { name:'드라이버 쪽: 불연 절연층', at:v => v.set(0.62, 0.70, 0.30), side:'B' },
      { name:'관통부: 그로밋으로 밀봉', at:v => v.copy(G).addScaledVector(nP, 0.006).add(new T.Vector3(0, 0.016, 0)), side:'T' },
      { name:'배터리 (고전압)', at:v => v.set(0.40, 0.25, -0.255), side:'B' },
      { name:'피복이 벗겨진 고전압 선 (판에 닿아 단락)', at:v => v.copy(C), side:'T' },
    ],
    legends:[ { obj:flame, text:'불 · 열 (배터리 쪽)', color:'#c4500a', anchor:[0.86, 0.10, -0.22], dx:70, dy:0 }, { obj:eq, text:'닿은 판 · 접지선 · 프레임 = 같은 전위', color:'#1d5fb8', anchor:[0.67, 0.36, -0.34], dx:-285, dy:-135 } ] };
}

/* ============================================================
   프레임 시스템 · 시트 · 안전벨트 카드 그림 1장 (2026-12-02 시안)
   - 그림 1장: REF4 시트 셸에 앉은 드라이버, 6점식 벨트(숄더 2 · 랩 2 · 안티서브 2)와 프레임 고정점(숄더 하니스 바 · 아래 옆 관 · 바닥 가로 관),
             퀵 릴리즈(캠락) 버클: 손잡이를 돌리면 텅 4개가 한 번에 빠짐 (움직임)
   ============================================================ */
/* REF4 시트 (img/3d/ref4s.glb cockpit 메시 = 방화벽 · 시트 · 헤드레스트 중 시트, m). 등받이 (0.62, 0.58) → (0.98, 0.12), 앉는 판 → (1.33, 0.24), 앞쪽에 안티서브 벨트 구멍.
   양쪽 옆벽에 랩 벨트 구멍(x 0.997 ~ 1.063, y 0.186 ~ 0.214)을 뚫음: 구멍에 걸친 삼각형만 구멍 사각형으로 잘라 냄 */
const SEAT_V = [0.6942,0.5581,0.1997,0.7289,0.4462,0.2,0.6626,0.4259,0.16,0.6788,0.5756,0.1942,0.6884,0.5669,0.198,0.6519,0.5795,0.18,0.6642,0.5808,0.187,0.6188,0.5693,0.16,0.987,0.1488,0.1724,0.9765,0.2153,0.2,0.987,0.217,0.2,1.2926,0.2653,0.2,1.065,0.1546,0.1697,1.065,0.2293,0.2,0.9917,0.119,0.16,0.987,0.186,0.1875,1.065,0.186,0.1825,0.987,0.216,0.1996,1.065,0.216,0.1946,1.3096,0.2635,0.1982,1.2993,0.2657,0.1997,1.3202,0.2561,0.1945,1.3265,0.2426,0.1886,1.3248,0.2486,0.1911,1.3374,0.1738,0.16,1.065,0.1306,0.16,0.987,0.1234,0.16,0.987,0.1234,-0.16,0.6626,0.4259,-0.16,0.987,0.1234,0.1554,0.9917,0.119,-0.16,0.6188,0.5693,-0.16,1.3265,0.2426,-0.1886,1.3239,0.251,-0.1922,1.3154,0.2604,-0.1965,1.2926,0.2653,-0.2,1.3026,0.2655,-0.1994,1.3374,0.1738,-0.16,0.987,0.217,-0.2,0.9765,0.2153,-0.2,0.987,0.1488,-0.1724,1.065,0.1546,-0.1697,1.065,0.2293,-0.2,1.065,0.186,-0.1825,0.987,0.186,-0.1875,1.065,0.216,-0.1946,0.987,0.216,-0.1996,1.065,0.1306,-0.16,0.7289,0.4462,-0.2,0.6635,0.5808,-0.1866,0.685,0.5709,-0.1968,0.6751,0.5774,-0.1925,0.6519,0.5795,-0.18,0.6942,0.5581,-0.1997,1.1893,0.1503,-0.06,1.2485,0.1597,-0.06,1.1893,0.1503,0.06,1.2485,0.1597,0.06,0.6617,0.4256,0.1617,0.6178,0.5691,0.1617,0.6567,0.5804,0.1851,0.6902,0.5632,0.2007,0.6958,0.5511,0.2017,0.6779,0.5754,0.196,0.6665,0.5798,0.1904,0.7279,0.4459,0.2017,1.3255,0.2467,0.1925,1.3195,0.2562,0.1967,1.3086,0.2632,0.2003,1.2977,0.265,0.2017,1.3376,0.173,0.1619,0.9919,0.1183,0.1619,0.987,0.1492,0.174,0.9766,0.2145,0.2019,0.987,0.1491,0.1747,0.987,0.2162,0.2018,0.987,0.2161,0.2019,1.065,0.2287,0.2014,1.065,0.2284,0.2018,1.065,0.1534,0.1714,0.987,0.186,0.1897,1.065,0.186,0.1846,0.987,0.216,0.2018,1.065,0.216,0.1968,1.065,0.1299,0.1619,0.9757,0.2144,0.2017,0.987,0.1434,0.1722,0.987,0.145,0.1723,0.991,0.1182,0.1617,0.6619,0.4251,0.1617,0.987,0.1234,0.16,0.987,0.1219,0.1617,0.7281,0.4453,0.2017,0.987,0.1207,-0.16,0.9904,0.1175,-0.16,0.987,0.1207,-0.16,0.6613,0.4244,-0.16,0.6613,0.4244,0.16,0.987,0.1207,0.16,0.987,0.1207,0.16,0.9904,0.1175,0.16,0.987,0.1207,-0.1567,0.6169,0.5688,-0.16,0.6169,0.5688,0.16,0.6607,0.4253,0.16,0.6607,0.4253,-0.16,1.2977,0.265,-0.2017,1.3086,0.2632,-0.2003,1.3195,0.2562,-0.1967,1.3255,0.2467,-0.1925,1.3376,0.173,-0.1619,0.9919,0.1183,-0.1619,0.987,0.1492,-0.174,0.9766,0.2145,-0.2019,0.987,0.1491,-0.1747,0.987,0.2162,-0.2018,0.987,0.2161,-0.2019,1.065,0.2287,-0.2014,1.065,0.2284,-0.2018,1.065,0.1534,-0.1714,0.987,0.186,-0.1897,1.065,0.186,-0.1846,0.987,0.216,-0.2018,1.065,0.216,-0.1968,1.065,0.1299,-0.1619,0.987,0.1434,-0.1722,0.9757,0.2144,-0.2017,0.987,0.147,-0.1722,0.991,0.1182,-0.1617,0.6619,0.4251,-0.1617,0.987,0.1234,-0.16,0.987,0.1219,-0.1617,0.7281,0.4453,-0.2017,0.6617,0.4256,-0.1617,0.6178,0.5691,-0.1617,0.6567,0.5804,-0.1851,0.6665,0.5798,-0.1904,0.6785,0.5749,-0.1962,0.6902,0.5632,-0.2007,0.6958,0.5511,-0.2017,0.7279,0.4459,-0.2017,1.3378,0.1718,0.16,1.3378,0.1718,-0.16,1.1896,0.1483,-0.06,0.9921,0.117,-0.16,1.2489,0.1577,-0.06,1.1896,0.1483,0.06,0.9921,0.117,0.16,1.2489,0.1577,0.06];
const SEAT_F = [0,1,2,3,4,0,5,6,3,5,3,0,7,0,2,7,5,0,8,9,10,11,12,13,12,14,8,12,8,15,12,15,16,17,10,13,17,13,18,19,11,20,21,11,19,22,21,23,22,11,21,24,25,12,24,12,11,25,14,12,24,11,22,9,8,26,9,26,2,8,14,26,1,9,2,27,28,29,14,30,27,14,27,29,29,28,2,29,2,26,14,29,26,2,28,31,2,31,7,32,33,34,35,34,36,35,32,34,37,32,35,38,39,40,41,35,42,30,41,43,30,43,44,30,44,40,45,42,38,45,38,46,47,37,35,47,35,41,30,47,41,39,48,28,40,39,28,40,28,27,30,40,27,49,50,51,52,50,49,52,53,50,31,53,52,28,48,53,28,53,31,37,30,54,55,37,54,56,30,14,56,54,30,24,57,56,24,55,57,24,56,14,24,37,55,7,2,58,59,7,58,59,60,5,59,5,7,0,61,62,4,63,61,4,61,0,3,63,4,6,64,63,6,63,3,6,60,64,5,60,6,62,65,1,0,62,1,1,58,2,65,58,1,62,58,65,60,63,64,60,61,63,60,62,61,59,58,62,59,62,60,23,66,22,21,67,66,21,66,23,19,68,67,19,67,21,20,69,68,20,68,19,11,69,20,70,24,22,70,22,66,24,71,14,70,71,24,9,8,72,8,14,71,8,71,72,73,9,72,73,72,74,72,71,74,75,73,76,11,77,78,11,78,69,77,75,76,77,76,78,10,9,73,10,73,75,11,13,77,13,10,75,13,75,77,76,73,74,69,78,79,80,74,71,80,71,79,80,79,81,78,76,82,78,82,83,67,68,69,66,67,69,70,69,79,70,79,84,79,71,84,70,66,69,9,85,86,9,86,87,86,88,87,9,87,8,87,88,14,87,14,8,89,90,91,90,14,88,90,88,91,89,2,26,89,26,90,26,14,90,89,92,1,89,1,2,1,92,85,1,85,9,85,89,91,85,91,86,91,88,86,92,89,85,28,27,93,27,30,94,27,94,93,28,93,95,28,95,96,93,94,95,2,97,98,2,98,99,98,100,99,2,99,26,99,100,14,99,14,26,101,97,96,101,96,95,94,101,95,98,97,101,100,98,101,100,101,94,97,2,28,97,28,96,14,100,94,14,94,30,7,31,102,7,102,103,7,103,104,7,104,2,31,28,105,31,105,102,103,102,105,104,103,105,2,104,105,2,105,28,36,106,35,36,107,106,34,108,107,34,107,36,33,109,108,33,108,34,32,109,33,110,109,32,37,110,32,111,37,30,111,110,37,39,112,40,112,111,30,112,30,40,39,113,114,39,114,112,114,111,112,113,115,116,117,35,106,117,106,118,115,117,118,115,118,116,39,38,115,39,115,113,42,35,117,38,42,117,38,117,115,109,107,108,109,106,107,110,106,109,114,113,116,118,106,119,111,114,120,111,120,121,111,121,119,122,116,118,122,118,123,119,106,110,119,110,124,111,119,124,125,126,127,30,128,125,30,125,127,127,126,39,127,39,40,30,127,40,27,28,129,27,129,130,30,27,130,130,129,131,128,30,130,128,130,131,129,48,132,28,48,129,39,126,132,39,132,48,126,129,132,131,129,126,131,126,125,128,131,125,133,31,134,133,28,31,134,52,135,31,52,134,49,136,135,49,135,52,51,137,136,51,136,49,50,137,51,50,138,137,53,139,138,53,138,50,48,140,139,48,139,53,48,28,133,48,133,140,135,136,137,135,138,139,135,137,138,134,135,139,133,139,140,133,134,139,141,142,37,141,37,24,142,143,144,145,143,142,146,147,144,146,144,143,141,146,148,141,148,145,141,147,146,141,145,142,141,14,147,24,14,141,142,144,30,37,142,30,147,14,30,147,30,144,145,54,143,55,54,145,56,143,54,56,146,143,56,57,148,56,148,146,148,57,55,148,55,145];
/* 모서리 선은 구멍 내기 전 원래 시트 메시에서 (구멍 근처를 나눈 면 때문에 잔선이 생기지 않게) + 구멍 테두리 선 */
const SEAT0_V = [0.6188,0.5693,0.16,0.6519,0.5795,0.18,0.6642,0.5808,0.187,0.6788,0.5756,0.1942,0.6884,0.5669,0.198,0.6942,0.5581,0.1997,0.7289,0.4462,0.2,0.6626,0.4259,0.16,1.3265,0.2426,0.1886,1.3248,0.2486,0.1911,1.3202,0.2561,0.1945,1.3096,0.2635,0.1982,1.2993,0.2657,0.1997,1.2926,0.2653,0.2,0.9765,0.2153,0.2,0.9917,0.119,0.16,1.3374,0.1738,0.16,0.9917,0.119,-0.16,0.6626,0.4259,-0.16,0.6188,0.5693,-0.16,1.3265,0.2426,-0.1886,1.3239,0.251,-0.1922,1.3154,0.2604,-0.1965,1.3026,0.2655,-0.1994,1.2926,0.2653,-0.2,1.3374,0.1738,-0.16,0.9765,0.2153,-0.2,0.7289,0.4462,-0.2,0.6942,0.5581,-0.1997,0.6519,0.5795,-0.18,0.6635,0.5808,-0.1866,0.6751,0.5774,-0.1925,0.685,0.5709,-0.1968,1.1893,0.1503,-0.06,1.2485,0.1597,-0.06,1.1893,0.1503,0.06,1.2485,0.1597,0.06,0.6617,0.4256,0.1617,0.6178,0.5691,0.1617,0.6567,0.5804,0.1851,0.6958,0.5511,0.2017,0.6665,0.5798,0.1904,0.6779,0.5754,0.196,0.6902,0.5632,0.2007,0.7279,0.4459,0.2017,1.3255,0.2467,0.1925,1.3195,0.2562,0.1967,1.3086,0.2632,0.2003,1.2977,0.265,0.2017,1.3376,0.173,0.1619,0.9919,0.1183,0.1619,0.9766,0.2145,0.2019,0.9757,0.2144,0.2017,0.991,0.1182,0.1617,0.6619,0.4251,0.1617,0.7281,0.4453,0.2017,0.9904,0.1175,-0.16,0.6613,0.4244,-0.16,0.6613,0.4244,0.16,0.9904,0.1175,0.16,0.6169,0.5688,-0.16,0.6169,0.5688,0.16,0.6607,0.4253,0.16,0.6607,0.4253,-0.16,1.3255,0.2467,-0.1925,1.3195,0.2562,-0.1967,1.3086,0.2632,-0.2003,1.2977,0.265,-0.2017,1.3376,0.173,-0.1619,0.9919,0.1183,-0.1619,0.9766,0.2145,-0.2019,0.991,0.1182,-0.1617,0.9757,0.2144,-0.2017,0.6619,0.4251,-0.1617,0.7281,0.4453,-0.2017,0.6178,0.5691,-0.1617,0.6617,0.4256,-0.1617,0.6567,0.5804,-0.1851,0.6665,0.5798,-0.1904,0.6785,0.5749,-0.1962,0.6902,0.5632,-0.2007,0.6958,0.5511,-0.2017,0.7279,0.4459,-0.2017,1.3378,0.1718,-0.16,1.3378,0.1718,0.16,0.9921,0.117,0.16,0.9921,0.117,-0.16,1.1896,0.1483,0.06,1.2489,0.1577,0.06,1.2489,0.1577,-0.06,1.1896,0.1483,-0.06];
const SEAT0_F = [5,6,7,3,4,5,1,2,3,1,3,5,0,5,7,0,1,5,13,15,14,11,13,12,10,13,11,8,10,9,8,13,10,16,15,13,16,13,8,14,15,7,6,14,7,15,17,18,15,18,7,7,18,19,7,19,0,20,21,22,24,22,23,24,20,22,25,20,24,17,24,26,17,25,24,26,27,18,17,26,18,30,32,31,29,32,30,29,28,32,19,28,29,18,27,28,18,28,19,25,17,33,34,25,33,35,17,15,35,33,17,16,36,35,16,34,36,16,35,15,16,25,34,0,7,37,38,0,37,38,39,1,38,1,0,5,43,40,4,42,43,4,43,5,3,42,4,2,41,42,2,42,3,2,39,41,1,39,2,40,44,6,5,40,6,6,37,7,44,37,6,40,37,44,39,42,41,39,43,42,39,40,43,38,37,40,38,40,39,9,45,8,10,46,45,10,45,9,11,47,46,11,46,10,12,48,47,12,47,11,13,48,12,49,16,8,49,8,45,16,50,15,49,50,16,14,15,50,51,14,50,13,51,48,13,14,51,48,51,50,46,47,48,45,46,48,49,48,50,49,45,48,14,52,53,14,53,15,54,15,53,54,7,15,54,55,6,54,6,7,6,55,52,6,52,14,52,54,53,55,54,52,18,17,56,18,56,57,7,58,59,7,59,15,56,58,57,59,58,56,58,7,18,58,18,57,15,59,56,15,56,17,0,19,60,0,60,61,0,61,62,0,62,7,19,18,63,19,63,60,61,60,63,62,61,63,7,62,63,7,63,18,23,67,24,23,66,67,22,65,66,22,66,23,21,64,65,21,65,22,20,64,21,68,64,20,25,68,20,69,25,17,69,68,25,26,69,17,26,70,69,70,24,67,26,24,70,64,66,65,64,67,66,68,67,64,69,70,67,69,67,68,17,71,72,17,72,26,17,18,73,71,17,73,73,27,74,18,27,73,26,72,74,26,74,27,72,73,74,71,73,72,76,19,75,76,18,19,75,29,77,19,29,75,30,78,77,30,77,29,31,79,78,31,78,30,32,79,31,32,80,79,28,81,80,28,80,32,27,82,81,27,81,28,27,18,76,27,76,82,77,78,79,77,80,81,77,79,80,75,77,81,76,81,82,76,75,81,84,83,25,84,25,16,83,90,86,89,90,83,87,85,86,87,86,90,84,87,88,84,88,89,84,85,87,84,89,83,84,15,85,16,15,84,83,86,17,25,83,17,85,15,17,85,17,86,89,33,90,34,33,89,35,90,33,35,87,90,35,36,88,35,88,87,88,36,34,88,34,89];
const SEAT_HL = [0.987,0.186,0.1875,1.065,0.186,0.1825,1.065,0.216,0.1946,0.987,0.216,0.1996,1.065,0.186,-0.1825,0.987,0.186,-0.1875,0.987,0.216,-0.1996,1.065,0.216,-0.1946,1.065,0.186,0.1846,0.987,0.186,0.1897,0.987,0.216,0.2018,1.065,0.216,0.1968,0.987,0.186,-0.1897,1.065,0.186,-0.1846,1.065,0.216,-0.1968,0.987,0.216,-0.2018];
/* 시트 · 드라이버를 이 프레임의 메인 롤후프(x 0.67)에 맞추려고 REF4 시트를 앞으로 옮긴 양. 드라이버 자세는 등받이 · 앉는 판에 몸통(반지름 0.11)이 닿게 계산 */
const SEAT_DX = 0.065;
const SEAT_POSE = { hip:[1.083, 0.249], sh:[0.824, 0.580], neck:[0.80, 0.70], helm:{ x:0.80, y:0.81, r:0.13 } };
const SEAT_BAR_Y = 0.68;   /* 숄더 하니스 바 높이: 어깨에서 벨트가 거의 수평으로 뒤로 가는 높이 */
/* 시트 자세 드라이버의 몸 캡슐 (DRIVER 와 같은 치수): 몸통 · 목 · 헬멧 · 팔 · 다리 */
function seatBodyCaps(T){ const P = (x, y, z) => new T.Vector3(x, y, z || 0), o = SEAT_POSE, hip = P(...o.hip), sh = P(...o.sh), neck = P(...o.neck), hm = P(o.helm.x, o.helm.y), caps = [[hip, sh, 0.11], [sh, neck, 0.045], [hm, hm, o.helm.r]];
  [1, -1].forEach(sd => { const s0 = P(sh.x, sh.y - 0.02, sd*0.17), hd = P(...wheelPt(sd*Math.PI/2)), el = s0.clone().lerp(hd, 0.5).add(P(0.02, -0.09, sd*0.05));
    caps.push([s0, el, 0.04], [el, hd, 0.035], [hd, hd, 0.042], [P(hip.x, hip.y, sd*0.1), P(1.45, 0.34, sd*0.11), 0.065], [P(1.45, 0.34, sd*0.11), P(1.95, 0.24, sd*0.09), 0.05]); });
  return caps; }
function seatParts(kit, root){ const { T } = kit;
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(SEAT_V.map((v, i) => i % 3 === 0 ? v + SEAT_DX : v), 3)); g.setIndex(SEAT_F); g.computeVertexNormals();
  const seat = kit.part(g, kit.toon(0x59606c, {side:T.DoubleSide}), {edges:0}); root.add(seat);
  const g0 = new T.BufferGeometry(); g0.setAttribute('position', new T.Float32BufferAttribute(SEAT0_V.map((v, i) => i % 3 === 0 ? v + SEAT_DX : v), 3)); g0.setIndex(SEAT0_F);
  seat.add(new T.LineSegments(new T.EdgesGeometry(g0, 25), kit.lineMat), new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(SEAT_HL.map((v, i) => i % 3 === 0 ? v + SEAT_DX : v), 3)), kit.lineMat));
  const drv = DRIVER(kit, SEAT_POSE); root.add(drv); return { seat, drv }; }
/* 벨트 띠: 점들을 이은 곡선을 따라 폭 w 의 납작한 띠. 폭 방향 = 곡선 방향 × up */
function strapGeo(T, pts, w, up, caps){ const c = new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.3), N = 80, pos = [], idx = [], q = new T.Vector3(), seg = new T.Line3();
  /* up: 띠 면의 법선. 벡터 하나 또는 점마다 하나(배열: 점 사이는 섞음, 이웃과 부호를 맞춰 뒤집힘 없이) */
  let ups = null; if(Array.isArray(up)){ ups = up.map(v => v.clone().normalize()); for(let k = 1; k < ups.length; k++) if(ups[k].dot(ups[k - 1]) < 0) ups[k].negate(); }
  const upAt = u => { if(!ups) return up; const t = c.getUtoTmapping(u)*(ups.length - 1), k = Math.min(ups.length - 2, Math.floor(t)), f = t - k; return ups[k].clone().lerp(ups[k + 1], f).normalize(); };
  /* caps: 몸 캡슐 [a, b, r] 목록. 띠의 점이 몸 안에 들어가면 가장 가까운 표면 + 4 mm 로 밀어냄 (벨트가 몸을 뚫지 않게) */
  const out = p => { if(caps) for(let k = 0; k < 2; k++) caps.forEach(([a, b, r]) => { seg.set(a, b).closestPointToPoint(p, true, q); const d = p.distanceTo(q); if(d < r + 0.004){ const dir = p.clone().sub(q).normalize(); p.copy(q).addScaledVector(dir, r + 0.004); } }); return p; };
  for(let i = 0; i <= N; i++){ const p = c.getPointAt(i/N), t = c.getTangentAt(i/N), s = t.clone().cross(upAt(i/N)).normalize().multiplyScalar(w/2), a = out(p.clone().add(s)), b = out(p.clone().sub(s)); pos.push(a.x, a.y, a.z, b.x, b.y, b.z); if(i < N) idx.push(2*i, 2*i + 1, 2*i + 2, 2*i + 1, 2*i + 3, 2*i + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
/* 어깨(몸통 끝 구 S, 반지름 r) 위를 넘어 바 B 로 가는 벨트의 옆 단면: 가슴 앞에서 올라와 구를 감고, 접점 Q 에서 바까지 곧게 */
function shoulderPath(T, S, r, B, z){ const n = new T.Vector2(0.788, 0.616), H = new T.Vector2(...SEAT_POSE.hip);
  const sb = new T.Vector2(B.x - S.x, B.y - S.y), D = sb.length(), phi = Math.atan2(sb.y, sb.x), a0 = Math.atan2(n.y, n.x), rr = r + 0.008;
  let al = phi - Math.acos(Math.min(1, rr/D)); while(al < a0) al += 2*Math.PI;
  const pts = [], add = (x, y) => pts.push(new T.Vector3(x, y, z));
  [0.55, 0.78].forEach(t => { const c = H.clone().lerp(new T.Vector2(S.x, S.y), t).addScaledVector(n, rr); add(c.x, c.y); });
  for(let k = 0; k <= 6; k++){ const a = a0 + (al - a0)*k/6; add(S.x + rr*Math.cos(a), S.y + rr*Math.sin(a)); }
  /* 숄더 하니스 바(반지름 0.0125)를 위 → 뒤 → 아래 → 앞으로 한 바퀴 감고 들어온 벨트 아래에서 끝남 */
  const rb = 0.0125 + 0.004, nrm = pts.map((p, k) => k < 2 ? new T.Vector3(n.x, n.y, 0) : new T.Vector3(p.x - S.x, p.y - S.y, 0));
  const ain = Math.atan2(S.y - B.y, S.x - B.x);   /* 바에서 어깨 쪽 방향 */
  for(let k = 0; k <= 10; k++){ const a = ain + Math.PI/2 + k*(2*Math.PI - 0.5)/10; add(B.x + rb*Math.cos(a), B.y + rb*Math.sin(a)); nrm.push(new T.Vector3(Math.cos(a), Math.sin(a), 0)); }
  const Q = new T.Vector3(S.x + rr*Math.cos(al), S.y + rr*Math.sin(al), z);
  return { pts, nrm, Q, u:new T.Vector3(B.x - Q.x, B.y - Q.y, 0).normalize() }; }

/* 퀵 릴리즈 버클 (캠락, 회전식): 둥근 몸체 + 가운데 손잡이. 숄더 2 · 랩 2 벨트 끝의 텅(금속판)이 둘레 홈에 꽂히고, 안티서브 벨트는 몸체 아래 고리에 고정.
   손잡이를 90° 돌리면 안쪽 캠이 걸쇠를 밀어 텅 4개가 한 번에 스프링으로 튀어나옴.
   버클 면: 골반 앞(B), 면 법선 Nb = 골반 중심 → B 방향. 면 안 좌표: X = −z(세계), Y = 몸통 위쪽, 각도 a 는 +Y 에서 잼 */
/* 랩 벨트 (상반신이 지면에서 60° 이하로 누운 자세 → 옆에서 본 벨트가 지면과 60 ~ 80°): 아래 옆 관 x 1.065 의 탭 → 시트 옆벽 구멍(slot) → 엉덩이뼈를 감아 버클.
   탭 끝 → 골반 (1.13, 0.30): 옆에서 본 각 약 67° (계산 확인) */
const LAP = { x:1.075, slot:[1.092, 0.18], zs:0.208, hole:[1.095, 0.20, 0.196] };   /* hole: 띠가 시트 옆벽을 지나는 자리 (계산으로 찾음) */
const BK = { B:[1.183, 0.334], n:[0.762, 0.648], R:0.043,
  slots:[ { a:-30, sd:1, k:'sh' }, { a:30, sd:-1, k:'sh' }, { a:-100, sd:1, k:'lap' }, { a:100, sd:-1, k:'lap' } ],   /* sd: 벨트가 있는 쪽 (세계 z 부호) */
  t:{ turn0:1.5, turn1:2.1, out0:2.1, out1:2.45, back0:5.0, back1:5.5, in0:5.7, in1:6.5, P:8 } };
function SEAT_BUILD(kit, opt){ opt = opt || {};
  const { T, scene, M, part, ghost, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const F = FRAME_GEO(T), N = FRAME_NODES;
  const Z = !!opt.zoom;   /* 확대 그림: 버클과 벨트 끝만 (핸들 · 팔이 가리지 않게) */
  const isMF = (a, b) => [a, b].every(v => ['Mb', 'Fb'].some(k => Math.abs(v.x - N[k][0]) < 1e-6 && Math.abs(v.y - N[k][1]) < 1e-6 && Math.abs(Math.abs(v.z) - N[k][2]) < 1e-6)) && Math.abs(a.x - b.x) > 0.1;   /* 아래 옆 관 (Mb → Fb): 랩 · 안티서브 고정점이 있어 실선 */
  const SW = [];   /* 용접한 한 덩어리: 아래 옆 관 + 메인 롤후프 + 숄더 하니스 바 + 벨트 탭 → 끝에서 합집합으로 구움 */
  if(!Z){ F.tubes.forEach(([a, b, r]) => { if(isMF(a, b)){ SW.push(cylBetween(a, b, r, 16)); return; } const g = ghost(cylBetween(a, b, r, 10), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.25; root.add(g); });
    SW.push(F.hoop(['Mb', 'Ms', 'Mt'], F.P(0.67, 1.135, 0)));
    seatParts(kit, root); }
  /* 벨트 고정점 (프레임 주 구조물): 숄더 하니스 바(메인 롤후프 다리 사이), 아래 옆 관(Mb → Fb), 바닥 가로 관(REF4 위치를 시트와 같이 옮김) */
  const zHoop = y => N.Ms[2] + (N.Mt[2] - N.Ms[2])*(y - N.Ms[1])/(N.Mt[1] - N.Ms[1]);
  const zb = zHoop(SEAT_BAR_Y); if(!Z) SW.push(cylBetween(new T.Vector3(0.67, SEAT_BAR_Y, -zb), new T.Vector3(0.67, SEAT_BAR_Y, zb), 0.0125, 16));
  const sideAt = x => { const t = (x - N.Mb[0])/(N.Fb[0] - N.Mb[0]); return [N.Mb[1] + (N.Fb[1] - N.Mb[1])*t, N.Mb[2] + (N.Fb[2] - N.Mb[2])*t]; };
  /* 벨트 고정점: 관(중심 Tc, 축 ax)에 용접한 탭(끝이 둥근 판, 구멍) + 벨트 끝 금속 고리(구멍 쪽이 둥글고 벨트 쪽으로 넓어지는 판)를 볼트 하나로 겹쳐 고정.
     탭은 관에 수직으로 서고(u), 고리는 볼트 축(b)을 중심으로 돌아 벨트가 당기는 방향 t 를 향함. 벨트 시작점(고리의 벨트 구멍)을 돌려줌 */
  const tab = (Tc, t, ax) => { t = t.clone().normalize(); ax = ax.clone().normalize(); const u = t.clone().addScaledVector(ax, -t.dot(ax)).normalize(), bA = u.clone().cross(ax).normalize(), tw = t.clone().cross(bA).normalize();
    const rT = 0.0125, H = 0.03, P = Tc.clone().addScaledVector(u, rT + H);
    const ts = new T.Shape(); ts.moveTo(-0.022, 0); ts.lineTo(0.022, 0); for(let k = 0; k <= 24; k++){ const q = Math.PI*k/24; ts.lineTo(0.022*Math.cos(q), H + 0.022*Math.sin(q)); }   /* 같은 점을 두 번 넣지 않음 */
    const th = new T.Path(); th.absarc(0, H, 0.0055, 0, Math.PI*2, true); ts.holes.push(th);
    const fs = new T.Shape(); fs.absarc(0, 0, 0.013, Math.PI*0.5, Math.PI*1.5, false); fs.lineTo(0.05, -0.031); fs.lineTo(0.058, -0.031); fs.lineTo(0.058, 0.031); fs.lineTo(0.05, 0.031); fs.lineTo(0, 0.013);
    const fh = new T.Path(); fh.absarc(0, 0, 0.0055, 0, Math.PI*2, true); fs.holes.push(fh);
    const fw = new T.Path(); fw.moveTo(0.04, -0.0245); fw.lineTo(0.047, -0.0245); fw.lineTo(0.047, 0.0245); fw.lineTo(0.04, 0.0245); fw.lineTo(0.04, -0.0245);   /* 벨트 창: 벨트 폭(45 mm)보다 조금 넓게 */ fs.holes.push(fw);
    if(!Z){ SW.push(new T.ExtrudeGeometry(ts, {depth:0.004, bevelEnabled:false}).translate(0, rT - 0.002, -0.002).applyMatrix4(new T.Matrix4().makeBasis(ax, u, bA)).translate(Tc.x, Tc.y, Tc.z));   /* 탭 (관에 용접) */
      root.add(part(new T.ExtrudeGeometry(fs, {depth:0.003, bevelEnabled:false, curveSegments:16}).translate(0, 0, 0.0025).applyMatrix4(new T.Matrix4().makeBasis(t, tw, bA)).translate(P.x, P.y, P.z), metal, {edges:30}));   /* 벨트 끝 고리 */
      root.add(part(new T.CylinderGeometry(0.0048, 0.0048, 0.018, 12).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), bA)).translate(P.x, P.y, P.z), M.dark, {edges:0}));   /* 볼트 */
      [0.0075, -0.004].forEach(o => root.add(part(new T.CylinderGeometry(0.0085, 0.0085, 0.004, 6).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), bA)).translate(P.x + bA.x*o, P.y + bA.y*o, P.z + bA.z*o), M.dark, {edges:20}))); }   /* 볼트 머리 · 너트 */
    const out = P.clone().addScaledVector(t, 0.0435).addScaledVector(bA, 0.004); out.bn = bA; out.t = t; return out; };
  const tubeAx = sd => new T.Vector3(N.Fb[0] - N.Mb[0], N.Fb[1] - N.Mb[1], sd*(N.Fb[2] - N.Mb[2]));
  const belt = kit.toon(0x2f6fd0, {side:T.DoubleSide}), W = 0.045, metal = kit.toon(0xc3c9d2), dark = kit.toon(0x2b3038), red = kit.toon(0xc0392b);
  const S = new T.Vector3(...SEAT_POSE.sh, 0), r = 0.11, caps = Z ? null : seatBodyCaps(T);
  /* 버클 좌표계 */
  const B = new T.Vector3(...BK.B, 0), Nb = new T.Vector3(...BK.n, 0).normalize(), X = new T.Vector3(0, 0, -1), Y = new T.Vector3().crossVectors(Nb, X).normalize();
  const L = (lx, ly, lz) => B.clone().addScaledVector(X, lx).addScaledVector(Y, ly).addScaledVector(Nb, lz);   /* 버클 면 좌표 → 세계 */
  const bk = new T.Group(); bk.position.copy(B); bk.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Nb)); root.add(bk);
  const disc = (r0, r1, h, z, m, seg) => { const g = part(new T.CylinderGeometry(r0, r1, h, seg || 48).rotateX(Math.PI/2).translate(0, 0, z), m, {edges:20}); bk.add(g); return g; };
  /* 몸체 = 뒤판 + 안티서브 고리 둘(고정)을 한 덩어리로, 텅 홈은 파냄 (합집합 − 빼기로 구움) */
  bk.add(part(bakeGeo(T, 'bk_body', () => ({ add:[new T.CylinderGeometry(BK.R, BK.R + 0.002, 0.012, 48).rotateX(Math.PI/2)].concat([-14, 14].map(d => new T.BoxGeometry(0.022, 0.012, 0.008).translate(0, BK.R + 0.007, 0).rotateZ(-(180 + d)*Math.PI/180))),
    sub:BK.slots.map(sl => new T.BoxGeometry(0.026, 0.009, 0.0062).translate(0, BK.R - 0.0025, 0.0032).rotateZ(-sl.a*Math.PI/180)) })), dark, {edges:20}));
  disc(BK.R - 0.003, BK.R - 0.003, 0.003, 0.0075, metal);      /* 앞 덮개 */
  /* 손잡이: 가운데 축 + 양 끝이 둥근 날개 손잡이 (빨강) */
  const handle = new T.Group(); handle.position.z = 0.0095; bk.add(handle);
  handle.add(part(new T.CylinderGeometry(0.013, 0.013, 0.007, 32).rotateX(Math.PI/2).translate(0, 0, 0.0035), metal, {edges:20}));
  const wing = new T.Shape(); { const hw = 0.0095, hl = 0.03; wing.moveTo(-hw, -hl); wing.lineTo(-hw, hl); wing.absarc(0, hl, hw, Math.PI, 0, true); wing.lineTo(hw, -hl); wing.absarc(0, -hl, hw, 0, Math.PI, true); }
  handle.add(part(new T.ExtrudeGeometry(wing, {depth:0.006, bevelEnabled:true, bevelSize:0.0012, bevelThickness:0.0012, bevelSegments:2, curveSegments:12}).translate(0, 0, 0.007), red, {edges:30}));
  /* 텅: 벨트 끝 금속판 (창 뚫린 판 + 벨트 감는 막대) */
  const tongue = () => { const g = new T.Group(), sh = new T.Shape(); sh.moveTo(-0.011, 0); sh.lineTo(0.011, 0); sh.lineTo(0.012, 0.024); sh.lineTo(0.016, 0.03); sh.lineTo(0.016, 0.038); sh.lineTo(-0.016, 0.038); sh.lineTo(-0.016, 0.03); sh.lineTo(-0.012, 0.024); sh.lineTo(-0.011, 0);
    const hole = new T.Path(); hole.moveTo(-0.011, 0.029); hole.lineTo(0.011, 0.029); hole.lineTo(0.011, 0.033); hole.lineTo(-0.011, 0.033); hole.lineTo(-0.011, 0.029); sh.holes.push(hole);
    g.add(part(new T.ExtrudeGeometry(sh, {depth:0.0025, bevelEnabled:false}).translate(0, 0, -0.00125), metal, {edges:30})); return g; };
  const tongues = BK.slots.map(sl => { const g = tongue(); bk.add(g); return g; });
  const tPose = (i, e) => { const a = BK.slots[i].a*Math.PI/180, rr = BK.R - 0.016 + 0.04*e, g = tongues[i]; g.position.set(Math.sin(a)*rr, Math.cos(a)*rr, 0.004*e); g.rotation.set(0, 0, -a); return L(Math.sin(a)*(rr + 0.038), Math.cos(a)*(rr + 0.038), 0.004*e); };   /* 텅 끝(벨트가 감기는 곳) 세계 좌표 */
  /* 벨트 띠 (텅이 움직이면 다시 만듦) */
  const mk = () => { const m = new T.Mesh(new T.BufferGeometry(), belt); root.add(m); return m; };
  const sp = [], lapA = [], asb = [], straps = BK.slots.map(() => mk());
  BK.slots.forEach(sl => { if(sl.k === 'sh'){ const z = sl.sd*0.09; sp.push(shoulderPath(T, S, r, new T.Vector3(0.67, SEAT_BAR_Y, z), z)); }
    else { const [ya, za] = sideAt(LAP.x), Tc = new T.Vector3(LAP.x, ya, sl.sd*za); lapA.push(tab(Tc, new T.Vector3(...LAP.slot, sl.sd*LAP.zs).sub(Tc), tubeAx(sl.sd)));   /* 랩 벨트 탭: 벨트가 당기는 방향으로 섬 */
      } });
  const radW = a => X.clone().multiplyScalar(Math.sin(a)).addScaledVector(Y, Math.cos(a));   /* 버클 면 안 바깥 방향 (세계) */
  const stPts = (i, end) => { const sl = BK.slots[i], sd = sl.sd;
    if(Z){ const d = radW(sl.a*Math.PI/180); return [end, end.clone().addScaledVector(d, 0.05), end.clone().addScaledVector(d, 0.1)]; }   /* 확대 그림: 짧은 벨트 끝 */
    if(sl.k === 'sh'){ const P = sp[i]; return [end, ...P.pts]; }
    const A = lapA[i - 2]; return [A, A.clone().addScaledVector(A.t, 0.022), new T.Vector3(...LAP.slot, sd*LAP.zs), new T.Vector3(1.105, 0.235, sd*0.175), new T.Vector3(1.13, 0.30, sd*0.15), new T.Vector3(1.165, 0.335, sd*0.09), end]; };
  /* 띠 면 법선: 숄더 = 텅(버클 면 Nb) → 가슴 · 어깨 · 바 감기. 랩 = 고리(볼트 축) → 시트 옆벽 바깥(옆을 봄) → 골반 위(위를 봄) → 텅(Nb) */
  const stNrm = i => { const sl = BK.slots[i], sd = sl.sd; if(Z) return Nb;
    if(sl.k === 'sh') return [Nb, ...sp[i].nrm];
    return [lapA[i - 2].bn, lapA[i - 2].bn, new T.Vector3(0, 0, sd), new T.Vector3(0.2, 0, sd), new T.Vector3(0.4, 0.3, sd), new T.Vector3(0.7, 0.6, sd*0.4), Nb]; };   /* 시트 옆벽(z ±0.202) 바깥으로 올라가 윗변(x 1.04 에서 y 0.214)을 넘어 골반으로 */
  /* 안티서브 벨트 2: 몸체 아래 고리 → 다리 사이 → 앉는 판의 사각 구멍(REF4: x 1.254 ~ 1.314, z ±0.06) → 판 아래에서 양쪽으로 갈라져 아래 옆 관(Mb → Fb)의 탭에 고정 (풀리지 않음) */
  const xa = 1.30, [yaT, zaT] = sideAt(xa);
  /* 띠 면: 고리에서는 버클 면(Nb), 다리 사이로 내려가며 허벅지 안쪽을 보도록(±z) 돌아 허벅지를 감고, 구멍 옆 모서리(z ±0.06)를 감아 꺾인 뒤 판 아래에서는 바닥을 봄(y) */
  [1, -1].forEach(sd => { const a = (180 + sd*14)*Math.PI/180, st = L(Math.sin(a)*(BK.R + 0.012), Math.cos(a)*(BK.R + 0.012), 0);   /* 왼쪽 띠는 왼쪽 고리에서 */
    const Tc = new T.Vector3(xa, yaT, sd*zaT), end = Z ? null : tab(Tc, new T.Vector3(1.287, 0.137, sd*0.15).sub(Tc), tubeAx(sd));
    const pts = Z ? [st, st.clone().addScaledVector(radW(a), 0.05), st.clone().addScaledVector(radW(a), 0.1)] : [st, new T.Vector3(1.225, 0.262, sd*0.035), new T.Vector3(1.262, 0.205, sd*0.045), new T.Vector3(1.284, 0.168, sd*0.05), new T.Vector3(1.284, 0.146, sd*0.054), new T.Vector3(1.285, 0.137, sd*0.075), new T.Vector3(1.287, 0.137, sd*0.15), end.clone().addScaledVector(end.t, 0.022), end]; asb.push(pts);
    const nr = Z ? Nb : [Nb, new T.Vector3(0.4, 0, sd).normalize(), new T.Vector3(0, 0, sd), new T.Vector3(0, 0, sd), new T.Vector3(0, 0.7, sd*0.7), new T.Vector3(0, 1, 0), new T.Vector3(0, 1, 0), end.bn, end.bn];
    root.add(part(strapGeo(T, pts, 0.04, nr, caps), belt, {edges:0, outline:false})); });
  let lastE = -1;
  const setE = e => { if(Math.abs(e - lastE) < 1e-4) return; lastE = e; BK.slots.forEach((sl, i) => { const end = tPose(i, e);
      straps[i].geometry.dispose(); straps[i].geometry = strapGeo(T, stPts(i, end), W, stNrm(i), caps); }); };
  const relTag = new T.Object3D(); relTag.position.copy(L(0, 0, 0.02)); root.add(relTag);
  const ease = t => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2, cl = q => Math.min(1, Math.max(0, q)), Q = BK.t;
  /* 한 바퀴 8 s: 잠김 → 손잡이 90° (1.5 → 2.1 s) → 텅 4개 튀어나옴 (2.1 → 2.45 s) → 풀린 채 머묾 → 손잡이 제자리 (5.0 → 5.5 s) → 텅 다시 꽂음 (5.7 → 6.5 s) */
  function pose(u){ const t = u*Q.P;
    const h = ease(cl((t - Q.turn0)/(Q.turn1 - Q.turn0))) - ease(cl((t - Q.back0)/(Q.back1 - Q.back0)));
    const e = 1 - Math.pow(1 - cl((t - Q.out0)/(Q.out1 - Q.out0)), 3) - ease(cl((t - Q.in0)/(Q.in1 - Q.in0)));
    handle.rotation.z = -h*Math.PI/2; setE(Math.max(0, e)); relTag.visible = e > 0.5; }
  pose(0);
  const call = opt.zoom ? [
      { name:'손잡이 (돌리면 해제)', at:v => v.copy(L(0, 0.03, 0.02)), side:'T' },
      { name:'텅 (벨트 끝 금속판)', at:v => { const a = BK.slots[1].a*Math.PI/180, rr = BK.R + 0.01 + 0.04*Math.max(0, lastE); return v.copy(L(Math.sin(a)*rr, Math.cos(a)*rr, 0.004)); }, side:'T' },
      { name:'버클 몸체', at:v => v.copy(L(BK.R*0.75, -BK.R*0.6, 0.006)), side:'B' },
      { name:'안티서브 벨트 (몸체에 고정)', at:v => v.copy(asb[0][1]), side:'B' },
      { name:'숄더 벨트', at:v => v.copy(stPts(0, tPose(0, Math.max(0, lastE)))[1]), side:'T' },
      { name:'랩 벨트', at:v => v.copy(stPts(3, tPose(3, Math.max(0, lastE)))[1]), side:'B' },
    ] : [
      { name:'숄더 하니스 바 (어깨 높이)', at:v => v.set(0.67, SEAT_BAR_Y + 0.012, -0.2), side:'T' },
      { name:'숄더 벨트', at:v => v.copy(sp[1].pts[1]), side:'T' },
      { name:'시트 (성형 셸)', at:v => v.set(0.80 + SEAT_DX, 0.36, -0.19), side:'T' },
      { name:'랩 벨트 (골반)', at:v => v.set(1.105, 0.235, -0.175), side:'B' },
      { name:'퀵 릴리즈 버클', at:v => v.copy(L(0, 0.02, 0.02)), side:'T' },
      { name:'안티서브 벨트 (시트 구멍 → 아래 옆 관)', at:v => v.copy(asb[1][2]), side:'B' },
      { name:'벨트 고정점 (프레임 관)', at:v => v.copy(lapA[1]), side:'B' },
    ];
  if(!Z) root.add(part(bakeGeo(T, 'seat_frame', () => ({ add:SW })), M.steel, {edges:30}));
  return { root, pose, callouts:call,
    legends:[ { obj:relTag, text:'손잡이를 돌리면 텅 4개가 빠짐', color:'#c0392b', anchor:[0, 0, 0], dx:16, dy:26 } ] };
}

/* ============================================================
   프레임 시스템 · 헤드레스트 카드 그림 1장 (2026-12-02 시안)
   - 그림 1장: 시트 자세 드라이버의 헬멧 바로 뒤 헤드레스트 패드(REF4 크기: 두께 45 · 높이 210 · 폭 130 mm, 면적 273 cm²)와
             받침판 · 메인 롤후프에 거는 브래킷. 패드 가운데 = 헬멧 뒤 가운데.
             뒤 충격 때 머리: ① 패드가 멀면(간격 85 mm) 머리가 더 젖혀지고 빨라진 뒤 부딪힘, ② 가까우면(15 mm) 바로 닿아 폼이 받아 줌
   ============================================================ */
const HR = { x1:0.655, t:0.045, h:0.21, w:0.13, yc:0.81, plate:0.004, far:0.585 };   /* 패드 앞면 x · 두께 · 높이 · 폭 · 가운데 높이(헬멧 가운데), 받침판 두께, ① 의 패드 앞면 */
function hrPad(kit, root){ const { T, M, part } = kit;
  const s = new T.Shape(), hw = HR.w/2, hh = HR.h/2, rc = 0.012;   /* 앞에서 본 모서리 둥근 사각형 (z, y) */
  s.moveTo(-hw + rc, -hh); s.lineTo(hw - rc, -hh); s.absarc(hw - rc, -hh + rc, rc, -Math.PI/2, 0); s.lineTo(hw, hh - rc); s.absarc(hw - rc, hh - rc, rc, 0, Math.PI/2); s.lineTo(-hw + rc, hh); s.absarc(-hw + rc, hh - rc, rc, Math.PI/2, Math.PI); s.lineTo(-hw, -hh + rc); s.absarc(-hw + rc, -hh + rc, rc, Math.PI, Math.PI*1.5);
  const pg = new T.ExtrudeGeometry(s, {depth:HR.t - 0.008, bevelEnabled:true, bevelThickness:0.004, bevelSize:0.004, bevelSegments:3, curveSegments:8}).translate(0, 0, 0.004).rotateY(-Math.PI/2);   /* 깊이 = −x 쪽 (앞면이 x 0) */
  const pad = new T.Group(); pad.add(part(pg, kit.toon(0xf0c98e), {edges:30})); root.add(pad);   /* 패드: 앞면이 pad.position.x */
  pad.userData.plateGeo = () => new T.BoxGeometry(HR.plate, HR.h + 0.03, HR.w + 0.03).translate(-HR.t - HR.plate/2, 0, 0);   /* 받침판 (패드 좌표): 띠강 브래킷과 용접한 한 덩어리로 HEAD_BUILD 에서 구움 */
  return pad; }
function HEAD_BUILD(kit){
  const { T, scene, M, part, ghost, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const F = FRAME_GEO(T), N = FRAME_NODES;
  F.tubes.forEach(([a, b, r]) => { const g = ghost(cylBetween(a, b, r, 10), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.25; root.add(g); });
  root.add(part(F.hoop(['Mb', 'Ms', 'Mt'], F.P(0.67, 1.135, 0)), M.steel, {edges:0}));
  const { drv } = seatParts(kit, root), head = drv.userData.head;
  const pad = hrPad(kit, root);
  /* 받침판 → 메인 롤후프 다리: 납작한 띠강 브래킷 4개 (위 · 아래, 양쪽) + 관 클램프. 패드 위치가 바뀌면 다시 만듦 */
  const zHoop = y => N.Ms[2] + (N.Mt[2] - N.Ms[2])*(y - N.Ms[1])/(N.Mt[1] - N.Ms[1]);
  const bar = (a, b) => { const d = b.clone().sub(a), L = d.length(); const g = new T.BoxGeometry(L, 0.02, 0.004).translate(L/2, 0, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), d.normalize())); g.translate(a.x, a.y, a.z); return g; };
  const brG = new T.Group(); const brk = [];
  [-0.075, 0.075].forEach(dy => [1, -1].forEach(sd => { const y = HR.yc + dy, zh = zHoop(y); brk.push(new T.Vector3(0.67, y, sd*(zh - 0.016)));
    root.add(part(new T.TorusGeometry(0.0165, 0.004, 8, 20).rotateX(Math.PI/2).translate(0.67, y, sd*zh), M.dark, {edges:0})); }));   /* 관 클램프 */
  let padX = null;
  /* 받침판 + 띠강 4개 = 용접한 한 덩어리 (패드 좌표, 패드 위치 두 경우를 각각 구움) */
  const plates = {};
  const setPad = x1 => { if(x1 === padX) return; padX = x1; pad.position.set(x1, HR.yc, 0);
    while(brG.children.length) brG.remove(brG.children[0]);
    const i = x1 === HR.far ? 0 : 1, xb = x1 - HR.t - HR.plate;
    plates[i] = plates[i] || part(bakeGeo(T, 'head_plate' + i, () => ({ add:[pad.userData.plateGeo()].concat(brk.map(b => bar(new T.Vector3(xb + 0.002, b.y, Math.sign(b.z)*(HR.w/2 - 0.01)), b).translate(-x1, -HR.yc, 0))) })), M.steel, {edges:30});
    brG.add(plates[i]); };
  pad.add(brG); if(typeof window !== 'undefined' && window.__BAKE) setPad(HR.x1);   /* 굽기 때 두 경우 모두 기록 */
  /* 뒤 충격 때 머리: 어깨(SEAT_POSE.sh)를 축으로 뒤로 돎. 같은 각가속도 α 로 돌다가 패드 앞면에 닿으면 폼이 눌리며 멈추고 되돌아옴.
     닿는 순간 머리 각속도 ω = √(2 α θc) 이므로 패드가 멀수록(θc 큼) 더 빠르게 부딪힘 */
  const S = new T.Vector3(...SEAT_POSE.sh, 0), C0 = new T.Vector3(SEAT_POSE.helm.x, SEAT_POSE.helm.y, 0), Rh = SEAT_POSE.helm.r;
  const back = th => { const c = Math.cos(th), s = Math.sin(th), dx = C0.x - S.x, dy = C0.y - S.y; return S.x + dx*c - dy*s - Rh; };   /* 돌린 헬멧의 가장 뒤 x */
  const thC = x1 => { let lo = 0, hi = 1; for(let k = 0; k < 40; k++){ const m = (lo + hi)/2; if(back(m) > x1) lo = m; else hi = m; } return lo; };   /* 패드 앞면에 닿는 각 */
  const sc = [ { x1:HR.far, th:thC(HR.far) }, { x1:HR.x1, th:thC(HR.x1) } ];
  const tSw = 0.6, al = 2*sc[0].th/(tSw*tSw);   /* ① 이 0.6 s 만에 닿는 각가속도, ② 도 같은 α */
  sc.forEach(s => { s.tc = Math.sqrt(2*s.th/al); s.w = al*s.tc; });
  const hit = new T.Group(); root.add(hit); const hm = new T.MeshBasicMaterial({color:0xe5482f});
  for(let k = 0; k < 8; k++){ const q = k/8*Math.PI*2; hit.add(new T.Mesh(cylBetween(new T.Vector3(0, 0.03*Math.cos(q), 0.03*Math.sin(q)), new T.Vector3(0.015, 0.075*Math.cos(q), 0.075*Math.sin(q)), 0.003, 6), hm)); }
  const tags = [new T.Object3D(), new T.Object3D()]; tags.forEach(t => { t.position.set(0.86, 1.04, 0); root.add(t); });
  const gapTag = new T.Object3D(); root.add(gapTag);
  const rotHead = th => { const q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), th); head.quaternion.copy(q); head.position.copy(S).sub(S.clone().applyQuaternion(q)); };
  /* 한 바퀴 12 s: ① 0 → 6 s 패드가 멂, ② 6 → 12 s 가까움. 각 장면: 0.8 s 부터 돌기 시작 → 닿음 → 폼 눌림 0.15 s → 0.4 s 머묾 → 1.2 s 동안 제자리 */
  function pose(u){ const t = u*12, i = t < 6 ? 0 : 1, s = sc[i], tt = (t % 6) - 0.8;
    setPad(s.x1); tags[0].visible = i === 0; tags[1].visible = i === 1; gapTag.position.set((s.x1 + 0.67)/2, HR.yc + 0.02, 0.07);
    const dC = 0.004 + 0.012*(s.w/sc[0].w);   /* 폼이 눌리는 양: 부딪히는 각속도에 비례 (그림용 값) */
    let th = 0, sq = 0;
    if(tt > 0 && tt < s.tc) th = 0.5*al*tt*tt;
    else if(tt >= s.tc){ const t2 = tt - s.tc, thE = thC(s.x1 - dC);
      if(t2 < 0.15){ sq = Math.sin(t2/0.15*Math.PI/2); th = thC(s.x1 - dC*sq); }
      else if(t2 < 0.55){ sq = 1; th = thE; }
      else { th = thE*Math.max(0, 1 - (t2 - 0.55)/1.2); sq = Math.min(1, Math.max(0, (s.x1 - back(th))/dC)); } }
    rotHead(th); const f = 1 - sq*dC/HR.t; pad.children[0].scale.x = f; pad.children[0].position.x = -HR.t*(1 - f);
    hit.visible = tt >= s.tc && tt < s.tc + 0.35; if(hit.visible){ const k = (tt - s.tc)/0.35; hit.scale.setScalar((0.5 + 0.9*s.w/sc[0].w)*(0.6 + 0.6*Math.min(1, k*5))*(1 - 0.4*k)); hit.position.set(s.x1 + 0.002, C0.y - 0.02, 0); } }
  pose(0);
  const r1 = Math.round((HR.x1 - HR.far)*1000 + 15), r2 = 15;
  return { root, pose,
    callouts:[
      { name:'헤드레스트 패드 (에너지 흡수 폼)', at:v => v.set(padX - 0.01, HR.yc + 0.06, -0.05), side:'T' },
      { name:'받침판', at:v => v.set(padX - HR.t - HR.plate, HR.yc - 0.11, -0.06), side:'B' },
      { name:'브래킷 (메인 롤후프에 고정)', at:v => v.copy(brk[1]).lerp(new T.Vector3(padX - HR.t - HR.plate, HR.yc - 0.075, -0.055), 0.4), side:'B' },
      { name:'메인 롤후프', at:v => v.set(0.67, 1.0, -0.17), side:'T' },
    ],
    legends:[
      { obj:tags[0], text:`① 간격 ${r1} mm: 더 젖혀지고 빨라진 뒤 세게 부딪힘`, color:'#c0392b', anchor:[0, 0, 0], dx:-100, dy:20 },
      { obj:tags[1], text:`② 간격 ${r2} mm (25 mm 이하): 바로 닿아 폼이 받아 줌`, color:'#2f6fd0', anchor:[0, 0, 0], dx:-100, dy:20 },
    ] };
}

/* 카드 id → 그림 목록. THREE 를 불러온 뒤 부르는 함수 (시점 값에 THREE.Vector3 를 씀) */
/* ============================================================
   REF4 앞 왼쪽 코너 기구학 (2026-12-02): 하드포인트 = ref4car.glb 의 로드엔드 볼 중심 (m, 사이트 좌표)
   입력 둘: 아래 A암 각 θL(바퀴 위아래) · 랙 이동 s(조향, +z). 아래 A암 → 위 A암(두 볼조인트 거리 고정) → 킹핀축 둘레 각 ψ(타이로드 길이 고정) → 너클 강체 변환
   ============================================================ */
const SUSP_HP = { F:{ UIf:[1.7747, 0.2895, 0.2467], UIr:[1.4247, 0.2895, 0.2466], LIf:[1.7747, 0.1329, 0.2126], LIr:[1.4247, 0.1329, 0.2126],
  UBJ:[1.5928, 0.3476, 0.5166], LBJ:[1.6065, 0.1527, 0.5615], TRO:[1.6607, 0.2014, 0.5500], TRI:[1.6166, 0.1710, 0.2206] } };
function suspKin(T, H){ const V = a => new T.Vector3(...a), P = {}; for(const k in H) P[k] = V(H[k]);
  const rot = (p, a0, u, th) => p.clone().sub(a0).applyAxisAngle(u, th).add(a0);
  const uL = P.LIf.clone().sub(P.LIr).normalize(), uU = P.UIf.clone().sub(P.UIr).normalize();
  const dUL = P.UBJ.distanceTo(P.LBJ), dTR = P.TRO.distanceTo(P.TRI);
  const frame = (L, U, R) => { const e1 = U.clone().sub(L).normalize(), e2 = R.clone().sub(L); e2.sub(e1.clone().multiplyScalar(e2.dot(e1))).normalize(); const e3 = e1.clone().cross(e2);
    return new T.Matrix4().makeBasis(e1, e2, e3).setPosition(L); };
  const F0i = frame(P.LBJ, P.UBJ, P.TRO).invert();
  let thU = 0, psi = 0;
  /* θL: 아래 A암 각(+ = 바퀴 위로), s: 랙 이동(m). 결과 = 너클 변환 M(처음 자세 → 지금) + 점들 */
  function solve(thL, s){ const LBJ = rot(P.LBJ, P.LIr, uL, -thL);   /* 축 방향 앞(+x) 기준 −θ 가 바퀴 위로 (바깥 +z 쪽 끝이 올라감) */
    const f = th => rot(P.UBJ, P.UIr, uU, th).distanceTo(LBJ) - dUL;
    for(let i = 0; i < 30; i++){ const h = 1e-5, g = (f(thU + h) - f(thU - h))/(2*h), d = f(thU)/g; thU -= d; if(Math.abs(d) < 1e-10) break; }
    const UBJ = rot(P.UBJ, P.UIr, uU, thU);
    /* 킹핀축을 맞춘 뒤 축 둘레 ψ 로 타이로드 길이를 맞춤 */
    const k0 = P.UBJ.clone().sub(P.LBJ).normalize(), k1 = UBJ.clone().sub(LBJ).normalize(), q = new T.Quaternion().setFromUnitVectors(k0, k1);
    const TRI = P.TRI.clone().add(new T.Vector3(0, 0, s)), TRa = P.TRO.clone().sub(P.LBJ).applyQuaternion(q).add(LBJ);
    const g2 = ps => rot(TRa, LBJ, k1, ps).distanceTo(TRI) - dTR;
    for(let i = 0; i < 30; i++){ const h = 1e-5, g = (g2(psi + h) - g2(psi - h))/(2*h), d = g2(psi)/g; psi -= d; if(Math.abs(d) < 1e-10) break; }
    const TRO = rot(TRa, LBJ, k1, psi), M = frame(LBJ, UBJ, TRO).multiply(F0i);
    return { M, LBJ, UBJ, TRO, TRI, thU, psi }; }
  return { P, solve }; }
/* ============================================================
   서스펜션 · 너클 카드 그림 2장 (2026-12-02 시안)
   - 그림 1: REF4 앞 왼쪽 너클(주인공)에 허브 · 휠 · 캘리퍼, 위 · 아래 A암 끝, 타이로드. 한 바퀴 12 s 동안
             ① 바퀴가 돎(베어링) → ② 바퀴가 오르내림(두 볼조인트가 A암 끝을 따라) → ③ 조향(두 볼조인트를 잇는 킹핀축 둘레). 움직임은 suspKin 으로 풂
   - 그림 2: 앞 · 옆에서 본 킹핀축: 킹핀 경사 · 스크럽 반경(앞), 캐스터(옆). REF4 하드포인트 그대로 (킹핀 경사 약 13°, 캐스터 약 4°, 스크럽 약 6 mm)
   ============================================================ */
/* REF4 앞바퀴 축 방향 (베어링 메시에서 잰 값): 위가 안쪽으로 3.0° = 정적 캠버 */
const SUSP_CAM = [0.0042, 0.0526, 0.9986];
const UP_T = { P:12, ph(u){ const t = u*12; return { i:Math.min(2, Math.floor(t/4)), q:(t % 4)/4 }; } };
function UPRIGHT_BUILD(kit){
  const { T, scene, M, part, ghost } = kit;
  const root = new T.Group(); scene.add(root);
  const H = SUSP_HP.F, K = suspKin(T, H), [cx, cy, cz] = SUSP_W.F;
  /* 너클 (주인공) + 위 볼조인트 브래킷: 너클 변환 M 을 그대로 행렬로 */
  const kn = new T.Group(); kn.matrixAutoUpdate = false; root.add(kn);
  kn.add(part(suspGeo(T, 'F_knu'), M.hero, {edges:35}), part(suspGeo(T, 'F_knb'), M.hero, {edges:35}));
  /* 바퀴 쪽: 허브 · 휠 · 디스크는 너클에 달려 돎, 캘리퍼는 너클에 고정, 타이어는 고스트 */
  /* 바퀴 묶음 축 = REF4 베어링 축 (위가 안쪽으로 약 3° 기울어진 정적 캠버, SUSP_CAM). 너클 · 베어링 · 허브 · 휠이 한 축 */
  const cg = new T.Group(); cg.position.set(cx, cy, cz); cg.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(...SUSP_CAM)); kn.add(cg);
  const wh = suspWheel(kit, {ghostRim:true, stud:true}); cg.add(wh);
  const calG = new T.Group(); calG.add(wh.userData.cal); cg.add(calG);
  cg.add(ghost(tireGeo(T, 48), 40));
  /* 베어링 6008 두 개 (안지름 40 · 바깥지름 68 · 폭 15 mm): 너클 구멍 안, 허브 축을 받침 */
  [-0.0507, -0.0307].forEach(z0 => { const b = new T.LatheGeometry([[0.020, -0.0075], [0.034, -0.0075], [0.034, 0.0075], [0.020, 0.0075], [0.020, -0.0075]].map(([r, z]) => new T.Vector2(r, z)), 40).rotateX(Math.PI/2).translate(0, 0, z0); cg.add(part(b, M.steel, {edges:40})); });
  /* 프레임 (프레임 카드 브래킷 그림과 같은 방식, 색 없음): A암 안쪽 로드엔드마다 세로 관에 브래킷 두 장(관 모양대로 깎음) + 볼트 · 너트 · 스페이서.
     세로 관 = 위 · 아래 안쪽 로드엔드를 잇는 방향(REF4 위 볼 축과 같은 12° 기울기), 볼 중심에서 안쪽으로 ZC 떨어짐. 위 · 아래 세로 관 끝을 잇는 앞뒤 관 + 안쪽으로 가로 관 */
  const V = a => new T.Vector3(...a);
  const RT = 0.0105, ZC = 0.036, TP = 0.004, GAP = 0.0105, RTIP = 0.0125, WB = 0.0072, D0 = 0.0245, RS = 0.058;
  const axU = new T.Vector3(0, 0.978, -0.211), axL = new T.Vector3(0, 0.999, -0.053);   /* 처음 자세에서의 바깥 볼 축 (REF4) */
  const mid = (a, b) => V(H[a]).add(V(H[b])).multiplyScalar(0.5);
  /* 브래킷은 정적 자세의 A암 다리와 나란하게: 다리 방향(안쪽 볼 → 바깥 로드엔드 나사 끝)을 볼트 축에 수직으로 눕힌 쪽으로 판이 뻗음.
     세로 관 = 위 · 아래 브래킷 뿌리를 잇는 선 (볼트 축도 이 방향) */
  /* 다리 방향 eB = 안쪽 볼 → 바깥 구면 베어링 중심(정적 자세). 판은 이 방향으로 뻗고, 볼트 축 bAx 는 다리에 수직(세로 관 방향을 다리에 수직으로 맞춤)
     → 뒤에서 봐도 판이 A암 다리와 나란해, 바퀴가 오르내릴 때 로드엔드가 판에 닿기 전까지의 각이 위아래 같음 */
  const q0 = { U:V(H.UBJ), L:V(H.LBJ) };
  const tAx = {}, eB = {}, bAx = {}, ft = {};
  [['LIf', 'UIf'], ['LIr', 'UIr']].forEach(([l, u]) => { [l, u].forEach(k => { eB[k] = q0[k[0]].clone().sub(V(H[k])).normalize(); ft[k] = V(H[k]).addScaledVector(eB[k], -ZC); });
    const a = ft[u].clone().sub(ft[l]).normalize(); tAx[l] = tAx[u] = a; [l, u].forEach(k => { bAx[k] = a.clone().addScaledVector(eB[k], -a.dot(eB[k])).normalize(); }); });
  const foot = k => ft[k].clone();   /* 볼 중심 → 관 중심 */
  const FG = [], tube = (a, b, r) => FG.push(kit.cylBetween(a, b, r || RT, 20));   /* 프레임 관 + 브래킷 판 = 용접된 한 덩어리 → 모아서 합집합으로 구움 (upframe) */
  const gTube = (a, b) => { const g = ghost(kit.cylBetween(a, b, RT, 10), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.25; root.add(g); };
  const node = k => foot(k).addScaledVector(tAx[k], -D0);
  [['LIf', 'UIf'], ['LIr', 'UIr']].forEach(([l, u]) => tube(node(l).addScaledVector(tAx[l], -0.05), foot(u).addScaledVector(tAx[u], 0.10)));   /* 세로 관 */
  [['LIf', 'LIr'], ['UIf', 'UIr']].forEach(([f, r]) => { const A = node(f), B = node(r), d = A.clone().sub(B).normalize();
    tube(B.clone().addScaledVector(d, -0.06), A.clone().addScaledVector(d, 0.06)); gTube(A.clone().addScaledVector(d, 0.06), A.clone().addScaledVector(d, 0.20)); gTube(B.clone().addScaledVector(d, -0.06), B.clone().addScaledVector(d, -0.16)); });   /* 앞뒤 관 */
  ['LIf', 'LIr', 'UIf', 'UIr'].forEach(k => { const A = node(k); tube(A, A.clone().setZ(A.z - 0.07)); gTube(A.clone().setZ(A.z - 0.07), A.clone().setZ(0.02)); });   /* 안쪽 가로 관 */
  /* 브래킷 판 (프레임 관에 용접 → 관과 합집합): 관에 닿는 두 점 + 끝 반원의 볼록 껍질. 관을 감싸는 오목한 홈은 관과 합쳐지며 저절로 생김 */
  const bShape = () => { const f0 = 100*Math.PI/180, pts = [[RT*Math.sin(f0), RT*Math.cos(f0)], [-RT*Math.sin(f0), RT*Math.cos(f0)]];
    for(let q = 0; q <= 32; q++){ const t = Math.PI*q/32; pts.push([RTIP*Math.cos(t), ZC + RTIP*Math.sin(t)]); }
    const hl = hull2(pts), sh = new T.Shape(); sh.moveTo(...hl[0]); hl.slice(1).forEach(q => sh.lineTo(...q)); sh.closePath();
    const h = new T.Path(); h.absarc(0, ZC, 0.0052, 0, Math.PI*2, true); sh.holes.push(h); return sh; };
  ['UIf', 'UIr', 'LIf', 'LIr'].forEach(k => { const G = new T.Group(); G.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(bAx[k].clone().cross(eB[k]), bAx[k], eB[k])); G.position.copy(foot(k)); root.add(G);   /* 지역 y = 볼트 축, 원점 = 볼 높이의 관 중심 */
    const yLo = -GAP - TP/2, yHi = GAP + TP/2;
    [yLo, yHi].forEach(y => { const g = new T.ExtrudeGeometry(bShape(), {depth:TP, bevelEnabled:false, curveSegments:32}); g.translate(0, 0, -TP/2); g.rotateX(Math.PI/2); g.translate(0, y, 0); FG.push(g.applyMatrix4(new T.Matrix4().compose(G.position, G.quaternion, new T.Vector3(1, 1, 1)))); });
    const yNb = yLo - TP/2 - 0.008, yEnd = yNb - 0.0065;
    G.add(part(boltGeo(T, 0.005, yEnd, yHi + TP/2, true, 0.0095, 0.007, 0.0015, yEnd + 0.0008, yEnd + 0.026).translate(0, 0, ZC), M.dark, {edges:0}));
    G.add(part(hexNut(T, 0.0095, 0.008, 0.0051, yNb + 0.004).translate(0, 0, ZC), M.dark, {edges:30}));
    [[yLo + TP/2, -WB], [WB, yHi - TP/2]].forEach(([a, b]) => G.add(part(new T.CylinderGeometry(0.0078, 0.0078, b - a, 20).translate(0, (a + b)/2, ZC), M.steel, {edges:0}))); });
  root.add(part(bakeGeo(T, 'upframe', () => ({ add:FG })), M.steel, {edges:30}));
  /* 로드엔드: A암 안쪽 4개(볼트 축 = 다리에 수직) · 타이로드 두 끝. A암 바깥 끝은 로드엔드가 아니라 A암에 용접한 통에 압입한 구면 베어링(REF4) */
  const rodIn = { UIf:ROD_END(kit, 1), UIr:ROD_END(kit, 1), LIf:ROD_END(kit, 1), LIr:ROD_END(kit, 1) }; Object.values(rodIn).forEach(r => root.add(r));
  const rT = ROD_END(kit, 1), rI = ROD_END(kit, 1); root.add(rT, rI);
  /* 랙 끝 클래비스 (랙과 함께 z 로 움직임): 랙 막대 끝 덩어리 + 위 · 아래 두 갈래 판이 타이로드 안쪽 로드엔드 눈을 사이에 두고 세로 볼트로 잡음 */
  const clv = new T.Group(); root.add(clv); const TI = V(H.TRI), Yv = new T.Vector3(0, 1, 0);
  { /* 클래비스 = 두 갈래 판 + 뿌리 + 목 → 한 부품 (합집합으로 구움). 갈래 판 = 사각형 + 끝 반원의 볼록 껍질 */
    const fp = [[-0.012, -0.034], [0.012, -0.034]]; for(let q = 0; q <= 24; q++){ const t = Math.PI*q/24; fp.push([0.012*Math.cos(t), 0.012*Math.sin(t)]); }
    const fh = hull2(fp), s = new T.Shape(); s.moveTo(...fh[0]); fh.slice(1).forEach(q => s.lineTo(...q)); s.closePath();
    const hh = new T.Path(); hh.absarc(0, 0, 0.0045, 0, Math.PI*2, true); s.holes.push(hh);
    clv.add(part(bakeGeo(T, 'clevis', () => ({ add:[...[-1, 1].map(sg => new T.ExtrudeGeometry(s, {depth:TP, bevelEnabled:false, curveSegments:24}).translate(0, 0, -TP/2).rotateX(Math.PI/2).translate(TI.x, TI.y + sg*GAP, TI.z)),
      new T.BoxGeometry(0.026, 2*GAP + TP, 0.014).translate(TI.x, TI.y, TI.z - 0.036), new T.CylinderGeometry(0.010, 0.010, 0.008, 24).rotateX(Math.PI/2).translate(TI.x, TI.y, TI.z - 0.046)] })), M.steel, {edges:30}));
    [[-WB, -GAP + TP/2], [WB, GAP - TP/2]].forEach(([a, b]) => clv.add(part(new T.CylinderGeometry(0.0068, 0.0068, Math.abs(b - a), 16).translate(TI.x, TI.y + (a + b)/2, TI.z), M.steel, {edges:0})));   /* 스페이서 */
    const yB = -GAP - TP/2 - 0.007; clv.add(part(boltGeo(T, 0.004, yB - 0.004, GAP + TP/2, true, 0.0072, 0.0055, 0.00125, yB - 0.004, yB + 0.006).translate(TI.x, TI.y, TI.z), M.dark, {edges:0}));
    clv.add(part(hexNut(T, 0.0072, 0.0065, 0.0041, yB + 0.0033).translate(TI.x, TI.y, TI.z), M.dark, {edges:30})); }
  /* 로드엔드 = A암(타이로드)에 고정. 나사 몸통은 언제나 다리 방향 그대로, 하우징이 볼 위에서 기울고 볼은 볼트 축에 그대로 (구면 베어링이 받는 각) */
  const Zl = new T.Vector3(0, 0, 1);
  const placeSw = (g, p, bAx, dir) => { const Xd = dir.clone().normalize(); placeRod(T, g, p, bAx.clone().addScaledVector(Xd, -bAx.dot(Xd)), Xd);
    g.children[1].quaternion.setFromUnitVectors(Zl, bAx.clone().normalize().applyQuaternion(g.quaternion.clone().invert())); };
  /* 너클 쪽 볼트 · 너트 · 스페이서 (브래킷 쪽과 같은 M10 볼트 · 너트, 너트 밖으로 나사산이 몇 피치 나옴): 너클과 함께 움직임.
     [볼 중심, 볼트 축, 귀 바깥면 위 · 아래(축 방향 m, REF4 너클에서 잼), 귀 안쪽면, 머리 위?, 볼 반폭, 구면 베어링?]. 아래 볼조인트는 위에서 꽂을 수 없어 아래에서 위로 꽂음.
     위 · 아래 볼조인트 = 구면 베어링(REF4: 볼 지름 16 mm · 폭 12 mm, A암 통에 압입): 볼은 볼트에 물려 너클과 함께 움직이고, 통(A암)이 볼 위에서 기울어짐 */
  const ballGeo = (RB, WBh, rb) => { const pr = [], zr = Math.asin(WBh/RB); pr.push(new T.Vector2(rb, -WBh)); for(let i = 0; i <= 24; i++){ const t = -zr + 2*zr*i/24; pr.push(new T.Vector2(RB*Math.cos(t), RB*Math.sin(t))); } pr.push(new T.Vector2(rb, WBh), new T.Vector2(rb, -WBh)); return new T.LatheGeometry(pr, 40); };
  [[H.UBJ, axU, 0.019, -0.019, 0.014, true, 0.006, true], [H.LBJ, axL, 0.022, -0.019, 0.014, false, 0.006, true], [H.TRO, axL, 0.022, -0.022, 0.012, true, WB, false]].forEach(([p, a0, tHi, tLo, tIn, up, wb, sph]) => {
    const a = up ? a0.clone().normalize() : a0.clone().normalize().negate(), hi = up ? tHi : -tLo, lo = up ? tLo : -tHi;
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), a), yNb = lo - 0.008, yEnd = yNb - 0.0065;
    kn.add(part(boltGeo(T, 0.005, yEnd, hi, true, 0.0095, 0.007, 0.0015, yEnd + 0.0008, yEnd + 0.026).applyQuaternion(q).translate(...p), M.dark, {edges:0}));
    kn.add(part(hexNut(T, 0.0095, 0.008, 0.0051, yNb + 0.004).applyQuaternion(q).translate(...p), M.dark, {edges:30}));
    [[-tIn, -wb], [wb, tIn]].forEach(([s0, s1]) => kn.add(part(new T.CylinderGeometry(0.0078, 0.0078, s1 - s0, 20).translate(0, (s0 + s1)/2, 0).applyQuaternion(q).translate(...p), M.steel, {edges:0})));
    if(sph) kn.add(part(ballGeo(0.008, wb, 0.0052).applyQuaternion(q).translate(...p), M.steel, {edges:0})); });
  /* 너클 ↔ 너클 브래킷(위 볼조인트 귀) 볼트 2개: REF4 구멍(M8, 브래킷 두께 10 mm + 너클 9.6 mm, 축 ≈ 바퀴 축). 안쪽(브래킷)에서 바깥쪽(너클)으로 꽂고 너클 바깥면에 너트 */
  { const n = new T.Vector3(0.004, 0.053, 0.999).normalize(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), n), yN = 0.0096, yE = yN + 0.0065 + 0.00375;
    [[1.605, 0.3511, 0.5464], [1.581, 0.3511, 0.5465]].forEach(c => { kn.add(part(boltGeo(T, 0.004, -0.010, yE, false, 0.0075, 0.0053, 0.00125, yE - 0.016, yE - 0.0005).applyQuaternion(q).translate(...c), M.dark, {edges:0}));
      kn.add(part(hexNut(T, 0.0075, 0.0065, 0.0041, yN + 0.00325).applyQuaternion(q).translate(...c), M.dark, {edges:30})); }); }
  /* 막대: 단위 원통을 두 점 사이에 맞춤 (A암 네 다리 · 타이로드 · 랙) */
  const Y = new T.Vector3(0, 1, 0), unit = new T.CylinderGeometry(1, 1, 1, 14);
  const rod = (r, mat) => { const g = part(unit, mat, {edges:0}); g.userData.r = r; root.add(g); return g; };
  const setRod = (g, a, b) => { const d = b.clone().sub(a), L = d.length(); g.position.copy(a).add(b).multiplyScalar(0.5); g.quaternion.setFromUnitVectors(Y, d.normalize()); g.scale.set(g.userData.r, L, g.userData.r); };
  const tr = rod(0.0075, M.steel), rack = rod(0.010, M.dark);
  /* A암 = 두 다리 + 바깥 끝 베어링 통(REF4: 바깥 반지름 11.5 mm · 폭 13 mm)을 용접한 한 덩어리, 통 안은 구면 베어링 자리(구) + 볼트 구멍을 파냄 (처음 자세에서 구움).
     A암은 안쪽 두 볼을 잇는 축으로만 도는 강체 → 매 장면 그 축 둘레 회전 하나로 놓음 */
  const r0 = K.solve(0, 0), armQ0 = { U:null, L:null }, armM = {};
  [['U', r0.UBJ, axU], ['L', r0.LBJ, axL]].forEach(([k, b0, ax0]) => { const ax = ax0.clone().normalize(); armQ0[k] = b0.clone();
    const g = part(bakeGeo(T, 'uarm_' + k, () => ({ add:['f', 'r'].map(s => { const P = V(H[k + 'I' + s]); return cylBetweenG(T, P.clone().add(b0.clone().sub(P).setLength(RS)), b0, 0.009, 20); })
      .concat([cylBetweenG(T, b0.clone().addScaledVector(ax, -0.0065), b0.clone().addScaledVector(ax, 0.0065), 0.0115, 40)]),
      sub:[new T.SphereGeometry(0.0081, 40, 24).translate(b0.x, b0.y, b0.z), cylBetweenG(T, b0.clone().addScaledVector(ax, -0.02), b0.clone().addScaledVector(ax, 0.02), 0.0068, 40)] })), M.steel, {edges:30});
    g.matrixAutoUpdate = false; root.add(g); armM[k] = g; });
  const hinge = (k, q) => { const A = V(H[k + 'If']), a = V(H[k + 'Ir']).sub(A).normalize(), v0 = armQ0[k].clone().sub(A), v1 = q.clone().sub(A);
    v0.addScaledVector(a, -v0.dot(a)); v1.addScaledVector(a, -v1.dot(a)); const th = Math.atan2(a.dot(v0.clone().cross(v1)), v0.dot(v1));
    armM[k].matrix.makeTranslation(A.x, A.y, A.z).multiply(new T.Matrix4().makeRotationAxis(a, th)).multiply(new T.Matrix4().makeTranslation(-A.x, -A.y, -A.z)); armM[k].matrixWorldNeedsUpdate = true; };
  /* 킹핀축 (두 볼조인트를 잇는 선, 위아래로 늘림) */
  const kp = new T.Line(new T.BufferGeometry(), new T.LineDashedMaterial({color:0x2f6fd0, dashSize:0.012, gapSize:0.008})); root.add(kp);
  const kpTag = new T.Object3D(); root.add(kpTag);
  const tags = [0, 1, 2].map(() => { const o = new T.Object3D(); root.add(o); return o; });
  function pose(u){ const { i, q } = UP_T.ph(u), w = Math.sin(q*Math.PI*2);
    const thL = i === 1 ? 0.085*w : 0, s = i === 2 ? 0.012*w : 0, phi = -u*Math.PI*6;   /* 바퀴는 세 단계 내내 돎 (4 s 에 한 바퀴) */
    const r = K.solve(thL, s); kn.matrix.copy(r.M); kn.matrixWorldNeedsUpdate = true; wh.rotation.z = phi;
    const rq = new T.Quaternion().setFromRotationMatrix(r.M), pu = r.UBJ, pl = r.LBJ;
    const dT = r.TRI.clone().sub(r.TRO);
    placeSw(rT, r.TRO, axL.clone().applyQuaternion(rq), dT);
    const tip = (g, p) => p.clone().add(new T.Vector3(RS, 0, 0).applyQuaternion(g.quaternion));   /* 로드엔드 나사 몸통 끝 */
    [['UIf', pu], ['UIr', pu], ['LIf', pl], ['LIr', pl]].forEach(([k, q]) => { const P = V(H[k]); placeSw(rodIn[k], P, bAx[k], q.clone().sub(P)); });
    hinge('U', pu); hinge('L', pl);
    clv.position.z = s; placeSw(rI, r.TRI, Yv, r.TRO.clone().sub(r.TRI));
    setRod(tr, tip(rT, r.TRO), tip(rI, r.TRI)); setRod(rack, r.TRI.clone().setZ(r.TRI.z - 0.049), r.TRI.clone().setZ(0.05));
    const k = r.UBJ.clone().sub(r.LBJ).normalize(); kp.geometry.dispose(); kp.geometry = new T.BufferGeometry().setFromPoints([r.UBJ.clone().addScaledVector(k, 0.10), r.LBJ.clone().addScaledVector(k, -0.12)]); kp.computeLineDistances();
    kpTag.position.copy(r.LBJ.clone().addScaledVector(k, -0.12));
    tags.forEach((o, j) => { o.visible = j === i; o.position.set(cx - 0.02, cy + 0.22, cz - 0.06); }); }
  pose(0.2);
  return { root, pose,
    callouts:[
      { name:'위 볼조인트 (위 A암)', obj:kn, at:v => v.set(...H.UBJ), side:'L' },
      { name:'아래 볼조인트 (아래 A암)', obj:kn, at:v => v.set(...H.LBJ), side:'L' },
      { name:'스티어링 암 (타이로드)', obj:kn, at:v => v.set(H.TRO[0] - 0.012, H.TRO[1] + 0.004, H.TRO[2] - 0.004) },
      { name:'캘리퍼 자리', obj:kn, at:v => v.set(1.512, 0.330, 0.548) },
    ],
    legends:[
      { obj:kpTag, text:'킹핀축', color:'#2f6fd0', anchor:[0, 0, 0], dx:6, dy:-4 },
      { obj:tags[0], text:'① 바퀴가 돎: 베어링이 허브를 받침', color:'#3a4550', anchor:[0, 0, 0], dx:0, dy:0 },
      { obj:tags[1], text:'② 오르내림: 볼조인트가 A암 끝을 따라감', color:'#3a4550', anchor:[0, 0, 0], dx:0, dy:0 },
      { obj:tags[2], text:'③ 조향: 킹핀축 둘레로 돎', color:'#3a4550', anchor:[0, 0, 0], dx:0, dy:0 },
    ] };
}
/* 그림 2: 뒤 · 안쪽 옆에서 본 킹핀축 (그림 1 첫 시점과 같은 쪽). 화면 좌표(오른쪽 +)로 그린 뒤 W 로 바꿈. 뒤 = 안쪽(−z)이 오른쪽, 안쪽 옆 = 앞(+x)이 오른쪽.
   바퀴는 REF4 베어링 축(SUSP_CAM, 정적 캠버 3°)대로 기울여 너클 장착면과 평행 */
function UPRIGHT_KP_BUILD(kit){
  const { T, scene, part } = kit;
  const root = new T.Group(); scene.add(root);
  const W = (x, y, z) => new T.Vector3(-x, y, z || 0), H = SUSP_HP.F, [cx, cy, cz] = SUSP_W.F, R0 = SUSP_W.R0, hw = SUSP_W.hw;
  const OA = 0.30, OB = 1.02;   /* 두 그림의 바퀴 중심 화면 x */
  const fA = p => [OA - (p[2] - cz), p[1]], fB = p => [OB + (p[0] - cx), p[1]];   /* 3D → 화면 (뒤 · 안쪽 옆) */
  const lm = (c, d) => d ? new T.LineDashedMaterial({color:c, dashSize:0.012, gapSize:0.008}) : new T.LineBasicMaterial({color:c});
  const L = (pts, c, d) => { const l = new T.Line(new T.BufferGeometry().setFromPoints(pts.map(([x, y]) => W(x, y, 0.01))), lm(c, d)); if(d) l.computeLineDistances(); root.add(l); return l; };
  /* 너클 실루엣: 메시를 그 방향 화면으로 옮겨 놓음 */
  const kmesh = (fn, z0, key) => { const g = suspGeo(T, key || 'F_knu').clone(), p = g.attributes.position.array;
    for(let i = 0; i < p.length; i += 3){ const [sx, sy] = fn([p[i], p[i + 1], p[i + 2]]), dz = z0(p[i], p[i + 2]); p[i] = -sx; p[i + 1] = sy; p[i + 2] = dz; }
    g.computeVertexNormals(); root.add(part(g, kit.toon(0xa57be6, {side:T.DoubleSide}), {edges:35})); };
  /* 뒤에서 본 그림만 너클(과 두 볼조인트 · 킹핀축)을 안쪽으로 DK 옮겨 그림: 스크럽 반경을 알아보기 쉽게 (REF4 그대로면 약 8 mm) */
  const DK = 0.035, fAk = p => fA([p[0], p[1], p[2] - DK]);
  ['F_knu', 'F_knb'].forEach(k => { kmesh(fAk, (x) => -(x - cx)*0.2, k); kmesh(fB, (x, z) => -(z - cz)*0.2, k); });   /* 너클 + 위 볼조인트 브래킷 */
  /* 땅 */
  L([[OA - 0.24, 0], [OB + 0.36, 0]], 0x8a94a6);
  /* 뒤: 타이어 단면 윤곽 · 바퀴 가운데 선 (바퀴 면 안에서, 캠버만큼 기울임). (w = 축 방향, h = 바퀴 중심에서 위) → 3D → 화면 */
  const ca = SUSP_CAM, cw = (w, h) => fA([cx + w*ca[0], cy + w*ca[1] + h*ca[2], cz + w*ca[2] - h*ca[1]]);
  L([[-hw, 0.02 - cy], [-hw, cy - 0.02], [-hw + 0.02, cy], [hw - 0.02, cy], [hw, cy - 0.02], [hw, 0.02 - cy], [hw - 0.02, -cy], [-hw + 0.02, -cy], [-hw, 0.02 - cy]].map(([w, h]) => cw(w, h)), 0x5b6270);
  L([cw(0, -cy - 0.02), cw(0, cy + 0.03)], 0x8a94a6, true);
  const gc = (() => { const a = cw(0, 0), b = cw(0, -cy), t = a[1]/(a[1] - b[1]); return [a[0] + (b[0] - a[0])*t, 0]; })();   /* 바퀴 가운데 면이 땅과 만나는 점 = 접지면 가운데 */
  /* 옆: 타이어 원 · 바퀴 중심 세로선 */
  { const c = []; for(let k = 0; k <= 72; k++){ const a = k/72*Math.PI*2; c.push([OB + R0*Math.cos(a), cy + R0*Math.sin(a)]); } L(c, 0x5b6270); }
  L([[OB, -0.02], [OB, R0*2 + 0.03]], 0x8a94a6, true);
  /* 킹핀축: 두 볼조인트를 지나 땅까지 */
  const axis = (f, col) => { const U = f(H.UBJ), Lb = f(H.LBJ), dx = U[0] - Lb[0], dy = U[1] - Lb[1], g = [Lb[0] - dx*Lb[1]/dy, 0], top = [U[0] + dx*0.6, U[1] + dy*0.6];
    L([g, top], col); [U, Lb].forEach(p => { const m = new T.Mesh(new T.CircleGeometry(0.009, 16), new T.MeshBasicMaterial({color:0x3a4550})); m.position.copy(W(p[0], p[1], 0.02)); root.add(m); }); return { g, top, ang:Math.atan2(dx, dy) }; };
  const A = axis(fAk, 0x2f6fd0), B = axis(fB, 0x2f6fd0);
  /* 각 표시: 땅에서 세운 세로 기준선(주황 점선)과 킹핀축 사이를 칠하고, 너클 위 높이에 굵은 호. 각이 작아(캐스터 약 4°) 꼭짓점에서 멀리 그려야 보임 */
  const AC = 0xe07b00, AR = 0.40;
  const shapeOf = pts => { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(-x, y) : s.moveTo(-x, y)); return s; };
  const arcPts = (o, ang, r, n) => { const p = []; for(let k = 0; k <= n; k++){ const a = ang*k/n; p.push([o[0] + r*Math.sin(a), o[1] + r*Math.cos(a)]); } return p; };
  const angMark = (o, ang) => {
    L([o, [o[0], o[1] + AR*1.13]], AC, true);
    const fan = new T.Mesh(new T.ShapeGeometry(shapeOf([o, ...arcPts(o, ang, AR, 24)])), new T.MeshBasicMaterial({color:AC, transparent:true, opacity:0.16, depthWrite:false, side:T.DoubleSide}));
    fan.position.z = 0.03; root.add(fan);
    const band = new T.Mesh(new T.ShapeGeometry(shapeOf([...arcPts(o, ang, AR + 0.003, 24), ...arcPts(o, ang, AR - 0.003, 24).reverse()])), new T.MeshBasicMaterial({color:AC, side:T.DoubleSide}));
    band.position.z = 0.035; root.add(band);
    return [o[0] + AR*Math.sin(ang), o[1] + AR*Math.cos(ang)]; };
  const eA = angMark(A.g, A.ang), eB = angMark(B.g, B.ang);
  /* 스크럽 반경: 땅에서 접지면 가운데 ~ 킹핀축이 땅에 닿는 점 */
  L([[gc[0], -0.035], [A.g[0], -0.035]], 0xc0392b); L([[gc[0], -0.02], [gc[0], -0.05]], 0xc0392b); L([[A.g[0], -0.02], [A.g[0], -0.05]], 0xc0392b);
  const tag = (x, y) => { const o = new T.Object3D(); o.position.copy(W(x, y)); root.add(o); return o; };
  const tKA = tag(...eA), tCA = tag(...eB), tSR = tag((gc[0] + A.g[0])/2, -0.04), tAx = tag(A.top[0], A.top[1]), tAxB = tag(B.top[0], B.top[1]);
  const tFront = tag(OA, R0*2 + 0.06), tSide = tag(OB, R0*2 + 0.06);
  return { root,
    legends:[
      { obj:tFront, text:'뒤에서', color:'#3a4550', anchor:[0, 0, 0], dx:-20, dy:-6 },
      { obj:tSide, text:'안쪽 옆에서', color:'#3a4550', anchor:[0, 0, 0], dx:-36, dy:-6 },
      { obj:tAx, text:'킹핀축', color:'#2f6fd0', anchor:[0, 0, 0], dx:6, dy:-6 },
      { obj:tAxB, text:'킹핀축', color:'#2f6fd0', anchor:[0, 0, 0], dx:-6, dy:-6, end:true },
      { obj:tKA, text:'킹핀 경사각', color:'#c86400', anchor:[0, 0, 0], dx:10, dy:4 },
      { obj:tCA, text:'캐스터 각', color:'#c86400', anchor:[0, 0, 0], dx:-10, dy:4, end:true },
      { obj:tSR, text:'스크럽 반경', color:'#c0392b', anchor:[0, 0, 0], dx:-30, dy:16 },
    ] };
}
const INK_FIGS = {
  spaceframe: () => [
    { build:FRAME_BUILD, view:{ target:new THREE.Vector3(1.0, 0.30, 0), th:0.78, ph:1.08, r:4.35 }, margin:10, px:0.75, controls:false, aria:'강관 스페이스 프레임 전체 (끌면 회전)' },
    { build:CELL_BUILD, view:{ target:new THREE.Vector3(-1.35, 0.45, 0), half:1.18, mode:'side' }, anim:{ period:4 }, margin:10, controls:false, fixed:true, aria:'사각형 칸과 대각 부재를 넣은 칸에 같은 옆 하중' },
  ],
  bodywork: () => [
    { build:BODY_BUILD, view:{ target:new THREE.Vector3(1.20, 0.25, 0), th:0.70, ph:1.10, r:5.0 }, anim:{ period:6 }, margin:10, px:0.75, controls:false, aria:'프레임 위 노즈 · 사이드 · 언더 카울, 떼었다 붙임 (끌면 회전)' },
    { build:FLOW_BUILD, view:{ target:new THREE.Vector3(1.33, 1.17, 0), half:1.32, mode:'side' }, anim:{ period:5 }, margin:10, controls:false, fixed:true, aria:'옆에서 본 공기 흐름: 카울 없음과 카울 있음' },
  ],
  monocoque: () => [
    { build:MONO_BUILD, view:{ target:new THREE.Vector3(1.0, 0.36, 0), th:1.05, ph:1.08, r:4.1 }, margin:10, px:0.75, controls:false, aria:'탄소 샌드위치 풀 모노코크, 옆면 절개로 외피 · 벌집 코어 · 내피, 강관 롤후프와 지지대 (끌면 회전)' },
    { build:PANEL_BUILD, view:{ target:new THREE.Vector3(-1.45, 0.45, 0), half:1.2, mode:'side' }, anim:{ period:4 }, margin:10, controls:false, fixed:true, aria:'같은 옆 하중: 스페이스 프레임 대각 칸은 관을 따라, 모노코크 벌집 판은 판 전체로 받음' },
  ],
  bracket: () => [
    { build:BRACKET_BUILD, view:{ target:new THREE.Vector3(1.60, 0.16, 0.26), th:0.62, ph:0.85, r:0.62 }, anim:{ period:7 }, margin:10, px:0.75, controls:false, aria:'프레임 앞 아래 노드 옆, 관 모양대로 깎아 용접한 브래킷 두 장이 A암 로드엔드를 볼트로 잡음 (끌면 회전)' },
    { build:SHEAR_BUILD, view:{ target:new THREE.Vector3(-1.22, 0.17, 0), half:0.78, mode:'side' }, anim:{ period:4 }, margin:10, controls:false, fixed:true, aria:'같은 하중에서 브래킷 한 장(단일 전단)과 두 장(이중 전단)의 볼트 굽힘' },
  ],
  hoops: () => [
    { build:HOOPS_BUILD, view:{ target:new THREE.Vector3(1.0, 0.50, 0), th:0.78, ph:1.10, r:4.4 }, margin:10, px:0.75, controls:false, aria:'메인 · 프론트 롤후프와 브레이스, 앞 벌크헤드, 드라이버 (끌면 회전)' },
    { build:TIP_BUILD, view:{ target:new THREE.Vector3(1.0, 0.52, 0), half:0.88, mode:'side' }, anim:{ period:8 }, margin:10, controls:false, fixed:true, aria:'차와 드라이버가 옆으로 굴러 뒤집혔을 때, 헬멧과 핸들을 돌려 올라간 손이 두 롤후프 꼭대기를 잇는 선 안쪽에 남음' },
  ],
  sis: () => [
    { build:SIS_BUILD, view:{ target:new THREE.Vector3(1.05, 0.40, 0), th:0.95, ph:1.12, r:3.6 }, anim:{ period:6 }, margin:10, px:0.75, controls:false, aria:'옆면의 측면 충격 구조 세 부재(위 · 아래 · 대각)와 롤후프, 드라이버. 옆에서 부딪히면 위 부재가 두 롤후프 노드 사이에서 보처럼 휨 (끌면 회전)' },
  ],
  ia: () => [
    { build:IA_BUILD, view:{ target:new THREE.Vector3(2.15, 0.36, 0.05), th:1.42, ph:1.15, r:1.8 }, anim:{ period:14 }, margin:10, px:0.75, controls:false, aria:'앞 벌크헤드 · 안티 인트루전 플레이트 · 충격 흡수 장치. 벽이 부딪히면 장치가 앞에서부터 접히며 찌그러짐 (끌면 회전)' },
    { build:IA_GRAPH_BUILD, view:{ target:new THREE.Vector3(-0.52, 0.52, 0), half:0.66, mode:'side' }, anim:{ period:14 }, margin:10, controls:false, fixed:true, aria:'힘과 찌그러진 거리: 같은 에너지를 장치 없이 짧게 멈추면 큰 힘, 장치로 길게 찌그러지면 작고 일정한 힘' },
  ],
  firewall: () => [
    { build:FW_BUILD, view:{ target:new THREE.Vector3(0.66, 0.29, -0.06), th:-1.75, ph:1.3, r:1.6 }, anim:{ period:6 }, margin:10, px:0.75, controls:false, aria:'REF4 방화벽: 배터리 쪽 알루미늄 · 드라이버 쪽 절연층, 배터리 쪽 불과 누설 전류가 접지선으로 빠지는 길 (끌면 회전)' },
  ],
  seat: () => [
    { build:SEAT_BUILD, view:{ target:new THREE.Vector3(0.95, 0.38, 0), th:-0.7, ph:1.15, r:2.0 }, anim:{ period:8 }, margin:10, px:0.75, controls:false, aria:'REF4 시트에 앉은 드라이버와 6점식 벨트, 숄더 하니스 바 · 아래 옆 관 · 바닥 가로 관 고정점, 퀵 릴리즈 버클이 풀리는 움직임 (끌면 회전)' },
  ],
  headrest: () => [
    { build:HEAD_BUILD, view:{ target:new THREE.Vector3(0.70, 0.78, 0), th:-1.9, ph:1.15, r:1.2 }, anim:{ period:12 }, margin:10, px:0.75, controls:false, aria:'헬멧 바로 뒤 헤드레스트 패드 · 받침판 · 메인 롤후프 브래킷. 뒤 충격 때 패드가 멀면 머리가 더 젖혀지고 빨라진 뒤 부딪히고, 가까우면 바로 닿아 폼이 받아 줌 (끌면 회전)' },
  ],
  tire: () => [
    { build:TIRE_BUILD, view:{ target:new THREE.Vector3(1.66, 0.10, 0.58), th:1.6, ph:2.35, r:1.35 }, anim:{ period:9 }, margin:10, px:0.75, controls:false, aria:'REF4 앞바퀴: 슬릭 타이어 · 휠 · 허브 · 디스크 · 캘리퍼, 땅에 닿은 접지면 (끌면 회전)' },
    { build:TIRE_SLIP_BUILD, view:{ target:new THREE.Vector3(-0.83, 0.49, 0), half:0.60, mode:'side' }, anim:{ period:9 }, margin:10, controls:false, fixed:true, aria:'위에서 본 접지면: 슬립각이 커지면 고무가 붙은 채 옆으로 비틀려 횡력을 내고, 뒤쪽부터 미끄러지면 횡력이 더 늘지 않음. 오른쪽은 슬립각–횡력 그래프' },
  ],
};
/* 그림이 2장이 아닌 카드: 칸 수 (THREE 를 불러오기 전에 카드 HTML 을 만들 때 씀) */
const INK_N = { sis:1, firewall:1, seat:1, headrest:1 };
/* ============================================================
   서스펜션 시스템 공통: REF4 부품 메시(js/figures/susp-mesh.js 의 SUSP_MESH, Int16 0.5 mm) 풀기
   ============================================================ */
const SUSP_GEO = {};
function suspGeo(T, k){ if(SUSP_GEO[k]) return SUSP_GEO[k];
  /* 곱게 다시 뽑은 메시(SUSP_MESH_HI)가 있으면 그것: 원점 기준 Int16 0.05 mm + Int8 CAD 법선 + 면(Uint16, 꼭짓점 65,535 넘으면 Uint32) */
  if(typeof SUSP_MESH_HI !== 'undefined' && SUSP_MESH_HI[k]){ const s = atob(SUSP_MESH_HI[k]), b = new Uint8Array(s.length); for(let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
    const dv = new DataView(b.buffer), nv = dv.getUint32(0, true), nf = dv.getUint32(4, true), O = SUSP_MESH_HI.o, p = new Float32Array(nv*3), n = new Float32Array(nv*3);
    for(let i = 0; i < nv*3; i++) p[i] = dv.getInt16(8 + 2*i, true)/20000 + O[i % 3];
    const o2 = 8 + nv*6; for(let i = 0; i < nv*3; i++) n[i] = dv.getInt8(o2 + i)/127;
    let o3 = o2 + nv*3; o3 += (4 - o3 % 4) % 4; const big = nv > 65535, ix = big ? new Uint32Array(nf*3) : new Uint16Array(nf*3);
    for(let i = 0; i < nf*3; i++) ix[i] = big ? dv.getUint32(o3 + 4*i, true) : dv.getUint16(o3 + 2*i, true);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setIndex(new T.BufferAttribute(ix, 1));
    return SUSP_GEO[k] = g; }
  const s = atob(SUSP_MESH[k]), b = new Uint8Array(s.length); for(let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  const dv = new DataView(b.buffer), nv = dv.getUint32(0, true), nf = dv.getUint32(4, true), p = new Float32Array(nv*3), ix = new Uint16Array(nf*3);
  for(let i = 0; i < nv*3; i++) p[i] = dv.getInt16(8 + 2*i, true)/2000;
  for(let i = 0; i < nf*3; i++) ix[i] = dv.getUint16(8 + nv*6 + 2*i, true);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setIndex(new T.BufferAttribute(ix, 1)); g.computeVertexNormals();
  return SUSP_GEO[k] = g; }
/* 바퀴 쪽 부품 (REF4 치수로 직접 만듦, 2026-12-01): 줄인 메시는 3단 명암에서 얼룩 · 잔선이 생겨 회전체 · 돌출 판으로 다시 그림.
   축 = Z (바깥 +z), 원점 = 휠 중심. REF4 앞 왼쪽 값(m): 림 테두리 반지름 0.184 · 비드 자리 0.165 · 폭 0.486 → 0.696(중심 0.5905 기준 −0.105 → +0.106),
   휠 장착면 z +0.014, 허브 플랜지 반지름 0.061, 휠 볼트 4개 반지름 0.051, 디스크 반지름 0.07 → 0.1075 · z −0.002, 캘리퍼 = 휠 중심 뒤쪽(−x) 디스크 바깥 테두리를 물음 */
function suspWheel(kit, o){ o = o || {}; const { T, M, part } = kit, g = new T.Group();   /* o.ghostRim: 휠(림 · 살)을 고스트로 (안쪽 부품이 주인공일 때) */
  const lathe = (pts, seg) => new T.LatheGeometry(pts.map(([r, z]) => new T.Vector2(r, z)), seg || 64).rotateX(Math.PI/2);   /* (반지름, 축) → 축 Z */
  /* 림: 통(안쪽 면 포함 닫힌 단면) + 양쪽 테두리 */
  const rim = lathe([[0.166, -0.104], [0.184, -0.106], [0.186, -0.100], [0.170, -0.094], [0.166, -0.086], [0.160, -0.060], [0.156, 0.000], [0.160, 0.060], [0.166, 0.090], [0.172, 0.096], [0.186, 0.100], [0.184, 0.106], [0.166, 0.104], [0.150, 0.096], [0.146, 0.060], [0.150, 0.000], [0.152, -0.060], [0.156, -0.090], [0.166, -0.104]], 96);
  const rimP = (geo, e) => o.ghostRim ? kit.ghost(geo, e) : part(geo, kit.toon(0xeef1f5, {side:T.DoubleSide}), {edges:e});
  {   /* 한 덩어리 휠 (림 + 가운데 장착판 + 살 10개 = 한 부품, 합집합으로 구움). 업라이트(o.stud) · 타이어 카드 공통.
       장착판 = z0f → z0f + 0.016 (o.stud: 안쪽 면이 허브 휠 플랜지 바깥면 +0.030 에 닿음, 아니면 +0.010).
       살 = 판 안(반지름 55 mm)에서 시작해 바깥(+z)으로 기울어(접시 모양) 림 살 속(반지름 155 mm)까지 들어가는 막대 → 합집합이 겹친 곳을 잘라 림 · 판과의 실제 교선만 남김 */
    const z0f = o.stud ? 0.030 : 0.010;
    const plate = new T.Shape(); plate.absarc(0, 0, 0.068, 0, Math.PI*2, false);
    const ph = (x, y, r) => { const h = new T.Path(); h.absarc(x, y, r, 0, Math.PI*2, true); plate.holes.push(h); };
    ph(0, 0, 0.032); for(let k = 0; k < 4; k++){ const a = Math.PI/4 + k*Math.PI/2; ph(0.051*Math.cos(a), 0.051*Math.sin(a), 0.0075); }
    const plateG = new T.ExtrudeGeometry(plate, {depth:0.016, bevelEnabled:false, curveSegments:48}).translate(0, 0, z0f);
    const zr = z0f + 0.008, dz = 0.045, dr = 0.100, phi = Math.atan2(dz, dr), Ls = Math.hypot(dz, dr);
    const spokes = []; for(let k = 0; k < 10; k++){ const s = new T.Shape(), w = x => 0.010 + 0.007*x/Ls;
      s.moveTo(0, -w(0)); s.lineTo(Ls, -w(Ls)); s.lineTo(Ls, w(Ls)); s.lineTo(0, w(0)); s.closePath();   /* 꼭짓점 4개만 (한 줄 위 점은 납작한 삼각형이 생겨 닫힌 입체가 안 됨) */
      spokes.push(new T.ExtrudeGeometry(s, {depth:0.012, bevelEnabled:false}).translate(0, 0, -0.006).rotateY(-phi).translate(0.055, 0, zr).rotateZ(k*Math.PI/5 + Math.PI/10)); }
    g.add(rimP(bakeGeo(T, 'wheel_' + (o.stud ? 's' : 't'), () => ({ add:[rim, plateG, ...spokes] })), 40)); }
  if(o.stud){
    /* 허브 (REF4 24_Front_Hub 단면대로, 축 = z, 바깥 +z):
       축끝 나사(안쪽으로 삐져나옴) → 베어링 6008 두 개 자리(반지름 20 mm, −0.058 → −0.023) → 턱 → 디스크 장착 플랜지(−0.0105 → −0.0045, 볼트 6개)
       → 목(반지름 36 mm, 18 mm 길이) → 휠 장착 플랜지(+0.018 → +0.030, 네 귀 마름모, 스터드 4개) → 휠 가운데 맞춤 코(반지름 25 mm) */
    /* 와셔 + 로크너트(얇은 육각): 너클 안쪽 면에서 베어링 안륜을 눌러 잡음 */
    g.add(part(new T.CylinderGeometry(0.026, 0.026, 0.002, 32).rotateX(Math.PI/2).translate(0, 0, -0.0592), M.steel, {edges:40}));
    g.add(part(hexNut(T, 0.025, 0.006, 0.0195, 0).rotateX(Math.PI/2).translate(0, 0, -0.0632), M.dark, {edges:30}));   /* 가운데 나사 구멍이 뚫린 로크너트 */
    /* 귀 달린 판: 가운데 원 + 볼트 자리 원들의 볼록 껍질, 구멍 뚫음 */
    /* 플랜지 판 외곽선 = 가운데에서 본 방향마다의 반지름 rOf(φ) (720 방향). 볼트 구멍 n 개(반지름 rb, 구멍 rh) + 가운데 구멍 */
    const flange = (rOf, rb, n, a0, rh, z0, d) => { const s = new T.Shape(), NS = 720;
      for(let i = 0; i < NS; i++){ const f = i/NS*Math.PI*2, r = rOf(f); i ? s.lineTo(r*Math.cos(f), r*Math.sin(f)) : s.moveTo(r*Math.cos(f), r*Math.sin(f)); } s.closePath();
      for(let k = 0; k < n; k++){ const a = a0 + k*2*Math.PI/n, h = new T.Path(); h.absarc(rb*Math.cos(a), rb*Math.sin(a), rh, 0, Math.PI*2, true); s.holes.push(h); }
      const c = new T.Path(); c.absarc(0, 0, 0.0355, 0, Math.PI*2, true); s.holes.push(c);
      return new T.ExtrudeGeometry(s, {depth:d, bevelEnabled:true, bevelThickness:0.0006, bevelSize:0.0006, bevelSegments:1, curveSegments:24}).translate(0, 0, z0); };
    /* 휠 장착 플랜지 (REF4 처럼 물방울 귀 4개): 가운데 원 + 귀마다 (가운데 원 · 볼트 자리 원)의 볼록 껍질, 그 합집합의 방향별 바깥 끝 */
    /* 가운데 원(rc)과 귀 원(중심 rb, 반지름 rl) 사이를 오목한 필렛(반지름 Rf)으로 이음 → 귀 사이가 안으로 파인 물방울 모양 */
    const tears = (rc, rb, rl, n, a0, Rf) => { const L = [];
      const ray = (f, cx, cy, R, far) => { const dx = Math.cos(f), dy = Math.sin(f), b = dx*cx + dy*cy, c = cx*cx + cy*cy - R*R, D = b*b - c; if(D < 0) return null; const s = Math.sqrt(D); return far ? b + s : b - s; };
      for(let k = 0; k < n; k++){ const a = a0 + k*2*Math.PI/n, d0 = rc + Rf, d1 = rl + Rf, ca = (d0*d0 + rb*rb - d1*d1)/(2*d0*rb), be = Math.acos(Math.min(1, ca));
        [-1, 1].forEach(sg => { const fa = a + sg*be, Fx = d0*Math.cos(fa), Fy = d0*Math.sin(fa), Bx = rb*Math.cos(a), By = rb*Math.sin(a);
          const t0 = Math.atan2(Fy, Fx), t1x = Bx + (Fx - Bx)*rl/d1, t1y = By + (Fy - By)*rl/d1, t1 = Math.atan2(t1y, t1x);
          L.push({ lo:Math.min(t0, t1), hi:Math.max(t0, t1), Fx, Fy }); }); }
      const wrap = (f, c) => { let d = f - c; while(d > Math.PI) d -= 2*Math.PI; while(d < -Math.PI) d += 2*Math.PI; return d; };
      return f => { let r = rc;
        for(let k = 0; k < n; k++){ const a = a0 + k*2*Math.PI/n, t = ray(f, rb*Math.cos(a), rb*Math.sin(a), rl, true); if(t !== null && t > r) r = t; }
        L.forEach(q => { const m = (q.lo + q.hi)/2, h = (q.hi - q.lo)/2; if(Math.abs(wrap(f, m)) <= h){ const t = ray(f, q.Fx, q.Fy, Rf, false); if(t !== null && t > r) r = t; } });
        return r; }; };
    /* 디스크 장착 플랜지 (REF4 처럼 가장자리를 반원으로 오목하게 판 판): 바깥 원 Ro 에서 볼트 사이마다 반원(중심 rs, 반지름 rsc)을 파냄 */
    /* 홈과 바깥 원이 만나는 모서리는 볼록한 필렛(반지름 rf)으로 둥글게: 필렛 원 = 바깥 원에 안쪽으로 · 홈 원에 바깥으로 닿는 원 */
    const scallop = (Ro, rs, rsc, n, a0, rf) => { const FL = [], ray = (f, cx, cy, R) => { const dx = Math.cos(f), dy = Math.sin(f), b = dx*cx + dy*cy, c = cx*cx + cy*cy - R*R, D = b*b - c; return D < 0 ? null : b + Math.sqrt(D); };
      const wrap = d => { while(d > Math.PI) d -= 2*Math.PI; while(d < -Math.PI) d += 2*Math.PI; return d; };
      if(rf) for(let k = 0; k < n; k++){ const a = a0 + k*2*Math.PI/n, d0 = Ro - rf, d1 = rsc + rf, be = Math.acos((d0*d0 + rs*rs - d1*d1)/(2*d0*rs));
        [-1, 1].forEach(sg => { const fa = a + sg*be, Fx = d0*Math.cos(fa), Fy = d0*Math.sin(fa), Bx = rs*Math.cos(a), By = rs*Math.sin(a), t1 = Math.atan2(By + (Fy - By)*rsc/d1, Bx + (Fx - Bx)*rsc/d1);
          FL.push({ a0:Math.min(wrap(fa - a), wrap(t1 - a)), a1:Math.max(wrap(fa - a), wrap(t1 - a)), a, Fx, Fy }); }); }
      return f => { let r = Ro; for(let k = 0; k < n; k++){ const a = a0 + k*2*Math.PI/n, dl = f - a, b = rs*Math.sin(dl);
        if(Math.abs(b) < rsc && Math.cos(dl) > 0){ const rn = rs*Math.cos(dl) - Math.sqrt(rsc*rsc - b*b); if(rn < r) r = rn; } }
        FL.forEach(q => { const d = wrap(f - q.a); if(d >= q.a0 && d <= q.a1){ const t = ray(f, q.Fx, q.Fy, rf); if(t !== null) r = t; } }); return r; }; };
    /* 디스크 캐리어 (허브 디스크 장착판, 플로팅 디스크): 디스크와 같은 면에 놓인 둥근 판, 가장자리에 반원 홈 6개 → 디스크 귀의 반원 홈과 합쳐 보빈 구멍이 됨 */
    /* 허브 = 축 회전체 + 디스크 캐리어 + 휠 장착 플랜지 + 축끝 나사산 → 한 부품 (합집합으로 구움) */
    g.add(part(bakeGeo(T, 'hub', () => { const add = [lathe([[0.000, -0.0735], [0.0185, -0.0735], [0.0193, -0.0727], [0.0193, -0.0582], [0.020, -0.0582], [0.020, -0.021], [0.0245, -0.021], [0.0245, -0.0105],
      [0.036, -0.0105], [0.036, 0.0185], [0.030, 0.0185], [0.030, 0.030], [0.025, 0.030], [0.025, 0.0365], [0.0238, 0.0377], [0.012, 0.0377], [0.012, 0.030], [0.000, 0.030]], 48),
      flange(scallop(0.056, 0.056, 0.006, 6, Math.PI/6, 0.002), 0, 0, 0, 0, -0.0045, 0.005), flange(tears(0.042, 0.051, 0.0105, 4, Math.PI/4, 0.010), 0.051, 4, Math.PI/4, 0.006, 0.0185, 0.0115)];
      for(let z = -0.0715; z <= -0.0620; z += 0.0015) add.push(new T.TorusGeometry(0.0193, 0.0006, 6, 32).translate(0, 0, z)); return { add }; }), M.steel, {edges:35}));
    /* 휠 스터드: 휠 플랜지 뒤에서 박혀(머리 = 안쪽) 바깥으로 나옴 → 휠 구멍이 끼워지고 → 휠 너트(휠 쪽이 원뿔 = 챔퍼, 휠 가운데 맞춤) */
    const cone = new T.CylinderGeometry(0.0105, 0.0066, 0.006, 24).rotateX(Math.PI/2).translate(0, 0, 0.0505);
    const hex = new T.CylinderGeometry(0.011, 0.011, 0.012, 6).rotateX(Math.PI/2).translate(0, 0, 0.0595), top = new T.CylinderGeometry(0.0088, 0.011, 0.0016, 6).rotateX(Math.PI/2).translate(0, 0, 0.0663);
    /* 스터드(머리 + 몸통 + 나사산) · 휠 너트(원뿔 + 육각 + 윗면 모따기) = 각각 한 부품 (합집합으로 구움, 휠 중심 기준 한 개를 구워 네 자리로 옮김) */
    const studG = bakeGeo(T, 'stud', () => { const add = [new T.CylinderGeometry(0.0085, 0.0085, 0.004, 20).rotateX(Math.PI/2).translate(0, 0, 0.0165), new T.CylinderGeometry(0.006, 0.006, 0.0595, 14).rotateX(Math.PI/2).translate(0, 0, 0.04775)];
      for(let z = 0.0315; z <= 0.0770; z += 0.0015) add.push(new T.TorusGeometry(0.006, 0.0006, 6, 20).translate(0, 0, z)); return { add }; });
    const nutG = bakeGeo(T, 'wheelnut', () => ({ add:[cone, hex, top] }));
    for(let k = 0; k < 4; k++){ const a = Math.PI/4 + k*Math.PI/2, x = 0.051*Math.cos(a), y = 0.051*Math.sin(a);
      g.add(part(studG.clone().translate(x, y, 0), M.dark, {edges:40}), part(nutG.clone().translate(x, y, 0), M.dark, {edges:30})); }
    /* 보빈 6개 (플로팅 디스크): 캐리어와 디스크 귀 사이 구멍에 끼운 짧은 원통 + 양쪽 턱. 디스크가 열로 늘어나도 반지름 방향으로 미끄러질 수 있게 잡음 */
    for(let k = 0; k < 6; k++){ const a = Math.PI/6 + k*Math.PI/3;
      g.add(part(lathe([[0.003, -0.0065], [0.009, -0.0065], [0.009, -0.0050], [0.006, -0.0050], [0.006, 0.0010], [0.009, 0.0010], [0.009, 0.0025], [0.003, 0.0025], [0.003, -0.0065]], 28).translate(0.056*Math.cos(a), 0.056*Math.sin(a), 0), M.dark, {edges:35})); } }
  else {
  /* 허브: 플랜지 + 코 · 안쪽 축 (림 안쪽) */
  g.add(part(lathe([[0.000, -0.094], [0.036, -0.094], [0.036, -0.004], [0.061, -0.004], [0.061, 0.008], [0.030, 0.008], [0.026, 0.040], [0.000, 0.040]], 40), M.steel, {edges:40}));
  for(let k = 0; k < 4; k++){ const a = Math.PI/4 + k*Math.PI/2, x = 0.051*Math.cos(a), y = 0.051*Math.sin(a);   /* 휠 볼트 + 머리 */
    g.add(part(bakeGeo(T, 'wheelbolt', () => ({ add:[new T.CylinderGeometry(0.006, 0.006, 0.05, 12).rotateX(Math.PI/2).translate(0, 0, 0.018), new T.CylinderGeometry(0.0095, 0.0095, 0.010, 6).rotateX(Math.PI/2).translate(0, 0, 0.040)] })).translate(x, y, 0), M.dark, {edges:40})); } }   /* 몸통 + 머리 = 한 부품 */
  /* 디스크: 마찰 고리 (안 반지름 RI · 바깥 0.1075, 가운데 반지름 = 캘리퍼 패드 · 피스톤 중심 RP).
     o.stud: 플로팅 디스크 = 고리 + 안쪽 귀 6개(끝에 반원 홈) → 캐리어와 보빈으로 잇는 한 덩어리. 아니면 고리만(허브로 잇는 볼트 6개) */
  const RI = 0.072, RO = 0.1075, RP = (RI + RO)/2, RJ = 0.056;
  const ds = new T.Shape(); ds.absarc(0, 0, RO, 0, Math.PI*2, false);
  if(o.stud){ const inTab = (x, y) => x >= RJ && x <= RI + 0.002 && Math.abs(y) <= 0.010 && Math.hypot(x - RJ, y) > 0.006;
    const dh = new T.Path(), NS = 720;
    for(let i = 0; i < NS; i++){ const f = -i/NS*Math.PI*2; let rho = RI;
      for(let k = 0; k < 6; k++){ const a = f - (Math.PI/6 + k*Math.PI/3); for(let r = 0.050; r < rho; r += 0.0002) if(inTab(r*Math.cos(a), r*Math.sin(a))){ rho = r; break; } }
      i ? dh.lineTo(rho*Math.cos(f), rho*Math.sin(f)) : dh.moveTo(rho*Math.cos(f), rho*Math.sin(f)); }
    dh.closePath(); ds.holes.push(dh); }
  else { const dh = new T.Path(); dh.absarc(0, 0, RI, 0, Math.PI*2, true); ds.holes.push(dh); }
  /* 비스듬히 휜 홈 (REF4 처럼): 나선 20 줄, 줄마다 안 · 바깥 두 토막(엇갈림). 홈 = 중심선 양쪽으로 폭 w/2 + 양 끝 반원 */
  const slotPath = (cl, w) => { const L = [], R = [], h = w/2, P = new T.Path();
    cl.forEach((p, i) => { const q0 = cl[Math.max(0, i - 1)], q1 = cl[Math.min(cl.length - 1, i + 1)], tx = q1[0] - q0[0], ty = q1[1] - q0[1], tl = Math.hypot(tx, ty), nx = -ty/tl, ny = tx/tl;
      L.push([p[0] + nx*h, p[1] + ny*h]); R.push([p[0] - nx*h, p[1] - ny*h]); });
    const cap = (c, from, sgn) => { const a0 = Math.atan2(from[1] - c[1], from[0] - c[0]); for(let j = 1; j < 8; j++){ const a = a0 + sgn*Math.PI*j/8; P.lineTo(c[0] + h*Math.cos(a), c[1] + h*Math.sin(a)); } };
    const e = cl.length - 1, tE = [cl[e][0] - cl[e - 1][0], cl[e][1] - cl[e - 1][1]], sE = Math.sign(tE[0]*(L[e][1] - cl[e][1]) - tE[1]*(L[e][0] - cl[e][0])) || 1;
    P.moveTo(...L[0]); L.slice(1).forEach(q => P.lineTo(...q)); cap(cl[e], L[e], -sE); R.slice().reverse().forEach(q => P.lineTo(...q)); cap(cl[0], R[0], -sE); P.closePath(); return P; };
  const NSL = 20, sw = (r) => 0.55*Math.pow((r - 0.074)/0.030, 1.4);
  for(let k = 0; k < NSL; k++){ const th0 = k*2*Math.PI/NSL;
    [[0.0755, 0.0875, 0], [0.0915, 0.1035, Math.PI/NSL]].forEach(([r0, r1, off]) => { const cl = []; for(let i = 0; i <= 14; i++){ const r = r0 + (r1 - r0)*i/14, a = th0 + off + sw(r); cl.push([r*Math.cos(a), r*Math.sin(a)]); }
      ds.holes.push(slotPath(cl, 0.0028)); }); }
  g.add(part(new T.ExtrudeGeometry(ds, {depth:0.005, bevelEnabled:false, curveSegments:48}).translate(0, 0, -0.0045), M.steel, {edges:40}));
  if(o.stud){}
  else for(let k = 0; k < 6; k++){ const a = k*Math.PI/3; g.add(part(new T.CylinderGeometry(0.006, 0.006, 0.012, 10).rotateX(Math.PI/2).translate(0.075*Math.cos(a), 0.075*Math.sin(a), -0.002), M.dark, {edges:40})); }
  /* 캘리퍼 (REF4 처럼 두 쪽 몸통 + 바깥 다리, 휠 중심 뒤쪽 = −x): 디스크 면에서 본 부채꼴 몸통(모서리 둥글게), 가운데 피스톤 덮개,
     디스크 바깥 테두리를 넘는 다리 + 두 쪽을 잇는 볼트 2개, 안쪽 몸통 아래 장착 귀 2개(볼트로 너클에), 몸통과 디스크 사이 패드. 피스톤 · 패드 중심 = 디스크 마찰 고리 가운데 RP */
  const cal = new T.Group(); g.userData.cal = cal; const cM = M.dark;   /* 캘리퍼는 너클에 붙어 돌지 않음 → 묶음에 넣지 않고 따로 돌려줌 */
  const PP = (r, q) => [-r*Math.cos(q), -r*Math.sin(q)];   /* (반지름, 뒤쪽 기준 각) → 면 좌표 */
  const chaikin = (pts, n) => { for(let it = 0; it < n; it++){ const o2 = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; o2.push([0.75*p[0] + 0.25*q[0], 0.75*p[1] + 0.25*q[1]], [0.25*p[0] + 0.75*q[0], 0.25*p[1] + 0.75*q[1]]); }); pts = o2; } return pts; };
  const fan = (r1, q1, r2, q2) => { const pts = []; for(let i = 0; i <= 16; i++) pts.push(PP(r2, -q2 + 2*q2*i/16)); for(let i = 0; i <= 16; i++) pts.push(PP(r1, q1 - 2*q1*i/16)); return chaikin(pts, 3); };
  const slab = (pts, z0, z1, holes) => { const sh = new T.Shape(); sh.moveTo(...pts[0]); pts.slice(1).forEach(q => sh.lineTo(...q)); sh.closePath();
    (holes || []).forEach(([x, y, r]) => { const h = new T.Path(); h.absarc(x, y, r, 0, Math.PI*2, true); sh.holes.push(h); });
    return new T.ExtrudeGeometry(sh, {depth:z1 - z0, bevelEnabled:true, bevelThickness:0.0008, bevelSize:0.0008, bevelSegments:1, curveSegments:20}).translate(0, 0, z0); };
  const body = fan(RP - 0.022, 0.36, 0.122, 0.40), bH = [PP(0.1155, -0.31), PP(0.1155, 0.31)].map(([x, y]) => [x, y, 0.0035]), bridge = fan(0.1095, 0.40, 0.122, 0.40);
  const [px, py] = PP(RP, 0), ZS = -0.0013;   /* ZS = 두 쪽이 만나는 면 (REF4) */
  /* 장착 귀: REF4 너클 캘리퍼 보스 자리(반지름 88 mm, ±0.347 rad), 귀 안쪽 면 = 보스 바깥면(축 방향 −0.0319) */
  const ears = [-0.347, 0.347].map(q => { const [lx, ly] = PP(0.0883, q), ear = []; for(let i = 0; i < 24; i++){ const t = i/24*Math.PI*2; ear.push([lx + 0.0105*Math.cos(t), ly + 0.0105*Math.sin(t)]); }
    const [bx, by] = PP(0.0883, q*0.7); ear.push([bx, by]); return { lx, ly, eh:hull2(ear) }; });
  /* 안쪽 반쪽 = 몸통 + 다리 안쪽 + 장착 귀 2 − 장착 볼트 머리 자리(윌우드 캘리퍼처럼 몸통을 둥글게 파냄) → 한 부품 */
  cal.add(part(bakeGeo(T, 'cal_in', () => ({ add:[slab(body, -0.0265, -0.0085, bH), slab(bridge, -0.0090, ZS - 0.0008), ...ears.map(e => slab(e.eh, -0.0319, -0.0215, [[e.lx, e.ly, 0.0045]]))],
    sub:ears.map(e => new T.CylinderGeometry(0.0088, 0.0088, 0.030, 32).rotateX(Math.PI/2).translate(e.lx, e.ly, -0.0065)) })), cM, {edges:30}));
  /* 바깥 반쪽 = 몸통 + 다리 바깥 + 피스톤 덮개 → 한 부품 */
  cal.add(part(bakeGeo(T, 'cal_out', () => ({ add:[slab(body, 0.006, 0.024, bH), slab(bridge, ZS + 0.0008, 0.0065), new T.CylinderGeometry(0.016, 0.016, 0.0040, 32).rotateX(Math.PI/2).translate(px, py, 0.0255)] })), cM, {edges:30}));
  const pad = fan(RP - 0.016, 0.26, RP + 0.016, 0.24);
  cal.add(part(slab(pad, 0.0012, 0.0045), M.steel, {edges:30}), part(slab(pad, -0.0080, -0.0052), M.steel, {edges:30}));   /* 마찰재 (디스크 면에 붙음) */
  cal.add(part(slab(pad, 0.0045, 0.006), cM, {edges:30}), part(slab(pad, -0.0085, -0.0080), cM, {edges:30}));   /* 패드 받침판 */
  /* 두 쪽을 잇는 볼트 2개: 머리 = 바깥 몸통 바깥면, 안쪽 몸통 나사 구멍에 박힘 (끝은 안쪽 면과 같은 높이) */
  bH.forEach(([x, y]) => cal.add(part(boltGeo(T, 0.0034, -0.0265, 0.024, true, 0.0058, 0.004, 0.001, -0.026, -0.018).rotateX(Math.PI/2).translate(x, y, 0), M.steel, {edges:0})));
  /* 장착 볼트 2개 (다른 볼트와 같은 방식): 머리 = 귀 바깥(파낸 자리 안), 너트 = 너클 보스 뒤(−0.0419), 너트 밖으로 나사산 몇 피치 */
  ears.forEach(e => { cal.add(part(boltGeo(T, 0.004, 0.0215, 0.0524, false, 0.0072, 0.005, 0.00125, 0.0440, 0.0520).rotateX(-Math.PI/2).translate(e.lx, e.ly, 0), M.steel, {edges:0}));
    cal.add(part(hexNut(T, 0.0072, 0.006, 0.0041, 0.0449).rotateX(-Math.PI/2).translate(e.lx, e.ly, 0), M.steel, {edges:30})); });
  return g; }
/* REF4 앞바퀴: 휠 중심 · 타이어 치수 (20.0 × 7.0-13, 지름 526 mm, 옆 폭 225 mm) */
const SUSP_W = { F:[1.600, 0.2632, 0.5905], R:[0.000, 0.2632, 0.5665], R0:0.2632, rb:0.1651, hw:0.1125 };
/* 타이어: 반단면 윤곽(반지름 r, 축 방향 w)을 바퀴 축(Z) 둘레로 돌림. 트레드는 홈 없이 평평, 어깨는 둥글게, 옆면(사이드월)은 불룩 */
function tireGeo(T, segs){ const W = SUSP_W, R0 = W.R0, pr = [];
  const side = [[0.170, 0.090], [0.185, 0.100], [0.205, 0.110], [0.225, 0.108], [0.240, 0.100]];   /* 비드 → 사이드월 (반지름, 축 방향 |w|) */
  const half = [...side]; for(let k = 1; k <= 6; k++){ const q = k/6*Math.PI/2; half.push([R0 - 0.022 + 0.022*Math.sin(q), 0.078 + 0.022*Math.cos(q)]); }   /* 어깨 */
  half.forEach(([r, w]) => pr.push(new T.Vector2(r, -w))); for(let k = 1; k < 8; k++) pr.push(new T.Vector2(R0, -0.078 + k*0.156/8)); half.slice().reverse().forEach(([r, w]) => pr.push(new T.Vector2(r, w)));   /* 트레드는 두 어깨 사이 평평 (가운데 점은 접지면 색칠용) */
  const g = new T.LatheGeometry(pr, segs || 72);   /* 윤곽 (x = 반지름, y = 축) → 축 Y 둘레 */
  g.rotateX(Math.PI/2); return g; }   /* 축 Y → Z */

/* ============================================================
   서스펜션 · 타이어 · 휠 카드 그림 2장 (2026-12-01 시안)
   - 그림 1: REF4 앞 왼쪽 바퀴(휠 · 타이어)와 허브 · 디스크 · 캘리퍼 · 너클, 땅에 닿은 접지면 (끌면 회전)
   - 그림 2: 위에서 본 접지면. 슬립각 α 가 커지면 고무(트레드)가 붙은 채 옆으로 비틀려 횡력을 만들고,
             뒤쪽부터 미끄러지며 횡력이 더 늘지 않음. 오른쪽 그래프에 같은 시계로 F_y–α 가 그려짐
             (브러시 모델: 붙은 곳 변형 = 앞끝에서의 거리 × tan α, 미끄러지는 한계 = 접지 압력 ∝ 1 − x², 그림용 값)
   ============================================================ */
/* 두 그림 공통 시계: 한 바퀴 9 s, 0.5 → 6 s 에 슬립각이 0 → 최대(천천히 시작 · 끝), 그 뒤 3 s 머묾 */
const TIRE_T = { PER:9, e(u){ const q = Math.min(1, Math.max(0, (u*9 - 0.5)/5.5)); return q*q*(3 - 2*q); } };
function TIRE_BUILD(kit){
  const { T, scene, part, ghost } = kit;
  const root = new T.Group(); scene.add(root);
  const [cx, cy, cz] = SUSP_W.F, C0 = new T.Vector3(cx, 0, cz);
  /* 브러시 모델 (그림 2 와 같은 값): 접지면 길이 반 a, 붙은 곳 변형 = (1 − x)·t, 미끄러지는 한계 = Y0·(1 − x²), 그리는 바퀴 각 tan α = k·t.
     변형을 k·a 배로 그리면 붙은 고무가 정확히 앞끝을 지나는 굴러가는 방향 직선 위에 놓임 */
  const a = 0.095, hw = 0.078, Y0 = 0.5, k = 0.55, tMax = 0.85, defl = (x, t) => Math.min((1 - x)*t, Y0*(1 - x*x));
  /* 바퀴 쪽(휠 · 허브 · 디스크 · 캘리퍼 · 너클)은 접지면 가운데를 지나는 세로축으로 α 만큼 돎 */
  const wg = new T.Group(); wg.position.copy(C0); root.add(wg); const inner = new T.Group(); inner.position.copy(C0).negate(); wg.add(inner);
  const wh = suspWheel(kit); wh.position.set(cx, cy, cz); inner.add(wh);
  const calG = new T.Group(); calG.position.set(cx, cy, cz); calG.add(wh.userData.cal); inner.add(calG);   /* 캘리퍼: 휠과 같이 조향되지만 굴러가며 돌지 않음 */
  inner.add(ghost(suspGeo(T, 'F_knu'), 35));
  /* 타이어 + 고무 결 선: 바퀴와 같이 α 만큼 돌고, 땅에 닿는 아래쪽만 브러시 모델 변형만큼 옆으로 밀림 (위로 갈수록 줄어 6 cm 위에서 0) */
  const tg = tireGeo(T, 160).translate(cx, cy, cz), P0 = tg.attributes.position.array.slice();
  root.add(part(tg, kit.toon(0x3b4049), {edges:0}));
  const mer = []; { const pr = []; const side = [[0.170, 0.090], [0.185, 0.100], [0.205, 0.110], [0.225, 0.108], [0.240, 0.100]]; const half = [...side]; for(let q = 1; q <= 6; q++){ const b = q/6*Math.PI/2; half.push([SUSP_W.R0 - 0.022 + 0.022*Math.sin(b), 0.078 + 0.022*Math.cos(b)]); }
    half.forEach(([r, w]) => pr.push([r*1.004, -w*1.01])); for(let q = 1; q < 8; q++) pr.push([SUSP_W.R0*1.004, -0.078 + q*0.156/8]); half.slice().reverse().forEach(([r, w]) => pr.push([r*1.004, w*1.01]));
    for(let j = 0; j < 24; j++){ const th = j/24*Math.PI*2; for(let i = 0; i < pr.length - 1; i++) [pr[i], pr[i + 1]].forEach(([r, w]) => mer.push(cx + r*Math.cos(th), cy + r*Math.sin(th), cz + w)); } }
  const M0 = new Float32Array(mer), Mr = new Float32Array(mer.length), mg = new T.BufferGeometry(); mg.setAttribute('position', new T.BufferAttribute(new Float32Array(mer), 3)); root.add(new T.LineSegments(mg, new T.LineBasicMaterial({color:0x8a94a6})));
  const deform = (src, dst, al, t) => { const c = Math.cos(al), s = Math.sin(al);
    for(let i = 0; i < src.length; i += 3){ const xl = src[i] - cx, y = src[i + 1], zl = src[i + 2] - cz, q = Math.min(1, Math.max(0, 1 - y/0.06)), w = q*q*(3 - 2*q);
      const d = Math.abs(xl) < a ? defl(xl/a, t)*k*a*w : 0;   /* n = (−sin α, 0, −cos α): 바퀴 옆 방향 */
      dst[i] = cx + xl*c + zl*s - s*d; dst[i + 1] = y; dst[i + 2] = cz - xl*s + zl*c - c*d; } };
  /* 땅(반투명: 아래에서 올려다보면 접지면이 보임) */
  root.add(new T.Mesh(new T.PlaneGeometry(1.3, 0.9).rotateX(-Math.PI/2).translate(cx + 0.1, -0.002, cz - 0.05), new T.MeshBasicMaterial({color:0xdfe3ea, transparent:true, opacity:0.45, depthWrite:false, side:T.DoubleSide})));
  { const g = []; for(let i = -6; i <= 7; i++){ g.push(new T.Vector3(cx + i*0.1, -0.0025, cz - 0.50), new T.Vector3(cx + i*0.1, -0.0025, cz + 0.40)); } for(let j = -5; j <= 4; j++){ g.push(new T.Vector3(cx - 0.55, -0.0025, cz + j*0.1), new T.Vector3(cx + 0.75, -0.0025, cz + j*0.1)); }
    root.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(g), new T.LineBasicMaterial({color:0xb7c0cf, transparent:true, opacity:0.7}))); }   /* 땅 격자 (10 cm): 아래에서 올려다본 땅임을 알게 */
  /* 접지면: 고무 끝을 앞 → 뒤로 이은 띠 (폭 = 트레드). 붙은 곳 파랑 · 미끄러지는 곳 빨강 (그림 2 와 같은 색) */
  const NP = 28, pB = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({color:0x2f6fd0, transparent:true, opacity:0.75, side:T.DoubleSide, depthWrite:false})), pR = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({color:0xe5482f, transparent:true, opacity:0.75, side:T.DoubleSide, depthWrite:false}));
  const pL = new T.Line(new T.BufferGeometry(), new T.LineBasicMaterial({color:0x1d4f9e})); root.add(pB, pR, pL);
  /* 두 방향 화살표 (접지면 앞끝에서 시작): 굴러가는 방향(고정) · 바퀴가 향하는 방향(α 만큼 돎) + 사이 각 α */
  const arrowGeo = (L, w) => { const sh = new T.Shape(); sh.moveTo(0, -w/2); sh.lineTo(L - 0.04, -w/2); sh.lineTo(L - 0.04, -w*2.2); sh.lineTo(L, 0); sh.lineTo(L - 0.04, w*2.2); sh.lineTo(L - 0.04, w/2); sh.lineTo(0, w/2); sh.lineTo(0, -w/2); return new T.ShapeGeometry(sh).rotateX(-Math.PI/2); };
  const Lg = 0.30, trv = new T.Mesh(arrowGeo(Lg, 0.008), new T.MeshBasicMaterial({color:0x2f6fd0, side:T.DoubleSide})), hdg = new T.Mesh(arrowGeo(Lg, 0.008), new T.MeshBasicMaterial({color:0x3a4550, side:T.DoubleSide})); root.add(trv, hdg);
  const trTag = new T.Object3D(), hdTag = new T.Object3D(), alTag = new T.Object3D(), arc = new T.Line(new T.BufferGeometry(), new T.LineBasicMaterial({color:0x3a4550})); root.add(trTag, hdTag, alTag, arc);
  const pTag = new T.Object3D(), sTag = new T.Object3D(); root.add(pTag, sTag);
  /* 횡력: 접지면 가운데에서 고무가 밀린 방향(바퀴 옆 n)으로, 길이 ∝ F_y (그림 2 와 같은 계산) */
  const FyN = t => { let q = 0; for(let i = 0; i < 100; i++){ const x = -1 + (i + 0.5)/50; q += defl(x, t)/50; } return q; }, FyM = FyN(tMax);
  const fyA = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({color:0x2f6fd0, side:T.DoubleSide})), fyTag = new T.Object3D(); root.add(fyA, fyTag);
  const V = (x, z) => new T.Vector3(x, 0, z);
  function pose(u){ const e = TIRE_T.e(u), t = tMax*e, al = Math.atan(k*t), c = Math.cos(al), s = Math.sin(al);
    /* 굴러감: 휠과 고무 결 선이 바퀴 축 둘레로 돎 (앞으로 구름 = 위가 앞으로, 한 바퀴에 360°) */
    const phi = -2*Math.PI*u, cp = Math.cos(phi), sp = Math.sin(phi); wh.rotation.z = phi;
    for(let i = 0; i < M0.length; i += 3){ const x = M0[i] - cx, y = M0[i + 1] - cy; Mr[i] = cx + x*cp - y*sp; Mr[i + 1] = cy + x*sp + y*cp; Mr[i + 2] = M0[i + 2]; }
    wg.rotation.y = al; deform(P0, tg.attributes.position.array, al, t); tg.attributes.position.needsUpdate = true; tg.computeVertexNormals(); deform(Mr, mg.attributes.position.array, al, t); mg.attributes.position.needsUpdate = true;
    /* 접지면 띠: x = 1(앞끝) → −1(뒤끝), 고무 끝 = 바퀴 중심선 위 점 + n·변형, 옆으로 ± hw */
    const tip = x => { const xl = a*x, d = defl(x, t)*k*a; return V(cx + xl*c - s*d, cz - xl*s - c*d); }, nl = V(s, c).normalize();   /* 트레드 폭 방향 = 바퀴 옆(+z 쪽) */
    const tb = [], tr = [], ring = []; let ib = -1;
    for(let i = 0; i <= NP; i++){ const x = 1 - 2*i/NP, p = tip(x), sl = defl(x, t) < (1 - x)*t - 1e-6, A = p.clone().addScaledVector(nl, hw), B = p.clone().addScaledVector(nl, -hw); (sl ? tr : tb).push([A, B]); if(!sl) ib = i; }
    if(tb.length && tr.length) tr.unshift(tb[tb.length - 1]);
    const strip = (m, arr, y) => { const v = []; for(let i = 0; i < arr.length - 1; i++){ const [a0, b0] = arr[i], [a1, b1] = arr[i + 1]; v.push(a0, b0, a1, b0, b1, a1); } m.geometry.dispose(); m.geometry = new T.BufferGeometry().setFromPoints(v.map(p => p.clone().setY(y))); };
    strip(pB, tb, -0.0008); strip(pR, tr.length > 1 ? tr : [], -0.0009);
    const all = [...tb, ...tr.slice(tb.length && tr.length ? 1 : 0)]; all.forEach(([A]) => ring.push(A.clone().setY(-0.0007))); all.slice().reverse().forEach(([, B]) => ring.push(B.clone().setY(-0.0007))); if(ring.length) ring.push(ring[0]);
    pL.geometry.dispose(); pL.geometry = new T.BufferGeometry().setFromPoints(ring);
    pTag.position.copy(tip(0.75)).setY(-0.001); sTag.visible = tr.length > 3; if(tr.length) sTag.position.copy(tr[tr.length - 1][0].clone().lerp(tr[tr.length - 1][1], 0.5)).setY(-0.001);
    /* 화살표: 앞끝 L 에서 */
    const L = tip(1), xb = Math.max(-1, t/Y0 - 1), Bk = tip(xb);   /* 붙은 곳 뒤끝 (1 − x)·t = Y0·(1 − x²) → x = t/Y0 − 1 */
    trv.geometry.dispose(); trv.geometry = arrowGeo(L.x - Bk.x + Lg, 0.008); trv.position.set(Bk.x, -0.0006, Bk.z); hdg.position.set(L.x, -0.0005, L.z); hdg.rotation.y = al; trTag.position.set(L.x + Lg, -0.001, L.z); hdTag.position.set(L.x + Lg*c, -0.001, L.z - Lg*s);
    const R = 0.12, ap = []; for(let j = 0; j <= 16; j++){ const q = al*j/16; ap.push(V(L.x + R*Math.cos(q), L.z - R*Math.sin(q)).setY(-0.0005)); } arc.geometry.dispose(); arc.geometry = new T.BufferGeometry().setFromPoints(al > 0.02 ? ap : []);
    alTag.visible = al > 0.08; alTag.position.set(L.x + (R + 0.02)*Math.cos(al/2), -0.001, L.z - (R + 0.02)*Math.sin(al/2)); hdTag.visible = e > 0.3;
    const f = FyN(t)/FyM, Lf = 0.30*f, c0 = tip(0); fyA.visible = fyTag.visible = f > 0.18;
    if(fyA.visible){ fyA.geometry.dispose(); fyA.geometry = arrowGeo(Lf, 0.018); fyA.position.set(c0.x, -0.0004, c0.z); fyA.rotation.y = Math.atan2(c, -s);   /* 화살표 +x → n = (−sin α, 0, −cos α) */
      fyTag.position.set(c0.x - s*Lf, -0.001, c0.z - c*Lf); } }
  pose(0.75);
  return { root, pose,
    callouts:[
      { name:'슬릭 트레드 (홈 없음)', at:v => v.set(cx + 0.10, cy + 0.243, cz + 0.03), side:'T' },
      { name:'사이드월', at:v => v.set(cx + 0.12, cy + 0.17, cz + 0.104), side:'L' },
      { name:'휠', obj:inner, at:v => v.set(cx + 0.110, cy - 0.135, cz + 0.105), side:'L' },
      { name:'휠 볼트 (허브에 고정)', obj:inner, at:v => v.set(cx + 0.036, cy + 0.036, cz + 0.046) },
      { name:'접지면', obj:pTag, at:v => v.set(0, 0, 0), side:'B' },
    ],
    legends:[
      { obj:trTag, text:'굴러가는 방향', color:'#2f6fd0', anchor:[0, 0, 0], dx:-6, dy:-12, end:true },
      { obj:hdTag, text:'바퀴 방향', color:'#3a4550', anchor:[0, 0, 0], dx:-6, dy:14, end:true },
      { obj:alTag, text:'α', color:'#3a4550', anchor:[0, 0, 0], dx:-2, dy:0, end:true },
      { obj:fyTag, text:'횡력 F_y', color:'#2f6fd0', anchor:[0, 0, 0], dx:6, dy:-4 },
    ] };
}
function TIRE_SLIP_BUILD(kit){
  const { T, scene } = kit;
  const root = new T.Group(); scene.add(root);
  const W = (x, y, z) => new T.Vector3(-x, y, z || 0);   /* 화면 오른쪽 = +x (모든 점을 화면 좌표로 계산한 뒤 W 로 바꿈) */
  /* 브러시 모델 (정규화): 접지면 x ∈ [−1, 1] (앞끝 +1), 붙은 곳 변형 = (1 − x)·t, 미끄러지는 한계 = Y0·(1 − x²) (접지 압력 모양), t = tan α.
     t = 2·Y0 이면 접지면 전체가 미끄러짐 → 끝 값은 1.7·Y0 (앞쪽 15 % 만 붙어 있음, 횡력은 최대의 99.7 %) */
  const Y0 = 0.5, N = 17, defl = (x, t) => Math.min((1 - x)*t, Y0*(1 - x*x));
  const Fy = t => { let q = 0; const n = 200; for(let i = 0; i < n; i++){ const x = -1 + (i + 0.5)*2/n; q += defl(x, t)*2/n; } return q; };
  const tMax = 1.7*Y0, FyMax = Fy(tMax);
  /* 왼쪽: 위에서 본 접지면 (확대). 가운데 P, 길이 반 a. 그리는 바퀴 각 tan α_d = k·t, 변형도 같은 배율 → 붙은 고무 끝이 정확히 가로선 위에 놓임 */
  const P = [0.60, 0.52], a = 0.27, hb = 0.085, k = 0.55;
  const lm = c => new T.LineBasicMaterial({color:c});
  const line = c => { const l = new T.Line(new T.BufferGeometry(), lm(c)); root.add(l); return l; };
  const setL = (l, pts) => { l.geometry.dispose(); l.geometry = new T.BufferGeometry().setFromPoints(pts); };
  const V = (x, y) => new T.Vector3(x, y, 0);
  const arrow = (l, h, p0, p1, s) => { const d = p1.clone().sub(p0).normalize(), n = V(-d.y, d.x); setL(l, [W(p0.x, p0.y), W(p1.x, p1.y)]);
    setL(h, [W(p1.x - d.x*s + n.x*s*0.5, p1.y - d.y*s + n.y*s*0.5), W(p1.x, p1.y), W(p1.x - d.x*s - n.x*s*0.5, p1.y - d.y*s - n.y*s*0.5)]); };
  /* 굴러가는 방향: 붙은 고무 끝을 잇는 가로선 그대로 앞으로 (앞끝 높이) · 바퀴가 향하는 방향과 사이 각 = α */
  const trL = line(0x2f6fd0), trH = line(0x2f6fd0), travelTag = new T.Object3D(); root.add(travelTag);
  const arcL = line(0x3a4550), alTag = new T.Object3D(); root.add(alTag);
  const hdL = line(0x3a4550), hdH = line(0x3a4550), headTag = new T.Object3D(); root.add(headTag);
  const patchL = line(0x8a94a6), tipB = line(0x2f6fd0), tipR = line(0xe5482f);
  /* 미끄러지는 한계 = μ × 누르는 압력 (가운데 크고 양 끝 0, 대칭) — 점선 */
  const limL = new T.Line(new T.BufferGeometry(), new T.LineDashedMaterial({color:0x8a94a6, dashSize:0.014, gapSize:0.01})); root.add(limL); const limTag = new T.Object3D(); root.add(limTag);
  /* 구름: 고무가 앞끝으로 들어와 뒤끝으로 지나감 (바퀴 기준 앞 → 뒤) */
  const rlL = line(0x3a4550), rlH = line(0x3a4550), rlTag = new T.Object3D(); root.add(rlTag);
  const dB = new T.MeshBasicMaterial({color:0x2f6fd0}), dR = new T.MeshBasicMaterial({color:0xe5482f});
  const fib = []; for(let i = 0; i < N; i++){ const l = line(0x2f6fd0), d = new T.Mesh(new T.CircleGeometry(0.0075, 12), dB); root.add(d); fib.push({l, d}); }
  const FaM = new T.MeshBasicMaterial({color:0x2f6fd0}), Fa = new T.Group(); root.add(Fa);
  const shaft = new T.Mesh(new T.PlaneGeometry(1, 1), FaM), head = new T.Mesh(new T.BufferGeometry().setFromPoints([V(-0.022, 0), V(0.022, 0), V(0, 0.045)]), FaM); Fa.add(shaft, head);
  const FaTag = new T.Object3D(), slipTag = new T.Object3D(), stickTag = new T.Object3D(); root.add(FaTag, slipTag, stickTag);
  /* 오른쪽: 그래프 F_y – α */
  const G = [1.30, 0.16], GW = 0.36, GH = 0.50, axM = lm(0x3a4550);
  root.add(new T.Line(new T.BufferGeometry().setFromPoints([W(G[0], G[1] + GH + 0.08), W(G[0], G[1]), W(G[0] + GW + 0.08, G[1])]), axM));
  [[W(G[0] + GW + 0.08, G[1]), W(G[0] + GW + 0.055, G[1] + 0.013)], [W(G[0] + GW + 0.08, G[1]), W(G[0] + GW + 0.055, G[1] - 0.013)], [W(G[0], G[1] + GH + 0.08), W(G[0] + 0.013, G[1] + GH + 0.055)], [W(G[0], G[1] + GH + 0.08), W(G[0] - 0.013, G[1] + GH + 0.055)]].forEach(pq => root.add(new T.Line(new T.BufferGeometry().setFromPoints(pq), axM)));
  const axX = new T.Object3D(); axX.position.copy(W(G[0] + GW + 0.08, G[1])); root.add(axX);
  const axY = new T.Object3D(); axY.position.copy(W(G[0], G[1] + GH + 0.08)); root.add(axY);
  const cur = line(0x2f6fd0), curR = line(0xe5482f), dot = new T.Mesh(new T.CircleGeometry(0.012, 16), dB); root.add(dot);
  const linTag = new T.Object3D(); linTag.position.copy(W(G[0] + GW*0.16, G[1] + GH*0.50)); root.add(linTag);
  const satTag = new T.Object3D(); satTag.position.copy(W(G[0] + GW*0.62, G[1] + GH + 0.03)); root.add(satTag);
  const gx = t => G[0] + GW*t/tMax, gy = f => G[1] + GH*f/FyMax;
  /* 기울기 삼각형 (Δα, ΔF_y): 파란 구간은 크게, 빨간 구간은 거의 0 */
  const tri = (t1, t2, col) => { const F1 = Fy(t1), F2 = Fy(t2), l = new T.Line(new T.BufferGeometry().setFromPoints([W(gx(t1), gy(F1), 0.01), W(gx(t2), gy(F1), 0.01), W(gx(t2), gy(F2), 0.01)]), new T.LineDashedMaterial({color:col, dashSize:0.008, gapSize:0.006}));
    l.computeLineDistances(); root.add(l); const da = new T.Object3D(), df = new T.Object3D(); da.position.copy(W((gx(t1) + gx(t2))/2, gy(F1))); df.position.copy(W(gx(t2), (gy(F1) + gy(F2))/2)); root.add(da, df); return {l, da, df, t2}; };
  const triB = tri(0.06*tMax, 0.24*tMax, 0x2f6fd0), triR = tri(0.72*tMax, 0.96*tMax, 0xe5482f);
  function pose(u){ const e = TIRE_T.e(u), t = tMax*e, al = Math.atan(k*t), c = Math.cos(al), sn = Math.sin(al);
    /* 바퀴 좌표(앞 = +x, 옆 = +y) → 화면 좌표. 그림 1 첫 시점과 같게 P 둘레로 180° 돌려 그림: 굴러가는 방향 = 왼쪽, 횡력 = 아래 */
    const S = (xl, yl) => V(P[0] - (xl*c - yl*sn), P[1] - (xl*sn + yl*c));
    const hp = S(a + 0.16, 0), hs = S(-a - 0.10, 0); arrow(hdL, hdH, hs, hp, 0.028); headTag.position.copy(W(hs.x, hs.y));
    const Lp = S(a, 0); arrow(trL, trH, V(P[0] + a*c + 0.10, Lp.y), V(Lp.x - 0.16, Lp.y), 0.028); travelTag.position.copy(W(Lp.x - 0.16, Lp.y));
    const ra = 0.13, arc = []; for(let j = 0; j <= 16; j++){ const q2 = al*j/16; arc.push(W(Lp.x - ra*Math.cos(q2), Lp.y - ra*Math.sin(q2))); } setL(arcL, al > 0.02 ? arc : []);
    alTag.visible = al > 0.08; alTag.position.copy(W(Lp.x - (ra + 0.03)*Math.cos(al/2), Lp.y - (ra + 0.03)*Math.sin(al/2)));
    setL(patchL, []);   /* 접지면 테두리는 그리지 않음 (고무 가닥 · 끝 선이 모양을 보여 줌) */
    /* 고무 끝 모양(촘촘히): 붙은 곳 파랑 · 미끄러지는 곳 빨강 */
    const tb = [], tr = []; for(let j = 0; j <= 48; j++){ const x = 1 - 2*j/48, d = defl(x, t), sl = d < (1 - x)*t - 1e-6, q = S(a*x, d*k*a); (sl ? tr : tb).push(W(q.x, q.y)); }
    if(tr.length && tb.length) tr.unshift(tb[tb.length - 1]);
    setL(tipB, tb); setL(tipR, tr.length > 1 ? tr : []);
    /* 고무 가닥: 앞끝으로 들어와 뒤로 흘러감 (한 바퀴에 9 칸 → 이음 없이 반복). 각 가닥의 변형은 지금 자리의 값 */
    const ph = (u*9) % 1;
    fib.forEach((f, i) => { const x = 1 - 2*((i + ph) % N)/N, xl = a*x, d = defl(x, t), sl = d < (1 - x)*t - 1e-6;
      const b = S(xl, 0), tip = S(xl, d*k*a);
      setL(f.l, [W(b.x, b.y), W(tip.x, tip.y)]); f.l.material.color.set(sl ? 0xe5482f : 0x2f6fd0); f.d.position.copy(W(tip.x, tip.y)); f.d.material = sl ? dR : dB; });
    const lp = []; for(let j = 0; j <= 40; j++){ const x = 1 - 2*j/40, q = S(a*x, Y0*(1 - x*x)*k*a); lp.push(W(q.x, q.y)); } setL(limL, lp); limL.computeLineDistances();
    const lt = S(a*0.12, Y0*(1 - 0.0144)*k*a); limTag.position.copy(W(lt.x, lt.y)); limTag.visible = e > 0.25;
    const r0 = S(a*0.55, -hb - 0.035), r1 = S(-a*0.55, -hb - 0.035); arrow(rlL, rlH, r0, r1, 0.022); rlTag.position.copy(W(r0.x, r0.y));
    /* 횡력 화살표: 접지면 가운데에서 바퀴 옆(코너 안쪽) 방향, 길이 ∝ F_y */
    const f = Fy(t)/FyMax, L = 0.26*f, base = S(0, hb + 0.02), dir = S(0, 1).sub(S(0, 0)).normalize(), dW = V(-dir.x, dir.y), Ls = Math.max(L - 0.04, 0.001);
    Fa.visible = FaTag.visible = f > 0.18; Fa.position.copy(W(base.x, base.y)); Fa.quaternion.setFromUnitVectors(V(0, 1), dW); shaft.scale.set(0.016, Ls, 1); shaft.position.set(0, Ls/2, 0); head.position.set(0, Ls, 0);
    FaTag.position.copy(W(base.x + dir.x*(L + 0.02), base.y + dir.y*(L + 0.02)));
    slipTag.visible = tr.length > 8; if(tr.length) slipTag.position.copy(tr[Math.floor(tr.length*0.55)]);
    stickTag.visible = tb.length > 1 && e > 0.1; if(tb.length) stickTag.position.copy(tb[0]);
    /* 그래프: 지금 α 까지. 뒤쪽 미끄러짐이 커지는 곳(끝 값의 45 %)부터 빨간색 */
    const pts = [], n = 90; for(let j = 0; j <= n; j++){ const tj = t*j/n; pts.push(W(gx(tj), gy(Fy(tj)), 0.01)); }
    const tR = 0.45*tMax, iR = Math.min(n, Math.ceil(n*tR/Math.max(t, 1e-6))); setL(cur, pts.slice(0, iR + 1)); setL(curR, t > tR ? pts.slice(iR) : []);
    dot.position.copy(pts[n]); dot.material = t > tR ? dR : dB;
    satTag.visible = e > 0.85; linTag.visible = e > 0.15;
    [triB, triR].forEach(q => { q.l.visible = q.da.visible = q.df.visible = t >= q.t2; }); }
  pose(0.75);
  return { root, pose,
    legends:[
      { obj:headTag, text:'바퀴 방향', color:'#3a4550', anchor:[0, 0, 0], dx:8, dy:-12 },
      { obj:travelTag, text:'굴러가는 방향', color:'#2f6fd0', anchor:[0, 0, 0], dx:-2, dy:-14, end:true },
      { obj:alTag, text:'α', color:'#3a4550', anchor:[0, 0, 0], dx:-2, dy:0, end:true },
      { obj:stickTag, text:'붙음', color:'#2f6fd0', anchor:[0, 0, 0], dx:14, dy:-18, end:true },
      { obj:slipTag, text:'미끄러짐', color:'#c0392b', anchor:[0, 0, 0], dx:14, dy:30 },
      { obj:FaTag, text:'횡력 F_y', color:'#2f6fd0', anchor:[0, 0, 0], dx:8, dy:6 },
      { obj:axX, text:'슬립각 α', color:'#3a4550', anchor:[0, 0, 0], dx:0, dy:16, end:true },
      { obj:axY, text:'횡력 F_y', color:'#3a4550', anchor:[0, 0, 0], dx:-8, dy:0, rot:true },
      { obj:triB.da, text:'Δα', color:'#2f6fd0', anchor:[0, 0, 0], dx:-8, dy:10 },
      { obj:triB.df, text:'ΔF_y', color:'#2f6fd0', anchor:[0, 0, 0], dx:5, dy:0 },
      { obj:triR.df, text:'ΔF_y ≈ 0', color:'#c0392b', anchor:[0, 0, 0], dx:-46, dy:24 },
      { obj:limTag, text:'한계 μ × 압력', color:'#5b6270', anchor:[0, 0, 0], dx:-6, dy:30, end:true },
      { obj:rlTag, text:'구름', color:'#3a4550', anchor:[0, 0, 0], dx:-8, dy:4, end:true },
    ] };
}
/* 시안 (확정 전): 시범 페이지(pilot/)만 씀. 확정되면 INK_FIGS 로 옮겨야 카드에 들어감 */
const INK_PILOT = {
  upright: () => [
    { build:UPRIGHT_BUILD, view:{ target:new THREE.Vector3(1.58, 0.26, 0.50), th:-2.75, ph:1.2, r:0.85 }, anim:{ period:12 }, margin:10, px:0.75, controls:false, aria:'REF4 앞 왼쪽 너클과 허브 · 휠 · 캘리퍼 · A암 끝 · 타이로드. 바퀴가 돌고, 오르내리고, 킹핀축 둘레로 조향됨 (끌면 회전)' },
    { build:UPRIGHT_KP_BUILD, view:{ target:new THREE.Vector3(-0.70, 0.27, 0), half:0.40, mode:'side' }, margin:10, controls:false, fixed:true, aria:'앞과 옆에서 본 킹핀축: 두 볼조인트를 잇는 선의 기울기(킹핀 경사 · 캐스터)와 땅에서의 위치(스크럽 반경)' },
  ],
};
