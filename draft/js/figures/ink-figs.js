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
  const hoop = (ks, apex) => { const pts = ks.map(L).concat([apex], ks.slice().reverse().map(Rr)); return new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.15), 200, r1, 16); };
  return { P, N, L, Rr, tubes, hoop, r1, r2 };
}

function FRAME_BUILD(kit){
  const { T, scene, M, part, ghost, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const { P, L, tubes, hoop } = FRAME_GEO(T);
  const steel = M.steel;
  root.add(part(hoop(['Mb', 'Ms', 'Mt'], P(0.67, 1.135, 0)), steel, {edges:0}));
  root.add(part(hoop(['Fb', 'Fs', 'Ft'], P(1.42, 0.625, 0)), steel, {edges:0}));
  /* 주인공: 측면 충격 구조 대각 하나 · 노드 하나 (메인 롤후프 측면 충격 높이 = 관 다섯 개가 만나는 점) */
  const heroA = L('Mb'), heroB = L('Fs');
  tubes.forEach(([a, b, r]) => { const hero = a.equals(heroA) && b.equals(heroB); root.add(part(cylBetween(a, b, hero ? r*1.25 : r, 16), hero ? M.hero : steel, {edges:0})); });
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
  F.tubes.forEach(([a, b, r]) => root.add(part(kit.cylBetween(a, b, r, 12), M.steel, {edges:0})));
  root.add(part(F.hoop(['Mb', 'Ms', 'Mt'], F.P(0.67, 1.135, 0)), M.steel, {edges:0}), part(F.hoop(['Fb', 'Fs', 'Ft'], F.P(1.42, 0.625, 0)), M.steel, {edges:0}));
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
  F.tubes.forEach(([a, b]) => top.add(part(cylBetween(a, b, 0.009, 8), M.steel, {edges:0})));
  [['Mb', 'Ms', 'Mt', 1.135, 0.67], ['Fb', 'Fs', 'Ft', 0.625, 1.42]].forEach(([a, b, c, h, x]) => top.add(part(F.hoop([a, b, c], F.P(x, h, 0)), M.steel, {edges:0})));
  /* 아래 줄: 카울 */
  const bot = new T.Group(); root.add(bot);
  const cN = kit.toon(0x6f86c2, {side:T.DoubleSide}), cS = kit.toon(0x93a6d6, {side:T.DoubleSide}), cU = kit.toon(0x56679a, {side:T.DoubleSide});
  bot.add(part(noseGeo(T), cN, {edges:0}), part(sideGeo(T, 1), cS, {edges:0}), part(sideGeo(T, -1), cS, {edges:0}), part(underGeo(T), cU, {edges:35}));
  GHOST_ARMS(kit, top); GHOST_ARMS(kit, bot);
  /* 아래 줄에도 같은 프레임 (카울 안쪽 뼈대) */
  F.tubes.forEach(([a, b]) => bot.add(part(cylBetween(a, b, 0.009, 8), M.steel, {edges:0})));
  [['Mb', 'Ms', 'Mt', 1.135, 0.67], ['Fb', 'Fs', 'Ft', 0.625, 1.42]].forEach(([a, b, c, h, x]) => bot.add(part(F.hoop([a, b, c], F.P(x, h, 0)), M.steel, {edges:0})));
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
  root.add(part(F.hoop(['Mb', 'Ms', 'Mt'], F.P(0.67, 1.135, 0)), M.steel, {edges:0}), part(F.hoop(['Fb', 'Fs', 'Ft'], F.P(1.42, 0.625, 0)), M.steel, {edges:0}));
  /* 지지대 연결점: 통 윗면에 금속 판(인서트 위) + 두 귀(클레비스) + 볼트, 지지대 끝은 그 사이에 */
  const braceEnds = [];
  [1, -1].forEach(sg => { const xb = 0.10, zb = 0.15, yb = monoTop(xb, zb), top = F.P(0.67, 0.99, sg*0.155), foot = F.P(xb, yb + 0.035, sg*zb);
    root.add(part(cylBetween(top, foot, 0.0105, 12), M.steel, {edges:0}));
    const pl = part(new T.BoxGeometry(0.09, 0.008, 0.06), M.alloy, {edges:30}); pl.position.set(xb, yb + 0.004, sg*zb); root.add(pl);
    [-1, 1].forEach(e => { const ear = part(new T.BoxGeometry(0.035, 0.04, 0.006), M.alloy, {edges:30}); ear.position.set(xb, yb + 0.028, sg*zb + e*0.016); root.add(ear); });
    const pin = part(new T.CylinderGeometry(0.007, 0.007, 0.05, 12).rotateX(Math.PI/2), M.dark, {edges:0}); pin.position.set(xb, yb + 0.035, sg*zb); root.add(pin);
    if(sg === MONO_WS) braceEnds.push(foot, top); });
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
function mergeGeo(T, geos){ const pos = []; geos.forEach(g => { const n = g.index ? g.toNonIndexed() : g; pos.push(...n.attributes.position.array); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; }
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
  const hg = new T.ExtrudeGeometry(sh, {depth:2*WH, bevelEnabled:true, bevelThickness:0.0008*k, bevelSize:0.0008*k, bevelSegments:2, curveSegments:40}); hg.translate(0, 0, -WH);
  g.add(part(hg, M.alloy, {edges:35}));
  /* 볼: 구를 양면에서 자른 띠 + 볼트 구멍 (Z 축 회전체) */
  const pr = [], zr = Math.asin(WB/RB); pr.push(new T.Vector2(0.0052*k, -WB)); for(let i = 0; i <= 24; i++){ const t = -zr + 2*zr*i/24; pr.push(new T.Vector2(RB*Math.cos(t), RB*Math.sin(t))); } pr.push(new T.Vector2(0.0052*k, WB), new T.Vector2(0.0052*k, -WB));
  g.add(part(new T.LatheGeometry(pr, 40).rotateX(Math.PI/2), M.steel, {edges:0}));
  /* 나사 몸통 + 나사 골 + 고정 너트 */
  const X = (r, x0, x1, n) => new T.CylinderGeometry(r, r, x1 - x0, n || 20).rotateZ(-Math.PI/2).translate((x0 + x1)/2, 0, 0);
  g.add(part(X(RS, 0.024*k, 0.06*k), M.alloy, {edges:0}));
  for(let x = 0.044*k; x < 0.06*k; x += 0.0028*k) g.add(new T.Mesh(new T.TorusGeometry(RS, 0.00045*k, 6, 24).rotateY(Math.PI/2).translate(x, 0, 0), M.dark));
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
  F.tubes.forEach(([a, b, r]) => near(a, b) ? root.add(part(cylBetween(a, b, r, 24), M.steel, {edges:0})) : (far(a, b) ? null : gT(a, b, r)));
  root.add(part(F.hoop(['Fb', 'Fs', 'Ft'], F.P(1.42, 0.625, 0)), M.steel, {edges:0}));   /* 프론트 롤후프 (Fb 에서 위로) */
  /* 판 모양 (x' · z', 세로 관 중심 기준): 세로 관을 관 반지름대로 깎아(노칭) 감싸고, 바깥 끝은 둥글게 + 볼트 구멍 */
  const bShape = () => { const s = new T.Shape(), f0 = 100*Math.PI/180; const at = f => [RT*Math.sin(f), RT*Math.cos(f)];
    s.moveTo(...at(f0)); for(let k = 1; k <= 48; k++) s.lineTo(...at(f0 - 2*f0*k/48));
    s.lineTo(-RTIP, ZC); s.absarc(0, ZC, RTIP, Math.PI, 0, true); s.lineTo(...at(f0));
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
    const pl = plates.map(([y0, y1]) => box(0.04, BX + 0.07, y0, y1, M.hero));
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
  const limb = (a, b, r, m) => { const q = part(cylBetween(a, b, r, 16), m || suit, {edges:0}); g.add(q); [a, b].forEach(p => { const j = part(new T.SphereGeometry(r, 16, 12).translate(p.x, p.y, p.z), m || suit, {edges:0}); g.add(j); }); return q; };
  const hip = P(0.95, 0.17), sh = P(0.79, 0.60), neck = P(0.79, 0.72);
  limb(hip, sh, 0.11); limb(sh, neck, 0.045);
  const hands = [];
  [1, -1].forEach(sd => { const s0 = P(0.79, 0.58, sd*0.17);
    const hp = o.turned ? (sd > 0 ? wheelPt(0) : wheelPt(Math.PI)) : wheelPt(sd*Math.PI/2);   /* 돌린 자세: 왼손 맨 위, 오른손 맨 아래 */
    const hd = P(...hp), el = s0.clone().lerp(hd, 0.5).add(new T.Vector3(0.02, -0.09, sd*0.05));
    limb(s0, el, 0.04); limb(el, hd, 0.035); const hand = part(new T.SphereGeometry(0.042, 16, 12).translate(hd.x, hd.y, hd.z), skin, {edges:0}); g.add(hand); hands.push(hand);
    const hq = P(0.95, 0.17, sd*0.1), kn = P(1.45, 0.34, sd*0.11), an = P(1.95, 0.24, sd*0.09);
    limb(hq, kn, 0.065); limb(kn, an, 0.05); });
  const helmet = part(new T.SphereGeometry(HELM.r, 32, 24).translate(HELM.x, HELM.y, 0), kit.toon(0xf4f6fa), {edges:0}); g.add(helmet);
  const vz = part(new T.SphereGeometry(HELM.r*1.01, 32, 12, Math.PI - 0.6, 1.2, 1.2, 0.5).translate(HELM.x, HELM.y, 0), kit.toon(0x2b3038), {edges:0}); g.add(vz);   /* 바이저: 앞(+x)을 봄 (phi = π 가 +x) */
  g.add(part(new T.TorusGeometry(WHEEL.r, 0.012, 8, 40).rotateY(Math.PI/2).rotateZ(WHEEL.tilt).translate(WHEEL.x, WHEEL.y, 0), kit.toon(0x5b6270), {edges:0}));
  g.add(part(cylBetween(P(WHEEL.x, WHEEL.y), P(1.55, 0.42), 0.012, 10), kit.toon(0x5b6270), {edges:0}));   /* 조향축 */
  g.userData = { helmet, hands }; return g; }

function HOOPS_BUILD(kit){
  const { T, scene, M, part, ghost, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const F = FRAME_GEO(T), N = FRAME_NODES;
  const isK = (v, k) => [1, -1].some(sg => Math.abs(v.x - N[k][0]) < 1e-6 && Math.abs(v.y - N[k][1]) < 1e-6 && Math.abs(v.z - sg*N[k][2]) < 1e-6);
  const tubeIs = (a, b, k1, k2) => (isK(a, k1) && isK(b, k2)) || (isK(a, k2) && isK(b, k1));
  const brace = (a, b) => tubeIs(a, b, 'Mt', 'Rt') || tubeIs(a, b, 'Ft', 'Ut') || tubeIs(a, b, 'Ut', 'Bt');
  const bulk = (a, b) => ['Bb', 'Bt'].every(k => isK(a, k) || isK(b, k)) || (isK(a, 'Bb') && isK(b, 'Bb')) || (isK(a, 'Bt') && isK(b, 'Bt'));
  F.tubes.forEach(([a, b, r]) => { if(brace(a, b)) root.add(part(cylBetween(a, b, r*1.15, 16), M.hero2, {edges:0}));
    else if(bulk(a, b)) root.add(part(cylBetween(a, b, r*1.1, 16), M.steel, {edges:0}));
    else { const g = ghost(cylBetween(a, b, r, 10), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.3; root.add(g); } });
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
  const SIS = [['Ms', 'Fs'], ['Mb', 'Fb'], ['Mb', 'Fs']];
  F.tubes.forEach(([a, b, r]) => { const sis = SIS.some(([k1, k2]) => isT(a, b, k1, k2)) && a.z*b.z > 0;
    if(sis && a.z > 0 && (isT(a, b, 'Ms', 'Fs') || isT(a, b, 'Mb', 'Fs'))) return;   /* 왼쪽 위 · 대각 부재는 아래에서 휘는 형상으로 */
    if(sis) root.add(part(cylBetween(a, b, r*1.25, 16), M.hero, {edges:0}));
    else { const g = ghost(cylBetween(a, b, r, 10), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.3; root.add(g); } });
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
function IA_BUILD(kit){
  const { T, scene, M, part, ghost, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const F = FRAME_GEO(T), N = FRAME_NODES;
  const near = (a, b) => a.x > 1.74 && b.x > 1.74;   /* 앞 칸(벌크헤드 쪽) 관은 실선 */
  F.tubes.forEach(([a, b, r]) => { if(near(a, b)) root.add(part(cylBetween(a, b, r, 14), M.steel, {edges:0}));
    else { const g = ghost(cylBetween(a, b, r, 10), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.28; root.add(g); } });
  root.add(part(F.hoop(['Fb', 'Fs', 'Ft'], F.P(1.42, 0.625, 0)), M.steel, {edges:0}));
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
  function pose(u){ const a = u < 0.1 ? 0 : u < 0.35 ? ease((u - 0.1)/0.25) : 1, c = u < 0.35 ? 0 : u < 0.7 ? (u - 0.35)/0.35 : u < 0.85 ? 1 : 1 - ease((u - 0.85)/0.15), back = u < 0.85 ? 0 : ease((u - 0.85)/0.15);
    let crush = c*MAXC, x = X0;   /* 뒤(플레이트)에서 앞으로 쌓아 감. 앞 조각부터 접힘 */
    const lens = []; for(let i = NS - 1; i >= 0; i--){ const take = Math.min(SL*(1 - CR), Math.max(0, crush)); crush -= take; lens[i] = SL - take; }
    for(let i = 0; i < NS; i++){ const L = lens[i], f = (SL - L)/(SL*(1 - CR)), m = slices[i]; m.scale.set(L, 1 + 0.12*f, 1 + 0.12*f); m.position.set(x + L/2, YC, 0); x += L; }   /* i = 0 이 플레이트 쪽 */
    const front = x; wall.position.set(front + 0.03 + (1 - a)*0.5 + back*0.5, YC, 0); }
  pose(0);
  return { root, pose,
    callouts:[
      { name:'충격 흡수 장치 (찌그러지며 에너지 흡수)', at:v => v.copy(slices[NS - 1].position).add(new T.Vector3(0, HY/2, 0.06)), side:'T' },
      { name:'안티 인트루전 플레이트', at:v => v.set(XB + TPL, N.Bt[1] + 0.012, 0.15), side:'T' },
      { name:'앞 벌크헤드', at:v => v.set(N.Bb[0], (N.Bb[1] + N.Bt[1])/2 - 0.08, N.Bb[2]), side:'B' },
    ],
    legends:[ { obj:wall, text:'충돌', color:'#3a4550', anchor:[0.03, 0.38, 0.3], dx:0, dy:0 } ] };
}

/* 그림 2: 힘 – 찌그러진 거리 그래프 (정성, 축에 수치 없음). 두 곡선의 넓이(= 흡수한 에너지)가 같도록 계산.
   장치 없음: 거리 d1 = 0.28 안에 삼각형 꼴 큰 힘(꼭대기 H1), 넓이 = H1 d1 / 2.
   장치 있음: 0.08 동안 F2 까지 오르고 일정, 거리 d2 = 0.96 에서 끝 (사다리꼴), 넓이 = F2 (d2 − 0.04 − 0.04).
   F2 = 0.17 로 두고 H1 = 2 F2 (d2 − 0.08) / d1 */
function IA_GRAPH_BUILD(kit){
  const { T, scene } = kit;
  const root = new T.Group(); scene.add(root);
  const W = (x, y, z) => new T.Vector3(-x, y, z || 0);   /* 화면 오른쪽 = +x */
  const d1 = 0.28, d2 = 0.96, F2 = 0.17, H1 = 2*F2*(d2 - 0.08)/d1;
  const rigid = x => x <= 0 || x >= d1 ? 0 : (x < d1/2 ? H1*x/(d1/2) : H1*(d1 - x)/(d1/2));
  const att = x => x <= 0 || x >= d2 ? 0 : (x < 0.08 ? F2*x/0.08 : x > d2 - 0.08 ? F2*(d2 - x)/0.08 : F2);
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
  const pkR = new T.Object3D(); pkR.position.copy(W(d1/2, H1)); root.add(pkR);
  const plA = new T.Object3D(); plA.position.copy(W(0.62, F2)); root.add(plA);
  const arA = new T.Object3D(); arA.position.copy(W(0.62, F2*0.5)); root.add(arA);
  const axX = new T.Object3D(); axX.position.copy(W(1.0, 0)); root.add(axX);
  const axY = new T.Object3D(); axY.position.copy(W(0, 1.0)); root.add(axY);
  function pose(u){ const p = u < 0.35 ? 0 : u < 0.7 ? (u - 0.35)/0.35 : u < 0.85 ? 1 : 0; cR(p); cA(p); }   /* 그림 1과 같은 구간: 벽이 닿는 0.35 → 찌그러짐 끝 0.7, 0.85 까지 머묾 */
  pose(0.8);
  return { root, pose,
    legends:[
      { obj:pkR, text:'장치 없음: 짧게 멈춤 → 큰 힘', color:'#c0392b', anchor:[0, 0, 0], dx:110, dy:-2 },
      { obj:plA, text:'장치 있음: 길게 찌그러짐 → 작고 거의 일정한 힘', color:'#2f6fd0', anchor:[0, 0, 0], dx:-30, dy:-14 },
      { obj:axX, text:'찌그러진 거리', color:'#3a4550', anchor:[0, 0, 0], dx:-10, dy:16 },
      { obj:axY, text:'힘 (= 질량 × 감속도)', color:'#3a4550', anchor:[0, 0, 0], dx:-70, dy:22 },
      { obj:arA, text:'두 넓이 = 흡수한 에너지 (같음)', color:'#3a4550', anchor:[0, 0, 0], dx:0, dy:0 },
    ] };
}

/* ============================================================
   프레임 시스템 · 방화벽 카드 그림 2장 (2026-12-01 시안)
   - 그림 1: 메인 롤후프 바로 뒤, 드라이버와 배터리(고전압) 사이를 감싸는 방화벽: 등 뒤(세로 판) · 어깨 높이(위 판) · 옆(양 옆 판).
             두 층: 배터리 쪽 = 알루미늄(회색), 드라이버 쪽 = 불연 절연층(황토색). 두께는 보이도록 과장
   - 그림 2: 두 층 판 확대. 관통하는 고전압 선은 그로밋으로 밀봉, 배터리 쪽 불꽃(일렁임), 누설 전류가 알루미늄판 → 접지선 → 프레임 관으로 흐름(점)
   ============================================================ */
const FW = { x:0.63, y0:0.07, y1:0.42, z:0.27, xb:0.50, tAl:0.004, tIn:0.008 };   /* 등 뒤 판 x, 높이 범위, 반폭, 어깨 · 옆 판이 뒤로 가는 끝 x, 두께(과장) */
function FW_BUILD(kit){
  const { T, scene, M, part, ghost, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const F = FRAME_GEO(T);
  F.tubes.forEach(([a, b, r]) => { const g = ghost(cylBetween(a, b, r, 10), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.28; root.add(g); });
  root.add(part(F.hoop(['Mb', 'Ms', 'Mt'], F.P(0.67, 1.135, 0)), M.steel, {edges:0}));
  [[1.61, 0.60, 0.24], [1.61, -0.60, 0.24], [0.0, 0.57, 0.22], [0.0, -0.57, 0.22]].forEach(([x, z, w]) => { const g = ghost(new T.CylinderGeometry(0.262, 0.262, w, 40, 1).rotateX(Math.PI/2), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.22; g.position.set(x, 0.262, z); root.add(g); });
  root.add(DRIVER(kit));
  /* 배터리 (고전압): 방화벽 뒤 */
  const bat = part(new T.BoxGeometry(0.40, 0.28, 0.40).translate(0.29, 0.22, 0), kit.toon(0x6b7380), {edges:30}); root.add(bat);
  root.add(part(new T.BoxGeometry(0.004, 0.06, 0.12).translate(0.492, 0.30, 0), kit.toon(0xe8590c), {edges:0}));   /* 고전압 표지 */
  /* 방화벽 판: 알루미늄(배터리 쪽) + 절연층(드라이버 쪽) 두 장 */
  const al = kit.toon(0x9aa3b0), ins = kit.toon(0xd8c08a), F2 = FW;
  const slab = (w, h, d, x, y, z, m) => { const q = part(new T.BoxGeometry(w, h, d).translate(x, y, z), m, {edges:30}); root.add(q); return q; };
  const H = F2.y1 - F2.y0, YC = (F2.y0 + F2.y1)/2, L = F2.x - F2.xb;
  /* 등 뒤: x = FW.x 세로 판. 알루미늄이 뒤(배터리 쪽, x 작은 쪽) */
  const back = slab(F2.tAl, H, 2*F2.z, F2.x - F2.tAl/2, YC, 0, al); slab(F2.tIn, H, 2*F2.z, F2.x + F2.tIn/2, YC, 0, ins);
  /* 어깨 높이: y = FW.y1 위 판, 뒤로 FW.xb 까지. 알루미늄이 아래(배터리 쪽) */
  const top = slab(L, F2.tAl, 2*F2.z, F2.xb + L/2, F2.y1 - F2.tAl/2, 0, al); slab(L, F2.tIn, 2*F2.z, F2.xb + L/2, F2.y1 + F2.tIn/2, 0, ins);
  /* 옆: z = ±FW.z 세로 판. 알루미늄이 안쪽(배터리 쪽) */
  const sides = [1, -1].map(sg => { const a = slab(L, H, F2.tAl, F2.xb + L/2, YC, sg*(F2.z - F2.tAl/2), al); slab(L, H, F2.tIn, F2.xb + L/2, YC, sg*(F2.z + F2.tIn/2), ins); return a; });
  return { root,
    callouts:[
      { name:'등 뒤 방화벽', at:v => v.set(F2.x + F2.tIn, YC - 0.04, -0.12), side:'B' },
      { name:'어깨 높이 방화벽', at:v => v.set(F2.xb + L*0.4, F2.y1 + F2.tIn, 0.12), side:'T' },
      { name:'옆 방화벽', at:v => v.set(F2.xb + L*0.5, YC, F2.z + F2.tIn), side:'B' },
      { name:'배터리 (고전압, 방화벽 뒤)', at:v => v.set(0.20, 0.36, 0.1), side:'T' },
    ] };
}

/* 그림 2: 두 층 판 확대 (판 = y–z 면, 배터리 쪽 = +x, 드라이버 쪽 = −x) */
function FW_LAYER_BUILD(kit){
  const { T, scene, M, part, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const S = 0.9, al = kit.toon(0x9aa3b0), ins = kit.toon(0xd8c08a);
  const alP = part(new T.BoxGeometry(0.02, S, S).translate(0.01, 0, 0), al, {edges:30}); root.add(alP);   /* 알루미늄 (배터리 쪽) */
  const inP = part(new T.BoxGeometry(0.03, S, S).translate(-0.10, 0, 0), ins, {edges:30}); root.add(inP);   /* 절연층 (드라이버 쪽), 사이 틈은 보이도록 */
  /* 관통하는 고전압 선 + 그로밋 (두 판 모두) */
  const cy = 0.22, cz = -0.12, hv = kit.toon(0xe8590c);
  root.add(part(cylBetween(new T.Vector3(-0.45, cy, cz), new T.Vector3(0.55, cy, cz), 0.018, 16), hv, {edges:0}));
  [0.021, -0.07, -0.13].forEach(x => root.add(part(new T.TorusGeometry(0.03, 0.011, 10, 24).rotateY(Math.PI/2).translate(x, cy, cz), M.dark, {edges:0})));
  /* 프레임 관 (아래) + 접지선: 알루미늄판 아래쪽 탭 → 관 */
  const tube = new T.Vector3(0.22, -0.56, 0.25), tab = new T.Vector3(0.025, -0.36, 0.25);
  root.add(part(cylBetween(new T.Vector3(0.22, -0.56, -0.5), new T.Vector3(0.22, -0.56, 0.55), 0.025, 16), M.steel, {edges:0}));
  root.add(part(new T.BoxGeometry(0.008, 0.05, 0.05).translate(tab.x, tab.y, tab.z), kit.toon(0xc9a43a), {edges:30}));
  const strapPts = [tab, new T.Vector3(0.12, -0.42, 0.25), new T.Vector3(0.2, -0.53, 0.25)];
  root.add(part(new T.TubeGeometry(new T.CatmullRomCurve3(strapPts), 30, 0.008, 8), kit.toon(0xc9a43a), {edges:0}));
  /* 누설 전류 경로: 선이 판을 지나는 곳 가까이 → 알루미늄판 표면 → 탭 → 접지선 → 관 */
  const path = new T.CatmullRomCurve3([new T.Vector3(0.025, cy - 0.05, cz), new T.Vector3(0.025, 0.0, 0.05), new T.Vector3(0.025, -0.25, 0.2), tab, ...strapPts.slice(1), new T.Vector3(0.22, -0.53, 0.0)], false, 'catmullrom', 0.3);
  const dotM = new T.MeshBasicMaterial({color:0x1d5fb8}), dots = []; for(let k = 0; k < 7; k++){ const d = new T.Mesh(new T.SphereGeometry(0.014, 10, 8), dotM); root.add(d); dots.push(d); }
  /* 불꽃 (배터리 쪽): 원뿔 몇 개가 일렁임 */
  const flame = new T.Group(); root.add(flame); const fm = [kit.toon(0xf6b04a), kit.toon(0xf28c28)];
  const cones = [[0.16, -0.30, -0.25, 0.07, 0.34], [0.22, -0.32, -0.10, 0.055, 0.26], [0.13, -0.33, 0.02, 0.05, 0.22]].map(([x, y, z, r, h], i) => { const c = part(new T.ConeGeometry(r, h, 18).translate(0, h/2, 0), fm[i % 2], {edges:0}); c.position.set(x, y, z); flame.add(c); return c; });
  function pose(u){ const t = u*2*Math.PI;
    cones.forEach((c, i) => { c.scale.set(1, 1 + 0.18*Math.sin(3*t + i*1.7) + 0.08*Math.sin(7*t + i), 1); c.rotation.z = 0.08*Math.sin(5*t + i*2.1); });
    dots.forEach((d, k) => d.position.copy(path.getPointAt(((u*3 + k/dots.length) % 1)))); }
  pose(0);
  return { root, pose,
    callouts:[
      { name:'배터리 쪽: 알루미늄판 (차체에 접지)', at:v => v.set(0.02, 0.36, 0.3), side:'T' },
      { name:'드라이버 쪽: 불연 절연층', at:v => v.set(-0.10, 0.44, 0.30), side:'T' },   /* 알루미늄판 뒤, 위로 보이는 가장자리 */
      { name:'관통부: 그로밋으로 밀봉', at:v => v.set(0.03, cy + 0.03, cz), side:'T' },
    ],
    legends:[ { obj:flame, text:'불 · 열 (배터리 쪽)', color:'#c4500a', anchor:[0.2, -0.36, -0.3], dx:0, dy:18 }, { obj:dots[0].parent, text:'누설 전류 → 접지선 → 프레임', color:'#1d5fb8', anchor:[0.22, -0.56, -0.3], dx:20, dy:22 } ] };
}

/* 카드 id → 그림 목록. THREE 를 불러온 뒤 부르는 함수 (시점 값에 THREE.Vector3 를 씀) */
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
    { build:IA_BUILD, view:{ target:new THREE.Vector3(2.15, 0.36, 0.05), th:1.42, ph:1.15, r:1.8 }, anim:{ period:6 }, margin:10, px:0.75, controls:false, aria:'앞 벌크헤드 · 안티 인트루전 플레이트 · 충격 흡수 장치. 벽이 부딪히면 장치가 앞에서부터 접히며 찌그러짐 (끌면 회전)' },
    { build:IA_GRAPH_BUILD, view:{ target:new THREE.Vector3(-0.52, 0.52, 0), half:0.66, mode:'side' }, anim:{ period:6 }, margin:10, controls:false, fixed:true, aria:'힘과 찌그러진 거리: 같은 에너지를 장치 없이 짧게 멈추면 큰 힘, 장치로 길게 찌그러지면 작고 일정한 힘' },
  ],
};
/* 그림이 2장이 아닌 카드: 칸 수 (THREE 를 불러오기 전에 카드 HTML 을 만들 때 씀) */
const INK_N = { sis:1 };
/* 시안 (확정 전): 시범 페이지(pilot/)만 씀. 확정되면 INK_FIGS 로 옮겨야 카드에 들어감 */
const INK_PILOT = {
  firewall: () => [
    { build:FW_BUILD, view:{ target:new THREE.Vector3(0.50, 0.30, 0), th:2.35, ph:0.95, r:2.4 }, margin:10, px:0.75, controls:false, aria:'메인 롤후프 뒤, 드라이버와 배터리 사이의 등 뒤 · 어깨 높이 · 옆 방화벽 (끌면 회전)' },
    { build:FW_LAYER_BUILD, view:{ target:new THREE.Vector3(0.0, -0.05, 0), th:0.55, ph:1.15, r:2.4 }, anim:{ period:6 }, margin:10, px:0.75, controls:false, fixed:true, aria:'방화벽 두 층: 배터리 쪽 알루미늄판(접지) · 드라이버 쪽 절연층, 관통부 그로밋, 불과 누설 전류의 길' },
  ],
};
