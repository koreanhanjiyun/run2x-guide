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
  const hip = o.hip ? P(...o.hip) : P(0.95, 0.17), sh = o.sh ? P(...o.sh) : P(0.79, 0.60), neck = o.neck ? P(...o.neck) : P(0.79, 0.72), HM = o.helm || HELM;   /* o.hip · sh · neck · helm: 시트에 맞춘 자세 (시트 카드) */
  limb(hip, sh, 0.11); limb(sh, neck, 0.045);
  const hands = [];
  [1, -1].forEach(sd => { const s0 = o.sh ? P(sh.x, sh.y - 0.02, sd*0.17) : P(0.79, 0.58, sd*0.17);
    const hp = o.turned ? (sd > 0 ? wheelPt(0) : wheelPt(Math.PI)) : wheelPt(sd*Math.PI/2);   /* 돌린 자세: 왼손 맨 위, 오른손 맨 아래 */
    const hd = P(...hp), el = s0.clone().lerp(hd, 0.5).add(new T.Vector3(0.02, -0.09, sd*0.05));
    limb(s0, el, 0.04); limb(el, hd, 0.035); const hand = part(new T.SphereGeometry(0.042, 16, 12).translate(hd.x, hd.y, hd.z), skin, {edges:0}); g.add(hand); hands.push(hand);
    const hq = P(hip.x, hip.y, sd*0.1), kn = P(1.45, 0.34, sd*0.11), an = P(1.95, 0.24, sd*0.09);
    limb(hq, kn, 0.065); limb(kn, an, 0.05); });
  const helmet = part(new T.SphereGeometry(HM.r, 32, 24).translate(HM.x, HM.y, 0), kit.toon(0xf4f6fa), {edges:0}); g.add(helmet);
  const vz = part(new T.SphereGeometry(HM.r*1.01, 32, 12, Math.PI - 0.6, 1.2, 1.2, 0.5).translate(HM.x, HM.y, 0), kit.toon(0x2b3038), {edges:0}); g.add(vz);   /* 바이저: 앞(+x)을 봄 (phi = π 가 +x) */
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
/* 충격 흡수 장치 두 그림의 시간표 (s). ② 장면 안 시간 tb: 0.5 → 1.8 다가옴, 1.8 → 3.9 찌그러짐(거의 일정한 힘 → 점점 느려짐) */
const IA_T = { P:14, B:4, hit:1.8, tc:0.16, c0:1.8, cd:2.1, crush(tb){ const q = Math.min(1, Math.max(0, (tb - this.c0)/this.cd)); return 1 - Math.pow(1 - q, 2); } };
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
      { obj:plA, text:'장치 있음: δ 김 → F 작고 거의 일정', color:'#2f6fd0', anchor:[0, 0, 0], dx:-30, dy:-14 },
      { obj:axX, text:'충돌 거리 δ', color:'#3a4550', anchor:[0, 0, 0], dx:0, dy:16, end:true },
      { obj:axY, text:'힘 F = ma', color:'#3a4550', anchor:[0, 0, 0], dx:-8, dy:0, rot:true },
      { obj:arA, text:'넓이 ∫F dδ = 흡수 에너지 E (둘이 같음)', color:'#3a4550', anchor:[0, 0, 0], dx:0, dy:0 },
    ] };
}

/* ============================================================
   프레임 시스템 · 방화벽 카드 그림 2장 (2026-12-01 시안)
   - 그림 1장: REF4 방화벽 셸 · 배터리 · 드라이버. 배터리 쪽 불, 누설 전류 → 알루미늄층 → 접지선 → 프레임 (움직임)
   ============================================================ */
/* REF4 방화벽 셸 (img/3d/ref4s.glb 의 cockpit 메시 = 방화벽 · 시트 · 헤드레스트 세 덩어리 중 방화벽만, m, 소수 셋째 자리): 등 뒤(기운 판) · 어깨(위 양옆 날개) · 옆(아래 옆 판) */
const FW_V = [0.759,0.323,-0.253,0.76,0.322,-0.249,0.762,0.32,-0.25,0.763,0.319,-0.25,0.763,0.319,-0.251,0.763,0.319,-0.251,0.763,0.319,-0.252,0.762,0.317,-0.252,0.762,0.318,-0.251,0.761,0.318,-0.251,0.761,0.318,-0.25,0.761,0.318,-0.25,0.76,0.319,-0.249,0.759,0.32,-0.249,0.759,0.32,-0.249,0.757,0.322,-0.251,0.989,0.108,-0.177,0.992,0.108,-0.174,0.99,0.109,-0.177,0.994,0.104,-0.178,0.989,0.108,-0.176,0.992,0.105,-0.174,0.912,0.179,-0.272,0.914,0.18,-0.272,0.913,0.18,-0.267,0.914,0.18,-0.27,0.912,0.179,-0.267,0.912,0.179,-0.27,0.986,0.111,-0.246,0.987,0.113,-0.246,0.975,0.123,-0.168,0.974,0.122,-0.168,0.678,0.397,-0.253,0.677,0.395,-0.253,1.012,0.087,-0.168,1.013,0.089,-0.168,0.976,0.12,-0.168,1.012,0.087,-0.215,1.001,0.097,-0.215,0.988,0.109,-0.224,0.988,0.112,-0.226,1.013,0.089,-0.215,0.997,0.103,-0.217,0.986,0.113,-0.236,0.985,0.111,-0.23,0.985,0.112,-0.238,0.936,0.156,-0.267,0.938,0.158,-0.267,0.935,0.158,-0.255,0.936,0.159,-0.255,0.919,0.175,-0.246,0.928,0.167,-0.245,0.93,0.163,-0.246,0.919,0.173,-0.246,0.914,0.18,-0.254,0.914,0.18,-0.26,0.913,0.178,-0.254,0.912,0.179,-0.261,0.737,0.34,-0.325,0.739,0.342,-0.325,0.737,0.341,-0.318,0.736,0.341,-0.314,0.737,0.343,-0.314,0.738,0.341,-0.322,0.738,0.342,-0.318,0.695,0.381,-0.321,0.734,0.345,-0.309,0.726,0.353,-0.304,0.713,0.365,-0.304,0.702,0.375,-0.311,0.733,0.344,-0.309,0.727,0.349,-0.305,0.717,0.358,-0.303,0.705,0.37,-0.307,0.698,0.376,-0.314,0.684,0.389,-0.308,0.672,0.402,-0.301,0.685,0.391,-0.308,0.673,0.402,-0.26,0.672,0.401,-0.259,0.675,0.398,-0.255,0.975,0.121,-0.168,0.932,0.16,-0.248,0.915,0.176,-0.248,0.914,0.177,-0.25,0.913,0.178,-0.252,0.735,0.342,-0.312,0.734,0.343,-0.31,0.758,0.321,-0.254,0.759,0.32,-0.255,0.759,0.32,-0.255,0.76,0.319,-0.255,0.76,0.319,-0.255,0.761,0.318,-0.255,0.761,0.318,-0.254,0.761,0.318,-0.254,0.762,0.318,-0.253,0.992,0.105,-0.18,0.99,0.107,-0.18,0.976,0.122,-0.168,0.987,0.113,-0.229,0.932,0.163,-0.247,0.934,0.162,-0.248,0.915,0.179,-0.252,0.916,0.178,-0.25,0.917,0.177,-0.248,0.736,0.344,-0.31,0.737,0.343,-0.312,0.676,0.4,-0.255,0.763,0.319,-0.253,0.763,0.319,-0.254,0.762,0.32,-0.255,0.762,0.32,-0.255,0.761,0.321,-0.255,0.761,0.321,-0.255,0.76,0.322,-0.255,0.991,0.109,-0.18,0.993,0.107,-0.18,0.995,0.105,-0.177,0.757,0.322,0.251,0.758,0.321,0.25,0.759,0.32,0.249,0.759,0.32,0.249,0.76,0.319,0.249,0.76,0.319,0.249,0.761,0.318,0.25,0.761,0.318,0.25,0.761,0.318,0.251,0.762,0.318,0.251,0.762,0.317,0.252,0.763,0.319,0.252,0.763,0.319,0.251,0.763,0.319,0.251,0.763,0.319,0.25,0.762,0.32,0.25,0.761,0.321,0.249,0.759,0.323,0.25,0.989,0.108,0.177,0.993,0.104,0.175,0.99,0.107,0.175,0.989,0.108,0.177,0.995,0.105,0.176,0.991,0.109,0.175,0.993,0.107,0.174,0.914,0.18,0.272,0.912,0.179,0.272,0.912,0.179,0.267,0.912,0.179,0.27,0.913,0.18,0.267,0.914,0.18,0.27,0.987,0.113,0.246,0.986,0.111,0.246,0.974,0.122,0.168,0.975,0.123,0.168,0.677,0.395,0.253,0.678,0.397,0.253,1.013,0.089,0.168,1.012,0.087,0.168,0.976,0.12,0.168,0.977,0.122,0.168,1.013,0.089,0.215,1.003,0.098,0.215,0.989,0.111,0.224,0.988,0.109,0.225,1.011,0.087,0.215,0.996,0.102,0.217,0.985,0.112,0.236,0.987,0.113,0.231,0.986,0.113,0.238,0.938,0.158,0.267,0.936,0.156,0.267,0.936,0.159,0.255,0.935,0.158,0.255,0.918,0.174,0.246,0.927,0.165,0.245,0.93,0.165,0.245,0.92,0.174,0.246,0.913,0.178,0.254,0.912,0.179,0.26,0.914,0.18,0.254,0.914,0.18,0.261,0.739,0.342,0.325,0.737,0.34,0.325,0.738,0.342,0.318,0.737,0.343,0.314,0.736,0.341,0.314,0.738,0.341,0.322,0.737,0.341,0.318,0.695,0.381,0.321,0.733,0.344,0.309,0.727,0.349,0.305,0.719,0.357,0.303,0.709,0.366,0.305,0.701,0.374,0.311,0.734,0.345,0.309,0.726,0.353,0.304,0.716,0.362,0.303,0.707,0.371,0.307,0.699,0.378,0.314,0.685,0.391,0.308,0.672,0.402,0.301,0.684,0.389,0.308,0.671,0.401,0.26,0.673,0.402,0.259,0.676,0.399,0.255,0.976,0.123,0.168,0.987,0.113,0.229,0.934,0.162,0.248,0.932,0.163,0.247,0.917,0.177,0.248,0.916,0.178,0.25,0.915,0.179,0.252,0.737,0.343,0.312,0.736,0.344,0.31,0.759,0.323,0.254,0.76,0.322,0.255,0.761,0.321,0.255,0.761,0.321,0.255,0.762,0.32,0.255,0.762,0.32,0.255,0.763,0.319,0.254,0.763,0.319,0.253,0.994,0.106,0.18,0.992,0.108,0.18,0.99,0.109,0.178,0.975,0.121,0.168,0.986,0.111,0.229,0.986,0.11,0.227,0.931,0.162,0.247,0.932,0.16,0.248,0.913,0.178,0.252,0.914,0.177,0.25,0.915,0.176,0.248,0.734,0.343,0.31,0.735,0.342,0.312,0.674,0.398,0.255,0.762,0.318,0.253,0.761,0.318,0.254,0.761,0.318,0.254,0.761,0.318,0.255,0.76,0.319,0.255,0.76,0.319,0.255,0.759,0.32,0.255,0.759,0.32,0.255,0.758,0.321,0.254,0.989,0.108,0.178,0.989,0.108,0.179,0.99,0.107,0.179,0.991,0.106,0.18,0.993,0.105,0.18,0.994,0.104,0.178,0.76,0.316,0.252,0.76,0.316,0.251,0.76,0.316,0.251,0.76,0.317,0.25,0.759,0.317,0.25,0.759,0.317,0.249,0.758,0.318,0.249,0.758,0.318,0.249,0.757,0.319,0.249,0.757,0.319,0.25,0.756,0.32,0.252,0.756,0.32,-0.251,0.76,0.316,-0.252,0.76,0.316,-0.253,0.76,0.316,-0.254,0.759,0.317,-0.255,0.757,0.319,-0.255,0.76,0.319,-0.255,0.988,0.106,-0.177,0.992,0.102,-0.178,0.991,0.103,-0.18,0.989,0.105,-0.18,0.988,0.106,-0.179,0.988,0.106,-0.179,0.988,0.106,-0.178,0.992,0.106,-0.18,0.99,0.107,-0.179,0.989,0.108,-0.179,0.989,0.108,-0.178,0.988,0.106,0.176,0.99,0.104,0.174,0.992,0.102,0.176,1.01,0.086,0.163,0.979,0.115,0.162,0.978,0.116,0.161,0.977,0.116,0.161,0.977,0.116,0.16,0.977,0.116,0.16,0.977,0.116,0.16,0.977,0.116,0.141,0.977,0.116,0.14,0.977,0.116,0.139,0.977,0.116,0.139,0.978,0.116,0.138,0.978,0.115,0.138,0.979,0.115,0.138,0.979,0.114,0.138,0.98,0.114,0.138,1.01,0.086,0.138,1.01,0.086,-0.138,0.98,0.114,-0.138,0.979,0.115,-0.138,0.978,0.115,-0.138,0.978,0.116,-0.139,0.977,0.116,-0.139,0.977,0.116,-0.14,0.977,0.116,-0.14,0.977,0.116,-0.141,0.977,0.116,-0.16,0.977,0.116,-0.16,0.977,0.116,-0.161,0.977,0.116,-0.161,0.978,0.116,-0.162,0.978,0.115,-0.162,0.979,0.115,-0.162,0.979,0.114,-0.162,0.98,0.114,-0.163,1.01,0.086,-0.163,1.01,0.086,-0.2,0.666,0.403,-0.299,0.666,0.403,0.299,1.01,0.086,0.2,0.757,0.319,0.255,0.759,0.317,0.255,0.76,0.316,0.254,0.76,0.316,0.253,0.757,0.319,-0.249,0.758,0.318,-0.249,0.758,0.318,-0.249,0.759,0.317,-0.249,0.759,0.317,-0.25,0.76,0.317,-0.25,0.76,0.316,-0.251,0.76,0.316,-0.251,0.992,0.103,0.179,0.99,0.105,0.181,0.988,0.106,0.179,0.988,0.106,0.179,0.988,0.106,0.178,0.988,0.106,-0.177,0.989,0.105,-0.175,0.991,0.103,-0.175,0.978,0.118,0.141,0.978,0.118,0.16,0.981,0.115,0.138,0.98,0.116,0.138,0.98,0.117,0.138,0.979,0.117,0.139,0.979,0.118,0.139,0.978,0.118,0.14,0.978,0.118,0.14,1.012,0.087,0.138,1.012,0.087,-0.138,0.981,0.115,-0.138,0.978,0.118,-0.141,0.978,0.118,-0.14,0.979,0.118,-0.139,0.979,0.117,-0.139,0.979,0.117,-0.138,0.98,0.117,-0.138,0.98,0.116,-0.138,0.981,0.116,-0.138,0.978,0.118,-0.16,0.981,0.116,-0.162,0.98,0.117,-0.162,0.979,0.117,-0.161,0.979,0.118,-0.161,0.978,0.118,-0.16,0.978,0.118,-0.16,1.012,0.087,-0.163,1.012,0.087,-0.2,0.668,0.404,-0.299,0.668,0.404,0.299,1.012,0.087,0.2,1.012,0.087,0.163,0.981,0.115,0.163,0.978,0.118,0.16,0.979,0.118,0.161,0.979,0.117,0.161,0.979,0.117,0.162,0.98,0.117,0.162,0.98,0.116,0.162,0.981,0.116,0.162,0.76,0.319,-0.249,0.989,0.108,-0.176,0.993,0.105,-0.175,0.638,0.452,0.271,0.641,0.447,0.269,0.64,0.448,0.268,0.64,0.449,0.268,0.639,0.45,0.268,0.643,0.447,0.271,0.64,0.451,0.269,0.641,0.45,0.268,0.642,0.449,0.268,0.642,0.448,0.269,0.638,0.452,-0.271,0.641,0.446,-0.272,0.64,0.448,-0.274,0.638,0.451,-0.274,0.643,0.447,-0.272,0.64,0.452,-0.273,0.641,0.449,-0.274,0.666,0.403,0.299,0.613,0.498,0.262,0.611,0.497,0.262,0.613,0.498,-0.262,0.611,0.497,-0.262,0.666,0.403,-0.299,0.642,0.449,0.274,0.64,0.451,0.274,0.64,0.453,0.272,0.642,0.448,-0.27,0.642,0.448,-0.269,0.642,0.449,-0.268,0.641,0.45,-0.268,0.64,0.452,-0.27,0.638,0.45,0.274,0.64,0.448,0.274,0.641,0.446,0.272,0.639,0.45,-0.268,0.64,0.448,-0.268,0.64,0.447,-0.269,0.641,0.446,-0.27,0.649,0.724,0.237,0.649,0.723,0.235,0.647,0.726,0.234,0.648,0.724,0.235,0.648,0.724,0.235,0.649,0.724,0.235,0.647,0.727,0.236,0.648,0.724,0.237,0.648,0.724,0.237,0.647,0.725,0.237,0.649,0.599,0.273,0.649,0.598,0.271,0.649,0.602,0.27,0.649,0.602,0.27,0.648,0.602,0.27,0.647,0.601,0.27,0.648,0.599,0.271,0.649,0.603,0.272,0.648,0.599,0.273,0.647,0.601,0.272,0.647,0.602,0.272,0.648,0.602,0.272,0.648,0.603,0.272,0.65,0.473,0.306,0.648,0.477,0.305,0.648,0.474,0.306,0.648,0.477,0.307,0.648,0.474,0.308,0.647,0.476,0.307,0.662,0.745,0.234,0.662,0.745,0.232,0.662,0.411,0.328,0.662,0.41,0.326,0.587,0.539,0.278,0.587,0.539,0.276,0.564,0.745,0.213,0.564,0.745,0.215,0.651,0.727,0.237,0.65,0.725,0.237,0.65,0.725,0.237,0.65,0.724,0.237,0.649,0.724,0.237,0.649,0.603,0.272,0.65,0.603,0.272,0.65,0.602,0.272,0.65,0.602,0.272,0.651,0.602,0.272,0.651,0.601,0.273,0.651,0.6,0.273,0.65,0.6,0.273,0.65,0.599,0.273,0.65,0.599,0.273,0.649,0.599,0.273,0.649,0.477,0.307,0.65,0.477,0.307,0.65,0.477,0.307,0.65,0.477,0.307,0.651,0.476,0.308,0.651,0.475,0.308,0.65,0.474,0.308,0.65,0.724,0.236,0.65,0.724,0.236,0.65,0.724,0.236,0.651,0.724,0.235,0.651,0.726,0.235,0.649,0.727,0.234,0.65,0.598,0.271,0.65,0.599,0.271,0.65,0.599,0.271,0.651,0.599,0.271,0.651,0.6,0.271,0.651,0.6,0.271,0.651,0.601,0.27,0.651,0.601,0.27,0.65,0.602,0.27,0.65,0.602,0.27,0.65,0.602,0.27,0.651,0.475,0.306,0.651,0.476,0.306,0.651,0.476,0.305,0.65,0.477,0.305,0.65,0.477,0.305,0.65,0.477,0.305,0.53,0.745,0.118,0.562,0.745,0.214,0.528,0.745,0.119,0.585,0.539,0.277,0.53,0.638,0.118,0.528,0.638,0.119,0.53,0.723,0.076,0.53,0.723,0.077,0.53,0.723,0.077,0.53,0.723,0.078,0.53,0.723,0.078,0.53,0.723,0.079,0.53,0.723,0.079,0.53,0.724,0.08,0.528,0.725,0.076,0.528,0.724,0.076,0.528,0.723,0.076,0.528,0.723,0.077,0.528,0.723,0.077,0.528,0.723,0.078,0.528,0.723,0.078,0.528,0.723,0.079,0.528,0.723,0.079,0.53,0.664,0.08,0.53,0.664,0.076,0.53,0.663,0.078,0.528,0.665,0.076,0.528,0.662,0.078,0.528,0.665,0.08,0.528,0.638,0.118,0.53,0.638,0.058,0.528,0.638,0.058,0.53,0.745,0.058,0.528,0.745,0.058,0.528,0.745,0.118,0.528,0.725,0.08,0.528,0.727,0.078,0.528,0.666,0.08,0.528,0.666,0.079,0.528,0.666,0.079,0.528,0.667,0.078,0.528,0.667,0.078,0.528,0.666,0.077,0.528,0.666,0.077,0.528,0.666,0.076,0.53,0.727,0.079,0.53,0.725,0.076,0.53,0.666,0.08,0.53,0.666,0.079,0.53,0.666,0.079,0.53,0.667,0.078,0.53,0.667,0.078,0.53,0.666,0.077,0.53,0.666,0.077,0.53,0.666,0.076,0.53,0.666,0.076,0.636,0.451,0.272,0.639,0.445,0.27,0.638,0.447,0.268,0.637,0.45,0.269,0.636,0.45,-0.272,0.639,0.445,-0.273,0.637,0.448,-0.274,0.528,0.637,-0.118,0.53,0.638,-0.118,0.528,0.637,0.118,0.66,0.409,0.326,0.585,0.538,0.276,0.66,0.409,0.276,0.662,0.41,0.276,0.618,0.481,0.248,0.62,0.482,0.248,0.618,0.481,-0.248,0.62,0.482,-0.248,0.66,0.409,-0.276,0.662,0.41,-0.276,0.66,0.409,-0.326,0.662,0.41,-0.326,0.585,0.538,-0.276,0.587,0.539,-0.276,0.637,0.448,0.274,0.639,0.446,0.273,0.636,0.45,-0.269,0.638,0.448,-0.268,0.639,0.446,-0.269,0.53,0.665,-0.076,0.53,0.662,-0.078,0.528,0.664,-0.08,0.528,0.664,-0.076,0.528,0.663,-0.078,0.53,0.725,-0.076,0.53,0.724,-0.076,0.53,0.723,-0.076,0.53,0.723,-0.077,0.53,0.723,-0.077,0.53,0.723,-0.078,0.53,0.723,-0.078,0.53,0.723,-0.079,0.53,0.723,-0.079,0.528,0.725,-0.08,0.528,0.724,-0.076,0.528,0.723,-0.076,0.528,0.723,-0.077,0.528,0.723,-0.077,0.528,0.723,-0.078,0.528,0.723,-0.078,0.528,0.723,-0.079,0.528,0.723,-0.079,0.528,0.745,-0.118,0.53,0.745,-0.118,0.53,0.745,-0.058,0.528,0.745,-0.058,0.53,0.638,-0.058,0.528,0.638,-0.058,0.528,0.638,-0.118,0.528,0.666,-0.08,0.528,0.666,-0.079,0.528,0.666,-0.079,0.528,0.667,-0.078,0.528,0.667,-0.078,0.528,0.666,-0.077,0.528,0.666,-0.077,0.528,0.666,-0.076,0.528,0.666,-0.076,0.528,0.727,-0.077,0.53,0.665,-0.08,0.53,0.666,-0.08,0.53,0.666,-0.079,0.53,0.666,-0.079,0.53,0.667,-0.078,0.53,0.667,-0.078,0.53,0.666,-0.077,0.53,0.666,-0.077,0.53,0.666,-0.076,0.53,0.725,-0.08,0.53,0.727,-0.078,0.649,0.724,-0.237,0.649,0.723,-0.235,0.65,0.724,-0.236,0.65,0.724,-0.236,0.65,0.724,-0.236,0.651,0.724,-0.235,0.651,0.726,-0.235,0.65,0.727,-0.234,0.648,0.728,-0.236,0.651,0.726,-0.237,0.65,0.725,-0.237,0.65,0.725,-0.237,0.65,0.724,-0.237,0.649,0.724,-0.237,0.648,0.598,-0.271,0.65,0.598,-0.271,0.65,0.599,-0.271,0.65,0.599,-0.271,0.651,0.599,-0.271,0.651,0.6,-0.271,0.651,0.6,-0.271,0.651,0.601,-0.27,0.651,0.601,-0.27,0.65,0.602,-0.27,0.65,0.602,-0.27,0.65,0.602,-0.27,0.649,0.602,-0.27,0.649,0.603,-0.272,0.649,0.603,-0.272,0.65,0.603,-0.272,0.65,0.602,-0.272,0.65,0.602,-0.272,0.651,0.602,-0.272,0.651,0.601,-0.273,0.651,0.6,-0.273,0.65,0.6,-0.273,0.65,0.599,-0.273,0.65,0.599,-0.273,0.649,0.599,-0.273,0.648,0.473,-0.306,0.651,0.474,-0.306,0.651,0.475,-0.306,0.651,0.476,-0.306,0.651,0.476,-0.305,0.65,0.477,-0.305,0.65,0.477,-0.305,0.65,0.477,-0.305,0.649,0.477,-0.305,0.649,0.478,-0.307,0.649,0.477,-0.307,0.65,0.477,-0.307,0.65,0.477,-0.307,0.65,0.477,-0.307,0.651,0.476,-0.308,0.651,0.476,-0.308,0.65,0.474,-0.308,0.662,0.411,-0.328,0.662,0.745,-0.234,0.662,0.745,-0.232,0.587,0.539,-0.278,0.564,0.745,-0.215,0.564,0.745,-0.213,0.648,0.724,-0.237,0.648,0.724,-0.237,0.647,0.725,-0.237,0.648,0.599,-0.273,0.647,0.601,-0.272,0.647,0.602,-0.272,0.648,0.602,-0.272,0.648,0.603,-0.272,0.647,0.474,-0.308,0.647,0.477,-0.307,0.647,0.726,-0.234,0.648,0.724,-0.235,0.648,0.724,-0.235,0.649,0.724,-0.235,0.649,0.602,-0.27,0.648,0.602,-0.27,0.647,0.601,-0.27,0.648,0.477,-0.305,0.647,0.475,-0.305,0.528,0.745,-0.119,0.562,0.745,-0.214,0.585,0.539,-0.277,0.528,0.638,-0.119];
const FW_F = [5,6,7,5,7,8,4,8,9,4,5,8,3,9,10,3,4,9,2,10,11,2,3,10,1,11,12,1,2,11,1,12,13,1,13,14,1,14,15,0,1,15,118,19,21,17,118,21,17,21,20,18,17,20,18,20,16,24,26,27,25,24,27,23,27,22,23,25,27,29,45,28,29,43,45,33,31,30,33,30,32,36,35,99,34,35,36,37,35,34,37,41,35,41,37,38,42,41,38,42,38,39,40,42,39,43,44,45,28,46,47,28,47,29,47,46,48,49,47,48,51,52,53,50,51,53,55,54,56,55,56,57,24,57,26,24,55,57,22,58,59,22,59,23,59,58,63,64,63,60,62,60,61,62,64,60,67,66,70,67,70,71,67,71,72,68,67,72,68,72,73,69,68,73,69,73,74,65,69,74,77,65,75,77,75,76,76,79,78,79,33,80,75,79,76,75,33,79,73,33,75,73,75,74,65,74,75,72,33,73,14,33,15,13,33,14,15,33,72,71,88,15,71,15,72,70,89,88,70,88,71,87,90,89,87,89,70,86,91,90,86,90,87,61,91,86,61,92,91,60,92,61,60,93,92,63,93,60,58,93,63,58,94,93,31,33,13,31,12,11,31,13,12,83,11,10,84,83,10,84,10,9,53,31,11,53,11,83,85,84,9,85,9,8,36,81,31,56,85,8,56,8,7,57,56,7,52,31,53,26,57,7,26,7,96,27,26,96,22,94,58,22,27,96,22,95,94,22,96,95,21,36,20,16,20,36,98,16,36,98,36,31,34,21,19,34,36,21,39,98,31,39,31,52,44,39,52,44,52,82,39,97,98,44,82,48,45,44,48,38,97,39,38,19,97,38,34,19,28,48,46,28,45,48,37,34,38,78,108,32,77,78,32,77,76,78,69,77,32,65,77,69,68,69,32,0,32,1,0,68,32,67,68,0,66,67,0,66,0,115,106,66,115,106,115,114,107,106,114,107,114,113,62,107,113,62,113,112,64,62,112,64,112,111,63,64,111,59,111,110,59,63,111,30,1,32,30,2,1,105,3,2,104,3,105,104,4,3,50,105,2,50,2,30,103,4,104,103,5,4,54,5,103,54,6,5,51,50,30,55,6,54,24,6,55,24,109,6,25,109,24,23,59,110,23,109,25,23,110,109,101,51,30,18,99,17,116,30,99,116,99,18,35,17,99,35,118,17,40,30,116,40,101,30,100,102,101,100,101,40,42,116,117,42,40,116,43,49,102,43,102,100,41,117,118,41,42,117,41,118,35,29,47,49,29,49,43,87,70,66,87,66,106,86,106,107,86,87,106,61,107,62,61,86,107,108,80,33,108,33,32,108,79,80,78,79,108,99,81,36,30,31,81,30,81,99,44,43,100,44,100,40,39,44,40,52,51,101,52,101,102,82,52,102,48,102,49,48,82,102,85,56,54,85,54,103,84,103,104,84,85,103,83,104,105,83,84,104,53,105,50,53,83,105,18,16,98,116,18,98,117,98,97,117,116,98,117,97,19,118,117,19,0,15,88,0,88,89,115,0,89,114,89,90,114,90,91,114,115,89,113,91,92,113,114,91,112,92,93,112,113,92,111,93,94,111,112,93,110,94,95,110,111,94,109,95,96,109,110,95,6,96,7,6,109,96,128,129,130,128,130,131,127,131,132,127,128,131,126,132,133,126,127,132,125,133,134,125,126,133,124,134,135,124,125,134,123,124,135,122,123,135,121,122,135,120,135,136,120,121,135,119,120,136,119,136,214,138,250,141,138,141,143,139,138,143,139,143,142,140,142,224,140,139,142,137,140,224,146,148,149,147,146,149,145,149,144,145,147,149,151,168,150,151,166,168,155,153,152,155,152,154,159,157,158,156,157,159,160,157,156,160,164,157,164,160,161,165,164,161,165,161,162,163,165,162,166,167,168,150,169,170,150,170,151,170,169,171,172,170,171,174,175,176,173,174,176,178,177,179,178,179,180,146,180,148,146,178,180,144,181,182,144,182,145,182,181,186,187,186,183,185,183,184,185,187,183,190,189,194,190,194,195,191,195,196,191,190,195,192,196,197,192,191,196,193,192,197,193,197,198,188,193,198,201,188,199,201,199,200,200,203,202,203,155,204,199,203,200,199,155,203,197,155,199,197,199,198,188,198,199,196,155,197,135,155,136,214,155,196,214,136,155,195,214,196,194,215,214,194,214,195,213,216,215,213,215,194,212,217,216,212,216,213,184,217,212,184,218,217,183,218,184,183,219,218,186,219,183,181,219,186,181,220,219,153,155,135,153,135,134,209,134,133,210,209,133,210,133,132,176,153,134,176,134,209,211,210,132,211,132,131,159,205,153,179,211,131,179,131,130,180,179,130,175,153,176,148,180,130,148,130,221,149,148,221,144,220,181,144,149,221,144,221,220,208,153,175,224,142,159,143,159,142,224,159,153,223,224,153,156,143,141,156,141,222,156,159,143,162,223,153,162,153,208,206,162,208,206,208,207,167,207,171,167,206,207,168,167,171,161,222,223,161,223,162,161,156,222,150,171,169,150,168,171,160,156,161,202,235,154,201,202,154,201,200,202,193,201,154,188,201,193,192,193,154,191,192,154,120,119,154,121,120,154,122,121,154,119,191,154,190,191,119,190,119,244,189,190,244,189,244,243,233,189,243,233,243,242,234,233,242,234,242,241,185,234,241,185,241,240,187,185,240,187,240,239,186,187,239,182,239,238,182,186,239,152,122,154,152,123,122,152,124,123,152,125,124,232,126,125,231,126,232,231,127,126,173,232,125,173,125,152,230,127,231,230,128,127,158,152,225,177,128,230,177,129,128,174,173,152,178,129,177,146,129,178,146,236,129,147,236,146,145,182,238,145,236,147,145,237,236,145,238,237,228,174,152,140,158,139,137,158,140,245,158,137,246,152,158,246,158,245,247,152,246,157,139,158,157,250,138,157,138,139,163,247,248,163,152,247,227,152,163,227,228,152,226,229,228,226,228,227,165,163,248,166,172,229,166,229,226,165,248,249,164,249,250,164,165,249,164,250,157,151,170,172,151,172,166,213,194,189,213,189,233,212,233,234,212,213,233,184,234,185,184,212,234,235,204,155,235,155,154,235,203,204,202,203,235,158,205,159,225,205,158,152,153,205,152,205,225,167,166,226,206,226,227,206,167,226,162,206,227,162,227,163,175,174,228,208,228,229,208,175,228,207,208,229,171,229,172,171,207,229,211,179,177,211,177,230,210,230,231,210,211,230,209,231,232,209,210,231,176,232,173,176,209,232,245,137,224,246,245,224,247,224,223,247,246,224,248,247,223,248,223,222,249,248,222,250,249,222,250,222,141,244,119,214,244,214,215,243,244,215,242,215,216,242,216,217,242,243,215,241,217,218,241,242,217,240,218,219,240,241,218,239,219,220,239,240,219,238,239,220,237,238,220,236,220,221,236,237,220,129,221,130,129,236,221,251,129,128,252,251,128,253,128,127,253,252,128,254,127,126,254,253,127,255,126,125,255,125,124,255,254,126,256,255,124,257,124,123,257,123,122,257,256,124,258,257,122,259,122,121,259,258,122,260,121,120,260,120,119,260,259,121,261,260,119,264,263,7,264,7,96,265,96,95,265,95,94,265,264,96,266,94,93,266,265,94,266,93,92,266,92,268,266,268,90,267,266,90,267,90,89,267,89,88,262,88,15,262,267,88,271,270,19,271,19,276,272,271,276,272,276,98,272,98,277,273,277,278,273,272,277,274,278,279,274,273,278,275,279,16,275,274,279,269,275,16,282,250,138,281,282,138,281,138,139,280,281,139,280,139,140,280,140,137,270,271,319,270,319,318,272,319,271,342,270,318,317,340,341,317,341,342,317,342,318,316,269,340,316,340,317,315,275,269,315,269,316,314,275,315,313,275,314,313,274,275,312,273,274,312,274,313,265,272,273,265,266,319,265,319,272,264,273,312,264,265,273,263,312,311,263,264,312,334,263,311,334,311,310,333,310,309,333,334,310,332,308,307,332,309,308,332,333,309,331,307,306,331,332,307,330,306,305,330,331,306,299,301,300,320,266,267,320,267,262,298,301,299,297,302,301,297,301,298,296,303,302,296,302,297,295,303,296,294,304,303,294,303,295,293,304,294,293,305,304,292,305,293,281,283,282,335,282,283,335,283,322,284,283,281,280,284,281,336,335,322,339,285,284,339,284,280,338,285,339,337,285,338,254,290,289,254,291,290,255,292,291,255,291,254,253,289,288,253,254,289,256,292,255,256,305,292,256,330,305,252,288,287,252,253,288,257,328,329,257,329,330,257,330,256,251,287,286,251,252,287,258,327,328,258,328,257,326,251,286,326,286,285,326,285,337,259,327,258,325,337,336,325,336,322,325,326,337,260,320,262,260,262,327,260,327,259,324,325,322,321,320,260,321,261,323,321,323,324,321,260,261,319,266,320,321,324,322,276,19,371,19,370,371,98,276,371,386,370,19,364,21,385,364,386,21,364,370,386,364,385,16,365,16,279,365,364,16,366,365,279,366,278,277,366,279,278,93,94,371,95,277,98,95,371,94,95,98,371,92,93,371,96,366,277,96,367,366,96,277,95,7,367,96,7,368,367,8,368,7,8,369,368,9,369,8,9,363,369,10,356,355,10,355,363,10,363,9,11,357,356,11,356,10,12,357,11,352,353,354,372,268,92,372,90,268,372,89,90,372,88,89,372,15,88,345,352,354,345,354,362,346,362,361,346,345,362,347,346,361,347,360,359,347,361,360,348,347,359,348,359,358,349,348,358,349,358,357,349,357,12,250,375,138,250,374,375,376,139,138,376,138,375,249,374,250,140,139,376,140,376,383,248,374,249,137,383,382,137,140,383,245,381,380,245,382,381,245,137,382,246,380,379,246,245,380,247,246,379,126,344,343,126,343,351,125,351,350,125,126,351,127,344,126,127,377,344,124,350,349,124,349,12,124,125,350,128,378,377,128,377,127,123,12,384,123,124,12,129,379,378,129,378,128,122,13,14,122,384,13,122,123,384,236,247,379,236,379,129,121,122,14,237,248,247,237,374,248,237,247,236,120,14,15,120,121,14,120,15,372,238,374,237,239,374,238,373,120,372,373,119,120,373,244,119,373,243,244,373,242,243,373,241,242,371,372,92,373,374,241,241,374,240,240,374,239,322,375,374,322,283,375,375,284,376,375,283,284,352,298,299,352,345,298,352,300,353,299,300,352,300,354,353,300,301,354,370,317,318,370,364,317,318,371,370,318,319,371,319,320,372,371,319,372,321,372,320,373,372,321,373,322,374,373,321,322,309,369,363,310,368,369,310,369,309,311,367,368,311,368,310,312,366,367,312,367,311,313,365,366,313,366,312,314,365,313,315,364,365,315,365,314,316,364,315,317,364,316,308,309,363,308,363,355,301,362,354,302,361,362,302,362,301,303,359,360,303,360,361,303,361,302,304,358,359,304,359,303,305,357,358,305,358,304,306,356,357,306,357,305,307,355,356,307,356,306,308,355,307,290,351,343,291,350,351,291,351,290,292,349,350,292,350,291,293,348,349,293,349,292,294,347,348,294,348,293,295,347,294,296,346,347,296,347,295,297,345,346,297,346,296,298,345,297,289,290,343,289,343,344,284,383,376,284,382,383,284,380,381,284,381,382,285,379,380,285,380,284,286,378,379,286,379,285,287,377,378,287,378,286,288,344,377,288,377,287,289,344,288,280,137,245,339,245,246,339,280,245,338,246,247,338,339,246,337,247,248,337,338,247,336,337,248,336,248,249,335,336,249,335,249,250,282,335,250,340,269,16,340,16,385,341,340,385,341,385,21,342,21,386,342,341,21,342,386,19,270,342,19,327,15,14,327,262,15,328,14,13,328,327,14,329,13,384,329,328,13,330,384,12,330,329,384,331,12,11,331,330,12,332,11,10,332,331,11,333,10,9,333,332,10,334,9,8,334,8,7,334,333,9,263,334,7,261,119,244,323,261,244,323,244,243,323,243,242,324,242,241,324,323,242,324,241,240,324,240,239,324,239,238,325,238,237,325,237,236,325,324,238,326,236,129,326,325,236,251,326,129,388,392,396,388,420,392,389,396,395,389,388,396,390,395,394,390,389,395,391,394,393,391,390,394,387,391,393,387,393,412,399,401,403,399,398,401,400,403,402,400,399,403,397,402,417,397,400,402,404,405,406,373,405,404,406,405,407,406,407,408,407,372,409,407,409,408,373,409,372,373,404,409,403,401,372,413,372,401,402,403,372,414,372,413,407,416,417,407,417,402,407,402,372,396,373,372,396,372,414,395,396,414,395,414,415,392,373,396,394,395,415,394,415,416,410,373,392,411,373,410,405,416,407,405,411,412,405,412,393,405,393,394,405,373,411,405,394,416,399,409,398,424,398,409,400,409,399,423,424,409,408,397,421,408,400,397,408,409,400,404,423,409,388,423,404,389,423,388,389,422,423,420,388,404,390,422,389,390,421,422,419,420,404,418,419,404,406,408,421,406,387,418,406,421,390,406,390,391,406,418,404,406,391,387,421,397,417,421,417,416,422,416,415,422,421,416,423,414,413,423,415,414,423,422,415,424,423,413,398,413,401,398,424,413,418,387,412,418,412,411,419,411,410,419,418,411,420,410,392,420,419,410,427,490,431,427,431,434,428,427,434,429,434,433,429,428,434,430,433,432,430,429,433,426,432,425,426,430,432,438,437,442,438,442,447,439,447,446,439,438,447,440,446,445,440,439,446,440,445,444,441,440,444,441,444,443,436,443,435,436,441,443,449,451,453,450,449,453,450,453,452,448,450,452,454,456,457,455,454,457,457,458,459,456,458,457,455,460,461,454,455,461,431,454,461,434,431,461,462,454,431,445,434,461,445,433,434,444,445,461,446,433,445,446,432,433,444,461,458,447,432,446,442,466,425,442,425,432,442,432,447,467,466,442,468,465,466,468,466,467,469,463,464,469,464,465,469,465,468,443,444,458,470,463,469,471,462,463,471,454,462,471,463,470,435,443,458,451,458,453,451,435,458,478,476,477,478,477,435,478,435,451,479,476,478,480,476,479,480,474,475,480,475,476,481,474,480,482,474,481,482,473,474,456,453,458,456,483,484,456,484,452,456,452,453,456,454,472,472,454,471,456,472,473,456,473,483,483,473,482,427,460,455,490,427,455,489,490,455,428,460,427,440,460,428,439,428,429,439,429,430,439,440,428,440,459,460,438,439,430,437,426,485,437,430,426,437,438,430,501,485,486,501,437,485,500,501,486,441,459,440,499,486,487,499,487,488,499,500,486,498,499,488,497,488,489,497,489,455,497,498,488,436,459,441,449,459,436,450,459,449,507,449,436,507,436,491,506,491,492,506,507,491,505,506,492,505,492,493,505,493,494,504,505,494,503,504,494,503,494,495,457,459,450,457,448,502,457,450,448,457,496,455,496,497,455,457,495,496,457,502,495,502,503,495,448,452,484,502,484,483,502,448,484,502,483,482,503,482,481,503,502,482,504,481,480,504,503,481,505,480,479,505,504,480,506,479,478,506,505,479,507,478,451,507,506,478,449,507,451,436,435,477,491,477,476,491,436,477,492,476,475,492,491,476,493,475,474,493,492,475,494,474,473,494,493,474,495,473,472,495,494,473,496,495,472,496,472,471,497,471,470,497,496,471,498,470,469,498,497,470,499,469,468,499,498,469,500,468,467,500,499,468,501,467,442,501,500,467,437,501,442,485,426,425,485,466,465,485,425,466,486,465,464,486,485,465,487,464,463,487,486,464,488,463,462,488,487,463,489,488,462,490,489,462,490,462,431,459,461,460,458,461,459,509,508,510,460,508,509,509,459,460,509,511,459,459,513,512,459,511,513,508,513,510,508,512,513,509,510,513,509,513,511,460,512,508,460,459,512,554,522,523,514,523,524,514,554,523,515,524,525,515,514,524,516,525,526,516,515,525,517,526,527,517,516,526,518,527,528,518,517,527,519,528,529,519,518,528,520,529,530,520,519,529,521,530,543,521,520,530,532,534,535,533,532,535,531,533,535,531,535,536,537,538,512,537,539,538,538,541,540,538,539,541,540,542,508,540,541,542,536,535,537,535,539,537,534,539,535,542,545,536,542,536,537,543,545,542,530,546,545,530,545,543,529,546,530,529,547,546,529,548,547,528,548,529,527,548,528,527,549,548,526,549,527,526,550,549,526,551,550,525,551,526,525,552,551,524,552,525,523,552,524,523,534,552,544,543,542,541,539,534,541,522,544,541,523,522,541,534,523,541,544,542,533,512,538,533,531,512,532,533,538,508,531,555,508,512,531,521,508,555,520,521,555,520,555,556,520,556,557,519,520,557,519,557,558,518,519,558,518,558,559,517,518,559,516,517,559,516,559,560,516,560,561,553,508,521,515,516,561,515,561,562,514,515,562,514,562,563,554,514,563,540,532,538,540,553,554,540,554,563,540,508,553,540,563,532,512,542,537,512,508,542,531,536,545,555,545,546,555,531,545,556,546,547,556,555,546,557,547,548,557,556,547,558,548,549,558,557,548,559,549,550,559,558,549,560,550,551,560,559,550,561,560,551,562,551,552,562,561,551,563,552,534,563,562,552,532,563,534,553,521,543,553,543,544,554,544,522,554,553,544,565,420,388,566,565,388,566,388,389,566,389,390,566,390,391,567,566,391,567,391,387,564,567,387,569,398,399,570,569,399,570,399,400,568,570,400,568,400,397,512,572,571,573,512,571,574,459,575,457,459,574,457,574,576,457,576,577,579,577,576,579,576,578,579,578,580,579,580,581,582,581,580,583,581,582,583,582,584,583,584,585,587,585,584,587,584,586,569,584,582,570,584,569,592,569,582,591,592,582,580,591,582,580,568,590,580,590,591,586,570,568,586,584,570,586,568,580,571,586,580,566,576,565,589,565,576,574,588,589,574,589,576,578,576,566,578,566,567,578,567,564,573,580,578,573,571,580,575,564,588,575,573,578,575,588,574,575,578,564,399,583,585,399,398,583,424,583,398,400,399,585,423,583,424,422,583,423,581,583,422,581,397,400,581,421,397,581,422,421,587,581,400,587,400,585,572,581,587,389,388,577,420,577,388,419,577,420,457,419,418,457,577,419,579,390,389,579,391,390,579,387,391,579,581,572,579,418,387,579,389,577,512,579,572,459,457,418,459,418,579,459,579,512,572,586,571,572,587,586,575,512,573,459,512,575,590,568,397,590,397,421,591,590,421,591,421,422,592,422,423,592,591,422,592,423,424,569,424,398,569,592,424,564,387,418,588,564,418,588,418,419,589,588,419,589,419,420,565,589,420,594,633,595,594,595,597,594,597,596,593,594,596,606,607,615,606,642,607,605,615,614,605,606,615,604,614,613,604,605,614,603,613,612,603,604,613,602,612,611,602,603,612,601,611,610,601,602,611,600,610,609,600,601,610,599,609,608,599,600,609,598,599,608,617,619,618,617,616,619,619,620,618,619,621,620,620,622,572,621,622,620,597,622,621,597,595,622,596,597,621,616,595,623,616,622,595,607,616,623,615,623,624,615,624,625,615,607,623,614,625,626,614,615,625,613,626,627,613,614,626,612,613,627,611,627,628,611,628,629,611,612,627,610,629,630,610,611,629,609,630,631,609,610,630,632,616,607,608,609,631,619,596,621,619,631,596,619,608,631,619,632,608,619,616,632,633,594,572,594,620,572,593,620,594,617,634,633,617,633,572,642,634,617,606,635,634,606,634,642,605,635,606,605,636,635,605,637,636,604,637,605,603,638,637,603,637,604,602,638,603,602,639,638,602,640,639,601,641,640,601,640,602,600,641,601,599,593,641,599,641,600,643,642,617,618,620,593,618,599,598,618,593,599,618,643,617,618,598,643,617,622,616,617,572,622,598,608,632,643,598,632,642,632,607,642,643,632,593,596,631,593,631,630,641,630,629,641,593,630,640,629,628,640,641,629,639,628,627,639,640,628,638,627,626,638,639,627,637,626,625,637,638,626,636,625,624,636,637,625,635,624,623,635,636,624,634,635,623,633,623,595,633,634,623,651,652,653,650,651,653,649,653,654,649,650,653,648,654,655,648,649,654,647,655,656,647,648,655,646,656,657,646,647,656,645,657,644,645,646,657,669,670,671,669,671,672,668,672,673,668,669,672,667,673,674,667,668,673,666,674,675,666,667,674,665,675,676,665,666,675,664,676,677,664,665,676,663,677,678,663,664,677,662,678,679,662,663,678,661,679,680,661,662,679,660,680,681,660,661,680,659,681,682,659,660,681,658,682,709,658,659,682,690,691,692,690,692,693,689,693,694,689,690,693,688,694,695,688,689,694,687,695,696,687,688,695,686,696,697,686,687,696,685,697,698,685,686,697,684,698,699,684,685,698,683,684,699,585,700,701,585,701,702,585,587,703,585,703,700,704,705,702,704,702,701,652,701,653,704,652,708,704,701,652,674,655,654,674,656,655,675,674,654,673,656,674,676,653,701,676,654,653,676,675,654,672,657,656,672,656,673,677,676,701,671,644,657,671,706,644,671,657,672,713,706,671,712,707,706,712,706,713,711,708,707,711,707,712,711,704,708,710,704,711,703,710,709,703,704,710,696,680,679,696,695,680,694,681,680,694,680,695,697,679,678,697,696,679,693,682,681,693,681,694,698,678,677,698,697,678,692,682,693,692,709,682,692,703,709,715,703,692,714,703,715,700,698,677,700,703,714,700,677,701,700,699,698,700,714,699,650,702,651,716,651,702,705,716,702,705,717,716,667,648,647,667,649,648,666,649,667,668,667,647,665,650,649,665,649,666,665,702,650,669,647,646,669,668,647,664,702,665,670,646,645,670,669,646,670,645,719,720,670,719,721,718,717,721,719,718,721,720,719,722,717,705,722,721,717,587,658,722,587,722,705,688,661,660,687,662,661,687,661,688,689,688,660,686,663,662,686,662,687,690,660,659,690,689,660,685,664,663,685,663,686,691,690,659,691,659,658,691,658,587,723,691,587,724,723,587,585,664,685,585,724,587,585,702,664,585,684,683,585,685,684,585,683,724,683,699,714,724,683,714,724,714,715,723,724,715,723,715,692,691,723,692,658,709,710,722,658,710,722,710,711,722,711,712,721,722,712,720,712,713,720,721,712,670,713,671,670,720,713,719,645,644,719,644,706,719,706,707,718,707,708,718,719,707,717,718,708,716,717,708,716,708,652,651,716,652,587,705,704,587,704,703,617,726,725,617,705,726,587,726,705,727,726,587,727,587,572,727,572,728,572,725,728,572,617,725,728,725,726,727,728,726,572,705,617,587,705,572];
/* 방화벽 셸에서 드라이버 쪽 면만 고른 삼각형 번호 (앞에 다른 면이 없고, 6 mm 안 뒤에 배터리 쪽 면이 있는 것): 절연층을 이 면에서 드라이버 쪽으로 띄움 */
const FW_IN = [1,4,7,9,11,14,18,129,130,131,132,133,134,135,136,137,138,139,140,141,142,144,145,146,148,149,150,151,152,154,155,156,157,158,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,195,196,240,246,247,248,251,253,255,259,262,279,307,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,327,328,329,330,332,333,334,335,336,338,339,340,341,342,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,490,491,492,502,504,517,518,521,522,525,527,529,530,542,558,561,662,665,684,686,689,695,696,697,698,699,700,701,702,704,705,706,710,713,718,720,723,729,730,738,739,740,747,748,749,752,778,779,835,858,865,866,867,870,871,874,875,878,880,883,895,898,900,902,903,908,918,919,920,921,922,923,924,925,926,927,928,929,930,931,932,933,934,935,936,937,938,940,941,964,966,967,968,969,970,972,978,979,987,994,1001,1004,1042,1056,1057,1058,1059,1060,1062,1063,1064,1065,1066,1070,1072,1074,1076,1078,1080,1081,1082,1083,1084,1089,1090,1093,1094,1095,1096,1099,1102,1103,1105,1110,1111,1125,1128,1129,1134,1145,1148,1158,1160,1161,1164,1165,1166,1167,1168,1169,1170,1173,1174,1177,1178,1182,1221,1222,1223,1224,1225,1226,1227,1228,1231,1232,1235,1236,1238,1240,1241,1244,1245,1246,1247,1248,1249,1250,1260,1263,1267,1269,1278,1281,1282,1327,1330,1337,1338,1339,1343,1344,1348,1351,1352,1353,1354,1355,1356,1357,1358,1359,1362,1367,1369,1371,1373,1375,1376,1382,1383,1386,1387,1390,1391,1392,1393,1394,1429,1430,1431,1432,1433,1434,1435,1436,1439,1440,1443,1444,1446,1448,1451,1452,1453,1454,1455,1456,1457,1458,1462,1463,1466,1469,1472,1483,1486,1487,1493,1501,1502,1504,1506,1516,1520,1525,1526,1533,1584,1585,1586,1587,1589,1590,1594,1598,1599,1603,1604,1605,1606,1607,1608,1610,1611,1619,1620,1621,1622,1623,1624,1625,1626,1627,1628,1629,1634,1640,1642,1652,1661,1662,1663,1666,1667];
/* 그림 1장: REF4 방화벽 + 배터리(REF4 acc 위치) + 드라이버. 배터리 쪽에서 불이 일렁이고, 누설 전류가 배터리 → 방화벽 알루미늄층 → 접지선 → 프레임 관으로 흐름(점).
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
  root.add(part(new T.BoxGeometry(0.006, 0.03, 0.025).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), nL)).translate(tab.x, tab.y, tab.z), kit.toon(0xc9a43a), {edges:30}));
  root.add(part(cylBetween(tab, tubeP, 0.004, 8), kit.toon(0xc9a43a), {edges:0}));
  const path = new T.CatmullRomCurve3([C.clone().addScaledVector(nU, -0.012), onB(0.49, -0.165, 0.016), onB(0.44, -0.185, 0.016), onB(0.395, -0.20, 0.016), tab.clone().addScaledVector(nL, -0.012), tubeP], false, 'catmullrom', 0.2);   /* 판 배터리 쪽 면에서 1.6 cm 떨어져 (점 반지름 0.9 cm → 판과 안 겹침) */
  const dotM = new T.MeshBasicMaterial({color:0x1d5fb8}), dots = []; for(let k = 0; k < 6; k++){ const d = new T.Mesh(new T.SphereGeometry(0.009, 10, 8), dotM); root.add(d); dots.push(d); }
  function pose(u){ const t = u*2*Math.PI;
    cones.forEach((c, i) => c.scale.set(1, 1 + 0.18*Math.sin(3*t + i*1.7) + 0.08*Math.sin(7*t + i), 1));   /* 최대 1.26 배 */
    dots.forEach((d, k) => d.position.copy(path.getPointAt((u*3 + k/dots.length) % 1)));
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
    legends:[ { obj:flame, text:'불 · 열 (배터리 쪽)', color:'#c4500a', anchor:[0.86, 0.10, -0.22], dx:70, dy:0 }, { obj:dots[0].parent, text:'닿은 판 → 접지선 → 프레임', color:'#1d5fb8', anchor:[0.67, 0.36, -0.34], dx:-30, dy:26 } ] };
}

/* ============================================================
   프레임 시스템 · 시트 · 안전벨트 카드 그림 1장 (2026-12-02 시안)
   - 그림 1장: REF4 시트 셸에 앉은 드라이버, 6점식 벨트(숄더 2 · 랩 2 · 안티서브 2)와 프레임 고정점(숄더 하니스 바 · 아래 옆 관 · 바닥 가로 관),
             퀵 릴리즈(캠락) 버클: 손잡이를 돌리면 텅 4개가 한 번에 빠짐 (움직임)
   ============================================================ */
/* REF4 시트 (img/3d/ref4s.glb cockpit 메시 = 방화벽 · 시트 · 헤드레스트 중 시트, m). 등받이 (0.62, 0.58) → (0.98, 0.12), 앉는 판 → (1.33, 0.24), 앞쪽에 안티서브 벨트 구멍.
   양쪽 옆벽에 랩 벨트 구멍(x 0.997 ~ 1.063, y 0.186 ~ 0.214)을 뚫음: 구멍 근처 삼각형만 잘게 나눠 구멍 안을 뺌 */
const SEAT_V = [0.6942,0.5581,0.1997,0.7289,0.4462,0.2,0.6626,0.4259,0.16,0.6788,0.5756,0.1942,0.6884,0.5669,0.198,0.6519,0.5795,0.18,0.6642,0.5808,0.187,0.6188,0.5693,0.16,1.2926,0.2653,0.2,1.1422,0.1921,0.18,1.1346,0.2403,0.2,1.0669,0.1556,0.17,1.0631,0.1796,0.18,0.9917,0.119,0.16,0.9879,0.1431,0.17,0.9841,0.1672,0.18,1.0969,0.222,0.195,1.095,0.234,0.2,1.0781,0.2129,0.1925,1.0772,0.2189,0.195,1.0687,0.2083,0.1912,1.0683,0.2113,0.1925,1.064,0.206,0.1906,1.0638,0.2075,0.1912,1.0616,0.2056,0.1906,1.0639,0.2068,0.1909,1.0614,0.2064,0.1909,1.0636,0.209,0.1919,1.0633,0.2105,0.1925,1.0685,0.2098,0.1919,1.0678,0.2143,0.1938,1.0673,0.2173,0.195,1.0654,0.2132,0.1934,1.0653,0.2139,0.1938,1.0631,0.212,0.1931,1.063,0.2128,0.1934,1.0628,0.2135,0.1938,1.0626,0.215,0.1944,1.0624,0.2165,0.195,1.0603,0.2139,0.1941,1.0601,0.2146,0.1944,1.0578,0.2135,0.1941,1.0577,0.2143,0.1944,1.0574,0.2158,0.195,1.0677,0.2151,0.1941,1.0652,0.2147,0.1941,1.0675,0.2158,0.1944,1.0627,0.2143,0.1941,1.0651,0.2154,0.1944,1.0777,0.2159,0.1938,1.068,0.2128,0.1931,1.0555,0.2278,0.2,1.0217,0.1854,0.185,0.9822,0.1792,0.185,0.9985,0.1879,0.1875,0.9962,0.1868,0.1872,0.9961,0.1876,0.1875,0.9963,0.186,0.1869,0.9916,0.1838,0.1862,0.9914,0.1853,0.1869,0.9911,0.1868,0.1875,0.9817,0.1822,0.1862,0.9812,0.1852,0.1875,0.9977,0.1932,0.1897,0.9954,0.1921,0.1894,0.9952,0.1928,0.1897,0.9976,0.194,0.19,0.9951,0.1936,0.19,0.9907,0.1898,0.1888,0.9904,0.1913,0.1894,0.9902,0.1928,0.19,0.9808,0.1882,0.1888,0.9803,0.1912,0.19,0.9958,0.1891,0.1881,0.9959,0.1883,0.1878,0.9984,0.1887,0.1878,0.9983,0.1894,0.1881,0.9956,0.1906,0.1888,0.9978,0.1925,0.1894,0.9955,0.1913,0.1891,0.9979,0.1917,0.1891,0.9909,0.1883,0.1881,0.9957,0.1898,0.1884,0.9982,0.1902,0.1884,0.9981,0.1909,0.1888,1.0192,0.185,0.185,1.0216,0.1862,0.1853,1.0168,0.1847,0.185,1.0191,0.1858,0.1853,1.0143,0.1843,0.185,1.0167,0.1854,0.1853,1.0118,0.1839,0.185,1.0142,0.185,0.1853,1.0165,0.1862,0.1856,1.019,0.1866,0.1856,1.0069,0.1831,0.185,1.0116,0.1854,0.1856,1.002,0.1823,0.185,1.0067,0.1846,0.1856,1.0091,0.185,0.1856,1.0115,0.1861,0.1859,1.009,0.1857,0.1859,1.0117,0.1846,0.1853,1.0141,0.1858,0.1856,1.0139,0.1865,0.1859,0.9921,0.1808,0.185,1.0015,0.1853,0.1862,0.999,0.1849,0.1862,1.0014,0.1861,0.1866,0.9965,0.1845,0.1862,0.9989,0.1857,0.1866,0.9964,0.1853,0.1866,0.9988,0.1864,0.1869,1.0017,0.1838,0.1856,1.0016,0.1846,0.1859,1.0041,0.185,0.1859,1.004,0.1857,0.1862,1.0064,0.1861,0.1862,1.0065,0.1854,0.1859,1.0089,0.1865,0.1862,1.0042,0.1842,0.1856,1.0038,0.1865,0.1866,1.0367,0.2187,0.1975,1.0358,0.2247,0.2,1.0273,0.2141,0.1962,1.0268,0.2171,0.1975,1.0221,0.2148,0.1969,1.0219,0.2163,0.1975,1.0198,0.2137,0.1966,1.0197,0.2144,0.1969,1.0172,0.214,0.1969,1.017,0.2155,0.1975,1.0248,0.2137,0.1962,1.0272,0.2148,0.1966,1.0247,0.2144,0.1966,1.0271,0.2156,0.1969,1.0223,0.2141,0.1966,1.0246,0.2152,0.1969,1.016,0.2216,0.2,0.9968,0.1992,0.1922,0.9944,0.1981,0.1919,0.9943,0.1988,0.1922,0.9966,0.2,0.1925,0.9942,0.1996,0.1925,0.9897,0.1958,0.1912,0.9895,0.1973,0.1919,0.9892,0.1988,0.1925,0.9798,0.1942,0.1912,0.9794,0.1972,0.1925,0.9982,0.2064,0.195,0.9958,0.2052,0.1947,0.9957,0.206,0.195,0.9935,0.2041,0.1944,0.9933,0.2049,0.1947,0.9932,0.2056,0.195,0.9888,0.2018,0.1938,0.9885,0.2033,0.1944,0.9883,0.2048,0.195,0.9789,0.2003,0.1938,0.9784,0.2033,0.195,0.9965,0.2007,0.1928,0.9939,0.2011,0.1931,0.9964,0.2015,0.1931,0.9963,0.2022,0.1934,0.994,0.2003,0.1928,0.9962,0.203,0.1938,0.9937,0.2026,0.1938,0.996,0.2037,0.1941,0.9985,0.2041,0.1941,0.9959,0.2045,0.1944,0.9983,0.2056,0.1947,0.9936,0.2033,0.1941,0.9984,0.2049,0.1944,0.989,0.2003,0.1931,0.9938,0.2018,0.1934,1.0066,0.217,0.1988,1.0061,0.22,0.2,1.0019,0.2147,0.1981,1.0017,0.2162,0.1988,0.9996,0.2135,0.1978,0.9994,0.2143,0.1981,0.9993,0.2151,0.1984,0.9992,0.2158,0.1988,0.997,0.2139,0.1981,0.9968,0.2147,0.1984,0.9967,0.2154,0.1988,1.0018,0.2154,0.1984,0.9963,0.2184,0.2,0.9972,0.2124,0.1975,0.9949,0.2113,0.1972,0.9947,0.212,0.1975,0.9925,0.2101,0.1969,0.9924,0.2109,0.1972,0.9923,0.2116,0.1975,0.9878,0.2078,0.1962,0.9876,0.2093,0.1969,0.9873,0.2108,0.1975,0.9779,0.2063,0.1962,0.9774,0.2093,0.1975,0.9765,0.2153,0.2,0.9971,0.2132,0.1978,0.9946,0.2128,0.1978,0.992,0.2131,0.1981,0.9869,0.2139,0.1988,1.0147,0.2136,0.1969,1.0171,0.2148,0.1972,1.0146,0.2144,0.1972,0.9956,0.2067,0.1953,0.998,0.2071,0.1953,0.993,0.2071,0.1956,0.9954,0.2075,0.1956,0.9953,0.2083,0.1959,0.9978,0.2086,0.1959,0.9977,0.2094,0.1962,0.9931,0.2064,0.1953,0.9979,0.2079,0.1956,0.9952,0.209,0.1962,0.9976,0.2101,0.1966,0.9927,0.2086,0.1962,0.9951,0.2098,0.1966,0.9974,0.2109,0.1969,0.995,0.2105,0.1969,0.9973,0.2117,0.1972,0.9926,0.2094,0.1966,0.988,0.2063,0.1956,0.9929,0.2079,0.1959,1.012,0.2148,0.1975,1.0167,0.217,0.1981,1.0096,0.2144,0.1975,1.0119,0.2155,0.1978,1.0071,0.214,0.1975,1.0094,0.2151,0.1978,1.0118,0.2163,0.1981,1.0165,0.2185,0.1988,1.0046,0.2136,0.1975,1.007,0.2147,0.1978,1.0045,0.2143,0.1978,1.0068,0.2155,0.1981,1.002,0.2139,0.1978,1.0044,0.2151,0.1981,1.0093,0.2159,0.1981,1.0115,0.2178,0.1988,1.0097,0.2136,0.1972,1.0121,0.214,0.1972,1.0145,0.2151,0.1975,1.0552,0.2139,0.1944,1.0575,0.215,0.1947,1.0551,0.2146,0.1947,0.9975,0.1947,0.1903,0.9949,0.1951,0.1906,0.9973,0.1955,0.1906,0.9972,0.1962,0.1909,0.995,0.1943,0.1903,0.9971,0.197,0.1912,0.9946,0.1966,0.1912,0.997,0.1977,0.1916,0.9969,0.1985,0.1919,0.9945,0.1973,0.1916,0.9899,0.1943,0.1906,0.9948,0.1958,0.1909,1.0475,0.2142,0.195,1.0569,0.2188,0.1962,1.0451,0.2138,0.195,1.0474,0.215,0.1953,1.045,0.2146,0.1953,1.0473,0.2157,0.1956,1.0425,0.2142,0.1953,1.04,0.2138,0.1953,1.0424,0.2149,0.1956,1.0471,0.2172,0.1962,1.0426,0.2134,0.195,1.0448,0.2153,0.1956,1.0565,0.2218,0.1975,1.0374,0.2141,0.1956,1.035,0.2138,0.1956,1.0373,0.2149,0.1959,1.0348,0.2145,0.1959,1.0372,0.2156,0.1962,1.0299,0.2137,0.1959,1.0298,0.2145,0.1962,1.0323,0.2149,0.1962,1.0324,0.2141,0.1959,1.0347,0.2153,0.1962,1.0376,0.2134,0.1953,1.0399,0.2145,0.1956,1.0421,0.2164,0.1962,1.0466,0.2202,0.1975,1.0477,0.2134,0.1947,1.05,0.2146,0.195,1.0501,0.2138,0.1947,1.0525,0.215,0.195,1.0527,0.2135,0.1944,1.0526,0.2142,0.1947,1.055,0.2154,0.195,1.1384,0.2162,0.19,1.0434,0.1765,0.18,1.0622,0.1857,0.1825,1.0236,0.1734,0.18,1.0424,0.1825,0.1825,1.0597,0.1853,0.1825,1.0621,0.1864,0.1828,1.0572,0.1849,0.1825,1.0596,0.186,0.1828,1.0548,0.1845,0.1825,1.0571,0.1856,0.1828,1.0523,0.1841,0.1825,1.0546,0.1852,0.1828,1.057,0.1864,0.1831,1.0474,0.1833,0.1825,1.0521,0.1856,0.1831,1.0471,0.1848,0.1831,1.0496,0.1852,0.1831,1.0519,0.1864,0.1834,1.0495,0.186,0.1834,1.0522,0.1849,0.1828,1.0545,0.186,0.1831,1.0242,0.1858,0.185,1.0241,0.1866,0.1853,1.0227,0.1794,0.1825,1.0222,0.1824,0.1838,1.0321,0.184,0.1838,1.022,0.1839,0.1844,1.0269,0.1847,0.1844,1.0218,0.1847,0.1847,1.0243,0.1851,0.1847,1.0267,0.1862,0.185,1.0268,0.1855,0.1847,1.0292,0.1859,0.1847,1.0291,0.1866,0.185,1.0244,0.1843,0.1844,1.0319,0.1847,0.1841,1.0344,0.1851,0.1841,1.0318,0.1855,0.1844,1.0343,0.1859,0.1844,1.0368,0.1863,0.1844,1.0271,0.1832,0.1838,1.0294,0.1851,0.1844,1.0317,0.1862,0.1847,1.0422,0.184,0.1831,1.0421,0.1848,0.1834,1.0445,0.1852,0.1834,1.0419,0.1856,0.1838,1.0444,0.1859,0.1838,1.0469,0.1863,0.1838,1.047,0.1856,0.1834,1.0447,0.1844,0.1831,1.0325,0.181,0.1825,1.0345,0.1844,0.1838,1.0369,0.1855,0.1841,1.037,0.1848,0.1838,1.0394,0.1859,0.1841,1.0395,0.1852,0.1838,1.0418,0.1863,0.1841,1.0988,0.21,0.19,1.1364,0.2283,0.195,1.0791,0.2068,0.19,1.0979,0.216,0.1925,1.0692,0.2053,0.19,1.0786,0.2099,0.1912,1.0643,0.2045,0.19,1.069,0.2068,0.1906,1.0618,0.2041,0.19,1.0641,0.2053,0.1903,1.0617,0.2049,0.1903,1.0626,0.1827,0.1812,1.0725,0.1842,0.1812,1.0624,0.1842,0.1819,1.0674,0.1849,0.1819,1.0623,0.1849,0.1822,1.0648,0.1853,0.1822,1.0646,0.1861,0.1825,1.0671,0.1864,0.1825,1.0721,0.1872,0.1825,1.0649,0.1846,0.1819,1.0672,0.1857,0.1822,1.0819,0.1888,0.1825,1.0676,0.1834,0.1812,1.0723,0.1857,0.1819,1.0645,0.1868,0.1828,1.0644,0.1876,0.1831,1.0669,0.188,0.1831,1.0643,0.1883,0.1834,1.0642,0.1891,0.1838,1.0666,0.1895,0.1838,1.0618,0.1879,0.1834,1.0716,0.1902,0.1838,1.0619,0.1872,0.1831,1.0668,0.1887,0.1834,1.0641,0.1898,0.1841,1.0639,0.1906,0.1844,1.0664,0.191,0.1844,1.0616,0.1894,0.1841,1.0638,0.1913,0.1847,1.0637,0.1921,0.185,1.0662,0.1925,0.185,1.0711,0.1932,0.185,1.0615,0.1902,0.1844,1.0663,0.1917,0.1847,1.081,0.1948,0.185,1.0617,0.1887,0.1838,1.0665,0.1902,0.1841,1.0713,0.1917,0.1844,1.1007,0.1979,0.185,1.067,0.1872,0.1828,1.0718,0.1887,0.1831,1.0815,0.1918,0.1838,1.0636,0.1928,0.1853,1.0635,0.1936,0.1856,1.0659,0.194,0.1856,1.0633,0.1943,0.1859,1.0632,0.1951,0.1862,1.0657,0.1955,0.1862,1.0706,0.1963,0.1862,1.0658,0.1947,0.1859,1.0631,0.1958,0.1866,1.063,0.1966,0.1869,1.0655,0.197,0.1869,1.0629,0.1973,0.1872,1.0627,0.1981,0.1875,1.0652,0.1985,0.1875,1.0702,0.1993,0.1875,1.0653,0.1977,0.1872,1.08,0.2008,0.1875,1.0656,0.1962,0.1866,1.0704,0.1978,0.1869,1.0626,0.1988,0.1878,1.0625,0.1996,0.1881,1.065,0.2,0.1881,1.0624,0.2004,0.1884,1.0623,0.2011,0.1888,1.0647,0.2015,0.1888,1.0697,0.2023,0.1888,1.0649,0.2007,0.1884,1.0645,0.203,0.1894,1.0619,0.2034,0.1897,1.0644,0.2038,0.1897,1.062,0.2026,0.1894,1.0622,0.2019,0.1891,1.0646,0.2022,0.1891,1.0694,0.2038,0.1894,1.0651,0.1992,0.1878,1.0699,0.2008,0.1881,1.0796,0.2038,0.1888,1.066,0.1932,0.1853,1.0709,0.1948,0.1856,1.0805,0.1978,0.1862,1.0998,0.204,0.1875,1.3096,0.2635,0.1982,1.2993,0.2657,0.1997,1.3202,0.2561,0.1945,1.3265,0.2426,0.1886,1.3248,0.2486,0.1911,1.3374,0.1738,0.16,1.1646,0.1464,0.16,1.315,0.2196,0.18,1.0781,0.1327,0.16,1.1534,0.1693,0.17,0.9917,0.119,-0.16,0.6626,0.4259,-0.16,0.6188,0.5693,-0.16,1.3265,0.2426,-0.1886,1.3239,0.251,-0.1922,1.3154,0.2604,-0.1965,1.2926,0.2653,-0.2,1.3026,0.2655,-0.1994,1.3374,0.1738,-0.16,1.0669,0.1556,-0.17,0.9879,0.1431,-0.17,1.1422,0.1921,-0.18,1.0631,0.1796,-0.18,0.9841,0.1672,-0.18,1.1346,0.2403,-0.2,1.0217,0.1854,-0.185,0.9822,0.1792,-0.185,0.9916,0.1838,-0.1862,0.9817,0.1822,-0.1862,0.9963,0.186,-0.1869,0.9914,0.1853,-0.1869,0.9962,0.1868,-0.1872,0.9985,0.1879,-0.1875,0.9961,0.1876,-0.1875,0.9911,0.1868,-0.1875,0.9812,0.1852,-0.1875,0.9907,0.1898,-0.1888,0.9808,0.1882,-0.1888,0.9954,0.1921,-0.1894,0.9904,0.1913,-0.1894,0.9977,0.1932,-0.1897,0.9952,0.1928,-0.1897,0.9976,0.194,-0.19,0.9951,0.1936,-0.19,0.9902,0.1928,-0.19,0.9803,0.1912,-0.19,0.9958,0.1891,-0.1881,0.9983,0.1894,-0.1881,0.9959,0.1883,-0.1878,0.9984,0.1887,-0.1878,0.9978,0.1925,-0.1894,0.9956,0.1906,-0.1888,0.9955,0.1913,-0.1891,0.9979,0.1917,-0.1891,0.9981,0.1909,-0.1888,0.9957,0.1898,-0.1884,0.9982,0.1902,-0.1884,0.9909,0.1883,-0.1881,1.0216,0.1862,-0.1853,1.0192,0.185,-0.185,1.0191,0.1858,-0.1853,1.0168,0.1847,-0.185,1.0167,0.1854,-0.1853,1.0143,0.1843,-0.185,1.0165,0.1862,-0.1856,1.0142,0.185,-0.1853,1.0118,0.1839,-0.185,1.019,0.1866,-0.1856,1.0116,0.1854,-0.1856,1.0069,0.1831,-0.185,1.0115,0.1861,-0.1859,1.0091,0.185,-0.1856,1.009,0.1857,-0.1859,1.0067,0.1846,-0.1856,1.002,0.1823,-0.185,1.0141,0.1858,-0.1856,1.0117,0.1846,-0.1853,1.0139,0.1865,-0.1859,1.0015,0.1853,-0.1862,0.9921,0.1808,-0.185,1.0014,0.1861,-0.1866,0.999,0.1849,-0.1862,0.9989,0.1857,-0.1866,0.9965,0.1845,-0.1862,0.9988,0.1864,-0.1869,0.9964,0.1853,-0.1866,1.0038,0.1865,-0.1866,1.0089,0.1865,-0.1862,1.0064,0.1861,-0.1862,1.0065,0.1854,-0.1859,1.004,0.1857,-0.1862,1.0041,0.185,-0.1859,1.0016,0.1846,-0.1859,1.0017,0.1838,-0.1856,1.0042,0.1842,-0.1856,1.064,0.206,-0.1906,1.0687,0.2083,-0.1912,1.0638,0.2075,-0.1912,1.0639,0.2068,-0.1909,1.0616,0.2056,-0.1906,1.0614,0.2064,-0.1909,1.0781,0.2129,-0.1925,1.0683,0.2113,-0.1925,1.0636,0.209,-0.1919,1.0633,0.2105,-0.1925,1.0685,0.2098,-0.1919,1.0969,0.222,-0.195,1.0772,0.2189,-0.195,1.0631,0.212,-0.1931,1.0654,0.2132,-0.1934,1.063,0.2128,-0.1934,1.0678,0.2143,-0.1938,1.0653,0.2139,-0.1938,1.0628,0.2135,-0.1938,1.0673,0.2173,-0.195,1.0603,0.2139,-0.1941,1.0626,0.215,-0.1944,1.0601,0.2146,-0.1944,1.0578,0.2135,-0.1941,1.0577,0.2143,-0.1944,1.0624,0.2165,-0.195,1.0574,0.2158,-0.195,1.0677,0.2151,-0.1941,1.0675,0.2158,-0.1944,1.0652,0.2147,-0.1941,1.0627,0.2143,-0.1941,1.0651,0.2154,-0.1944,1.0777,0.2159,-0.1938,1.068,0.2128,-0.1931,1.095,0.234,-0.2,1.0555,0.2278,-0.2,0.9897,0.1958,-0.1912,0.9798,0.1942,-0.1912,0.9944,0.1981,-0.1919,0.9895,0.1973,-0.1919,0.9968,0.1992,-0.1922,0.9943,0.1988,-0.1922,0.9966,0.2,-0.1925,0.9942,0.1996,-0.1925,0.9892,0.1988,-0.1925,0.9794,0.1972,-0.1925,0.9888,0.2018,-0.1938,0.9789,0.2003,-0.1938,0.9935,0.2041,-0.1944,0.9885,0.2033,-0.1944,0.9958,0.2052,-0.1947,0.9933,0.2049,-0.1947,0.9982,0.2064,-0.195,0.9957,0.206,-0.195,0.9932,0.2056,-0.195,0.9883,0.2048,-0.195,0.9784,0.2033,-0.195,0.9965,0.2007,-0.1928,0.9964,0.2015,-0.1931,0.9963,0.2022,-0.1934,0.9939,0.2011,-0.1931,0.994,0.2003,-0.1928,0.9962,0.203,-0.1938,0.996,0.2037,-0.1941,0.9937,0.2026,-0.1938,0.9985,0.2041,-0.1941,0.9959,0.2045,-0.1944,0.9983,0.2056,-0.1947,0.9984,0.2049,-0.1944,0.9936,0.2033,-0.1941,0.9938,0.2018,-0.1934,0.989,0.2003,-0.1931,1.0273,0.2141,-0.1962,1.0367,0.2187,-0.1975,1.0268,0.2171,-0.1975,1.0198,0.2137,-0.1966,1.0221,0.2148,-0.1969,1.0197,0.2144,-0.1969,1.0219,0.2163,-0.1975,1.0172,0.214,-0.1969,1.017,0.2155,-0.1975,1.0272,0.2148,-0.1966,1.0248,0.2137,-0.1962,1.0271,0.2156,-0.1969,1.0247,0.2144,-0.1966,1.0223,0.2141,-0.1966,1.0246,0.2152,-0.1969,1.0358,0.2247,-0.2,1.016,0.2216,-0.2,0.9878,0.2078,-0.1962,0.9779,0.2063,-0.1962,0.9925,0.2101,-0.1969,0.9876,0.2093,-0.1969,0.9949,0.2113,-0.1972,0.9924,0.2109,-0.1972,0.9972,0.2124,-0.1975,0.9947,0.212,-0.1975,0.9923,0.2116,-0.1975,0.9873,0.2108,-0.1975,0.9774,0.2093,-0.1975,0.9996,0.2135,-0.1978,1.0019,0.2147,-0.1981,0.9994,0.2143,-0.1981,1.0066,0.217,-0.1988,1.0017,0.2162,-0.1988,0.997,0.2139,-0.1981,0.9993,0.2151,-0.1984,0.9968,0.2147,-0.1984,0.9992,0.2158,-0.1988,0.9967,0.2154,-0.1988,1.0018,0.2154,-0.1984,1.0061,0.22,-0.2,0.9963,0.2184,-0.2,0.9765,0.2153,-0.2,0.9971,0.2132,-0.1978,0.9946,0.2128,-0.1978,0.992,0.2131,-0.1981,0.9869,0.2139,-0.1988,1.0171,0.2148,-0.1972,1.0147,0.2136,-0.1969,1.0146,0.2144,-0.1972,1.0167,0.217,-0.1981,1.012,0.2148,-0.1975,1.0165,0.2185,-0.1988,1.0118,0.2163,-0.1981,1.0119,0.2155,-0.1978,1.0096,0.2144,-0.1975,1.0094,0.2151,-0.1978,1.0071,0.214,-0.1975,1.007,0.2147,-0.1978,1.0046,0.2136,-0.1975,1.0068,0.2155,-0.1981,1.0045,0.2143,-0.1978,1.002,0.2139,-0.1978,1.0044,0.2151,-0.1981,1.0115,0.2178,-0.1988,1.0093,0.2159,-0.1981,0.9956,0.2067,-0.1953,0.998,0.2071,-0.1953,0.9978,0.2086,-0.1959,0.9977,0.2094,-0.1962,0.9953,0.2083,-0.1959,0.9954,0.2075,-0.1956,0.993,0.2071,-0.1956,0.9979,0.2079,-0.1956,0.9931,0.2064,-0.1953,0.9976,0.2101,-0.1966,0.9952,0.209,-0.1962,0.9974,0.2109,-0.1969,0.9951,0.2098,-0.1966,0.9927,0.2086,-0.1962,0.9973,0.2117,-0.1972,0.995,0.2105,-0.1969,0.9926,0.2094,-0.1966,0.9929,0.2079,-0.1959,0.988,0.2063,-0.1956,1.0145,0.2151,-0.1975,1.0121,0.214,-0.1972,1.0097,0.2136,-0.1972,1.0575,0.215,-0.1947,1.0552,0.2139,-0.1944,1.0551,0.2146,-0.1947,1.0569,0.2188,-0.1962,1.0475,0.2142,-0.195,1.0565,0.2218,-0.1975,1.0471,0.2172,-0.1962,1.0474,0.215,-0.1953,1.0451,0.2138,-0.195,1.0473,0.2157,-0.1956,1.045,0.2146,-0.1953,1.0424,0.2149,-0.1956,1.0425,0.2142,-0.1953,1.04,0.2138,-0.1953,1.0448,0.2153,-0.1956,1.0426,0.2134,-0.195,1.0374,0.2141,-0.1956,1.0373,0.2149,-0.1959,1.035,0.2138,-0.1956,1.0372,0.2156,-0.1962,1.0348,0.2145,-0.1959,1.0347,0.2153,-0.1962,1.0323,0.2149,-0.1962,1.0324,0.2141,-0.1959,1.0298,0.2145,-0.1962,1.0299,0.2137,-0.1959,1.0466,0.2202,-0.1975,1.0421,0.2164,-0.1962,1.0399,0.2145,-0.1956,1.0376,0.2134,-0.1953,0.9975,0.1947,-0.1903,0.9973,0.1955,-0.1906,0.9972,0.1962,-0.1909,0.9949,0.1951,-0.1906,0.995,0.1943,-0.1903,0.9971,0.197,-0.1912,0.997,0.1977,-0.1916,0.9946,0.1966,-0.1912,0.9969,0.1985,-0.1919,0.9945,0.1973,-0.1916,0.9948,0.1958,-0.1909,0.9899,0.1943,-0.1906,1.055,0.2154,-0.195,1.0525,0.215,-0.195,1.0526,0.2142,-0.1947,1.0527,0.2135,-0.1944,1.05,0.2146,-0.195,1.0501,0.2138,-0.1947,1.0477,0.2134,-0.1947,1.1384,0.2162,-0.19,1.1364,0.2283,-0.195,1.0988,0.21,-0.19,1.0979,0.216,-0.1925,1.0791,0.2068,-0.19,1.0786,0.2099,-0.1912,1.0692,0.2053,-0.19,1.069,0.2068,-0.1906,1.0643,0.2045,-0.19,1.0641,0.2053,-0.1903,1.0618,0.2041,-0.19,1.0617,0.2049,-0.1903,1.0622,0.1857,-0.1825,1.0434,0.1765,-0.18,1.0621,0.1864,-0.1828,1.0597,0.1853,-0.1825,1.0596,0.186,-0.1828,1.0572,0.1849,-0.1825,1.0571,0.1856,-0.1828,1.0548,0.1845,-0.1825,1.057,0.1864,-0.1831,1.0546,0.1852,-0.1828,1.0523,0.1841,-0.1825,1.0521,0.1856,-0.1831,1.0474,0.1833,-0.1825,1.0519,0.1864,-0.1834,1.0496,0.1852,-0.1831,1.0495,0.186,-0.1834,1.0471,0.1848,-0.1831,1.0424,0.1825,-0.1825,1.0545,0.186,-0.1831,1.0522,0.1849,-0.1828,1.0236,0.1734,-0.18,1.0242,0.1858,-0.185,1.0241,0.1866,-0.1853,1.047,0.1856,-0.1834,1.0469,0.1863,-0.1838,1.0444,0.1859,-0.1838,1.0445,0.1852,-0.1834,1.0419,0.1856,-0.1838,1.0421,0.1848,-0.1834,1.0422,0.184,-0.1831,1.0447,0.1844,-0.1831,1.0368,0.1863,-0.1844,1.0343,0.1859,-0.1844,1.0344,0.1851,-0.1841,1.0318,0.1855,-0.1844,1.0319,0.1847,-0.1841,1.0321,0.184,-0.1838,1.0292,0.1859,-0.1847,1.0268,0.1855,-0.1847,1.0269,0.1847,-0.1844,1.0291,0.1866,-0.185,1.0267,0.1862,-0.185,1.0243,0.1851,-0.1847,1.0218,0.1847,-0.1847,1.022,0.1839,-0.1844,1.0222,0.1824,-0.1838,1.0244,0.1843,-0.1844,1.0227,0.1794,-0.1825,1.0294,0.1851,-0.1844,1.0317,0.1862,-0.1847,1.0271,0.1832,-0.1838,1.0369,0.1855,-0.1841,1.0345,0.1844,-0.1838,1.037,0.1848,-0.1838,1.0394,0.1859,-0.1841,1.0395,0.1852,-0.1838,1.0418,0.1863,-0.1841,1.0325,0.181,-0.1825,1.1007,0.1979,-0.185,1.08,0.2008,-0.1875,1.0697,0.2023,-0.1888,1.0645,0.203,-0.1894,1.0619,0.2034,-0.1897,1.0644,0.2038,-0.1897,1.062,0.2026,-0.1894,1.0647,0.2015,-0.1888,1.065,0.2,-0.1881,1.0623,0.2011,-0.1888,1.0624,0.2004,-0.1884,1.0625,0.1996,-0.1881,1.0626,0.1988,-0.1878,1.0649,0.2007,-0.1884,1.0694,0.2038,-0.1894,1.0622,0.2019,-0.1891,1.0646,0.2022,-0.1891,1.0702,0.1993,-0.1875,1.0706,0.1963,-0.1862,1.0652,0.1985,-0.1875,1.0655,0.197,-0.1869,1.0627,0.1981,-0.1875,1.0629,0.1973,-0.1872,1.063,0.1966,-0.1869,1.0631,0.1958,-0.1866,1.0653,0.1977,-0.1872,1.0657,0.1955,-0.1862,1.0659,0.194,-0.1856,1.0632,0.1951,-0.1862,1.0633,0.1943,-0.1859,1.0635,0.1936,-0.1856,1.0636,0.1928,-0.1853,1.0658,0.1947,-0.1859,1.0704,0.1978,-0.1869,1.0656,0.1962,-0.1866,1.0796,0.2038,-0.1888,1.0699,0.2008,-0.1881,1.0651,0.1992,-0.1878,1.081,0.1948,-0.185,1.0819,0.1888,-0.1825,1.0711,0.1932,-0.185,1.0716,0.1902,-0.1838,1.0662,0.1925,-0.185,1.0664,0.191,-0.1844,1.0637,0.1921,-0.185,1.0638,0.1913,-0.1847,1.0639,0.1906,-0.1844,1.0641,0.1898,-0.1841,1.0616,0.1894,-0.1841,1.0663,0.1917,-0.1847,1.0615,0.1902,-0.1844,1.0666,0.1895,-0.1838,1.0669,0.188,-0.1831,1.0642,0.1891,-0.1838,1.0643,0.1883,-0.1834,1.0618,0.1879,-0.1834,1.0644,0.1876,-0.1831,1.0645,0.1868,-0.1828,1.0668,0.1887,-0.1834,1.0619,0.1872,-0.1831,1.0713,0.1917,-0.1844,1.0665,0.1902,-0.1841,1.0617,0.1887,-0.1838,1.0721,0.1872,-0.1825,1.0725,0.1842,-0.1812,1.0671,0.1864,-0.1825,1.0674,0.1849,-0.1819,1.0646,0.1861,-0.1825,1.0648,0.1853,-0.1822,1.0623,0.1849,-0.1822,1.0624,0.1842,-0.1819,1.0626,0.1827,-0.1812,1.0672,0.1857,-0.1822,1.0649,0.1846,-0.1819,1.0723,0.1857,-0.1819,1.0676,0.1834,-0.1812,1.0815,0.1918,-0.1838,1.0718,0.1887,-0.1831,1.067,0.1872,-0.1828,1.0998,0.204,-0.1875,1.0805,0.1978,-0.1862,1.0709,0.1948,-0.1856,1.066,0.1932,-0.1853,1.0781,0.1327,-0.16,1.1646,0.1464,-0.16,1.1534,0.1693,-0.17,1.315,0.2196,-0.18,0.7289,0.4462,-0.2,0.6635,0.5808,-0.1866,0.685,0.5709,-0.1968,0.6751,0.5774,-0.1925,0.6519,0.5795,-0.18,0.6942,0.5581,-0.1997,1.1893,0.1503,-0.06,1.2485,0.1597,-0.06,1.1893,0.1503,0.06,1.2485,0.1597,0.06,0.6617,0.4256,0.1617,0.6178,0.5691,0.1617,0.6567,0.5804,0.1851,0.6902,0.5632,0.2007,0.6958,0.5511,0.2017,0.6779,0.5754,0.196,0.6665,0.5798,0.1904,0.7279,0.4459,0.2017,1.3255,0.2467,0.1925,1.3195,0.2562,0.1967,1.3086,0.2632,0.2003,1.2977,0.265,0.2017,1.3376,0.173,0.1619,0.9919,0.1183,0.1619,0.9766,0.2145,0.2019,1.1372,0.2398,0.2018,1.1448,0.1917,0.1818,1.097,0.2334,0.2018,1.0989,0.2214,0.1968,1.0569,0.2271,0.2018,1.0588,0.2151,0.1968,1.0789,0.2183,0.1968,1.0798,0.2122,0.1943,1.0688,0.2167,0.1968,1.0693,0.2137,0.1956,1.0638,0.2159,0.1968,1.064,0.2144,0.1962,1.0613,0.2155,0.1968,1.0614,0.2147,0.1965,1.0589,0.2143,0.1965,1.059,0.2136,0.1962,1.0639,0.2151,0.1965,1.0615,0.214,0.1962,1.0643,0.2129,0.1956,1.0645,0.2114,0.195,1.0619,0.2117,0.1953,1.0644,0.2121,0.1953,1.062,0.211,0.195,1.0691,0.2152,0.1962,1.0617,0.2132,0.1959,1.0642,0.2136,0.1959,1.0618,0.2125,0.1956,1.0698,0.2107,0.1943,1.0703,0.2077,0.1931,1.0648,0.2099,0.1943,1.065,0.2084,0.1937,1.0623,0.2095,0.1943,1.0624,0.2087,0.194,1.0625,0.208,0.1937,1.0626,0.2072,0.1934,1.0649,0.2091,0.194,1.0652,0.2069,0.1931,1.0655,0.2054,0.1925,1.0627,0.2065,0.1931,1.0629,0.2057,0.1928,1.063,0.205,0.1925,1.0631,0.2042,0.1922,1.0654,0.2061,0.1928,1.07,0.2092,0.1937,1.0651,0.2076,0.1934,1.0793,0.2152,0.1956,1.0695,0.2122,0.195,1.0621,0.2102,0.1947,1.0646,0.2106,0.1947,1.0368,0.224,0.2019,1.0378,0.218,0.1994,1.0167,0.2208,0.2019,1.0177,0.2148,0.1994,1.0327,0.2172,0.1994,1.033,0.2157,0.1987,1.0277,0.2164,0.1994,1.028,0.2149,0.1987,1.0305,0.2153,0.1987,1.0306,0.2145,0.1984,1.0281,0.2141,0.1984,1.0282,0.2134,0.1981,1.0227,0.2156,0.1994,1.023,0.2141,0.1987,1.0202,0.2152,0.1994,1.0203,0.2144,0.1991,1.0178,0.214,0.1991,1.0228,0.2148,0.1991,1.0204,0.2137,0.1987,1.0256,0.2137,0.1984,1.0255,0.2145,0.1987,1.0067,0.2192,0.2019,1.0072,0.2162,0.2006,0.9967,0.2177,0.2019,0.9971,0.2146,0.2006,1.0047,0.2158,0.2006,1.0048,0.2151,0.2003,1.0022,0.2154,0.2006,1.0023,0.2147,0.2003,1.0024,0.2139,0.2,0.9997,0.215,0.2006,0.9998,0.2143,0.2003,0.9973,0.2139,0.2003,0.9999,0.2135,0.2,0.9776,0.2085,0.1994,0.9976,0.2116,0.1994,0.9951,0.2112,0.1994,0.9952,0.2105,0.1991,0.9926,0.2109,0.1994,0.9927,0.2101,0.1991,0.9928,0.2094,0.1988,0.9876,0.2101,0.1994,0.9878,0.2086,0.1988,0.9881,0.2071,0.1981,0.978,0.2055,0.1982,0.9785,0.2025,0.1969,0.9919,0.2154,0.2013,0.9969,0.2162,0.2013,0.9871,0.2131,0.2006,0.9921,0.2139,0.2006,0.9945,0.215,0.201,0.997,0.2154,0.201,0.9946,0.2143,0.2006,0.9948,0.2135,0.2003,0.9924,0.2124,0.2,0.9949,0.2128,0.2,0.9974,0.2131,0.2,0.995,0.212,0.1997,0.9975,0.2124,0.1997,0.9925,0.2116,0.1997,0.9874,0.2116,0.2,0.9922,0.2131,0.2003,0.9986,0.2056,0.1969,0.9961,0.2052,0.1969,0.9962,0.2045,0.1966,0.9936,0.2048,0.1969,0.9937,0.2041,0.1966,0.9938,0.2033,0.1963,0.9885,0.2041,0.1969,0.9888,0.2026,0.1963,0.989,0.201,0.1956,0.979,0.1995,0.1957,0.9795,0.1965,0.1944,0.997,0.1992,0.1944,0.9945,0.1988,0.1944,0.9946,0.1981,0.1941,0.9971,0.1985,0.1941,0.9948,0.1973,0.1938,0.9895,0.198,0.1944,0.9897,0.1965,0.1938,0.99,0.195,0.1931,0.9799,0.1935,0.1932,0.9804,0.1904,0.1919,0.9963,0.2037,0.1963,0.994,0.2018,0.1956,0.9964,0.203,0.196,0.9966,0.2022,0.1956,0.9939,0.2026,0.196,0.9967,0.2015,0.1953,0.9943,0.2003,0.195,0.9968,0.2007,0.195,0.9969,0.2,0.1947,0.9944,0.1996,0.1947,0.9893,0.1995,0.195,0.9942,0.2011,0.1953,1.0172,0.2178,0.2006,1.0073,0.2155,0.2003,1.0049,0.2143,0.2,1.0074,0.2147,0.2,1.005,0.2136,0.1997,1.0075,0.214,0.1997,1.0124,0.2155,0.2,1.0175,0.2163,0.2,1.01,0.2144,0.1997,1.0126,0.2148,0.1997,1.0102,0.2136,0.1994,1.0127,0.214,0.1994,1.0122,0.217,0.2006,1.0099,0.2151,0.2,0.9977,0.2109,0.1991,0.9954,0.2097,0.1988,0.9979,0.2101,0.1988,0.9931,0.2078,0.1981,0.9955,0.209,0.1985,0.9956,0.2082,0.1981,0.998,0.2094,0.1985,0.993,0.2086,0.1985,0.9957,0.2075,0.1978,0.9933,0.2063,0.1975,0.9958,0.2067,0.1975,0.9982,0.2079,0.1978,0.996,0.206,0.1972,0.9985,0.2064,0.1972,0.9934,0.2056,0.1972,0.9983,0.2071,0.1975,0.9883,0.2056,0.1975,0.9932,0.2071,0.1978,0.9981,0.2086,0.1981,1.0153,0.2137,0.1991,1.0152,0.2144,0.1994,1.0249,0.1859,0.1872,1.0224,0.1855,0.1872,1.0225,0.1847,0.1869,0.998,0.1932,0.1919,0.9955,0.1928,0.1919,0.9956,0.1921,0.1916,0.9981,0.1925,0.1916,0.9957,0.1913,0.1913,0.9905,0.192,0.1919,0.9907,0.1905,0.1913,0.9909,0.189,0.1906,0.9809,0.1874,0.1907,0.9814,0.1844,0.1894,0.9991,0.1864,0.1891,0.9966,0.1861,0.1891,0.9967,0.1853,0.1888,0.9964,0.1868,0.1894,0.9914,0.186,0.1894,0.9917,0.1845,0.1888,0.9919,0.183,0.1881,0.9819,0.1814,0.1882,0.9823,0.1784,0.1869,0.996,0.1898,0.1906,0.9958,0.1906,0.191,0.9982,0.1917,0.1913,0.9983,0.191,0.191,0.9962,0.1883,0.19,0.9912,0.1875,0.19,0.9961,0.1891,0.1903,0.9985,0.1902,0.1906,0.9986,0.1895,0.1903,0.9842,0.1664,0.1819,0.9992,0.1857,0.1888,0.9969,0.1838,0.1881,1.0017,0.1861,0.1888,0.9993,0.1849,0.1885,1.0018,0.1853,0.1884,0.9994,0.1842,0.1881,1.0019,0.1846,0.1881,0.9968,0.1846,0.1885,0.9924,0.18,0.1869,1.0024,0.1816,0.1869,1.012,0.1862,0.1881,1.0096,0.185,0.1878,1.0121,0.1854,0.1878,1.0072,0.1839,0.1875,1.0097,0.1843,0.1875,1.0122,0.1847,0.1875,1.0074,0.1824,0.1869,1.0124,0.1832,0.1869,1.0196,0.1866,0.1878,1.0172,0.1855,0.1875,1.0197,0.1858,0.1875,1.0175,0.1839,0.1869,1.0222,0.1862,0.1875,1.0198,0.1851,0.1872,1.02,0.1843,0.1869,1.0173,0.1847,0.1872,1.0146,0.1858,0.1878,1.0145,0.1866,0.1881,1.0147,0.1851,0.1875,1.0171,0.1862,0.1878,1.0042,0.1865,0.1888,1.0043,0.1857,0.1884,1.0022,0.1831,0.1875,1.0069,0.1854,0.1881,1.0071,0.1846,0.1878,1.0095,0.1858,0.1881,1.0044,0.185,0.1881,1.0068,0.1861,0.1884,1.0093,0.1865,0.1884,1.0578,0.2211,0.1993,1.038,0.2165,0.1987,1.0331,0.2149,0.1984,1.0307,0.2138,0.1981,1.0332,0.2142,0.1981,1.0382,0.215,0.1981,1.0359,0.2138,0.1978,1.0384,0.2142,0.1978,1.0333,0.2134,0.1978,1.0357,0.2146,0.1981,1.0483,0.2165,0.1981,1.0583,0.2181,0.1981,1.0435,0.2142,0.1975,1.0485,0.215,0.1975,1.0461,0.2139,0.1972,1.0486,0.2143,0.1972,1.0436,0.2135,0.1972,1.046,0.2146,0.1975,1.0535,0.2158,0.1975,1.0585,0.2166,0.1975,1.0511,0.2147,0.1972,1.0537,0.2151,0.1972,1.0488,0.2135,0.1969,1.0513,0.2139,0.1969,1.0538,0.2143,0.1969,1.0533,0.2173,0.1981,1.051,0.2154,0.1975,1.0478,0.2195,0.1994,1.0407,0.2153,0.1981,1.0385,0.2134,0.1975,1.0409,0.2146,0.1978,1.0433,0.2157,0.1981,1.041,0.2138,0.1975,1.0434,0.215,0.1978,0.9973,0.1977,0.1938,0.995,0.1958,0.1931,0.9974,0.197,0.1935,0.9975,0.1962,0.1931,0.9949,0.1966,0.1935,0.9976,0.1955,0.1928,0.9952,0.1943,0.1925,0.9977,0.1947,0.1925,0.9954,0.1936,0.1922,0.9979,0.194,0.1922,0.9902,0.1935,0.1925,0.9951,0.1951,0.1928,1.0564,0.214,0.1965,1.0539,0.2136,0.1965,1.0563,0.2147,0.1969,1.0645,0.179,0.1819,1.0684,0.155,0.1718,0.9881,0.1424,0.1719,1.1391,0.2277,0.1968,1.0999,0.2154,0.1943,1.0803,0.2092,0.1931,1.0705,0.2062,0.1925,1.0656,0.2046,0.1922,1.0632,0.2035,0.1918,1.0657,0.2039,0.1918,1.0707,0.2047,0.1918,1.0808,0.2062,0.1918,1.1008,0.2094,0.1918,1.141,0.2157,0.1918,1.025,0.1851,0.1869,1.0274,0.1863,0.1872,1.0275,0.1855,0.1869,1.0244,0.1727,0.1819,1.0531,0.1865,0.1856,1.0507,0.1853,0.1853,1.0532,0.1857,0.1853,1.0483,0.1842,0.185,1.0508,0.1846,0.185,1.0533,0.185,0.185,1.0435,0.1819,0.1844,1.0485,0.1827,0.1844,1.0535,0.1835,0.1844,1.0583,0.1858,0.185,1.0586,0.1842,0.1844,1.0633,0.1865,0.185,1.0609,0.1854,0.1847,1.0634,0.1858,0.1847,1.0611,0.1846,0.1844,1.0636,0.185,0.1844,1.0584,0.185,0.1847,1.0608,0.1861,0.185,1.0557,0.1861,0.1853,1.0558,0.1854,0.185,1.0582,0.1865,0.1853,1.0445,0.1759,0.1819,1.0227,0.1832,0.1863,1.023,0.1817,0.1856,1.0277,0.184,0.1862,1.0276,0.1848,0.1866,1.03,0.1859,0.1869,1.0301,0.1852,0.1866,1.0325,0.1863,0.1869,1.0234,0.1787,0.1844,1.033,0.1833,0.1856,1.0326,0.1856,0.1866,1.0327,0.1848,0.1862,1.0351,0.186,0.1866,1.0378,0.1856,0.1862,1.0353,0.1852,0.1862,1.0376,0.1864,0.1866,1.028,0.1825,0.1856,1.0302,0.1844,0.1862,1.0429,0.1856,0.1859,1.043,0.1849,0.1856,1.0454,0.186,0.1859,1.0433,0.1834,0.185,1.048,0.1857,0.1856,1.0482,0.1849,0.1853,1.0505,0.1861,0.1856,1.0455,0.1853,0.1856,1.0479,0.1864,0.1859,1.0335,0.1803,0.1844,1.038,0.1841,0.1856,1.0405,0.1845,0.1856,1.0404,0.1852,0.1859,1.0428,0.1864,0.1862,1.0379,0.1848,0.1859,1.0403,0.186,0.1862,1.0633,0.2027,0.1915,1.0634,0.202,0.1912,1.0636,0.2012,0.1909,1.066,0.2024,0.1912,1.0658,0.2031,0.1915,1.0637,0.2005,0.1906,1.0638,0.1997,0.1903,1.0662,0.2009,0.1906,1.0639,0.199,0.19,1.064,0.1982,0.1897,1.0664,0.1994,0.19,1.0615,0.1978,0.1897,1.0712,0.2016,0.1906,1.0614,0.1986,0.19,1.0663,0.2001,0.1903,1.0661,0.2016,0.1909,1.071,0.2032,0.1912,1.0642,0.1975,0.1893,1.0643,0.1967,0.189,1.0667,0.1979,0.1893,1.0618,0.1963,0.189,1.0644,0.196,0.1887,1.0645,0.1952,0.1884,1.0669,0.1963,0.1887,1.062,0.1948,0.1884,1.0717,0.1986,0.1893,1.0619,0.1956,0.1887,1.0668,0.1971,0.189,1.0621,0.1941,0.1881,1.0623,0.1933,0.1878,1.0646,0.1945,0.1881,1.0624,0.1926,0.1875,1.0648,0.1937,0.1878,1.0672,0.1948,0.1881,1.0625,0.1918,0.1872,1.0649,0.1929,0.1875,1.0626,0.191,0.1869,1.065,0.1922,0.1872,1.0674,0.1933,0.1875,1.0722,0.1956,0.1881,1.0673,0.1941,0.1878,1.0817,0.2002,0.1893,1.067,0.1956,0.1884,1.0719,0.1971,0.1887,1.0617,0.1971,0.1894,1.0666,0.1986,0.1897,1.0715,0.2001,0.19,1.0812,0.2032,0.1906,1.0627,0.1903,0.1865,1.0651,0.1914,0.1868,1.0629,0.1895,0.1862,1.0652,0.1907,0.1865,1.0676,0.1918,0.1868,1.063,0.1888,0.1859,1.0654,0.1899,0.1862,1.0631,0.188,0.1856,1.0655,0.1892,0.1859,1.0679,0.1903,0.1862,1.0726,0.1926,0.1868,1.0677,0.1911,0.1865,1.0731,0.1896,0.1856,1.0827,0.1942,0.1868,1.0836,0.1882,0.1843,1.1028,0.1974,0.1868,1.0675,0.1926,0.1872,1.0724,0.1941,0.1875,1.0822,0.1972,0.1881,1.1018,0.2034,0.1893,1.3176,0.219,0.1818,1.1648,0.1456,0.1619,1.1548,0.1687,0.1718,1.0783,0.132,0.1619,0.9757,0.2144,0.2017,0.991,0.1182,0.1617,0.6619,0.4251,0.1617,0.7281,0.4453,0.2017,0.9904,0.1175,-0.16,0.6613,0.4244,-0.16,0.6613,0.4244,0.16,0.9904,0.1175,0.16,0.6169,0.5688,-0.16,0.6169,0.5688,0.16,0.6607,0.4253,0.16,0.6607,0.4253,-0.16,1.2977,0.265,-0.2017,1.3086,0.2632,-0.2003,1.3195,0.2562,-0.1967,1.3255,0.2467,-0.1925,1.3376,0.173,-0.1619,0.9919,0.1183,-0.1619,0.9766,0.2145,-0.2019,0.9881,0.1424,-0.1719,1.0684,0.155,-0.1718,0.9842,0.1664,-0.1819,1.0645,0.179,-0.1819,1.1448,0.1917,-0.1818,0.9823,0.1784,-0.1869,1.0225,0.1847,-0.1869,0.9819,0.1814,-0.1882,0.9919,0.183,-0.1881,0.9814,0.1844,-0.1894,0.9914,0.186,-0.1894,0.9917,0.1845,-0.1888,0.9967,0.1853,-0.1888,0.9964,0.1868,-0.1894,0.9966,0.1861,-0.1891,0.9991,0.1864,-0.1891,0.9809,0.1874,-0.1907,0.9909,0.189,-0.1906,0.9804,0.1904,-0.1919,0.9905,0.192,-0.1919,0.9907,0.1905,-0.1913,0.9957,0.1913,-0.1913,0.9955,0.1928,-0.1919,0.9956,0.1921,-0.1916,0.9981,0.1925,-0.1916,0.998,0.1932,-0.1919,0.996,0.1898,-0.1906,0.9982,0.1917,-0.1913,0.9958,0.1906,-0.191,0.9983,0.191,-0.191,0.9962,0.1883,-0.19,0.9912,0.1875,-0.19,0.9985,0.1902,-0.1906,0.9961,0.1891,-0.1903,0.9986,0.1895,-0.1903,1.0224,0.1855,-0.1872,1.0249,0.1859,-0.1872,0.9924,0.18,-0.1869,0.9969,0.1838,-0.1881,0.9992,0.1857,-0.1888,0.9993,0.1849,-0.1885,0.9994,0.1842,-0.1881,1.0017,0.1861,-0.1888,1.0018,0.1853,-0.1884,1.0019,0.1846,-0.1881,0.9968,0.1846,-0.1885,1.0024,0.1816,-0.1869,1.0072,0.1839,-0.1875,1.0074,0.1824,-0.1869,1.0096,0.185,-0.1878,1.0097,0.1843,-0.1875,1.012,0.1862,-0.1881,1.0121,0.1854,-0.1878,1.0122,0.1847,-0.1875,1.0124,0.1832,-0.1869,1.0172,0.1855,-0.1875,1.0175,0.1839,-0.1869,1.0196,0.1866,-0.1878,1.0197,0.1858,-0.1875,1.0198,0.1851,-0.1872,1.02,0.1843,-0.1869,1.0222,0.1862,-0.1875,1.0173,0.1847,-0.1872,1.0146,0.1858,-0.1878,1.0145,0.1866,-0.1881,1.0171,0.1862,-0.1878,1.0147,0.1851,-0.1875,1.0042,0.1865,-0.1888,1.0043,0.1857,-0.1884,1.0069,0.1854,-0.1881,1.0022,0.1831,-0.1875,1.0095,0.1858,-0.1881,1.0071,0.1846,-0.1878,1.0093,0.1865,-0.1884,1.0068,0.1861,-0.1884,1.0044,0.185,-0.1881,0.9799,0.1935,-0.1932,0.99,0.195,-0.1931,0.9795,0.1965,-0.1944,0.9895,0.198,-0.1944,0.9897,0.1965,-0.1938,0.9948,0.1973,-0.1938,0.9945,0.1988,-0.1944,0.9946,0.1981,-0.1941,0.9971,0.1985,-0.1941,0.997,0.1992,-0.1944,0.979,0.1995,-0.1957,0.989,0.201,-0.1956,0.9785,0.2025,-0.1969,0.9885,0.2041,-0.1969,0.9888,0.2026,-0.1963,0.9938,0.2033,-0.1963,0.9936,0.2048,-0.1969,0.9937,0.2041,-0.1966,0.9962,0.2045,-0.1966,0.9961,0.2052,-0.1969,0.9986,0.2056,-0.1969,0.994,0.2018,-0.1956,0.9963,0.2037,-0.1963,0.9964,0.203,-0.196,0.9966,0.2022,-0.1956,0.9939,0.2026,-0.196,0.9943,0.2003,-0.195,0.9967,0.2015,-0.1953,0.9968,0.2007,-0.195,0.9969,0.2,-0.1947,0.9944,0.1996,-0.1947,0.9893,0.1995,-0.195,0.9942,0.2011,-0.1953,0.978,0.2055,-0.1982,0.9881,0.2071,-0.1981,0.9776,0.2085,-0.1994,0.9876,0.2101,-0.1994,0.9878,0.2086,-0.1988,0.9928,0.2094,-0.1988,0.9926,0.2109,-0.1994,0.9927,0.2101,-0.1991,0.9952,0.2105,-0.1991,0.9951,0.2112,-0.1994,0.9976,0.2116,-0.1994,0.9967,0.2177,-0.2019,0.9973,0.2139,-0.2003,0.9971,0.2146,-0.2006,0.9997,0.215,-0.2006,0.9998,0.2143,-0.2003,1.0022,0.2154,-0.2006,1.0024,0.2139,-0.2,1.0023,0.2147,-0.2003,1.0048,0.2151,-0.2003,1.0047,0.2158,-0.2006,1.0072,0.2162,-0.2006,0.9999,0.2135,-0.2,1.0067,0.2192,-0.2019,1.0167,0.2208,-0.2019,0.9871,0.2131,-0.2006,0.9919,0.2154,-0.2013,0.9921,0.2139,-0.2006,0.9969,0.2162,-0.2013,0.9945,0.215,-0.201,0.9946,0.2143,-0.2006,0.997,0.2154,-0.201,0.9924,0.2124,-0.2,0.9948,0.2135,-0.2003,0.9949,0.2128,-0.2,0.9974,0.2131,-0.2,0.995,0.212,-0.1997,0.9975,0.2124,-0.1997,0.9925,0.2116,-0.1997,0.9874,0.2116,-0.2,0.9922,0.2131,-0.2003,1.0178,0.214,-0.1991,1.0177,0.2148,-0.1994,1.0202,0.2152,-0.1994,1.0203,0.2144,-0.1991,1.0227,0.2156,-0.1994,1.023,0.2141,-0.1987,1.0277,0.2164,-0.1994,1.0228,0.2148,-0.1991,1.0204,0.2137,-0.1987,1.0282,0.2134,-0.1981,1.0281,0.2141,-0.1984,1.0306,0.2145,-0.1984,1.028,0.2149,-0.1987,1.0305,0.2153,-0.1987,1.033,0.2157,-0.1987,1.0327,0.2172,-0.1994,1.0378,0.218,-0.1994,1.0256,0.2137,-0.1984,1.0255,0.2145,-0.1987,1.0368,0.224,-0.2019,1.0569,0.2271,-0.2018,0.9931,0.2078,-0.1981,0.9954,0.2097,-0.1988,0.9977,0.2109,-0.1991,0.9979,0.2101,-0.1988,0.9955,0.209,-0.1985,0.9956,0.2082,-0.1981,0.998,0.2094,-0.1985,0.993,0.2086,-0.1985,0.9933,0.2063,-0.1975,0.9957,0.2075,-0.1978,0.9958,0.2067,-0.1975,0.9982,0.2079,-0.1978,0.996,0.206,-0.1972,0.9985,0.2064,-0.1972,0.9934,0.2056,-0.1972,0.9983,0.2071,-0.1975,0.9883,0.2056,-0.1975,0.9932,0.2071,-0.1978,0.9981,0.2086,-0.1981,1.0049,0.2143,-0.2,1.0073,0.2155,-0.2003,1.0074,0.2147,-0.2,1.005,0.2136,-0.1997,1.0075,0.214,-0.1997,1.0172,0.2178,-0.2006,1.01,0.2144,-0.1997,1.0124,0.2155,-0.2,1.0126,0.2148,-0.1997,1.0102,0.2136,-0.1994,1.0127,0.214,-0.1994,1.0175,0.2163,-0.2,1.0122,0.217,-0.2006,1.0099,0.2151,-0.2,1.0153,0.2137,-0.1991,1.0152,0.2144,-0.1994,1.0631,0.2042,-0.1922,1.063,0.205,-0.1925,1.0655,0.2054,-0.1925,1.0629,0.2057,-0.1928,1.0627,0.2065,-0.1931,1.0652,0.2069,-0.1931,1.0703,0.2077,-0.1931,1.0654,0.2061,-0.1928,1.0626,0.2072,-0.1934,1.0625,0.208,-0.1937,1.065,0.2084,-0.1937,1.0624,0.2087,-0.194,1.0623,0.2095,-0.1943,1.0648,0.2099,-0.1943,1.0698,0.2107,-0.1943,1.0649,0.2091,-0.194,1.0798,0.2122,-0.1943,1.0651,0.2076,-0.1934,1.07,0.2092,-0.1937,1.0645,0.2114,-0.195,1.0643,0.2129,-0.1956,1.0693,0.2137,-0.1956,1.0619,0.2117,-0.1953,1.0644,0.2121,-0.1953,1.062,0.211,-0.195,1.059,0.2136,-0.1962,1.0589,0.2143,-0.1965,1.0614,0.2147,-0.1965,1.0588,0.2151,-0.1968,1.0613,0.2155,-0.1968,1.0638,0.2159,-0.1968,1.064,0.2144,-0.1962,1.0688,0.2167,-0.1968,1.0615,0.214,-0.1962,1.0639,0.2151,-0.1965,1.0789,0.2183,-0.1968,1.0617,0.2132,-0.1959,1.0642,0.2136,-0.1959,1.0618,0.2125,-0.1956,1.0691,0.2152,-0.1962,1.0989,0.2214,-0.1968,1.0621,0.2102,-0.1947,1.0646,0.2106,-0.1947,1.0695,0.2122,-0.195,1.0793,0.2152,-0.1956,1.097,0.2334,-0.2018,1.1372,0.2398,-0.2018,0.995,0.1958,-0.1931,0.9973,0.1977,-0.1938,0.9974,0.197,-0.1935,0.9975,0.1962,-0.1931,0.9949,0.1966,-0.1935,0.9952,0.1943,-0.1925,0.9976,0.1955,-0.1928,0.9977,0.1947,-0.1925,0.9954,0.1936,-0.1922,0.9979,0.194,-0.1922,0.9902,0.1935,-0.1925,0.9951,0.1951,-0.1928,1.0331,0.2149,-0.1984,1.0307,0.2138,-0.1981,1.0332,0.2142,-0.1981,1.038,0.2165,-0.1987,1.0382,0.215,-0.1981,1.0359,0.2138,-0.1978,1.0384,0.2142,-0.1978,1.0357,0.2146,-0.1981,1.0333,0.2134,-0.1978,1.0578,0.2211,-0.1993,1.0435,0.2142,-0.1975,1.0483,0.2165,-0.1981,1.0485,0.215,-0.1975,1.0461,0.2139,-0.1972,1.0486,0.2143,-0.1972,1.046,0.2146,-0.1975,1.0436,0.2135,-0.1972,1.0583,0.2181,-0.1981,1.0488,0.2135,-0.1969,1.0511,0.2147,-0.1972,1.0513,0.2139,-0.1969,1.0535,0.2158,-0.1975,1.0537,0.2151,-0.1972,1.0538,0.2143,-0.1969,1.0585,0.2166,-0.1975,1.0533,0.2173,-0.1981,1.051,0.2154,-0.1975,1.0478,0.2195,-0.1994,1.0407,0.2153,-0.1981,1.0433,0.2157,-0.1981,1.0409,0.2146,-0.1978,1.0385,0.2134,-0.1975,1.0434,0.215,-0.1978,1.041,0.2138,-0.1975,1.0564,0.214,-0.1965,1.0563,0.2147,-0.1969,1.0539,0.2136,-0.1965,1.0244,0.1727,-0.1819,1.025,0.1851,-0.1869,1.0274,0.1863,-0.1872,1.0275,0.1855,-0.1869,1.0435,0.1819,-0.1844,1.0445,0.1759,-0.1819,1.0483,0.1842,-0.185,1.0485,0.1827,-0.1844,1.0507,0.1853,-0.1853,1.0508,0.1846,-0.185,1.0531,0.1865,-0.1856,1.0532,0.1857,-0.1853,1.0533,0.185,-0.185,1.0535,0.1835,-0.1844,1.0583,0.1858,-0.185,1.0586,0.1842,-0.1844,1.0609,0.1854,-0.1847,1.0611,0.1846,-0.1844,1.0633,0.1865,-0.185,1.0634,0.1858,-0.1847,1.0636,0.185,-0.1844,1.0608,0.1861,-0.185,1.0584,0.185,-0.1847,1.0557,0.1861,-0.1853,1.0582,0.1865,-0.1853,1.0558,0.1854,-0.185,1.0227,0.1832,-0.1863,1.03,0.1859,-0.1869,1.0276,0.1848,-0.1866,1.0325,0.1863,-0.1869,1.0301,0.1852,-0.1866,1.0277,0.184,-0.1862,1.023,0.1817,-0.1856,1.0326,0.1856,-0.1866,1.0351,0.186,-0.1866,1.0327,0.1848,-0.1862,1.0378,0.1856,-0.1862,1.033,0.1833,-0.1856,1.0376,0.1864,-0.1866,1.0353,0.1852,-0.1862,1.0234,0.1787,-0.1844,1.0302,0.1844,-0.1862,1.028,0.1825,-0.1856,1.0429,0.1856,-0.1859,1.0454,0.186,-0.1859,1.043,0.1849,-0.1856,1.048,0.1857,-0.1856,1.0433,0.1834,-0.185,1.0505,0.1861,-0.1856,1.0482,0.1849,-0.1853,1.0479,0.1864,-0.1859,1.0455,0.1853,-0.1856,1.0428,0.1864,-0.1862,1.0404,0.1852,-0.1859,1.0405,0.1845,-0.1856,1.038,0.1841,-0.1856,1.0403,0.186,-0.1862,1.0379,0.1848,-0.1859,1.0335,0.1803,-0.1844,1.0656,0.2046,-0.1922,1.0632,0.2035,-0.1918,1.0657,0.2039,-0.1918,1.0705,0.2062,-0.1925,1.0707,0.2047,-0.1918,1.0803,0.2092,-0.1931,1.0808,0.2062,-0.1918,1.0999,0.2154,-0.1943,1.1008,0.2094,-0.1918,1.1391,0.2277,-0.1968,1.141,0.2157,-0.1918,1.0633,0.2027,-0.1915,1.066,0.2024,-0.1912,1.0634,0.202,-0.1912,1.0636,0.2012,-0.1909,1.0658,0.2031,-0.1915,1.0712,0.2016,-0.1906,1.0637,0.2005,-0.1906,1.0662,0.2009,-0.1906,1.0638,0.1997,-0.1903,1.0664,0.1994,-0.19,1.0639,0.199,-0.19,1.064,0.1982,-0.1897,1.0615,0.1978,-0.1897,1.0663,0.2001,-0.1903,1.0614,0.1986,-0.19,1.071,0.2032,-0.1912,1.0661,0.2016,-0.1909,1.0817,0.2002,-0.1893,1.0642,0.1975,-0.1893,1.0667,0.1979,-0.1893,1.0643,0.1967,-0.189,1.0618,0.1963,-0.189,1.0717,0.1986,-0.1893,1.0669,0.1963,-0.1887,1.0644,0.196,-0.1887,1.0645,0.1952,-0.1884,1.062,0.1948,-0.1884,1.0668,0.1971,-0.189,1.0619,0.1956,-0.1887,1.0722,0.1956,-0.1881,1.0621,0.1941,-0.1881,1.0646,0.1945,-0.1881,1.0623,0.1933,-0.1878,1.0672,0.1948,-0.1881,1.0648,0.1937,-0.1878,1.0624,0.1926,-0.1875,1.0674,0.1933,-0.1875,1.0649,0.1929,-0.1875,1.0625,0.1918,-0.1872,1.065,0.1922,-0.1872,1.0626,0.191,-0.1869,1.0673,0.1941,-0.1878,1.0719,0.1971,-0.1887,1.067,0.1956,-0.1884,1.0812,0.2032,-0.1906,1.0715,0.2001,-0.19,1.0666,0.1986,-0.1897,1.0617,0.1971,-0.1894,1.1028,0.1974,-0.1868,1.0651,0.1914,-0.1868,1.0627,0.1903,-0.1865,1.0676,0.1918,-0.1868,1.0652,0.1907,-0.1865,1.0629,0.1895,-0.1862,1.0726,0.1926,-0.1868,1.0679,0.1903,-0.1862,1.0654,0.1899,-0.1862,1.063,0.1888,-0.1859,1.0655,0.1892,-0.1859,1.0631,0.188,-0.1856,1.0677,0.1911,-0.1865,1.0827,0.1942,-0.1868,1.0731,0.1896,-0.1856,1.0836,0.1882,-0.1843,1.1018,0.2034,-0.1893,1.0822,0.1972,-0.1881,1.0724,0.1941,-0.1875,1.0675,0.1926,-0.1872,1.0783,0.132,-0.1619,1.1548,0.1687,-0.1718,1.1648,0.1456,-0.1619,1.3176,0.219,-0.1818,0.991,0.1182,-0.1617,0.9757,0.2144,-0.2017,0.6619,0.4251,-0.1617,0.7281,0.4453,-0.2017,0.6617,0.4256,-0.1617,0.6178,0.5691,-0.1617,0.6567,0.5804,-0.1851,0.6665,0.5798,-0.1904,0.6785,0.5749,-0.1962,0.6902,0.5632,-0.2007,0.6958,0.5511,-0.2017,0.7279,0.4459,-0.2017,1.3378,0.1718,0.16,1.3378,0.1718,-0.16,1.1896,0.1483,-0.06,0.9921,0.117,-0.16,1.2489,0.1577,-0.06,1.1896,0.1483,0.06,0.9921,0.117,0.16,1.2489,0.1577,0.06];
const SEAT_F = [0,1,2,3,4,0,5,6,3,5,3,0,7,0,2,7,5,0,8,9,10,9,11,12,11,13,14,12,14,15,11,14,12,10,16,17,16,18,19,18,20,21,20,22,23,22,24,25,25,26,23,21,27,28,20,23,29,29,27,21,23,27,29,19,30,31,30,32,33,32,34,35,33,35,36,32,35,33,31,37,38,37,39,40,40,41,42,39,41,40,38,42,43,37,42,38,30,33,44,33,36,45,44,45,46,33,45,44,47,39,37,46,37,31,36,47,45,47,37,48,45,48,46,47,48,45,18,21,49,21,28,50,50,34,30,28,34,50,49,30,19,21,30,49,17,43,51,16,43,17,52,15,53,54,55,56,57,58,59,56,59,60,57,59,56,58,53,61,60,61,62,58,61,60,63,64,65,66,65,67,63,65,66,64,68,69,67,69,70,64,69,67,68,62,71,70,71,72,68,71,70,56,60,73,56,74,75,74,73,76,60,62,68,77,68,64,78,64,63,77,79,80,79,64,78,60,81,73,81,68,77,73,82,83,82,77,84,81,77,73,52,85,86,85,87,88,85,88,86,87,89,90,89,91,92,90,92,93,89,92,90,87,90,88,90,94,88,91,95,96,95,97,98,96,99,100,99,98,101,99,101,100,95,98,96,91,102,92,102,96,103,92,103,93,102,103,92,96,104,103,97,105,106,105,53,58,106,107,108,107,109,110,107,110,108,109,58,57,109,111,110,111,57,112,111,112,110,105,58,106,97,113,98,113,114,115,114,106,116,115,116,117,114,116,115,98,118,101,118,117,119,118,119,101,113,115,120,115,117,118,120,118,98,115,118,120,106,108,121,106,121,116,51,122,123,122,124,125,125,126,127,126,128,129,127,130,131,126,130,127,124,132,133,133,134,135,132,134,133,136,128,126,135,126,125,136,126,137,134,137,135,136,137,134,123,131,138,122,131,123,139,140,141,142,141,143,139,141,142,140,144,145,143,145,146,140,145,143,144,72,147,146,147,148,144,147,146,149,150,151,150,152,153,151,153,154,150,153,151,152,155,156,154,156,157,152,156,154,155,148,158,157,158,159,155,158,157,142,143,160,143,146,161,162,161,163,143,164,160,164,161,162,164,162,160,146,148,155,165,166,167,165,167,168,166,155,152,169,152,150,169,150,170,166,171,167,171,152,169,167,169,172,171,169,167,146,173,161,173,155,166,161,174,163,174,166,165,174,165,163,173,166,161,138,175,176,175,177,178,177,179,180,178,181,182,181,183,184,182,184,185,181,184,182,177,180,186,180,183,181,186,181,178,180,181,186,176,185,187,175,185,176,188,189,190,189,191,192,190,192,193,189,192,190,191,194,195,193,195,196,191,195,193,194,159,197,196,197,198,194,197,196,187,198,199,188,190,200,190,193,201,200,201,183,190,201,200,193,196,202,183,202,185,193,202,183,196,198,203,185,203,187,196,203,185,130,204,205,205,206,131,204,206,205,151,154,207,151,207,208,154,157,209,210,209,211,212,211,213,210,211,212,154,214,207,214,209,210,207,210,215,214,210,207,157,159,194,213,216,217,216,218,219,217,219,220,216,219,217,218,194,191,220,221,222,221,191,189,222,189,188,221,189,222,218,223,219,223,191,221,219,221,220,223,221,219,157,224,209,224,194,218,209,225,211,225,218,216,211,216,213,225,216,211,224,218,209,131,226,227,226,228,229,228,230,231,229,231,232,228,231,229,227,232,233,226,232,227,230,234,235,235,236,237,234,236,235,238,179,177,237,177,175,238,177,239,236,239,237,238,239,236,233,175,138,230,235,231,235,237,240,231,240,232,235,240,231,237,175,241,232,241,233,237,241,232,242,228,226,243,226,244,206,244,131,243,244,206,242,226,243,42,245,246,246,247,43,245,247,246,66,67,248,67,70,249,250,249,251,67,252,248,252,249,250,252,250,248,70,72,144,253,254,255,254,144,140,256,140,139,254,257,255,257,140,256,257,256,255,70,258,249,258,144,254,249,259,251,259,254,253,259,253,251,258,254,249,43,260,261,260,262,263,263,264,265,262,264,263,266,267,268,265,268,269,270,266,264,266,268,271,264,271,265,266,271,264,261,269,272,260,269,261,273,274,275,275,276,277,274,276,275,277,124,122,278,279,280,281,280,282,276,282,277,281,282,276,278,280,281,272,122,51,283,273,284,267,284,268,273,277,285,268,285,269,273,285,268,277,122,286,269,286,272,277,286,269,287,260,288,289,288,290,291,292,247,292,290,293,247,293,43,292,293,247,289,290,292,9,12,294,12,295,296,295,297,298,296,299,300,299,301,302,299,302,300,301,303,304,303,305,306,304,306,307,303,306,304,301,304,302,305,308,309,308,298,310,309,311,312,311,310,313,311,313,312,308,310,309,305,314,306,314,309,315,306,315,307,314,315,306,295,298,296,297,15,52,316,52,317,297,318,298,318,319,320,319,321,322,321,323,324,323,52,316,324,316,325,323,316,324,322,326,327,326,328,327,321,324,329,324,325,326,329,326,322,324,326,329,320,330,331,330,332,333,331,333,334,330,333,331,319,322,335,322,327,336,336,337,332,327,337,336,335,332,320,322,332,335,298,338,310,338,339,340,339,341,342,340,342,343,339,342,340,310,344,313,338,340,345,340,343,344,345,344,310,340,344,345,318,320,346,320,331,347,331,334,348,347,348,349,331,348,347,349,350,351,351,352,341,350,352,351,348,350,349,346,341,298,320,341,346,294,353,354,353,355,356,355,357,358,357,359,360,359,361,362,362,363,22,360,22,20,359,22,360,358,20,18,357,20,358,356,18,16,355,18,356,354,16,10,353,16,354,12,364,365,364,366,367,366,368,369,368,296,370,369,370,371,368,370,369,367,371,372,366,369,373,369,371,374,373,374,367,369,374,373,365,372,375,364,367,376,367,372,377,376,377,365,367,377,376,378,379,380,300,379,378,381,382,383,384,382,381,380,383,385,386,381,379,381,383,387,379,387,380,381,387,379,388,389,390,391,389,388,392,393,394,390,394,395,396,392,389,392,394,397,389,397,390,392,397,389,385,395,398,399,388,382,388,390,400,382,400,383,388,400,382,390,395,401,383,401,385,390,401,383,375,398,402,296,378,370,378,380,403,370,403,371,378,403,370,380,385,404,371,404,372,380,404,371,385,398,405,372,405,375,385,405,372,406,407,408,409,410,411,408,411,412,409,411,413,407,413,408,409,413,407,414,415,416,417,418,419,416,419,420,417,419,421,415,421,416,417,421,415,412,420,422,414,416,423,410,423,411,414,423,410,416,420,424,411,424,412,416,424,411,425,426,427,428,429,430,427,430,431,428,430,432,426,432,427,428,432,426,433,359,357,434,359,435,436,435,433,431,357,355,437,433,438,429,438,430,437,438,429,433,357,439,430,439,431,433,439,430,422,355,353,425,427,440,418,440,419,425,440,418,427,431,441,419,441,420,427,441,419,431,355,442,420,442,422,431,442,420,402,353,294,406,408,443,393,443,394,406,443,393,408,412,444,394,444,395,408,444,394,412,422,445,395,445,398,412,445,395,422,353,446,398,446,402,422,446,398,447,8,448,449,8,447,450,449,451,450,8,449,452,453,454,453,455,456,455,13,11,456,11,9,455,11,456,454,9,8,453,9,454,452,8,450,199,13,2,1,199,2,13,457,458,13,458,2,2,458,459,2,459,7,460,461,462,463,462,464,463,460,462,465,460,463,457,466,467,466,468,469,467,469,470,466,469,467,468,463,471,470,472,473,473,474,475,474,476,477,478,479,480,477,480,481,476,480,477,475,481,482,474,481,475,482,483,484,483,485,486,485,487,488,488,489,490,487,489,488,486,490,491,485,490,486,484,491,492,483,491,484,480,493,481,494,493,495,496,495,480,497,487,485,498,485,483,497,485,499,500,499,498,481,483,482,501,498,502,503,502,493,498,483,504,493,504,481,498,504,493,472,505,506,506,507,508,505,507,506,508,509,510,509,511,512,510,512,513,509,512,510,507,509,508,514,509,507,513,515,516,515,517,518,518,519,520,517,519,518,516,520,521,515,520,516,511,522,512,522,515,523,512,523,513,522,523,512,524,515,522,521,525,526,525,527,528,528,529,530,527,529,528,530,476,474,531,476,532,529,532,530,531,532,529,526,474,473,525,474,526,533,527,525,534,535,536,519,536,520,534,536,519,535,537,538,537,525,539,538,539,540,537,539,538,520,540,521,535,538,536,538,540,541,536,541,520,538,541,536,533,525,537,542,543,544,542,545,546,545,544,547,543,548,549,550,549,551,543,552,544,552,549,550,552,550,544,548,553,554,555,556,557,556,558,559,557,559,560,556,559,557,558,554,561,562,563,564,565,564,566,562,564,565,563,561,567,566,567,568,563,567,566,558,569,559,569,570,571,559,571,560,569,571,559,570,561,563,572,563,562,570,573,571,573,563,572,571,572,560,573,572,571,548,574,549,574,554,558,549,575,551,575,558,555,575,555,551,574,558,549,553,471,576,568,576,577,553,576,568,492,578,579,578,580,581,580,582,583,583,584,585,582,584,583,581,585,586,580,585,581,579,586,587,578,586,579,587,588,589,588,590,591,590,592,593,592,594,595,593,595,596,592,595,593,591,596,597,590,596,591,589,597,598,588,597,589,584,599,585,600,601,602,585,602,586,600,602,603,599,603,585,600,603,599,604,605,606,607,605,604,608,592,590,609,592,608,606,590,588,610,608,605,608,590,611,605,611,606,608,611,605,586,588,587,604,606,612,601,612,602,604,612,601,606,588,613,602,613,586,606,613,602,614,615,616,617,618,619,618,616,620,621,620,622,618,620,621,614,623,624,623,625,626,623,626,624,625,616,618,627,618,617,625,628,626,628,618,627,628,627,626,615,577,629,622,629,630,615,629,622,598,631,632,631,633,634,633,635,636,635,637,638,636,638,639,635,638,636,634,639,640,633,639,634,632,640,641,631,640,632,642,643,644,643,645,646,647,648,649,648,646,650,649,650,651,648,650,649,643,652,644,652,646,648,644,648,647,652,648,644,645,630,653,651,653,654,645,653,651,641,654,655,637,656,638,656,647,657,638,657,639,656,657,638,647,651,658,639,658,640,647,658,639,651,654,659,640,659,641,651,659,640,621,660,661,660,622,662,660,662,661,622,663,664,663,665,666,664,667,668,667,666,669,668,669,670,667,669,668,663,666,664,665,630,645,670,671,672,671,673,674,671,674,672,673,645,643,675,643,642,673,676,674,676,643,675,676,675,674,665,677,666,677,645,673,666,678,669,678,673,671,669,671,670,678,671,669,677,673,666,595,679,596,680,679,595,681,682,683,684,683,685,681,683,684,596,685,597,686,684,679,684,685,687,679,687,596,684,687,679,682,688,689,688,690,691,689,691,692,688,691,689,690,693,694,693,637,635,694,635,633,693,635,694,692,633,631,690,694,691,694,633,695,691,695,692,694,695,691,597,631,598,682,689,683,689,692,696,683,696,685,689,696,683,692,631,697,685,697,597,692,697,685,622,698,662,698,664,699,698,699,662,664,668,700,664,700,699,566,701,702,701,568,703,701,703,702,568,704,705,704,706,707,705,708,709,708,710,711,708,711,709,710,707,712,713,712,714,710,715,711,715,712,713,711,713,716,715,713,711,704,707,705,706,577,615,717,718,719,718,720,721,718,721,719,720,615,614,720,722,721,722,723,724,722,724,721,723,725,726,723,726,724,706,727,707,727,615,720,707,728,712,728,720,717,712,729,714,729,717,730,728,717,712,727,720,707,489,731,490,732,733,734,490,734,491,732,734,735,731,735,490,732,735,731,736,737,738,739,582,580,738,580,578,739,580,740,737,740,738,739,740,737,491,578,492,736,738,741,733,741,734,736,741,733,738,578,742,734,742,491,738,742,734,568,743,703,743,744,745,703,745,746,743,745,703,744,747,748,747,705,749,744,748,745,468,750,469,750,751,752,751,471,553,752,753,754,753,553,548,754,755,756,755,548,543,756,757,758,757,543,542,758,759,760,759,542,761,757,542,758,755,543,756,753,548,754,751,553,752,469,762,763,762,764,765,765,766,767,764,766,765,767,768,769,768,770,771,769,771,772,768,771,769,766,768,767,772,773,774,773,775,776,776,777,778,775,777,776,774,778,779,773,778,774,770,780,771,780,773,781,771,781,772,780,781,771,763,779,782,762,779,763,783,784,472,782,472,470,777,785,778,786,787,788,787,789,790,788,790,791,787,790,788,778,791,779,786,788,785,788,791,792,785,792,778,788,792,785,793,794,795,794,796,797,795,797,798,794,797,795,799,800,801,802,800,799,803,783,804,783,472,805,804,805,806,783,805,804,801,806,807,803,804,800,804,806,808,800,808,801,804,808,800,798,807,809,799,801,810,811,810,796,799,810,811,801,807,812,796,812,798,801,812,796,779,809,782,793,795,813,795,798,814,813,814,815,795,814,813,816,815,817,818,817,789,816,817,818,813,815,816,798,809,819,789,819,779,798,819,789,750,752,820,752,754,821,754,756,822,756,758,823,758,824,825,825,826,823,822,827,828,827,829,830,828,831,832,827,830,833,833,831,828,830,831,833,756,823,834,823,835,836,836,829,827,835,829,836,834,827,822,823,827,834,821,837,838,837,839,840,839,841,842,840,843,844,839,842,845,845,843,840,842,843,845,838,846,847,846,848,849,847,850,851,846,849,852,852,850,847,849,850,852,837,840,853,840,844,854,854,848,846,844,848,854,853,846,838,840,846,853,754,822,855,822,828,856,828,832,857,857,841,839,832,841,857,856,839,837,828,839,856,855,837,821,822,837,855,820,858,859,858,860,861,860,862,863,862,864,865,863,866,867,866,868,867,862,865,869,865,870,866,869,866,863,865,866,869,861,871,872,871,873,874,873,875,874,872,876,877,876,764,877,871,874,878,874,879,876,878,876,872,874,876,878,860,863,880,863,867,881,867,882,873,881,873,871,867,873,881,880,871,861,863,871,880,859,883,884,883,885,886,885,887,888,887,762,889,888,889,890,887,889,888,886,890,891,885,888,892,888,890,893,892,893,886,888,893,892,884,891,469,883,886,894,886,891,895,894,895,884,886,895,894,858,861,896,861,872,897,872,877,898,877,762,887,898,887,885,877,887,898,897,885,883,872,885,897,896,883,859,861,883,896,752,821,899,821,838,900,838,847,901,847,851,902,902,864,862,851,864,902,901,862,860,847,862,901,900,860,858,838,860,900,899,858,820,821,858,899,457,903,466,903,904,905,466,905,468,903,905,466,904,465,906,468,906,463,904,906,468,655,907,458,457,655,458,908,909,910,911,909,908,911,912,909,459,912,911,458,907,912,458,912,459,465,457,913,914,465,913,915,457,13,915,913,457,452,916,915,452,914,916,452,915,13,452,465,914,7,2,917,918,7,917,918,919,5,918,5,7,0,920,921,4,922,920,4,920,0,3,922,4,6,923,922,6,922,3,6,919,923,5,919,6,921,924,1,0,921,1,1,917,2,924,917,1,921,917,924,919,922,923,919,920,922,919,921,920,918,917,921,918,921,919,451,925,450,449,926,925,449,925,451,447,927,926,447,926,449,448,928,927,448,927,447,8,928,448,929,452,450,929,450,925,452,930,13,929,930,452,199,13,930,931,199,930,8,931,928,8,199,931,928,932,933,932,934,935,934,936,937,935,938,939,938,940,941,940,942,943,942,944,945,944,937,946,945,946,947,944,946,945,942,945,948,945,947,949,948,949,943,945,949,948,941,950,951,950,952,953,953,954,951,940,943,955,943,956,957,957,958,950,955,950,941,943,950,955,939,959,960,959,961,962,961,963,964,962,965,966,961,964,967,967,965,962,964,965,967,960,968,969,968,970,971,969,972,973,968,971,974,974,972,969,971,972,974,959,962,975,962,966,976,976,970,968,966,970,976,975,968,960,962,968,975,938,941,977,941,951,978,951,979,980,980,963,961,979,963,980,978,961,959,951,961,978,977,959,939,941,959,977,934,937,935,936,981,982,981,983,984,982,985,986,985,987,988,986,989,990,989,988,991,990,991,992,989,991,990,985,988,986,987,993,994,993,995,996,995,984,997,995,997,996,993,996,998,998,999,994,996,999,998,987,994,988,988,1000,991,1001,1000,988,981,984,982,983,1002,1003,1002,1004,1005,1003,1006,1007,1006,1008,1009,1007,1009,1010,1006,1009,1007,1008,1011,1012,1011,1005,1013,1011,1013,1012,1008,1012,1009,1009,1014,1010,1012,1014,1009,1002,1005,1003,1004,931,1015,1016,1017,1018,1017,1019,1020,1018,1020,1021,1017,1020,1018,1019,1022,1023,1021,1023,1024,1019,1023,1021,1022,1015,1025,1024,1025,1026,1022,1025,1024,1004,1027,1028,1027,1029,1030,1028,1031,1032,1031,1030,1033,1032,1033,1005,1031,1033,1032,1027,1030,1028,1029,1015,1022,1005,1034,1013,1034,1035,1036,1013,1036,1037,1034,1036,1013,1035,1022,1019,1037,1038,1039,1038,1019,1017,1039,1017,1016,1038,1017,1039,1035,1040,1036,1040,1019,1038,1036,1038,1037,1040,1038,1036,1029,1041,1030,1041,1022,1035,1030,1042,1033,1042,1035,1034,1033,1034,1005,1042,1034,1033,1041,1035,1030,1043,1044,1045,1044,1046,1047,1045,1047,1048,1044,1047,1045,1046,1049,1050,1048,1050,1051,1046,1050,1048,1049,1026,1052,1051,1052,1053,1049,1052,1051,1054,1055,1056,1057,1056,1058,1054,1056,1057,1055,1059,1060,1058,1060,1061,1055,1060,1058,1059,1053,1062,1061,1062,1063,1059,1062,1061,1045,1048,1064,1048,1051,1065,1066,1065,1067,1048,1068,1064,1068,1065,1066,1068,1066,1064,1051,1053,1059,1069,1070,1071,1070,1059,1055,1072,1055,1054,1070,1073,1071,1073,1055,1072,1073,1072,1071,1051,1074,1065,1074,1059,1070,1065,1075,1067,1075,1070,1069,1075,1069,1067,1074,1070,1065,983,1003,1076,1003,1007,1077,1007,1010,1078,1077,1078,1079,1007,1078,1077,1079,1080,1081,1078,1080,1079,1076,1082,1083,1082,1084,1085,1085,1086,1087,1084,1086,1085,1083,1087,984,1082,1087,1083,1003,1079,1088,1079,1081,1089,1089,1084,1082,1081,1084,1089,1088,1082,1076,1079,1082,1088,1016,1018,1090,1018,1021,1091,1090,1091,1092,1018,1091,1090,1021,1024,1093,1094,1093,1095,1094,1095,1096,1021,1097,1091,1097,1093,1094,1091,1094,1092,1097,1094,1091,1024,1026,1049,1098,1099,1100,1098,1100,1101,1099,1049,1046,1102,1046,1044,1102,1044,1103,1099,1104,1100,1104,1046,1102,1100,1102,1105,1104,1102,1100,1024,1106,1093,1106,1049,1099,1093,1107,1095,1107,1099,1098,1095,1098,1108,1107,1098,1095,1106,1099,1093,984,1109,997,1110,1109,984,1111,1112,1113,1114,1115,1116,1117,1116,1118,1115,1119,1120,1118,1120,1121,1115,1120,1118,1119,1063,1122,1121,1122,1123,1119,1122,1121,1124,1125,1126,1127,1128,1129,1126,1129,1130,1127,1129,1126,1128,1123,1131,1130,1131,1132,1128,1131,1130,1118,1121,1133,1118,1134,1135,1134,1133,1136,1121,1123,1128,1137,1128,1127,1121,1138,1133,1138,1128,1137,1133,1139,1140,1139,1137,1141,1138,1137,1133,1113,1132,1142,1124,1126,1143,1126,1130,1144,1145,1146,1147,1146,1144,1148,1147,1148,1149,1146,1148,1147,1126,1150,1143,1150,1144,1146,1143,1146,1145,1150,1146,1143,1130,1132,1151,1149,1151,1152,1130,1151,1149,1153,1154,1155,1154,1156,1157,1155,1157,1158,1154,1157,1155,1156,1152,1159,1158,1159,1160,1156,1159,1158,1161,1162,1163,1162,1160,1164,1165,1166,1112,1166,1164,1167,1112,1167,1113,1166,1167,1112,1162,1168,1163,1168,1164,1166,1163,1166,1165,1168,1166,1163,1155,1158,1169,1155,1169,1170,1158,1160,1162,1158,1171,1169,1171,1162,1172,1171,1172,1169,1145,1147,1173,1147,1149,1174,1147,1174,1173,1149,1175,1176,1175,1152,1156,1176,1177,1178,1177,1156,1154,1178,1154,1153,1177,1154,1178,1175,1156,1176,1149,1179,1174,1179,1176,1180,1179,1180,1174,1176,1178,1181,936,982,1182,982,986,1183,986,990,1184,1184,1185,1186,990,1185,1184,1183,1186,1187,986,1186,1183,1187,1188,1189,1186,1190,1191,1191,1188,1187,1182,1192,1193,1192,1194,1195,1195,1196,1197,1194,1198,1199,1199,1196,1195,1193,1200,1201,1200,1202,1203,1202,1204,1205,1203,1205,1206,1202,1205,1203,1201,1206,937,1200,1206,1201,1192,1195,1207,1195,1197,1208,1197,1204,1202,1208,1202,1200,1197,1202,1208,1207,1200,1193,1195,1200,1207,982,1187,1209,1187,1189,1210,1189,1211,1212,1210,1212,1213,1189,1212,1210,1213,1194,1192,1214,1194,1215,1212,1215,1213,1214,1215,1212,1209,1192,1182,1187,1192,1209,1057,1058,1216,1058,1061,1217,1218,1217,1219,1058,1220,1216,1220,1217,1218,1220,1218,1216,1061,1063,1119,1221,1222,1223,1222,1119,1115,1222,1224,1223,1224,1115,1225,1224,1225,1223,1061,1226,1217,1226,1119,1222,1217,1227,1219,1227,1222,1221,1227,1221,1219,1226,1222,1217,937,1228,946,1206,1229,1230,1230,1228,937,1229,1228,1230,933,1231,1232,1231,1142,1233,1232,1233,930,1231,1233,1232,932,935,1234,935,939,1235,939,960,1236,960,969,1237,969,973,1238,1238,1239,1240,973,1239,1238,1237,1240,1241,969,1240,1237,1236,1241,1242,960,1241,1236,1235,1242,1243,939,1242,1235,1234,1243,1244,935,1243,1234,1111,1113,1245,1246,1245,1247,1111,1245,1246,1113,1142,1248,1249,1250,1251,1250,1252,1253,1251,1253,1254,1250,1253,1251,1252,1255,1256,1254,1256,1257,1252,1256,1254,1258,1257,1259,1260,1261,1262,1261,1259,1263,1262,1263,1264,1261,1263,1262,1258,1265,1266,1265,1259,1261,1265,1261,1266,1251,1254,1267,1254,1257,1258,1254,1268,1267,1268,1258,1269,1268,1269,1267,1255,1248,1270,1264,1270,1231,1255,1270,1264,1113,1271,1247,1271,1272,1273,1247,1274,1275,1274,1273,1276,1275,1276,1277,1274,1276,1275,1271,1273,1247,1272,1278,1279,1280,1281,1282,1281,1279,1283,1281,1284,1282,1284,1283,1285,1284,1285,1282,1272,1286,1273,1286,1279,1281,1273,1287,1276,1287,1281,1280,1276,1280,1277,1287,1280,1276,1286,1281,1273,1278,1248,1255,1288,1289,1290,1289,1291,1292,1291,1255,1252,1292,1293,1294,1293,1252,1250,1294,1250,1249,1293,1250,1294,1291,1252,1292,1289,1295,1290,1295,1292,1296,1295,1296,1290,1278,1297,1279,1297,1255,1289,1279,1298,1283,1298,1299,1300,1299,1289,1288,1300,1288,1301,1299,1288,1300,1298,1300,1302,1300,1301,1303,1302,1303,1283,1300,1303,1302,1297,1289,1279,1244,1231,933,1239,1304,1240,1305,1306,1307,1240,1307,1241,1305,1307,1308,1304,1308,1240,1305,1308,1304,1309,1310,1311,1312,1313,1314,1315,1313,1312,1311,1314,1316,1317,1312,1310,1312,1314,1318,1310,1318,1311,1312,1318,1310,1241,1316,1242,1309,1311,1319,1306,1319,1307,1309,1319,1306,1311,1316,1320,1307,1320,1241,1311,1320,1307,1321,1322,1323,1324,1322,1321,1325,1326,1327,1328,1326,1325,1323,1327,1329,1330,1325,1322,1325,1327,1331,1322,1331,1323,1325,1331,1322,1332,1333,1334,1333,1335,1336,1334,1336,1337,1333,1336,1334,1335,1338,1339,1338,1340,1341,1339,1341,1342,1338,1341,1339,1337,1342,1343,1335,1339,1336,1339,1342,1344,1336,1344,1337,1339,1344,1336,1329,1343,1345,1332,1334,1326,1334,1337,1346,1326,1346,1327,1334,1346,1326,1337,1343,1347,1327,1347,1329,1337,1347,1327,1242,1345,1243,1348,1321,1313,1321,1323,1349,1313,1349,1314,1321,1349,1313,1323,1329,1350,1314,1350,1316,1323,1350,1314,1329,1345,1351,1316,1351,1242,1329,1351,1316,1340,1352,1353,1352,1354,1355,1353,1355,1356,1352,1355,1353,1354,1357,1358,1357,1359,1360,1358,1360,1361,1357,1360,1358,1356,1361,1362,1354,1358,1355,1358,1361,1363,1355,1363,1356,1358,1363,1355,1359,1264,1364,1362,1364,1365,1359,1364,1362,1264,1231,1366,1365,1366,1367,1264,1366,1365,1243,1367,1244,1340,1353,1341,1353,1356,1368,1341,1368,1342,1353,1368,1341,1356,1362,1369,1342,1369,1343,1356,1369,1342,1362,1365,1370,1343,1370,1345,1362,1370,1343,1365,1367,1371,1345,1371,1243,1365,1371,1345,926,927,928,925,926,928,929,1372,1373,1372,928,933,1373,1374,1375,1374,933,1232,1375,1232,930,1374,1232,1375,1372,933,1373,929,925,928,199,1376,1377,199,1377,13,1378,13,1377,1378,2,13,1378,1379,1,1378,1,2,1,1379,1376,1,1376,199,1376,1378,1377,1379,1378,1376,458,457,1380,458,1380,1381,2,1382,1383,2,1383,13,1380,1382,1381,1383,1382,1380,1382,2,458,1382,458,1381,13,1383,1380,13,1380,457,7,459,1384,7,1384,1385,7,1385,1386,7,1386,2,459,458,1387,459,1387,1384,1385,1384,1387,1386,1385,1387,2,1386,1387,2,1387,458,464,1388,463,464,1389,1388,462,1390,1389,462,1389,464,461,1391,1390,461,1390,462,460,1391,461,1392,1391,460,465,1392,460,1393,465,457,1393,1392,465,655,1393,457,655,1394,1393,1394,463,1388,655,463,1394,1391,1389,1390,1391,1388,1389,1392,1388,1391,1393,1395,1396,1395,1397,1398,1396,1398,1399,1395,1398,1396,1397,1400,1401,1400,1402,1403,1402,1404,1405,1403,1406,1407,1406,1405,1408,1407,1409,1410,1406,1408,1407,1402,1405,1403,1404,1411,1412,1411,1413,1414,1412,1415,1416,1415,1414,1417,1416,1418,1419,1418,1417,1420,1415,1417,1416,1411,1414,1412,1404,1412,1405,1412,1416,1421,1416,1422,1423,1423,1424,1421,1405,1425,1408,1412,1421,1426,1421,1427,1428,1428,1429,1425,1426,1425,1405,1421,1425,1426,1401,1430,1431,1400,1403,1432,1403,1407,1433,1407,1410,1434,1433,1435,1436,1435,1437,1438,1436,1438,1439,1435,1438,1436,1407,1434,1440,1434,1437,1435,1440,1435,1433,1434,1435,1440,1432,1439,1441,1403,1439,1432,1441,1442,1443,1442,1444,1445,1444,1446,1447,1445,1447,1448,1444,1447,1445,1443,1448,1449,1442,1448,1443,1449,1450,1451,1450,1452,1453,1451,1454,1455,1454,1456,1430,1455,1430,1401,1454,1430,1455,1450,1453,1457,1453,1456,1454,1457,1454,1451,1453,1454,1457,1447,1458,1448,1459,1458,1447,1448,1450,1449,1460,1450,1461,1458,1461,1448,1460,1461,1458,1437,1462,1438,1438,1463,1439,1462,1463,1438,1439,1464,1465,1464,1466,1467,1466,1446,1444,1467,1444,1442,1466,1444,1467,1465,1442,1441,1464,1442,1465,1468,1466,1464,1469,1464,1470,1463,1470,1439,1469,1470,1463,1413,1471,1472,1471,1473,1474,1472,1475,1476,1475,1474,1477,1476,1478,1479,1478,1477,1480,1478,1480,1479,1475,1477,1476,1471,1474,1472,1473,1481,1482,1481,1483,1484,1482,1485,1486,1485,1484,1487,1486,1488,1489,1488,1487,1490,1489,1490,1491,1488,1490,1489,1485,1487,1486,1481,1484,1482,1473,1482,1474,1482,1486,1492,1486,1489,1493,1492,1494,1495,1486,1493,1496,1496,1494,1492,1493,1494,1496,1474,1497,1477,1497,1498,1499,1477,1500,1480,1497,1499,1501,1501,1500,1477,1499,1500,1501,1482,1492,1502,1492,1495,1503,1503,1498,1497,1495,1498,1503,1502,1497,1474,1492,1497,1502,1483,1504,1505,1504,1506,1507,1505,1508,1509,1508,1507,1510,1509,1511,1512,1511,1510,1513,1512,1513,1514,1511,1513,1512,1508,1510,1509,1504,1507,1505,1506,1394,1515,1516,1517,1518,1519,1518,1520,1516,1518,1519,1521,1522,1523,1522,1520,1524,1523,1524,1525,1522,1524,1523,1519,1520,1522,1526,1522,1521,1519,1522,1526,1517,1515,1527,1525,1527,1528,1517,1527,1525,1506,1529,1507,1529,1530,1531,1530,1515,1532,1531,1533,1534,1533,1532,1535,1534,1535,1517,1533,1535,1534,1530,1532,1531,1507,1536,1510,1536,1537,1538,1537,1517,1516,1538,1516,1539,1537,1516,1538,1510,1540,1513,1540,1539,1541,1513,1541,1514,1540,1541,1513,1536,1538,1542,1538,1539,1540,1542,1540,1510,1538,1540,1542,1529,1531,1543,1531,1534,1544,1534,1517,1537,1544,1537,1536,1534,1537,1544,1543,1536,1507,1531,1536,1543,1545,1546,1547,1548,1547,1549,1545,1547,1548,1550,1549,1551,1548,1549,1552,1553,1552,1550,1548,1552,1553,1554,1555,1556,1555,1557,1558,1556,1558,1559,1555,1558,1556,1557,1551,1560,1559,1560,1561,1557,1560,1559,1550,1551,1557,1562,1557,1555,1563,1557,1562,1546,1528,1564,1561,1564,1565,1546,1564,1561,1483,1505,1484,1505,1509,1566,1509,1512,1567,1512,1514,1568,1567,1568,1569,1512,1568,1567,1566,1570,1571,1570,1572,1571,1509,1567,1573,1567,1569,1570,1573,1570,1566,1567,1570,1573,1484,1574,1487,1574,1575,1576,1575,1577,1576,1487,1578,1490,1578,1579,1490,1574,1576,1580,1576,1581,1578,1580,1578,1487,1576,1578,1580,1505,1566,1582,1566,1571,1583,1571,1584,1575,1583,1575,1574,1571,1575,1583,1582,1574,1484,1566,1574,1582,1521,1523,1585,1523,1525,1586,1585,1586,1587,1523,1586,1585,1588,1587,1589,1585,1587,1588,1525,1528,1590,1591,1592,1593,1594,1593,1595,1591,1593,1594,1592,1590,1596,1595,1596,1546,1592,1596,1595,1525,1597,1587,1597,1590,1592,1587,1598,1589,1598,1592,1591,1598,1591,1589,1597,1592,1587,1599,1546,1545,1600,1546,1599,1601,1602,1603,1604,1605,1606,1603,1606,1607,1604,1606,1608,1602,1608,1603,1604,1608,1602,1609,1610,1611,1612,1613,1614,1611,1614,1615,1612,1614,1616,1610,1616,1611,1612,1616,1610,1607,1615,1617,1609,1611,1618,1605,1618,1606,1609,1618,1605,1611,1615,1619,1606,1619,1607,1611,1619,1606,1620,1621,1622,1623,1621,1624,1625,1624,1620,1626,1627,1628,1627,1629,1630,1628,1630,1631,1627,1630,1628,1632,1631,1633,1626,1628,1634,1628,1631,1635,1634,1635,1632,1628,1635,1634,1622,1633,1636,1637,1632,1638,1639,1638,1621,1632,1633,1640,1621,1640,1622,1632,1640,1621,1617,1636,1641,1642,1620,1643,1613,1643,1614,1642,1643,1613,1620,1622,1644,1614,1644,1615,1620,1644,1614,1622,1636,1645,1615,1645,1617,1622,1645,1615,1629,1565,1646,1641,1646,1647,1629,1646,1641,1413,1472,1414,1472,1476,1648,1476,1479,1649,1648,1650,1651,1476,1649,1652,1652,1650,1648,1649,1650,1652,1414,1653,1417,1653,1654,1655,1653,1655,1656,1656,1657,1417,1655,1657,1656,1472,1648,1658,1648,1651,1659,1659,1654,1653,1651,1654,1659,1658,1653,1414,1648,1653,1658,1556,1559,1660,1661,1660,1662,1556,1660,1661,1559,1561,1663,1662,1663,1664,1559,1663,1662,1665,1664,1666,1662,1667,1668,1667,1664,1665,1561,1565,1669,1670,1671,1672,1673,1672,1674,1670,1675,1676,1675,1672,1673,1671,1669,1677,1678,1679,1680,1679,1681,1682,1680,1682,1683,1679,1682,1680,1681,1677,1684,1683,1684,1629,1681,1684,1683,1671,1685,1672,1685,1677,1681,1672,1686,1674,1686,1681,1679,1674,1679,1678,1686,1679,1674,1685,1681,1672,1561,1687,1664,1687,1669,1671,1664,1688,1666,1688,1689,1690,1666,1690,1691,1688,1690,1666,1689,1671,1670,1689,1692,1690,1692,1670,1693,1692,1693,1690,1687,1671,1664,1694,1629,1627,1683,1695,1696,1695,1629,1694,1695,1694,1696,1399,1647,1388,1397,1401,1697,1401,1431,1698,1698,1699,1700,1431,1699,1698,1697,1701,1702,1701,1703,1704,1703,1705,1706,1705,1707,1708,1706,1708,1709,1705,1708,1706,1704,1709,1710,1703,1709,1704,1710,1711,1712,1712,1713,1714,1713,1715,1716,1714,1716,1717,1713,1716,1714,1711,1718,1719,1719,1713,1712,1718,1713,1719,1708,1720,1709,1709,1711,1710,1721,1711,1722,1720,1722,1709,1721,1722,1720,1702,1717,1398,1701,1717,1702,1401,1700,1723,1700,1724,1725,1724,1726,1727,1725,1727,1728,1724,1727,1725,1723,1728,1729,1700,1728,1723,1730,1731,1732,1732,1733,1734,1735,1733,1736,1731,1736,1732,1735,1736,1731,1729,1734,1737,1726,1730,1727,1730,1732,1738,1727,1738,1728,1730,1738,1727,1732,1734,1739,1728,1739,1729,1732,1739,1728,1740,1741,1742,1742,1743,1744,1743,1745,1746,1745,1707,1705,1746,1705,1703,1745,1705,1746,1744,1703,1701,1743,1703,1744,1747,1743,1748,1741,1748,1742,1747,1748,1741,1737,1701,1697,1749,1740,1750,1740,1742,1751,1750,1751,1752,1740,1751,1750,1733,1752,1734,1749,1750,1753,1750,1752,1754,1753,1754,1733,1750,1754,1753,1742,1701,1755,1734,1755,1737,1742,1755,1734,1601,1603,1756,1757,1756,1758,1601,1756,1757,1603,1607,1759,1758,1759,1760,1603,1759,1758,1607,1617,1761,1760,1761,1762,1607,1761,1760,1617,1641,1763,1762,1763,1764,1617,1763,1762,1641,1647,1765,1764,1765,1766,1641,1765,1764,1398,1766,1399,1757,1758,1767,1758,1760,1768,1769,1768,1770,1758,1771,1767,1771,1768,1769,1771,1769,1767,1760,1762,1772,1773,1774,1775,1774,1772,1776,1777,1776,1778,1777,1778,1779,1774,1780,1775,1780,1776,1777,1775,1777,1781,1780,1777,1775,1760,1782,1768,1782,1772,1774,1768,1783,1770,1783,1774,1773,1783,1773,1770,1782,1774,1768,1762,1764,1784,1785,1786,1787,1785,1787,1788,1786,1789,1790,1791,1790,1792,1791,1792,1793,1786,1794,1787,1794,1790,1791,1787,1791,1795,1794,1791,1787,1789,1784,1796,1797,1798,1799,1798,1800,1801,1799,1801,1802,1798,1801,1799,1800,1796,1803,1802,1804,1805,1804,1803,1806,1805,1806,1807,1804,1806,1805,1800,1808,1801,1808,1803,1804,1801,1804,1802,1808,1804,1801,1789,1809,1790,1809,1796,1800,1790,1810,1792,1810,1800,1798,1792,1798,1797,1810,1798,1792,1809,1800,1790,1762,1811,1772,1811,1784,1789,1772,1812,1776,1812,1789,1786,1776,1813,1778,1813,1786,1785,1778,1785,1814,1813,1785,1778,1812,1786,1776,1811,1789,1772,1764,1766,1815,1807,1816,1817,1816,1818,1819,1817,1819,1820,1816,1819,1817,1818,1821,1822,1820,1823,1824,1823,1822,1825,1824,1825,1826,1823,1825,1824,1818,1827,1819,1827,1822,1823,1819,1823,1820,1827,1823,1819,1821,1828,1829,1826,1829,1717,1821,1829,1826,1828,1815,1830,1717,1830,1398,1828,1830,1717,1764,1831,1784,1831,1815,1828,1784,1832,1796,1832,1828,1821,1796,1833,1803,1833,1821,1818,1803,1834,1806,1834,1818,1816,1806,1816,1807,1834,1816,1806,1833,1818,1803,1832,1821,1796,1831,1828,1784,1393,1396,1835,1396,1399,1836,1835,1836,1837,1396,1836,1835,1399,1388,1838,1837,1838,1392,1399,1838,1837,457,1839,1840,457,1840,655,457,458,1841,1839,457,1841,1841,907,1842,458,907,1841,655,1840,1842,655,1842,907,1840,1841,1842,1839,1841,1840,1843,459,1844,1843,458,459,1844,911,1845,459,911,1844,908,1846,1845,908,1845,911,910,1847,1846,910,1846,908,909,1847,910,909,1848,1847,912,1849,1848,912,1848,909,907,1850,1849,907,1849,912,907,458,1843,907,1843,1850,1845,1846,1847,1845,1848,1849,1845,1847,1848,1844,1845,1849,1843,1849,1850,1843,1844,1849,1851,1852,465,1851,465,452,1852,1853,1854,1855,1853,1852,1856,1857,1854,1856,1854,1853,1851,1856,1858,1851,1858,1855,1851,1857,1856,1851,1855,1852,1851,13,1857,452,13,1851,1852,1854,457,465,1852,457,1857,13,457,1857,457,1854,1855,913,1853,914,913,1855,915,1853,913,915,1856,1853,915,916,1858,915,1858,1856,1858,916,914,1858,914,1855];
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
  const seat = kit.part(g, kit.toon(0x59606c, {side:T.DoubleSide}), {edges:25}); root.add(seat);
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
  if(!Z){ F.tubes.forEach(([a, b, r]) => { if(isMF(a, b)){ root.add(part(cylBetween(a, b, r, 16), M.steel, {edges:0})); return; } const g = ghost(cylBetween(a, b, r, 10), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.25; root.add(g); });
    root.add(part(F.hoop(['Mb', 'Ms', 'Mt'], F.P(0.67, 1.135, 0)), M.steel, {edges:0}));
    seatParts(kit, root); }
  /* 벨트 고정점 (프레임 주 구조물): 숄더 하니스 바(메인 롤후프 다리 사이), 아래 옆 관(Mb → Fb), 바닥 가로 관(REF4 위치를 시트와 같이 옮김) */
  const zHoop = y => N.Ms[2] + (N.Mt[2] - N.Ms[2])*(y - N.Ms[1])/(N.Mt[1] - N.Ms[1]);
  const zb = zHoop(SEAT_BAR_Y); if(!Z) root.add(part(cylBetween(new T.Vector3(0.67, SEAT_BAR_Y, -zb), new T.Vector3(0.67, SEAT_BAR_Y, zb), 0.0125, 16), M.steel, {edges:0}));
  const sideAt = x => { const t = (x - N.Mb[0])/(N.Fb[0] - N.Mb[0]); return [N.Mb[1] + (N.Fb[1] - N.Mb[1])*t, N.Mb[2] + (N.Fb[2] - N.Mb[2])*t]; };
  /* 벨트 고정점: 관(중심 Tc, 축 ax)에 용접한 탭(끝이 둥근 판, 구멍) + 벨트 끝 금속 고리(구멍 쪽이 둥글고 벨트 쪽으로 넓어지는 판)를 볼트 하나로 겹쳐 고정.
     탭은 관에 수직으로 서고(u), 고리는 볼트 축(b)을 중심으로 돌아 벨트가 당기는 방향 t 를 향함. 벨트 시작점(고리의 벨트 구멍)을 돌려줌 */
  const tab = (Tc, t, ax) => { t = t.clone().normalize(); ax = ax.clone().normalize(); const u = t.clone().addScaledVector(ax, -t.dot(ax)).normalize(), bA = u.clone().cross(ax).normalize(), tw = t.clone().cross(bA).normalize();
    const rT = 0.0125, H = 0.03, P = Tc.clone().addScaledVector(u, rT + H);
    const ts = new T.Shape(); ts.moveTo(-0.022, 0); ts.lineTo(0.022, 0); ts.lineTo(0.022, H); ts.absarc(0, H, 0.022, 0, Math.PI, false); ts.lineTo(-0.022, 0);
    const th = new T.Path(); th.absarc(0, H, 0.0055, 0, Math.PI*2, true); ts.holes.push(th);
    const fs = new T.Shape(); fs.absarc(0, 0, 0.013, Math.PI*0.5, Math.PI*1.5, false); fs.lineTo(0.052, -0.027); fs.lineTo(0.058, -0.027); fs.lineTo(0.058, 0.027); fs.lineTo(0.052, 0.027); fs.lineTo(0, 0.013);
    const fh = new T.Path(); fh.absarc(0, 0, 0.0055, 0, Math.PI*2, true); fs.holes.push(fh);
    const fw = new T.Path(); fw.moveTo(0.04, -0.02); fw.lineTo(0.047, -0.02); fw.lineTo(0.047, 0.02); fw.lineTo(0.04, 0.02); fw.lineTo(0.04, -0.02); fs.holes.push(fw);
    if(!Z){ root.add(part(new T.ExtrudeGeometry(ts, {depth:0.004, bevelEnabled:false}).translate(0, rT - 0.002, -0.002).applyMatrix4(new T.Matrix4().makeBasis(ax, u, bA)).translate(Tc.x, Tc.y, Tc.z), M.steel, {edges:30}));   /* 탭 (관에 용접) */
      root.add(part(new T.ExtrudeGeometry(fs, {depth:0.003, bevelEnabled:false, curveSegments:16}).translate(0, 0, 0.0025).applyMatrix4(new T.Matrix4().makeBasis(t, tw, bA)).translate(P.x, P.y, P.z), metal, {edges:30}));   /* 벨트 끝 고리 */
      root.add(part(new T.CylinderGeometry(0.0048, 0.0048, 0.018, 12).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), bA)).translate(P.x, P.y, P.z), M.dark, {edges:0}));   /* 볼트 */
      [0.0075, -0.004].forEach(o => root.add(part(new T.CylinderGeometry(0.0085, 0.0085, 0.004, 6).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), bA)).translate(P.x + bA.x*o, P.y + bA.y*o, P.z + bA.z*o), M.dark, {edges:20}))); }   /* 볼트 머리 · 너트 */
    const out = P.clone().addScaledVector(t, 0.0435).addScaledVector(bA, 0.004); out.bn = bA; return out; };
  const tubeAx = sd => new T.Vector3(N.Fb[0] - N.Mb[0], N.Fb[1] - N.Mb[1], sd*(N.Fb[2] - N.Mb[2]));
  const belt = kit.toon(0x2f6fd0, {side:T.DoubleSide}), W = 0.045, metal = kit.toon(0xc3c9d2), dark = kit.toon(0x2b3038), red = kit.toon(0xc0392b);
  const S = new T.Vector3(...SEAT_POSE.sh, 0), r = 0.11, caps = Z ? null : seatBodyCaps(T);
  /* 버클 좌표계 */
  const B = new T.Vector3(...BK.B, 0), Nb = new T.Vector3(...BK.n, 0).normalize(), X = new T.Vector3(0, 0, -1), Y = new T.Vector3().crossVectors(Nb, X).normalize();
  const L = (lx, ly, lz) => B.clone().addScaledVector(X, lx).addScaledVector(Y, ly).addScaledVector(Nb, lz);   /* 버클 면 좌표 → 세계 */
  const bk = new T.Group(); bk.position.copy(B); bk.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Nb)); root.add(bk);
  const disc = (r0, r1, h, z, m, seg) => { const g = part(new T.CylinderGeometry(r0, r1, h, seg || 48).rotateX(Math.PI/2).translate(0, 0, z), m, {edges:20}); bk.add(g); return g; };
  disc(BK.R, BK.R + 0.002, 0.012, 0, dark);                   /* 몸체 (뒤판) */
  disc(BK.R - 0.003, BK.R - 0.003, 0.003, 0.0075, metal);      /* 앞 덮개 */
  BK.slots.forEach(sl => { const a = sl.a*Math.PI/180; const m = part(new T.BoxGeometry(0.026, 0.008, 0.006).translate(0, BK.R - 0.003, 0.002), dark, {edges:0}); m.rotation.z = -a; bk.add(m); });   /* 텅 홈 */
  [-14, 14].forEach(d => { const a = (180 + d)*Math.PI/180, m = part(new T.BoxGeometry(0.022, 0.012, 0.008).translate(0, BK.R + 0.007, 0), metal, {edges:20}); m.rotation.z = -a; bk.add(m); });   /* 안티서브 고리 (고정) */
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
    const A = lapA[i - 2]; return [A, new T.Vector3(...LAP.slot, sd*LAP.zs), new T.Vector3(1.105, 0.235, sd*0.175), new T.Vector3(1.13, 0.30, sd*0.15), new T.Vector3(1.165, 0.335, sd*0.09), end]; };
  /* 띠 면 법선: 숄더 = 텅(버클 면 Nb) → 가슴 · 어깨 · 바 감기. 랩 = 고리(볼트 축) → 시트 옆벽 바깥(옆을 봄) → 골반 위(위를 봄) → 텅(Nb) */
  const stNrm = i => { const sl = BK.slots[i], sd = sl.sd; if(Z) return Nb;
    if(sl.k === 'sh') return [Nb, ...sp[i].nrm];
    return [lapA[i - 2].bn, new T.Vector3(0, 0, sd), new T.Vector3(0.2, 0, sd), new T.Vector3(0.4, 0.3, sd), new T.Vector3(0.7, 0.6, sd*0.4), Nb]; };   /* 시트 옆벽(z ±0.202) 바깥으로 올라가 윗변(x 1.04 에서 y 0.214)을 넘어 골반으로 */
  /* 안티서브 벨트 2: 몸체 아래 고리 → 다리 사이 → 앉는 판의 사각 구멍(REF4: x 1.254 ~ 1.314, z ±0.06) → 판 아래에서 양쪽으로 갈라져 아래 옆 관(Mb → Fb)의 탭에 고정 (풀리지 않음) */
  const xa = 1.30, [yaT, zaT] = sideAt(xa);
  /* 띠 면: 고리에서는 버클 면(Nb), 다리 사이로 내려가며 허벅지 안쪽을 보도록(±z) 돌아 허벅지를 감고, 구멍 옆 모서리(z ±0.06)를 감아 꺾인 뒤 판 아래에서는 바닥을 봄(y) */
  [1, -1].forEach(sd => { const a = (180 + sd*14)*Math.PI/180, st = L(Math.sin(a)*(BK.R + 0.012), Math.cos(a)*(BK.R + 0.012), 0);   /* 왼쪽 띠는 왼쪽 고리에서 */
    const Tc = new T.Vector3(xa, yaT, sd*zaT), end = Z ? null : tab(Tc, new T.Vector3(1.287, 0.137, sd*0.15).sub(Tc), tubeAx(sd));
    const pts = Z ? [st, st.clone().addScaledVector(radW(a), 0.05), st.clone().addScaledVector(radW(a), 0.1)] : [st, new T.Vector3(1.225, 0.262, sd*0.035), new T.Vector3(1.262, 0.205, sd*0.045), new T.Vector3(1.284, 0.168, sd*0.05), new T.Vector3(1.284, 0.146, sd*0.054), new T.Vector3(1.285, 0.137, sd*0.075), new T.Vector3(1.287, 0.137, sd*0.15), end]; asb.push(pts);
    const nr = Z ? Nb : [Nb, new T.Vector3(0.4, 0, sd).normalize(), new T.Vector3(0, 0, sd), new T.Vector3(0, 0, sd), new T.Vector3(0, 0.7, sd*0.7), new T.Vector3(0, 1, 0), new T.Vector3(0, 1, 0), end.bn];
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
  return { root, pose, callouts:call,
    legends:[ { obj:relTag, text:'손잡이를 돌리면 텅 4개가 빠짐', color:'#c0392b', anchor:[0, 0, 0], dx:16, dy:26 } ] };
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
    { build:IA_BUILD, view:{ target:new THREE.Vector3(2.15, 0.36, 0.05), th:1.42, ph:1.15, r:1.8 }, anim:{ period:14 }, margin:10, px:0.75, controls:false, aria:'앞 벌크헤드 · 안티 인트루전 플레이트 · 충격 흡수 장치. 벽이 부딪히면 장치가 앞에서부터 접히며 찌그러짐 (끌면 회전)' },
    { build:IA_GRAPH_BUILD, view:{ target:new THREE.Vector3(-0.52, 0.52, 0), half:0.66, mode:'side' }, anim:{ period:14 }, margin:10, controls:false, fixed:true, aria:'힘과 찌그러진 거리: 같은 에너지를 장치 없이 짧게 멈추면 큰 힘, 장치로 길게 찌그러지면 작고 일정한 힘' },
  ],
  firewall: () => [
    { build:FW_BUILD, view:{ target:new THREE.Vector3(0.66, 0.29, -0.06), th:-1.75, ph:1.3, r:1.6 }, anim:{ period:6 }, margin:10, px:0.75, controls:false, aria:'REF4 방화벽: 배터리 쪽 알루미늄 · 드라이버 쪽 절연층, 배터리 쪽 불과 누설 전류가 접지선으로 빠지는 길 (끌면 회전)' },
  ],
  seat: () => [
    { build:SEAT_BUILD, view:{ target:new THREE.Vector3(0.95, 0.38, 0), th:-0.7, ph:1.15, r:2.0 }, anim:{ period:8 }, margin:10, px:0.75, controls:false, aria:'REF4 시트에 앉은 드라이버와 6점식 벨트, 숄더 하니스 바 · 아래 옆 관 · 바닥 가로 관 고정점, 퀵 릴리즈 버클이 풀리는 움직임 (끌면 회전)' },
  ],
};
/* 그림이 2장이 아닌 카드: 칸 수 (THREE 를 불러오기 전에 카드 HTML 을 만들 때 씀) */
const INK_N = { sis:1, firewall:1, seat:1 };
/* 시안 (확정 전): 시범 페이지(pilot/)만 씀. 확정되면 INK_FIGS 로 옮겨야 카드에 들어감 */
const INK_PILOT = {
};
