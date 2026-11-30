/* ============================================================
   시범: 프레임 시스템 · 강관 스페이스 프레임 카드 그림 2장
   - 그림 1: 일반 FS 강관 스페이스 프레임 (REF4 아님, 흔한 FS 배치). 좌표 = 사이트 차량 좌표(X 앞 · Y 위 · Z 왼쪽, m)
   - 그림 2: 사각형 칸 vs 대각 부재를 넣은 칸, 같은 옆 하중 (움직임 = 원리 → 애니메이션)
   ============================================================ */
/* --- 그림 1 --- */
/* 노드 배치 · 비율 = REF4 프레임(사이트 img/3d/ref4s.glb 의 frame 메시를 세 방향 도면으로 읽은 값, m).
   뒤 차축 x = 0 · 앞 차축 x = 1.61 · 메인 롤후프 x = 0.67 · 프론트 롤후프 x = 1.42 · 앞 벌크헤드 x = 2.18.
   관 끝은 모두 노드에서 만나게 정리 (가공 브래킷 · 작은 보강관은 뺌) */
function FRAME_BUILD(kit){
  const { T, scene, M, part, ghost, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const P = (x, y, z) => new T.Vector3(x, y, z);
  /* 왼쪽(z > 0) 노드. 오른쪽은 z 를 뒤집어 씀 */
  const N = {
    Zb:[-0.10, 0.10, 0.18], Zt:[-0.10, 0.33, 0.18],                     // 맨 뒤 (뒤 서스 · 구동계 받침)
    Rb:[0.13, 0.07, 0.23], Rt:[0.13, 0.36, 0.23],                       // 메인 롤후프 버팀이 내려오는 뒤 노드
    Qb:[0.27, 0.07, 0.29],                                              // 뒤 바닥 노드
    Mb:[0.67, 0.07, 0.29], Ms:[0.67, 0.36, 0.33], Mt:[0.67, 1.02, 0.15],   // 메인 롤후프 (아래 · 측면 충격 높이 · 버팀 노드)
    Fb:[1.42, 0.14, 0.20], Fs:[1.42, 0.36, 0.21], Ft:[1.42, 0.58, 0.19],   // 프론트 롤후프
    Ab:[1.77, 0.14, 0.18], As:[1.77, 0.36, 0.18],                       // 앞 서스 뒤쪽 A암 받침 칸
    Ut:[1.60, 0.565, 0.185],                                            // 프론트 롤후프 버팀 중간 노드
    Bb:[2.18, 0.17, 0.18], Bt:[2.18, 0.52, 0.18],                       // 앞 벌크헤드
  };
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
  const gArm = (p, q) => { const g = ghost(cylBetween(p, q, 0.009, 10), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.45; root.add(g); };
  const lerpK = (a, b, y) => { const A = L(a), B = L(b); return A.lerp(B, (y - A.y)/(B.y - A.y)); };
  [1, -1].forEach(sg => { const Z = v => v.clone().setZ(v.z*sg);
    const fL = P(1.62, 0.15, 0.55), fU = P(1.60, 0.37, 0.50), rL = P(0.0, 0.16, 0.52), rU = P(0.0, 0.36, 0.49);
    [[L('Fb'), fL], [L('Ab'), fL], [lerpK('Fb', 'Fs', 0.30), fU], [lerpK('Ab', 'As', 0.30), fU],
     [L('Zb'), rL], [L('Rb'), rL], [L('Zt'), rU], [L('Rt'), rU]].forEach(([i, o]) => gArm(Z(i), Z(o))); });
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
