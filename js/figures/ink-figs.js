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
  Mb:[0.67, 0.07, 0.29], Ms:[0.67, 0.36, 0.33], Mt:[0.67, 1.02, 0.15],   // 메인 롤후프 (아래 · 측면 충돌 보호 높이 · 버팀 노드)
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
  /* 옆면: 측면 충돌 보호 구조 (메인 ↔ 프론트 롤후프) */
  ['Ms-Fs', 'Mb-Fb', 'Mb-Fs', 'Ms-Ft'].forEach(s => both(...s.split('-')));
  /* 옆면: 앞 칸 (프론트 롤후프 ↔ 벌크헤드) */
  ['Fb-Ab', 'Ab-Bb', 'Fs-As', 'Ab-As', 'Ft-Ut', 'Ut-Bt', 'Fs-Ut', 'Ut-As', 'As-Bt', 'As-Bb', 'Fb-As', 'Bb-Bt'].forEach(s => both(...s.split('-')));
  /* 가로 */
  ['Zb', 'Zt', 'Rb', 'Rt', 'Qb', 'Mb', 'Fb', 'Ab', 'Ut', 'Bb', 'Bt'].forEach(k => across(k));   /* 12-08: As(앞 서스 받침 높이 0.36) 가로 관 뺌 = REF4 에 없고 드라이버 정강이(같은 x 에서 높이 0.33)를 지남 */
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
  const { P, L, Rr, r1, tubes, weld } = FRAME_GEO(T);
  const steel = M.steel;
  /* 프레임 = 관 + 롤후프를 용접한 한 덩어리 (합집합으로 구움). 주인공 대각 부재는 굵게 · 색을 달리해 그 위에 겹침 */
  root.add(part(weld('frame_all', tubes, ['M', 'F']), steel, {edges:0}));
  /* 주인공 (12-08 정정): 왼쪽 앞 옆면 칸(프론트 롤후프 ~ 앞 벌크헤드)의 트러스 — 모든 칸이 삼각형으로 나뉜 모습 + 관이 가장 많이 모이는 노드 As */
  const heroS = ['Fb-Ab', 'Ab-Bb', 'Fs-As', 'Ab-As', 'Ft-Ut', 'Ut-Bt', 'Fs-Ut', 'Ut-As', 'As-Bt', 'As-Bb', 'Fb-As', 'Bb-Bt'].map(s => s.split('-'));
  tubes.forEach(([a, b, r]) => { if(heroS.some(([p, q]) => (a.equals(L(p)) && b.equals(L(q))) || (a.equals(L(q)) && b.equals(L(p))))) root.add(part(cylBetween(a, b, r*1.25, 16), M.hero, {edges:0})); });
  /* 프론트 롤후프 왼쪽 다리(Fb → Fs → Ft)도 주인공 색: 롤후프와 같은 곡선(점 7개, catmullrom 0.15)에서 Ft 까지(t ≤ 2/6)만 떼어 굵게 겹침 */
  { const hc = new T.CatmullRomCurve3(['Fb', 'Fs', 'Ft'].map(L).concat([P(1.42, 0.625, 0)], ['Ft', 'Fs', 'Fb'].map(Rr)), false, 'catmullrom', 0.15), pts = [];
    for(let i = 0; i <= 40; i++) pts.push(hc.getPoint(i/40*2/6));
    root.add(part(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 80, r1*1.25, 16), M.hero, {edges:0})); }
  const nodeK = 'As', node = part(new T.SphereGeometry(0.042, 24, 16), M.hero, {edges:0}); node.position.copy(L(nodeK)); root.add(node);
  const heroA = L('Fb'), heroB = L('As');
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

/* --- 칸 응력 해석 (12-08): 2D 보 요소(축 + 굽힘) 유한요소. 칸 0.4 m, 강관 Ø25.4 × 1.65, E 200 GPa, 아래 두 노드 고정(용접 · 땅), 왼쪽 위 노드에 옆 하중 1 N.
   부재마다 24 요소. 결과: 정점(스테이션)마다 변위 · 축응력 N/A · 굽힘응력 M c/I. Python 독립 구현(scratchpad fe/frame.py)과 일치:
   사각형 칸 최대 1.70e5 Pa/N · 밀림 2.19e-6 m/N, 대각 칸 1.27e4 Pa/N · 7.65e-8 m/N (응력 13.4 배 · 밀림 28.7 배) --- */
const FE_CELL = (() => { const cache = {}; return diag => { if(cache[diag]) return cache[diag];
  const E = 200e9, Do = 0.0254, tw = 0.00165, Di = Do - 2*tw, Ar = Math.PI/4*(Do*Do - Di*Di), I = Math.PI/64*(Do**4 - Di**4), c = Do/2, h = 0.4, NE = 24;
  const C = { b0:[0, 0], b1:[h, 0], t1:[h, h], t0:[0, h] }, mem = [['b0', 'b1'], ['b0', 't0'], ['b1', 't1'], ['t0', 't1']].concat(diag ? [['b0', 't1']] : []);
  const nodes = [], idx = new Map(), nid = p => { const k = p.map(v => Math.round(v*1e9)).join(); if(!idx.has(k)){ idx.set(k, nodes.length); nodes.push(p); } return idx.get(k); };
  const ms = mem.map(([a, b]) => { const pa = C[a], pb = C[b], ids = []; for(let i = 0; i <= NE; i++) ids.push(nid([pa[0] + (pb[0] - pa[0])*i/NE, pa[1] + (pb[1] - pa[1])*i/NE])); return { ids }; });
  const D = 3*nodes.length, K = Array.from({length:D}, () => new Float64Array(D)), F = new Float64Array(D);
  const ke = (p1, p2) => { const dx = p2[0] - p1[0], dy = p2[1] - p1[1], L = Math.hypot(dx, dy), cs = dx/L, sn = dy/L, a = E*Ar/L, b = E*I/L**3;
    const k = [[a, 0, 0, -a, 0, 0], [0, 12*b, 6*L*b, 0, -12*b, 6*L*b], [0, 6*L*b, 4*L*L*b, 0, -6*L*b, 2*L*L*b], [-a, 0, 0, a, 0, 0], [0, -12*b, -6*L*b, 0, 12*b, -6*L*b], [0, 6*L*b, 2*L*L*b, 0, -6*L*b, 4*L*L*b]];
    const R = [[cs, sn, 0], [-sn, cs, 0], [0, 0, 1]], Tm = (i, j) => ((i < 3) === (j < 3)) ? R[i%3][j%3] : 0; return { k, Tm }; };
  const dofs = (i, j) => [3*i, 3*i + 1, 3*i + 2, 3*j, 3*j + 1, 3*j + 2];
  ms.forEach(m => { for(let e = 0; e < NE; e++){ const { k, Tm } = ke(nodes[m.ids[e]], nodes[m.ids[e + 1]]), d = dofs(m.ids[e], m.ids[e + 1]);
    for(let a = 0; a < 6; a++) for(let b = 0; b < 6; b++){ let s = 0; for(let p = 0; p < 6; p++) for(let q = 0; q < 6; q++) s += Tm(p, a)*k[p][q]*Tm(q, b); K[d[a]][d[b]] += s; } } });
  const fix = [nid(C.b0), nid(C.b1)].flatMap(i => [3*i, 3*i + 1, 3*i + 2]);
  fix.forEach(d => { for(let j = 0; j < D; j++){ K[d][j] = 0; K[j][d] = 0; } K[d][d] = 1; });
  F[3*nid(C.t0)] = 1;
  /* 가우스 소거 (대칭 양정치) */
  const A2 = K.map(r => Float64Array.from(r)), U = Float64Array.from(F);
  for(let i = 0; i < D; i++){ const piv = A2[i][i]; for(let r = i + 1; r < D; r++){ const f = A2[r][i]/piv; if(!f) continue; const Ri = A2[i], Rr = A2[r]; for(let j = i; j < D; j++) Rr[j] -= f*Ri[j]; U[r] -= f*U[i]; } }
  for(let i = D - 1; i >= 0; i--){ let s = U[i]; for(let j = i + 1; j < D; j++) s -= A2[i][j]*U[j]; U[i] = s/A2[i][i]; }
  let smax = 0;
  ms.forEach(m => { const ef = []; for(let e = 0; e < NE; e++){ const { k, Tm } = ke(nodes[m.ids[e]], nodes[m.ids[e + 1]]), d = dofs(m.ids[e], m.ids[e + 1]), ul = [];
      for(let p = 0; p < 6; p++){ let s = 0; for(let q = 0; q < 6; q++) s += Tm(p, q)*U[d[q]]; ul.push(s); }
      ef.push(k.map(row => row.reduce((s, v, q) => s + v*ul[q], 0))); }
    /* 스테이션 값 = 양옆 요소 끝 값 평균. N 인장 +, M 은 국부 +y(부재 방향을 90° 돌린 쪽) 섬유를 압축하는 방향이 + → σ = N/A − M y/I */
    m.st = m.ids.map((id, i) => { const a = i > 0 ? [ef[i - 1][3], ef[i - 1][5]] : null, b = i < NE ? [-ef[i][0], -ef[i][2]] : null, v = a && b ? [(a[0] + b[0])/2, (a[1] + b[1])/2] : (a || b);
      const st = { x:nodes[id][0], y:nodes[id][1], ux:U[3*id], uy:U[3*id + 1], sN:v[0]/Ar, sM:v[1]*c/I }; smax = Math.max(smax, Math.abs(st.sN) + Math.abs(st.sM)); return st; }); });
  const corner = n => { const i = nid(C[n]); return [C[n][0], C[n][1], U[3*i], U[3*i + 1]]; };
  return (cache[diag] = { ms, smax, h, sway:U[3*nid(C.t0)], corner }); }; })();
/* 칸 관 그리기: 부재마다 스테이션을 따라 원 단면(20 칸) 관. 정점 색 = 그 섬유의 응력 |N/A − M c cosφ / I| (유한요소 결과처럼 한 관 안에서도 변함) */
function cellTubes(kit, root, S, u0, fe, r, A){
  const T = kit.T, NR = 20, mat = kit.toon(0xffffff, {vertexColors:true}), out = [], w = new T.Vector3();
  fe.ms.forEach(m => { const ns = m.st.length, pos = new Float32Array(ns*NR*3), col = new Float32Array(ns*NR*3), idx = [];
    for(let i = 0; i < ns - 1; i++) for(let j = 0; j < NR; j++){ const a = i*NR + j, b = i*NR + (j + 1)%NR; idx.push(a, a + NR, b, b, a + NR, b + NR); }   /* S 가 u 를 뒤집어(거울) 감는 순서도 뒤집음 */
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(idx);
    root.add(kit.part(g, mat, {edges:0})); out.push({ m, g, c:new T.Vector3() }); });
  const P = (s, k, sc) => [u0 + (s.x + sc*k*s.ux)/fe.h*A, (s.y + sc*k*s.uy)/fe.h*A];
  function set(k, sc, sMax, mix){ out.forEach(o => { const st = o.m.st, ns = st.length, Q = st.map(s => P(s, k, sc)), pos = o.g.attributes.position.array, col = o.g.attributes.color.array;
      for(let i = 0; i < ns; i++){ const a = Q[Math.max(0, i - 1)], b = Q[Math.min(ns - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], L = Math.hypot(tx, ty), nx = -ty/L, ny = tx/L;
        for(let j = 0; j < NR; j++){ const f = 2*Math.PI*j/NR, cf = Math.cos(f), q = 3*(i*NR + j);
          w.copy(S(Q[i][0] + r*cf*nx, Q[i][1] + r*cf*ny, r*Math.sin(f))); pos[q] = w.x; pos[q + 1] = w.y; pos[q + 2] = w.z;
          const cc = mix(k*Math.abs(st[i].sN - st[i].sM*cf)/sMax); col[q] = cc.r; col[q + 1] = cc.g; col[q + 2] = cc.b; } }
      o.g.attributes.position.needsUpdate = true; o.g.attributes.color.needsUpdate = true; o.g.computeVertexNormals(); o.g.computeBoundingSphere(); o.c.copy(S(Q[ns >> 1][0], Q[ns >> 1][1], 0)); }); }
  const cornerAt = (n, k, sc) => { const c = fe.corner(n); return S(u0 + (c[0] + sc*k*c[2])/fe.h*A, (c[1] + sc*k*c[3])/fe.h*A, 0); };
  return { set, out, cornerAt };
}
/* 벌집 판 응력 (12-08): 평면 응력 Q4 유한요소 40 × 40, ν 0.3, 아래 변 고정, 왼쪽 변 위 10 % 에 옆 하중 (scratchpad fe/plate.py).
   등방 선형이라 분포는 E 와 무관. 폰 미제스 응력을 20 × 20 칸으로 평균, 최대 = 1 (255) 로 나눈 값. 행 = 아래 → 위, 열 = 왼쪽(하중 쪽) → 오른쪽 */
const PLATE_VM = 'a5775f4e4138302b2928292c30363c454f5e75a38e796352453b34302d2d2e31353a41495362768a7f726152463d3733313233363a3e444b54606d79756a5d50463e39363536373a3d41464c535b646c6d63584d443d393738393b3d4043474b50555b62675d5248413b39383a3b3e40424547494c4f535961574d443d3938393b3e40424445464748494c505c52473f393637393c3f42444545454544444447584d423a3534363a3e41434545454442403e3d3f55493d343132363a3f4245464544423f3c3936365244382f2d30363c404446464543403c38332f2e5040322a2a30373e4245464644413d39332e2925503c2c262a323a4044464645423f3a352f29221d503826242d373f4446474644403b36302a231c1652322329343e4447484745413d37312b241d160f532c283641484b4b4a47433e38322c251e18110a5234414c5254534f4b46403a332d261f18120c05776a6a6a67625c544c443d352d261f18120c0702c5aa9c8f8174675a4e433930271f18120c070301fff1d6b99f8874625344372c2118100a05020100';

/* --- 그림 2: 화면 좌표(u 오른쪽, v 위)로 만들고 3D 에 놓음 (옆 시점 = 차 앞이 화면 왼쪽 → u = −X) --- */
function CELL_BUILD(kit){
  const { T, scene, M, part, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const S = (u, v, z) => new T.Vector3(-u, v, z || 0);
  const r = 0.028, A = 1.0;   /* 관 반지름 · 칸 크기 */
  const cT = 0x2f7de1, cC = 0xe5482f;   /* 인장 파랑 · 압축 빨강 (범례 글자와 같은 색) */
  /* 응력 색 (무지개): v = |섬유 응력| / 대각 칸 최대 (FE_CELL) → 파랑 → 하늘 → 초록 → 노랑 → 빨강 */
  const jet = v => { const x = 0.12 + 0.88*Math.min(1, Math.max(0, v)), f = a => Math.min(1, Math.max(0, 1.5 - Math.abs(4*x - a)));
    const c = new T.Color(f(3), f(2), f(1)), h = {}; c.getHSL(h); return c.setHSL(h.h, 0.42, 0.68); };   /* 채도 · 밝기를 눌러 눈부심 줄임 */
  const own = () => kit.toon(0xffffff);
  function ground(u0){ const g = new T.Group(); const bar = part(new T.BoxGeometry(A + 0.5, 0.05, 0.12).translate(0, -0.025 - r, 0), M.dark, {edges:30}); g.add(bar);
    for(let k = 0; k < 12; k++){ const h = part(cylBetween(S(-0.7 + k*0.13, -r - 0.05), S(-0.78 + k*0.13, -r - 0.15), 0.008, 8), M.dark, {edges:0}); g.add(h); }
    g.position.copy(S(u0 + A/2, 0)); root.add(g); }
  function pin(){ const s = part(new T.SphereGeometry(r*1.7, 20, 14), M.alloy, {edges:0}); root.add(s); return s; }
  /* 왼쪽 = 사각형 칸 (노드 용접 강절점: 모서리 90° 유지, 관이 S자로 휨), 오른쪽 = 대각 부재 칸. 둘 다 같은 하중 · 같은 응력 눈금 (FE_CELL) */
  const u1 = 0, u2 = 1.7;
  ground(u1); ground(u2);
  const feS = FE_CELL(0), feT = FE_CELL(1), SMAX = feT.smax, SC = 0.3*feS.h/feS.sway;   /* 12-08: 눈금 = 대각 칸 최대 (모노코크 카드와 같음). 사각형 칸은 최대 13.4 배라 대부분 눈금 끝(빨강)에서 잘림 */   /* 변형 배율: 사각형 칸이 칸 크기의 30 % 밀리게 (같은 배율이면 대각 칸은 1/28.7) */
  const sq = cellTubes(kit, root, S, u1, feS, r, A), tr = cellTubes(kit, root, S, u2, feT, r, A), CN = ['b0', 'b1', 't1', 't0'];
  const sqP = CN.map(pin), trP = CN.map(pin);
  /* 힘 0 = 기존 강관 회백색, 힘이 붙을수록 무지개 색으로 (0 ~ 0.15 사이에서 섞임) */
  const STEEL = M.steel.color.clone(), mix = v => STEEL.clone().lerp(jet(v), Math.min(1, Math.max(0, v/0.15)));
  /* 옆 하중 화살표 (범례형): 왼쪽 위 노드를 오른쪽으로 */
  const arrow = mk => { const g = new T.Group(); const red = new T.MeshBasicMaterial({color:0x3a4550}); const sh = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.3, 12), red); sh.rotation.z = Math.PI/2; sh.position.x = 0.15; g.add(sh);
    const c = new T.Mesh(new T.ConeGeometry(0.04, 0.09, 16), red); c.rotation.z = Math.PI/2; c.position.x = -0.015; g.add(c); root.add(g); return g; };
  const ar1 = arrow(), ar2 = arrow();
  /* u: 0 → 1 → 0 한 주기. 하중 크기 k = 0.5 − 0.5 cos(2πu) */
  function pose(u){ const k = 0.5 - 0.5*Math.cos(2*Math.PI*u);
    sq.set(k, SC, SMAX, mix); tr.set(k, SC, SMAX, mix);
    CN.forEach((n, i) => { sqP[i].position.copy(sq.cornerAt(n, k, SC)); trP[i].position.copy(tr.cornerAt(n, k, SC)); });
    ar1.position.copy(sqP[3].position); ar1.position.x += 0.1; ar1.scale.setScalar(0.4 + 0.6*k);
    ar2.position.copy(trP[3].position); ar2.position.x += 0.1; ar2.scale.setScalar(0.4 + 0.6*k);
  }
  pose(0);
  const bar5 = [0, 0.15, 0.4, 0.7, 1].map(v => '#' + mix(v).getHexString()).join(',');
  const overlay = `<div class="ink-cbar"><b>이용률</b><span>0</span><i style="background:linear-gradient(to right,${bar5})"></i><span>큼</span></div>`;
  return { root, pose, overlay,
    callouts:[
      { name:'사각형 칸: 관이 휘며 크게 밀림', at:v => v.copy(sq.out[0].c), side:'B' },
      { name:'대각 부재를 넣은 칸: 모양 유지', at:v => v.copy(tr.out[0].c), side:'B' },
      { name:'대각 부재: 인장', at:v => v.copy(tr.out[4].c).lerp(tr.out[3].c, 0.15), side:'T' },
      { name:'상단 · 우측 부재: 압축', at:v => v.copy(tr.out[3].c).lerp(tr.out[2].c, 0.5), side:'T' },
    ],
    legends:[ { obj:ar1, text:'횡하중', color:'#3a4550', anchor:[0.2, 0, 0], dx:-22, dy:-20 }, { obj:ar2, text:'같은 횡하중', color:'#3a4550', anchor:[0.2, 0, 0], dx:-36, dy:-20 } ] };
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
      { obj:top, text:'카울 없음: 관 주위에서 유동 박리', color:'#3a4550', anchor:[3.02, 0.93, ZF], dx:0, dy:0 },
      { obj:bot, text:'카울 있음: 노즈에서 상 · 하로 분기, 부착 유동', color:'#3a4550', anchor:[3.02, 0.93, ZF], dx:0, dy:0 },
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
      { obj:lam[1], text:'상면: 압축', color:'#c0392b', anchor:[0.60, 0.66, 0], dx:0, dy:0 }, { obj:lam[0], text:'하면: 인장', color:'#2f6fd0', anchor:[0.60, 0.30, 0], dx:0, dy:0 } ] };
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
  const b0 = S(u1, 0), b1 = S(u1 + A, 0), t0 = S(u1, A), t1 = S(u1 + A, A);
  const feT = FE_CELL(1), tr = cellTubes(kit, root, S, u1, feT, r, A);   /* 대각 칸: 스페이스 프레임 그림 2와 같은 해석 (변형은 그리지 않음) */
  /* 같은 눈금 = 이용률(응력 ÷ 허용 응력), 최대 = 대각 칸 최대. 가정: 강관 항복 305 MPa, 탄소 외피 두 장 합 3 mm · 허용 400 MPa.
     판 최대 폰 미제스 = 26.07 Pa/N (두께 1 m) ÷ 0.003 = 8.7e3 Pa/N → 이용률 2.2e-5, 대각 칸 1.27e4 Pa/N ÷ 305 MPa = 4.2e-5 → 판 = 칸의 0.52 배 (판 가운데는 약 1/7.6) */
  const PAN_K = (26.067/0.003/400e6)/(feT.smax/305e6);
  [b0, b1, t0, t1].forEach(p => { const s = part(new T.SphereGeometry(r*1.7, 20, 14), M.alloy, {edges:0}); s.position.copy(p); root.add(s); });
  /* 오른쪽: 벌집 판 정면 (두께 0.03), 오른쪽 아래 모서리는 외피를 벗김 */
  const PT = 0.03, PEEL = (x, y) => Math.pow((x - (u2 + A))/0.42, 2) + Math.pow(y/0.36, 2) < 1;   /* x, y = 판 위 (u, v) */
  const skinM = kit.toon(0xffffff, {side:2, vertexColors:true}), pos = [], vmv = [], N = 60;
  const vmAt = (x, y) => { const g = 20, fx = Math.min(g - 1.001, Math.max(0, x*g - 0.5)), fy = Math.min(g - 1.001, Math.max(0, y*g - 0.5)), i = Math.floor(fx), j = Math.floor(fy), tx = fx - i, ty = fy - j;
    const V = (ii, jj) => parseInt(PLATE_VM.substr(2*(jj*g + ii), 2), 16)/255; return (V(i, j)*(1 - tx) + V(i + 1, j)*tx)*(1 - ty) + (V(i, j + 1)*(1 - tx) + V(i + 1, j + 1)*tx)*ty; };   /* 판 위 (0~1, 0~1) → 폰 미제스 (최대 1) */
  for(let i = 0; i < N; i++) for(let j = 0; j < N; j++){ const ua = u2 + A*i/N, ub = u2 + A*(i + 1)/N, va = A*j/N, vb = A*(j + 1)/N; if(PEEL((ua + ub)/2, (va + vb)/2)) continue;
    const q = [S(ua, va, PT/2), S(ub, va, PT/2), S(ub, vb, PT/2), S(ua, vb, PT/2)]; const uv = [[ua, va], [ub, va], [ub, vb], [ua, vb]]; [0, 2, 1, 0, 3, 2].forEach(k => { pos.push(q[k].x, q[k].y, q[k].z); vmv.push(vmAt((uv[k][0] - u2)/A, uv[k][1]/A)); }); }
  const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); fg.computeVertexNormals(); fg.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(pos.length), 3));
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
  function pose(u){ const k = 0.5 - 0.5*Math.cos(2*Math.PI*u);
    ar1.position.copy(t0); ar1.position.x += 0.1; ar1.scale.setScalar(0.4 + 0.6*k);
    ar2.position.copy(S(u2, A)); ar2.position.x += 0.1; ar2.scale.setScalar(0.4 + 0.6*k);
    tr.set(k, 0, feT.smax, mixS);
    { const c = fg.attributes.color.array; vmv.forEach((v, i) => { const cc = mixC(k*v*PAN_K).multiplyScalar(0.8); c[3*i] = cc.r; c[3*i + 1] = cc.g; c[3*i + 2] = cc.b; }); fg.attributes.color.needsUpdate = true; } }   /* 넓은 평면은 툰 밝은 단에 걸려 관보다 밝게 보여 0.8 배 */
  pose(0);
  const bar5 = [0, 0.15, 0.4, 0.7, 1].map(v => '#' + mixS(v).getHexString()).join(',');
  const overlay = `<div class="ink-cbar"><b>이용률</b><span>0</span><i style="background:linear-gradient(to right,${bar5})"></i><span>큼</span></div>`;
  return { root, pose, overlay,
    callouts:[
      { name:'스페이스 프레임: 관(선 부재)으로 하중 전달', at:v => v.copy(tr.out[0].c), side:'B' },
      { name:'모노코크: 판(셸) 전체로 하중 전달', at:v => v.copy(S(u2 + 0.35, 0.02, PT/2)), side:'B' },
      { name:'허니콤 코어 (외피 제거)', at:v => v.copy(S(u2 + A - 0.12, 0.10, 0.005)), side:'T' },
      { name:'단면: 외피 · 코어 · 내피', at:v => v.copy(coreSlab.position).setY(A*0.8), side:'T' },
    ],
    legends:[ { obj:ar1, text:'횡하중', color:'#3a4550', anchor:[0.2, 0, 0], dx:-22, dy:-20 }, { obj:ar2, text:'같은 횡하중', color:'#3a4550', anchor:[0.2, 0, 0], dx:-36, dy:-20 } ] };
}

/* ============================================================
   프레임 시스템 · 브래킷 카드 그림 2장 (2026-12-01 확정)
   - 그림 1: 왼쪽 로워 암 안쪽 고정점 둘(노드 Fb · Ab). 너트 → 볼트 → A암 순서로 분해했다가 거꾸로 조립 (반복 애니메이션). 수평 브래킷 두 장을 세로 관 모양대로 깎아(노칭) 감싸 용접(아래 판은 가로 관 위),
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
/* 로드엔드 = REF4 A암 안쪽 로드엔드 그대로 (RODEND_REF4: STEP 에서 뽑은 하우징(눈 반지름 11 · 두께 9 mm, 나사 몸통 포함) · 볼(지름 16 · 폭 12 mm, M8 구멍) · 고정 너트).
   지역 좌표: X = 나사 몸통 방향, Z = 볼트 축, 원점 = 볼 중심. sc = 크기 배율 (그림 1 = 1). 자식 순서 [하우징, 볼, 고정 너트] (볼은 볼트 축에 그대로 둘 수 있게 따로) */
const RE_GEO = {};
function reGeo(T, key){ if(!RE_GEO[key]){ const t = atob(RODEND_REF4[key]), b = new Uint8Array(t.length); for(let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i);
    const dv = new DataView(b.buffer), nv = dv.getUint32(0, true), nf = dv.getUint32(4, true), P = new Float32Array(nv*3), I = new Uint32Array(nf*3);
    for(let i = 0; i < nv*3; i++) P[i] = dv.getInt16(8 + 2*i, true)*1e-5;
    let o = 8 + nv*6; o += (4 - o % 4) % 4; for(let i = 0; i < nf*3; i++) I[i] = dv.getUint16(o + 2*i, true);
    const g = creasedGeo(T, P, I, 30); g.userData.inkPI = I; RE_GEO[key] = g; }
  const g = RE_GEO[key].clone(); g.userData.inkPI = RE_GEO[key].userData.inkPI; return g; }
function ROD_END(kit, sc){ const { T, M, part } = kit; const g = new T.Group(), k = sc || 1;
  g.add(part(reGeo(T, 'house').scale(k, k, k), M.alloy, {edges:35}), part(reGeo(T, 'ball').scale(k, k, k), M.steel, {edges:30}), part(reGeo(T, 'nut').scale(k, k, k), M.dark, {edges:30}));
  return g; }
/* 로드엔드 놓기: 위치 p, 볼트 축 ax, 몸통 방향 dir (ax 에 수직으로 맞춤) */
function placeRod(T, g, p, ax, dir){ const Z = ax.clone().normalize(), Xd = dir.clone().addScaledVector(Z, -dir.dot(Z)).normalize(), Y = Z.clone().cross(Xd);
  g.matrixAutoUpdate = true; g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(Xd, Y, Z)); g.position.copy(p); }
function BRACKET_BUILD(kit){
  const { T, scene, M, part, ghost, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const F = FRAME_GEO(T), N = FRAME_NODES, RT = F.r2;
  const ZC = 0.036, TP = 0.004, GAP = 0.0105, RTIP = 0.0125, WB = 0.006;   /* WB = 로드엔드 볼 반폭 (REF4 12 mm) */
  const fL = new T.Vector3(1.62, 0.15, 0.55);   /* 로워 암 바깥 끝 (볼조인트) */
  /* 고정점 두 곳: 로워 암 뒷다리 = 노드 Fb (위로 프론트 롤후프 다리), 앞다리 = 노드 Ab (위로 세로 관 Ab → As) */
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
    const h = new T.Path(); h.absarc(0, ZC, 0.0042, 0, Math.PI*2, true); s.holes.push(h); return s; };   /* M8 볼트 구멍 */
  const arm = new T.Group(); root.add(arm);   /* A암 (로드엔드 둘 · 스페이서 · 관): 분해 때 바깥(+z)으로 빠짐 */
  const parts = PIV.map(n => {
    const PY = n[1] + RT + TP + 0.0105 - 0.0005, PZ = n[2] + ZC, yLo = PY - GAP - TP/2, yHi = PY + GAP + TP/2;
    const plate = y => { const g = new T.ExtrudeGeometry(bShape(), {depth:TP, bevelEnabled:false, curveSegments:32}); g.translate(0, 0, -TP/2); g.rotateX(Math.PI/2); g.translate(n[0], y, n[2]); return part(g, M.hero, {edges:30}); };
    const pHi = plate(yHi); root.add(plate(yLo), pHi);
    const yC = (r, y0, y1, k) => new T.CylinderGeometry(r, r, y1 - y0, k || 16).rotateY(Math.PI/6).translate(n[0], (y0 + y1)/2, PZ);
    /* 볼트 + 머리 (위에서 빠짐), 너트 (아래로 빠짐) */
    const yNb = yLo - TP/2 - 0.0065, yEnd = yNb - 0.004;   /* M8 (REF4 로드엔드 볼 구멍 8 mm): 너트 아래면, 볼트 끝 = 너트 밖으로 3 피치(1.25 mm × 3) */
    const bolt = new T.Group(); bolt.add(part(boltGeo(T, 0.004, yEnd, yHi + TP/2, true, 0.0075, 0.0055, 0.00125, yEnd + 0.0006, yEnd + 0.02).translate(n[0], 0, PZ), M.dark, {edges:0})); root.add(bolt);
    const nut = new T.Group(); nut.add(part(hexNut(T, 0.0075, 0.0065, 0.0041, yNb + 0.00325), M.dark, {edges:30})); nut.position.set(n[0], 0, PZ); root.add(nut);   /* 볼트 축에서 돌도록 축 위에 둠 */
    /* 스페이서(부싱): 볼트가 지나도록 가운데 구멍 (바깥 6.5 · 구멍 4.2 mm 반지름) */
    const bush = (y0, y1) => { const sh = new T.Shape(); sh.absarc(0, 0, 0.0065, 0, Math.PI*2, false); const h = new T.Path(); h.absarc(0, 0, 0.0042, 0, Math.PI*2, true); sh.holes.push(h);
      return new T.ExtrudeGeometry(sh, {depth:y1 - y0, bevelEnabled:false, curveSegments:24}).rotateX(-Math.PI/2).translate(n[0], y0, PZ); };
    [[yLo + TP/2, PY - WB], [PY + WB, yHi - TP/2]].forEach(([a, b]) => arm.add(part(bush(a, b), M.steel, {edges:30})));
    const P = new T.Vector3(n[0], PY, PZ), rod = ROD_END(kit, 1); arm.add(rod); placeRod(T, rod, P, new T.Vector3(0, 1, 0), fL.clone().sub(P));
    const dh = fL.clone().sub(P).setY(0).normalize();
    return { P, dh, yHi, bolt, nut, pHi, n }; });
  /* 로워 암 = 너클 그림과 같은 REF4 메시(armL). 안쪽 로드엔드는 이 그림의 로드엔드를 쓰므로 메시에서 볼 중심 4 cm 안은 지움.
     REF4 볼 중심(LIr · LIf) · 볼조인트(LBJ) → 이 그림의 볼 중심 두 곳 · 바깥 끝(fL) 으로 옮김 (12-03 부품 통일) */
  { const H = SUSP_HP.F, V3 = a => new T.Vector3(...a), basis = (a, b, c) => { const e1 = b.clone().sub(a).normalize(), e2 = c.clone().sub(a); e2.addScaledVector(e1, -e2.dot(e1)).normalize(); return new T.Matrix4().makeBasis(e1, e2, e1.clone().cross(e2)); };
    const s0 = [V3(H.LIr), V3(H.LIf), V3(H.LBJ)], s1 = [parts[0].P, parts[1].P, fL];
    const Mx = new T.Matrix4().makeTranslation(s1[0].x, s1[0].y, s1[0].z).multiply(basis(...s1)).multiply(basis(...s0).invert()).multiply(new T.Matrix4().makeTranslation(-s0[0].x, -s0[0].y, -s0[0].z));
    const g0 = r4Geo(T, 'armL').toNonIndexed(), A0 = g0.attributes.position.array, keep = [], c = new T.Vector3();
    for(let i = 0; i < A0.length; i += 9){ c.set((A0[i] + A0[i + 3] + A0[i + 6])/3, (A0[i + 1] + A0[i + 4] + A0[i + 7])/3, (A0[i + 2] + A0[i + 5] + A0[i + 8])/3); if(c.distanceTo(s0[0]) > 0.04 && c.distanceTo(s0[1]) > 0.04) for(let k = 0; k < 9; k++) keep.push(A0[i + k]); }
    const ga = new T.BufferGeometry(); ga.setAttribute('position', new T.Float32BufferAttribute(keep, 3)); ga.applyMatrix4(Mx); ga.computeVertexNormals();
    arm.add(part(ga, M.steel, {edges:35})); }
  /* 어퍼 암 (고스트, 위치만) */
  ARM_PTS().slice(2, 4).forEach(([a, b]) => gT(new T.Vector3(...a), new T.Vector3(...b), 0.0095, 0.3));
  /* 분해 → 조립 (한 주기 u 0 → 1): 머묾 → 너트가 돌며 나사산에서 풀림(오른나사: 아래에서 보면 반시계) → 너트 아래 · 볼트 위로 → A암 바깥으로 → 머묾 → 거꾸로(조립은 너트가 돌며 조여짐) */
  const ease = t => t < 0 ? 0 : t > 1 ? 1 : t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2;
  const seg = (u, a, b) => ease((u - a)/(b - a));
  function pose(u){ const o = u < 0.5 ? u : 1 - u;   /* 앞 반은 분해, 뒤 반은 같은 길을 거꾸로 */
    const eR = seg(o, 0.06, 0.20), eN = seg(o, 0.20, 0.28), eA = seg(o, 0.29, 0.40);   /* 너트 풀기 → 너트(아래) · 볼트(위) → A암 */
    const TH = 0.0105, NT = 3;   /* 나사가 물린 길이 = 너트 높이 6.5 + 볼트 끝 4 mm. 실제 M8(1.25 mm)이면 8바퀴 남짓 → 그림은 3바퀴로 줄임 */
    parts.forEach(q => { q.nut.rotation.y = -2*Math.PI*NT*eR; q.nut.position.y = -TH*eR - (0.045 - TH)*eN; q.bolt.position.y = 0.06*eN; });
    arm.position.set(0, 0, 0.10*eA); }
  pose(0);
  const [qF, qA] = parts;
  return { root, pose,
    callouts:[
      { name:'브래킷', at:v => v.set(qF.n[0], qF.yHi + TP/2, qF.n[2] + ZC + 0.008), side:'T' },   /* 뒤 고정점(Fb) 위 판 끝 */
      { name:'볼트 · 너트', at:v => v.set(qA.n[0] + 0.006, qA.yHi + TP/2 + 0.004, qA.P.z + 0.004).add(qA.bolt.position), side:'T' },   /* 앞 고정점(Ab) 볼트 머리 */
      { name:'로워 암 로드엔드', at:v => v.copy(qA.P).addScaledVector(qA.dh, 0.03).setY(qA.P.y + 0.0055).add(arm.position), side:'B' },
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
  const K = 5, RBo = 0.020, BX = 0.42, D0 = 0.008, tp = 0.05;   /* 볼트 M8 × 그림 배율 5 */   /* D0 = 한 장 쪽 볼 가운데 처짐 (보이도록 과장, 기울기와 같은 배율) */
  const ballW = 2*0.006*K, gapS = 0.03, a = gapS + ballW/2;   /* REF4 로드엔드 볼 폭 12 mm */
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
    if(kind === 1){ uc = tp + gapS + ballW/2; nb = tp + gapS + ballW; u0 = 0; u1 = nb + 0.0325 + 0.019; spacers = [[tp, tp + gapS]];
      wFn = u => { const s = u - tp; if(s <= 0) return 0; if(s <= a) return s*s*(3*a - s)/(2*a*a*a); return 1 + 1.5*(s - a)/a; };
      mFn = u => { const s = u - tp; return s > 0 && s < a ? (a - s)/a : 0; }; }
    else { uc = tp + spD + ballW/2; nb = 2*tp + 2*spD + ballW; u0 = 0; u1 = nb + 0.0325 + 0.019; spacers = [[tp, tp + spD], [tp + spD + ballW, tp + 2*spD + ballW]];
      const xa = tp/2; wFn = u => { const x = (u - xa)/L; return x <= 0 || x >= 1 ? 0 : ratioW*16*x*x*(1 - x)*(1 - x); };
      mFn = u => { const x = (u - xa)/L; return x <= 0 || x >= 1 ? 0 : ratioM*Math.abs(6*x - 1 - 6*x*x); }; }
    /* 볼트: 세로 원통 80칸, 하중 방향(+sx)으로 휨, 꼭짓점 색 = 굽힘 응력 */
    const PIT = 0.00625;   /* M8 피치 1.25 mm × 그림 배율 */
    const bg = boltGeo(T, RBo, u0, u1, false, 0.0375, 0.0275, PIT, u1 - 0.13, u1 - 0.003), base = bg.attributes.position.array.slice();   /* 머리 = 아래 판 밑면, 나사부 = 끝에서 26 mm × 5, 너트 밖 4 피치 */
    bg.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(base.length), 3));
    const bolt = part(bg, kit.toon(0xffffff, {vertexColors:true}), {edges:0}); bolt.position.copy(W(BX, 0, 0.07)); G.add(bolt);
    /* 볼트 양 끝 모서리 선 (12-08): 꼭짓점 색 · 휨 때문에 모서리 선을 자동으로 못 그려 끝이 잘려 보임 → 머리 밑면 · 머리 윗면(육각) · 나사 끝(원) 둘레를 선으로, 휨을 따라 움직임 */
    const eB = [], ring = (rr, y, n, a0) => { for(let j = 0; j < n; j++){ const q0 = a0 + j/n*Math.PI*2, q1 = a0 + (j + 1)/n*Math.PI*2; eB.push(rr*Math.cos(q0), y, rr*Math.sin(q0), rr*Math.cos(q1), y, rr*Math.sin(q1)); } };
    ring(0.0375, u0 - 0.0275, 6, 0); ring(0.0375, u0, 6, 0); ring(RBo, u1, 24, 0);
    const eG = new T.BufferGeometry(); eG.setAttribute('position', new T.Float32BufferAttribute(eB.slice(), 3)); const eL = new T.LineSegments(eG, kit.lineMat); bolt.add(eL);
    const nut = new T.Group(), AF = 0.0375*Math.cos(Math.PI/6);   /* 너트 단면: 볼트 축을 지나는 면으로 자른 두 조각 (맞변 거리 / 2 → 구멍) */
    [-1, 1].forEach(sd => { const w = AF - RBo, b = part(new T.BoxGeometry(w, 0.0325, 0.02), M.dark, {edges:30}); b.position.set(sd*(RBo + w/2), 0, 0); nut.add(b); });
    nut.userData.u = nb + 0.01625; nut.position.copy(W(BX, nut.userData.u, 0.07)); G.add(nut);   /* 너트 = 맨 위에 맞닿음, 볼트와 같은 축 */
    const sp = spacers.map(([y0, y1]) => yCyl(0.0325, y0, y1, 20, M.steel, 0));
    /* 로드엔드 (그림 1과 같은 모양, 5배): 볼트 축 = 세로, 몸통 = 화면 오른쪽 */
    const rod = ROD_END(kit, K); G.add(rod);
    const ar = (() => { const g = new T.Group(), m = new T.MeshBasicMaterial({color:0x3a4550}); const s = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.14, 12).rotateZ(Math.PI/2).translate(-0.07, 0, 0), m); g.add(s);
      const c = new T.Mesh(new T.ConeGeometry(0.035, 0.08, 16).rotateZ(Math.PI/2).translate(-0.17, 0, 0), m); g.add(c); G.add(g); return g; })();   /* −x = 화면 오른쪽 */
    function pose(k){ const p = bg.attributes.position.array, c = bg.attributes.color.array;
      for(let i = 0; i < p.length; i += 3){ const u = base[i + 1]; p[i] = base[i] - k*D0*wFn(u); const col = mix(k*mFn(u)*Math.abs(base[i])/RBo); c[i] = col.r; c[i + 1] = col.g; c[i + 2] = col.b; }
      bg.attributes.position.needsUpdate = true; bg.attributes.color.needsUpdate = true; bg.computeVertexNormals();
      { const q = eG.attributes.position.array; for(let i = 0; i < q.length; i += 3) q[i] = eB[i] - k*D0*wFn(eB[i + 1]); eG.attributes.position.needsUpdate = true; }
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
      { name:'단일 전단: 굽힘 모멘트가 판 면에 집중', at:wp(cA, BX - 0.12, 0.025), side:'B' },
      { name:'이중 전단: 볼트 굽힘 모멘트가 작음', at:wp(cB, BX - 0.12, 0.025), side:'B' },
      { name:'로드엔드', at:v => cB.rod.localToWorld(v.set(0.2, 0, 0.03)), side:'T' },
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
/* 드라이버 모델 (12-07): 키 174 cm(헬멧 없이) 남성, 체절 길이 = 도구 1 과 같은 de Leva 1996 표(키 1741 mm) × 1740/1741.
   REF4 시트(SEAT_DX 만큼 앞으로)에 앉힘. 12-08: 헬멧 가운데 = REF4 헤드레스트 패드 가운데 높이(0.753 m)가 되게 앉음 (12-07 의 엉덩이를 앞으로 뺀 자세보다 82 mm 뒤 · 69 mm 높게).
     등 윗부분(경추 7번에서 250 mm)은 등받이 면(수평에서 50°)에 닿고 경추 7번 = 등받이 위 끝(높이 0.569), 허리 아래는 수평에서 41.6° 로 앞으로 빠져 엉덩이가 앉는 판에 닿음 (Python 으로 풂, 엉덩이 눌림 13 mm 는 이전과 같게).
   몸 폭 (12-08): 사이즈코리아 8차 20대 남성 체형별 대표값 — 어깨너비(어깨가쪽점 사이) 약 402, 가슴너비 약 315, 엉덩이너비 약 330 mm. 두께는 성인 남성 평균 근사(그림용). 좌표: x 앞 +, y 위 +, z 왼쪽 +. 몸통 = 등뼈 곡선을 따라 타원 단면(등 쪽 평평)을 이은 덩어리, 팔다리 = 굵기가 줄어드는 캡슐 */
const DRV = (() => { const k = 1740/1741, L = { hn:0.2429*k, tr:0.6033*k, ua:0.2817*k, fa:0.2689*k, th:0.4222*k, sk:0.4340*k, ft:0.2581*k };
  const B0 = [1.056, 0.118], B1 = [0.683, 0.569], bl = Math.hypot(B1[0] - B0[0], B1[1] - B0[1]), ds = [(B1[0] - B0[0])/bl, (B1[1] - B0[1])/bl];   /* 시트 등받이 면 (가운데, 아래 → 위) */
  const tC7 = Math.sqrt(L.tr*L.tr - 0.115*0.115), LT = 0.25, C7 = [B0[0] + ds[0]*(0.569 - B0[1])/ds[1], 0.569];   /* 경추 7번(등 표면) · 등받이에 닿는 길이 */
  const aS = Math.atan2(ds[1], ds[0]), aL = Math.PI - 41.6*Math.PI/180, tK = tC7 - LT;   /* 등뼈 방향(위쪽): 등 윗부분 = 등받이, 허리 아래 = 27.5° */
  const ang = t => { const f = Math.min(1, Math.max(0, (t - (tK - 0.07))/0.14)); return aL + (aS - aL)*f*f*(3 - 2*f); };
  /* 등 표면 곡선: 경추 7번에서 아래로 적분 (등받이 쪽이 정확히 닿게) */
  const DT = 0.002, T0 = -0.10, T1 = tC7 + 0.03, NB = Math.round((T1 - T0)/DT), BB = new Array(NB + 1);
  { let i7 = Math.round((tC7 - T0)/DT); BB[i7] = C7.slice(); for(let i = i7 - 1; i >= 0; i--){ const a = ang(T0 + (i + 0.5)*DT); BB[i] = [BB[i + 1][0] - DT*Math.cos(a), BB[i + 1][1] - DT*Math.sin(a)]; }
    for(let i = i7 + 1; i <= NB; i++){ const a = ang(T0 + (i - 0.5)*DT); BB[i] = [BB[i - 1][0] + DT*Math.cos(a), BB[i - 1][1] + DT*Math.sin(a)]; } }
  const fr = t => { const u = Math.min(NB - 1e-9, Math.max(0, (t - T0)/DT)), i = Math.floor(u), f = u - i, a = ang(t), j = Math.min(NB, i + 1);
    return { p:[BB[i][0] + (BB[j][0] - BB[i][0])*f, BB[i][1] + (BB[j][1] - BB[i][1])*f], d:[Math.cos(a), Math.sin(a)], n:[Math.sin(a), -Math.cos(a)] }; };   /* d: 등을 따라 위, n: 등에서 앞으로 */
  const at = (t, nc) => { const F = fr(t); return [F.p[0] + F.n[0]*nc, F.p[1] + F.n[1]*nc]; };
  /* 몸통 단면 [t(등 따라 m), 반폭 a, 반두께 b]: 골반 → 허리 → 가슴 → 어깨선 → 승모(낮게) → 목 밑 */
  const SEC = [[-0.06, 0.145, 0.095], [0, 0.160, 0.108], [0.12, 0.142, 0.098], [0.25, 0.146, 0.104], [0.36, 0.152, 0.114], [0.45, 0.157, 0.110], [0.50, 0.155, 0.100], [tC7 - 0.05, 0.135, 0.082], [tC7 - 0.02, 0.095, 0.066], [tC7, 0.07, 0.056], [tC7 + 0.012, 0.0, 0.03]];
  const sec = t => { if(t <= SEC[0][0]) return SEC[0]; const n = SEC.length; if(t >= SEC[n - 1][0]) return SEC[n - 1];   /* 3차 에르미트 (마디에서 기울기 이어짐 → 가슴 면이 울퉁불퉁하지 않음) */
    let i = 1; while(t > SEC[i][0]) i++; const a = SEC[i - 1], b = SEC[i], h = b[0] - a[0], f = (t - a[0])/h, m = (k, c) => { const p = SEC[Math.max(0, k - 1)], q = SEC[Math.min(n - 1, k + 1)]; return (q[c] - p[c])/(q[0] - p[0]); };
    const h00 = 2*f*f*f - 3*f*f + 1, h10 = f*f*f - 2*f*f + f, h01 = -2*f*f*f + 3*f*f, h11 = f*f*f - f*f, v = c => Math.max(0, h00*a[c] + h10*h*m(i - 1, c) + h01*b[c] + h11*h*m(i, c)); return [t, v(1), v(2)]; };
  /* 점 p(옆 좌표) → 등뼈 좌표 (t, nc): 등 곡선의 가장 가까운 법선 단면 */
  const loc = (x, y) => { const tryI = (i0, i1, st, bb) => { for(let i = Math.max(0, i0); i <= Math.min(NB, i1); i += st){ const q = BB[i], dd = (x - q[0])*(x - q[0]) + (y - q[1])*(y - q[1]); if(dd < bb.d){ bb.d = dd; bb.i = i; } } return bb; };   /* 거칠게(10칸) → 가까운 곳만 촘촘히: 벨트 다시 그릴 때 버벅임 없게 */
    const b0 = tryI(0, NB, 10, { d:1e9, i:0 }), b1 = tryI(b0.i - 10, b0.i + 10, 1, { d:1e9, i:b0.i }), t = T0 + b1.i*DT, F = fr(t), vx = x - F.p[0], vy = y - F.p[1]; return { t:t + vx*F.d[0] + vy*F.d[1], nc:vx*F.n[0] + vy*F.n[1] }; };
  const TB = 0.003, F0 = fr(0), H = [F0.p[0] + F0.n[0]*0.115, F0.p[1] + F0.n[1]*0.115];   /* 등과 등받이 사이 · 엉덩이 관절 (등 표면에서 115 mm) */
  const NP = at(tC7 - 0.03, TB + 0.06), nu = [0, 1], N0 = NP;   /* 12-08: 목 밑 구 가운데(= 머리를 돌리는 축)를 몸통 안(등 표면에서 60 mm)에 둠 → 목 아래가 등 뒤로 튀어나오지 않음. 목은 곧게 세움 */
  const PITCH = -0.10, HC = [NP[0] + 0.015, C7[1] + 0.184];   /* 머리 가운데 = 목 바로 위(15 mm 앞): 턱을 내밀지 않음. 높이 = 경추 7번 + 184 mm = REF4 헤드레스트 패드 가운데 (0.753 m). 얼굴은 앞 아래로 약 6° (노면을 봄) */
  const SH = at(tC7 - 0.07, 0.095), SHZ = 0.150;   /* 어깨 관절: 어깨가쪽점(±201 mm)에서 안쪽 약 35 mm, 팔을 핸들로 뻗어 어깨뼈가 앞 · 안으로 모인 만큼(약 15 mm) 더 → 시트 옆벽(안쪽 폭 약 400 mm) 안 */
  const sb = sec(0.03), BKp = at(0.03, TB + 2*sb[2] + 0.024), BKn = fr(0.03).n;   /* 버클: 아랫배 앞 */
  return { L, tC7, SEC, sec, fr, at, loc, TB, C7, H, N0, NP, nu, HC, PITCH, HELM:{ rx:0.148, ry:0.132, rz:0.128 }, SH, SHZ, HIPZ:0.10, ANK:[1.95, 0.25], ANKZ:0.09, BK:BKp, BKN:BKn }; })();
const HELM = { x:DRV.HC[0], y:DRV.HC[1], r:0.14 };
/* 드라이버 (실선): 헬멧(바이저) · 몸통 · 팔 · 다리 · 핸들. turned = 핸들을 90° 돌려 왼손이 핸들 맨 위, 오른손이 맨 아래 */
const WHEEL = { x:1.27, y:0.53, r:0.13, tilt:0.35 };   /* 핸들 가운데 · 반지름 · 뒤로 기운 각(rad) */
function wheelPt(a){ /* 핸들 둘레 점: a = 0 맨 위, 핸들 면은 y–z 면을 tilt 만큼 뒤로 기울임 */ const yy = WHEEL.r*Math.cos(a), zz = WHEEL.r*Math.sin(a); return [WHEEL.x - yy*Math.sin(WHEEL.tilt), WHEEL.y + yy*Math.cos(WHEEL.tilt), zz]; }
/* 두 마디(팔 · 다리) 관절: A → B 길이 l1, l2, 굽는 쪽 hint (세계 벡터) */
function drvKnee(T, A, B, l1, l2, hint){ const ab = B.clone().sub(A), r = ab.length(), u = ab.clone().normalize(); if(r >= l1 + l2 - 1e-4) return A.clone().addScaledVector(u, l1);
  const x = (l1*l1 - l2*l2 + r*r)/(2*r), h = Math.sqrt(Math.max(0, l1*l1 - x*x)), w = hint.clone().addScaledVector(u, -hint.dot(u)).normalize(); return A.clone().addScaledVector(u, x).addScaledVector(w, h); }
/* 관절 위치 (세계): 팔(손 자리 turned 따라) · 다리. 손목은 꺾지 않음: 손 = 하완 연장선 위 (손바닥 가운데 = 핸들 테) */
function drvJoints(T, turned){ const P = (x, y, z) => new T.Vector3(x, y, z || 0), D = DRV, J = { arm:[], leg:[] };
  [1, -1].forEach(sd => { const S = P(D.SH[0], D.SH[1], sd*D.SHZ), G = P(...(turned ? (sd > 0 ? wheelPt(0) : wheelPt(Math.PI)) : wheelPt(sd*Math.PI/2))), hint = turned ? P(-0.3, -0.3, sd*1) : P(-0.1, -1, sd*0.32);
    let W = G.clone().addScaledVector(G.clone().sub(S).normalize(), -0.05), E = null;
    for(let it = 0; it < 8; it++){ E = drvKnee(T, S, W, D.L.ua, D.L.fa, hint); W = G.clone().addScaledVector(W.clone().sub(E).normalize(), -0.05); }
    J.arm.push({ sd, S, E, W, G });
    const Hj = P(D.H[0], D.H[1], sd*D.HIPZ), A = P(D.ANK[0], D.ANK[1], sd*D.ANKZ), K = drvKnee(T, Hj, A, D.L.th, D.L.sk, P(0, 1, 0));
    const fd = P(Math.cos(1.13), Math.sin(1.13)), fu = P(-Math.sin(1.13), Math.cos(1.13));   /* 발바닥 방향(발끝 쪽, 수평에서 65°) · 발등 쪽 */
    J.leg.push({ sd, H:Hj, K, A, heel:A.clone().addScaledVector(fd, -0.06).addScaledVector(fu, -0.035), toe:A.clone().addScaledVector(fd, 0.17).addScaledVector(fu, -0.03) }); });
  return J; }
/* 몸 덩어리 목록 (그림 · 벨트 밀어내기 공용). cap: 굵기가 줄어드는 캡슐, ell: 타원체 {c, basis[x, y, z], r[3]} */
function drvBody(T, turned){ const P = (x, y, z) => new T.Vector3(x, y, z || 0), D = DRV, J = drvJoints(T, turned), cap = [], ell = [], F0 = D.fr(0);
  const bx = P(F0.n[0], F0.n[1]), by = P(F0.d[0], F0.d[1]), bz = P(0, 0, 1);
  ell.push({ k:'pelvis', c:P(D.H[0], D.H[1] + 0.016).addScaledVector(bx, -0.002), basis:[bx, by, bz], r:[0.113, 0.105, 0.170] });   /* 12-08: 16 mm 올림 = 시트 바닥을 13 mm 뚫던 것 해소 (여유 2 mm, 시트 메시와 광선 교차로 확인) */   /* 골반 · 엉덩이: 앉는 판에 닿음 (앉으면 퍼져 엉덩이너비 330 → 340 mm) */
  J.arm.forEach(a => { cap.push({ k:'shoulder', a:a.S, b:a.S, r1:0.050, r2:0.050 }, { k:'uarm', a:a.S, b:a.E, r1:0.045, r2:0.038 }, { k:'farm', a:a.E, b:a.W, r1:0.038, r2:0.027 }); });
  J.leg.forEach(l => { cap.push({ k:'thigh', a:l.H, b:l.K, r1:0.080, r2:0.056 }, { k:'shank', a:l.K, b:l.K.clone().lerp(l.A, 0.3), r1:0.054, r2:0.058 }, { k:'shank', a:l.K.clone().lerp(l.A, 0.3), b:l.A, r1:0.058, r2:0.036 }); });
  const N0 = P(D.N0[0], D.N0[1]), nu = P(D.nu[0], D.nu[1]), HC = P(D.HC[0], D.HC[1]);
  cap.push({ k:'neck', a:N0.clone(), b:N0.clone().addScaledVector(nu, 0.15), r1:0.056, r2:0.050 });   /* 목: 아래 끝 구의 가운데(NP) = 머리를 돌리는 축 → 돌아도 목 아래가 그 구 밖으로 나가지 않음 */
  return { J, cap, ell, N0, HC }; }
/* 몸통 덩어리: 등뼈 곡선을 따라 단면 고리를 이어 붙인 매끈한 면 */
function drvTorsoGeo(T){ const D = DRV, NA = 56, ts = [], pos = [], idx = [];
  /* 12-08: 아래 끝을 t −0.06 → −0.025 로 올림. 그 아래(t −0.06 ~ −0.04)가 시트 바닥을 33 mm 뚫었음 → 끝은 골반 타원체 안에 숨음 */
  for(let t = -0.025; t < D.SEC[D.SEC.length - 1][0] - 1e-6; t += 0.005) ts.push(t); ts.push(D.SEC[D.SEC.length - 1][0] - 0.0005);
  ts.forEach(t => { const [, a, b] = D.sec(t); for(let j = 0; j < NA; j++){ const q = j/NA*Math.PI*2, p = D.at(t, D.TB + b - b*Math.cos(q)); pos.push(p[0], p[1], a*Math.sin(q)); } });
  for(let i = 0; i < ts.length - 1; i++) for(let j = 0; j < NA; j++){ const a = i*NA + j, b = i*NA + (j + 1)%NA, c = a + NA, e = b + NA; idx.push(a, b, c, b, e, c); }
  const c0 = D.at(ts[0], D.TB + D.sec(ts[0])[2]); pos.push(c0[0], c0[1], 0); const i0 = pos.length/3 - 1; for(let j = 0; j < NA; j++) idx.push(i0, (j + 1)%NA, j);   /* 아래 마개 (골반 안) */
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
/* 굵기가 줄어드는 캡슐 (a 반지름 r1 → b 반지름 r2) */
function drvCapGeo(T, a, b, r1, r2){ const ab = b.clone().sub(a), Lc = ab.length(), gs = [];
  if(Lc > 1e-6) gs.push(new T.CylinderGeometry(r2, r1, Lc, 24, 1, true).translate(0, Lc/2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), ab.clone().normalize())).translate(a.x, a.y, a.z));
  gs.push(new T.SphereGeometry(r1, 24, 16).translate(a.x, a.y, a.z)); if(Lc > 1e-6) gs.push(new T.SphereGeometry(r2, 24, 16).translate(b.x, b.y, b.z)); return gs; }
function DRIVER(kit, o){ o = o || {}; const { T, part, cylBetween } = kit; const g = new T.Group();
  const P = (x, y, z) => new T.Vector3(x, y, z || 0), D = DRV, BD = drvBody(T, o.turned);
  const suit = kit.toon(0x8fa0c4), skin = kit.toon(0xe9edf3), shoe = kit.toon(0x5b6270), dark = kit.toon(0x2b3038), shell = kit.toon(0xf4f6fa, {side:T.DoubleSide});
  const head = new T.Group(); g.add(head);   /* 목 · 헬멧 · 바이저 (머리만 돌리는 그림용) */
  const add = (gs, m, tg) => gs.forEach(q => (tg || g).add(part(q, m, {edges:0})));
  g.add(part(drvTorsoGeo(T), suit, {edges:0}));
  BD.ell.forEach(e => g.add(part(new T.SphereGeometry(1, 40, 28).scale(...e.r).applyMatrix4(new T.Matrix4().makeBasis(...e.basis)).translate(e.c.x, e.c.y, e.c.z), suit, {edges:0})));
  BD.cap.forEach(c => add(drvCapGeo(T, c.a, c.b, c.r1, c.r2), c.k === 'neck' ? dark : suit, c.k === 'neck' ? head : g));   /* 목 = 방염 발라클라바(어두운 색) */
  const hands = [];
  BD.J.arm.forEach(a => { const u = a.G.clone().sub(a.W).normalize(), c = a.W.clone().addScaledVector(u, 0.045), hand = part(new T.SphereGeometry(1, 20, 14).scale(0.026, 0.05, 0.04).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), u)).translate(c.x, c.y, c.z), skin, {edges:0}); g.add(hand); hands.push(hand); });   /* 장갑 낀 손: 하완과 일직선, 핸들 테를 쥠 */
  BD.J.leg.forEach(l => { const u = l.toe.clone().sub(l.heel).normalize(), up = new T.Vector3(-u.y, u.x, 0), c = l.heel.clone().lerp(l.toe, 0.5).addScaledVector(up, 0.012); g.add(part(new T.SphereGeometry(1, 28, 16).scale(0.135, 0.045, 0.052).applyMatrix4(new T.Matrix4().makeBasis(u, up, new T.Vector3(0, 0, 1))).translate(c.x, c.y, c.z), shoe, {edges:0})); });   /* 신발 (뒤꿈치 → 발끝) */
  /* 헬멧 (풀페이스): 아래가 열린 껍질 + 테두리, 앞의 눈 창(바이저). 얼굴 = 앞 아래로 약 6° */
  const HC = BD.HC, R = D.HELM, pc = Math.cos(D.PITCH), ps = Math.sin(D.PITCH), hb = [P(pc, ps), P(-ps, pc), P(0, 0, 1)], hm = new T.Matrix4().makeBasis(...hb).setPosition(HC.x, HC.y, 0);
  const helmet = part(new T.SphereGeometry(1, 48, 32, 0, Math.PI*2, 0, 2.30).scale(R.rx, R.ry, R.rz).applyMatrix4(hm), shell, {edges:0}); head.add(helmet);
  { const cy = Math.cos(2.30), sy = Math.sin(2.30); head.add(part(new T.TorusGeometry(1, 0.06, 8, 48).rotateX(Math.PI/2).scale(R.rx*sy, R.rx*sy, R.rz*sy).translate(0, R.ry*cy, 0).applyMatrix4(hm), dark, {edges:0})); }   /* 아래 테두리 */
  const vz = part(new T.SphereGeometry(1.015, 40, 12, Math.PI - 0.78, 1.56, 1.28, 0.42).scale(R.rx, R.ry, R.rz).applyMatrix4(hm), dark, {edges:0}); head.add(vz);   /* 바이저: 앞(+x)을 봄 */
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
      { name:'조향 90°에서 가장 높은 손', at:at(car, hp[0], hp[1] + 0.03, hp[2] + 0.02), side:'T' },
      { name:'메인 롤후프', at:at(car, 0.67, 0.95, 0.12), side:'T' },
      { name:'프론트 롤후프', at:at(car, 1.42, 0.50, 0.15), side:'T' },
    ],
    legends:[ { obj:ln, text:'롤후프 정점 연결선 안쪽 = 보호 영역', color:'#c4500a', anchor:[(Mt.x + Ft.x)/2, (Mt.y + Ft.y)/2, 0], dx:-150, dy:52 } ]   /* 선 가운데에서 땅 아래쪽 빈 곳으로 */ };
}

/* ============================================================
   프레임 시스템 · 측면 충돌 보호 구조 카드 그림 (2026-12-01 확정)
   - 그림 1장: 프레임(고스트) 옆면의 측면 충돌 보호 구조 세 부재(위 Ms → Fs · 아래 Mb → Fb · 대각 Mb → Fs, 양쪽)를 주인공으로,
             두 롤후프(실선) · 드라이버(실선). 옆에서 오는 물체가 세 부재를 밀어 보처럼 휘는 애니메이션
   ============================================================ */
function SIS_BUILD(kit){
  const { T, scene, M, part, ghost, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const F = FRAME_GEO(T), N = FRAME_NODES;
  const isK = (v, k) => [1, -1].some(sg => Math.abs(v.x - N[k][0]) < 1e-6 && Math.abs(v.y - N[k][1]) < 1e-6 && Math.abs(v.z - sg*N[k][2]) < 1e-6);
  const isT = (a, b, k1, k2) => (isK(a, k1) && isK(b, k2)) || (isK(a, k2) && isK(b, k1));
  const SIS = [['Ms', 'Fs'], ['Mb', 'Fb'], ['Mb', 'Fs']], heroT = [];
  F.tubes.forEach(([a, b, r]) => { const sis = SIS.some(([k1, k2]) => isT(a, b, k1, k2)) && a.z*b.z > 0;
    if(sis && a.z > 0) return;   /* 왼쪽 세 부재(상단 · 대각 · 하단)는 아래에서 휘는 형상으로 (12-08: 하단도) */
    if(sis) heroT.push([a, b, r*1.25]);
    else { const g = ghost(cylBetween(a, b, r, 10), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.3; root.add(g); } });
  root.add(part(F.weld('sis_hero', heroT), M.hero, {edges:0}));   /* 측면 충돌 보호 부재 (휘지 않는 쪽) = 용접한 한 덩어리 */
  root.add(part(F.hoop(['Mb', 'Ms', 'Mt'], F.P(0.67, 1.135, 0)), M.steel, {edges:0}), part(F.hoop(['Fb', 'Fs', 'Ft'], F.P(1.42, 0.625, 0)), M.steel, {edges:0}));
  [[1.61, 0.60, 0.24], [1.61, -0.60, 0.24], [0.0, 0.57, 0.22], [0.0, -0.57, 0.22]].forEach(([x, z, w]) => { const g = ghost(new T.CylinderGeometry(0.262, 0.262, w, 40, 1).rotateX(Math.PI/2), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.22; g.position.set(x, 0.262, z); root.add(g); });
  root.add(DRIVER(kit));
  /* 왼쪽 위 부재(Ms → Fs) · 대각 부재(Mb → Fs) · 하단 부재(Mb → Fb): 옆에서 오는 물체의 면이 밀고 들어간 만큼, 두 롤후프 노드에 양 끝이 잡힌 보처럼 안쪽으로 휨.
     물체 면은 위 부재 바깥면에서 시작해 D0 만큼 들어감. 대각 · 하단 부재는 조금 안쪽에 있어 그만큼 늦게 · 덜 휨.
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
  const bends = [bender(A, B), bender(new T.Vector3(...N.Mb), B), bender(new T.Vector3(...N.Mb), new T.Vector3(...N.Fb))];
  /* 부딪히는 물체 (다른 차 앞부분, 반투명): 높이 0.04 → 0.52 = 상단 · 대각 · 하단 부재에 모두 걸침 (12-08) */
  const imp = new T.Group(); root.add(imp);
  imp.add(part(new T.BoxGeometry(0.34, 0.48, 0.5).translate(0, 0.28 - midU.y, 0.25), kit.toon(0x8a93a3, {transparent:true, opacity:0.45, depthWrite:false}), {edges:30, outline:false}));
  const ease = t => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2;
  /* 다가오기는 일정한 속도(닿기 직전에 느려지지 않음), 닿은 뒤에는 같은 속도로 파고들다 서서히 멈춤: 파고드는 시간 W 를 첫 속도가 다가오는 속도와 같게 정함
     (다가오기 0.55 m / 0.3, 파고들기 1 − (1 − t)² 의 첫 기울기 2·D0/W) */
  const W = 2*D0*0.3/0.55, decel = t => 1 - (1 - t)*(1 - t);
  function pose(u){ const a = u < 0.1 ? 0 : u < 0.4 ? (u - 0.1)/0.3 : 1, k = u < 0.4 ? 0 : u < 0.4 + W ? decel((u - 0.4)/W) : u < 0.8 ? 1 : 1 - ease((u - 0.8)/0.2), back = u < 0.8 ? 0 : ease((u - 0.8)/0.2);
    bends.forEach(f => f(k*D0));
    const s0 = (1 - a)*0.55 + back*0.55;   /* 멀리서 다가와 위 부재에 닿고, 부재들과 같이 밀려 들어감 */
    imp.position.copy(midU).addScaledVector(nIn, -(R + s0) + k*D0); imp.quaternion.setFromUnitVectors(new T.Vector3(0, 0, -1), nIn); }
  pose(0);
  const bar5 = [0, 0.15, 0.4, 0.7, 1].map(v => '#' + mix(v).getHexString()).join(',');
  const overlay = `<div class="ink-cbar"><b>부재 굽힘</b><span>0</span><i style="background:linear-gradient(to right,${bar5})"></i><span>큼</span></div>`;
  const L = k => new T.Vector3(...N[k]);
  return { root, pose, overlay,
    callouts:[
      { name:'상단 부재 (드라이버 몸통 높이)', at:v => v.copy(A).lerp(B, 0.18), side:'T' },
      { name:'대각 부재', at:v => v.copy(L('Mb')).lerp(L('Fs'), 0.82), side:'T' },
      { name:'하단 부재', at:v => v.copy(L('Mb')).lerp(L('Fb'), 0.3), side:'B' },
    ],
    legends:[ { obj:imp, text:'측면 충돌', color:'#3a4550', anchor:[0.17, 0, 0.4], dx:70, dy:0 } ] };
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
  /* 프론트 롤후프 + 앞쪽 관. 장치 없음 장면에서 관이 휘어야 하므로 구운 합집합(관 중간에 꼭짓점 없음) 대신 길이 1 cm 마다 마디를 둔 관을 씀 (12-04) */
  const segCyl = (a, b, r) => { const d = b.clone().sub(a), Lc = d.length(), g = new T.CylinderGeometry(r, r, Lc, 14, Math.max(1, Math.ceil(Lc/0.01)));
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); g.translate((a.x + b.x)/2, (a.y + b.y)/2, (a.z + b.z)/2); return g; };
  const bayG = (() => { const gs = F.tubes.filter(([a, b]) => near(a, b)).map(([a, b, r]) => segCyl(a, b, r)).concat([F.hoop(['Fb', 'Fs', 'Ft'], F.P(1.42, 0.625, 0))]), pos = [], idx = [];
    gs.forEach(g => { const o = pos.length/3, A = g.attributes.position.array; for(let i = 0; i < A.length; i++) pos.push(A[i]); if(g.index) g.index.array.forEach(v => idx.push(v + o)); else for(let i = 0; i < A.length/3; i++) idx.push(o + i); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; })();   /* 조각마다 꼭짓점을 공유한 채 합쳐 매끈한 음영 */
  root.add(part(bayG, M.steel, {edges:0}));
  [[1.61, 0.60, 0.24], [1.61, -0.60, 0.24]].forEach(([x, z, w]) => { const g = ghost(new T.CylinderGeometry(0.262, 0.262, w, 40, 1).rotateX(Math.PI/2), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.22; g.position.set(x, 0.262, z); root.add(g); });
  root.add(DRIVER(kit));
  /* 안티 인트루전 플레이트: 벌크헤드 앞면 (관 바깥) */
  const XB = N.Bb[0] + F.r2, TPL = 0.006, YC = (N.Bb[1] + N.Bt[1])/2;
  const plG = new T.BoxGeometry(TPL, N.Bt[1] - N.Bb[1] + 0.03, 2*N.Bb[2] + 0.03).translate(XB + TPL/2, YC, 0), plate = part(plG, kit.toon(0x9aa6b8), {edges:30}); root.add(plate);
  /* 장치 없음: 벽이 플레이트를 바로 쳐서 프레임 관이 조금 찌그러짐 (2026-12-03). 플레이트 · 앞 벌크헤드 틀은 모양 그대로 DENT 만큼 뒤로 밀리고,
     그 뒤 앞 서스 칸(x 1.77 → 2.18)의 길이 방향 관이 짧아지며 꺾여 휨(좌굴). 1.77 뒤쪽은 그대로.
     관 길이는 거의 그대로 두고 꺾이게: 길이 L' 칸에서 d 만큼 짧아지면 휜 높이 ≈ (2/π)√(L'd) (d 4 cm → 약 7.5 cm).
     휨은 플레이트 쪽(q 0.62)에 몰린 꺾임(관 끝 노드 근처는 곧음), 방향은 칸 단면 중심에서 바깥(옆 · 위아래, 위아래는 절반) */
  const DENT = 0.04, X1 = N.Ab[0], X2 = N.Bb[0] + 0.02, P0 = Float32Array.from(bayG.attributes.position.array); let dLast = -1;
  const dent = d => { if(Math.abs(d - dLast) < 1e-5) return; dLast = d; const a = bayG.attributes.position.array;
    const Ab = 0.075*Math.sqrt(Math.max(0, d)/DENT);
    for(let i = 0; i < a.length; i += 3){ const x = P0[i], y = P0[i + 1], z = P0[i + 2], q = Math.min(1, Math.max(0, (x - X1)/(X2 - X1)));
      const f = Math.pow(Math.sin(Math.PI*Math.pow(q, 1.45)), 3), ry = 0.5*(y - YC), rr = Math.hypot(ry, z) + 1e-6;
      a[i] = x - d*q; a[i + 1] = y + Ab*f*ry/rr; a[i + 2] = z + Ab*f*z/rr; }
    bayG.attributes.position.needsUpdate = true; bayG.computeVertexNormals(); bayG.computeBoundingSphere(); plate.position.x = -d; };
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
    if(A){ const rb = 1 - Math.pow(1 - cl((t - IA_T.hit)/1.5), 3), dn = 1 - Math.pow(1 - cl((t - IA_T.hit)/IA_T.tc), 2);   /* 닿자마자 튕겨 나감. 그림 2 빨간 곡선은 같은 순간부터 IA_T.tc 동안 오르내림. 찌그러짐은 그 사이에 생기고 남음 */
      dent(DENT*dn); wall.position.set(X0 + 0.03 + (1 - a)*0.5 - DENT*dn*(1 - rb) + 0.14*rb, YC, 0); return; }
    dent(0);
    const c = IA_T.crush(tb);
    let crush = c*MAXC, x = X0;   /* 뒤(플레이트)에서 앞으로 쌓아 감. 앞 조각부터 접힘 */
    const lens = []; for(let i = NS - 1; i >= 0; i--){ const take = Math.min(SL*(1 - CR), Math.max(0, crush)); crush -= take; lens[i] = SL - take; }
    for(let i = 0; i < NS; i++){ const L = lens[i], f = (SL - L)/(SL*(1 - CR)), m = slices[i]; m.scale.set(L, 1 + 0.12*f, 1 + 0.12*f); m.position.set(x + L/2, YC, 0); x += L; }   /* i = 0 이 플레이트 쪽 */
    const front = x; wall.position.set(front + 0.03 + (1 - a)*0.5, YC, 0); }
  pose(0);
  return { root, pose,
    callouts:[
      { name:'충격 흡수 장치 (압궤로 에너지 흡수)', obj:tagIA, at:v => v.copy(slices[NS - 1].position).add(new T.Vector3(0, HY/2, 0.06)), side:'T' },
      { name:'안티 인트루전 플레이트', at:v => v.set(XB + TPL, N.Bt[1] + 0.012, 0.15), side:'T' },
      { name:'앞 벌크헤드', at:v => v.set(N.Bb[0], (N.Bb[1] + N.Bt[1])/2 - 0.08, N.Bb[2]), side:'B' },
    ],
    stages:['① 장치 없음: 정지 거리 짧음 · 반발', '② 장치 있음: 압궤로 정지 거리 증가'], stage:u => u*IA_T.P < IA_T.B ? 0 : 1 };   /* 단계 글: 좌측 상단 고정 */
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
      { obj:plA, text:'장치 있음: δ 김 → F 작음 (변동해도 40 g 이하)', color:'#2f6fd0', anchor:[0, 0, 0], dx:-60, dy:-16 },
      { obj:t20, text:'평균 20 g', color:'#5b6270', anchor:[0, 0, 0], dx:6, dy:0 },
      { obj:t40, text:'최대 40 g', color:'#c0392b', anchor:[0, 0, 0], dx:6, dy:0 },
      { obj:axX, text:'충돌 거리 δ', color:'#3a4550', anchor:[0, 0, 0], dx:0, dy:16, end:true },
      { obj:axY, text:'힘 F = ma', color:'#3a4550', anchor:[0, 0, 0], dx:-8, dy:0, rot:true },
      { obj:arA, text:'면적 ∫F dδ = 흡수 에너지 E (두 경우 같음)', color:'#3a4550', anchor:[0, 0, 0], dx:0, dy:0 },
    ] };
}

/* ============================================================
   프레임 시스템 · 방화벽 카드 그림 2장 (2026-12-01 시안)
   - 그림 1장: REF4 방화벽 셸 · 배터리 · 드라이버. 배터리 쪽 불, 닿은 판 · 접지선 · 프레임이 같은 전위(파란색 표시)
   ============================================================ */
/* REF4 방화벽 셸 (Back · Shoulder · Flank_Fire_Wall 을 REF4 STEP 에서 곱게 다시 뽑음, 2026-12-02): 원점 (0.77, 0.415, 0) 기준 Int16 0.0125 mm 꼭짓점 + 면.
   in = 드라이버 쪽 면 번호(판의 큰 매끈한 면 중 드라이버 쪽, 두께 테두리 제외) → 절연층. 만든 도구: 작업 메모의 fw_enc.py */
const FW_MESH = { o:[0.77, 0.415, 0], d:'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KOdEtDJgKOfktDJgKOdEtBRhKOfktBRhKOdEtGdNNOfktGdNNOdEtF9ONOfktF9ONOdEtCdgNOfktCdgNOdEtB9hNOfktB9hNOdEtF5NQefktF5NQedEtGhOQefktGhOQedEtB5gQefktB5gQedEtChhQefktChhQedEtFZNTufktFZNTudEtHBOTufktHBOTudEtBZgTufktBZgTudEtDBhTufktDBhTudEtE9NXOfktE9NXOdEtHdOXOfktHdOXOdEtA9gXOfktA9gXOdEtDdhXOfktDdhXOdEtEpNa+fktEpNa+dEtHxOa+fktHxOa+dEtApga+fktApga+dEtDxha+fktDxha+dEtEZNeufktEZNeudEtIBOeufktIBOeudEtAZgeufktAZgeudEtEBheufktEBheudEtERNiufktERNiudEtIJOiufktIJOiudEtARgiufktARgiudEtEJhiufktEJhiudEtENNmufktENNmudEtINOmufktINOmudEtANgmufktANgmudEtENhmufktENhmudEtERNqefktERNqedEtIJOqefktIJOqedEtARgqefktARgqedEtEJhqefktEJhqedEtEZNuefktEZNuedEtIBOuefktIBOuedEtAZguefktAZguedEtEBhuefktEBhuedEtEpNyOfktEpNyOdEtHxOyOfktHxOyOdEtApgyOfktApgyOdEtDxhyOfktDxhyOdEtE9N1+fktE9N1+dEtHdO1+fktHdO1+dEtA9g1+fktA9g1+dEtDdh1+fktDdh1+dEtFZN5efktFZN5edEtHBO5efktHBO5edEtBZg5efktBZg5edEtDBh5efktDBh5edEtF5N8ufktF5N8udEtGhO8ufktGhO8udEtB5g8ufktB5g8udEtChh8ufktChh8udEtGdN/+fktGdN/+dEtF9O/+fktF9O/+dEtCdg/+fktCdg/+dEtB9h/+fktB9h/+dEtHJNC+jktHJNC+hEtFROC+jktFROC+hEtDJgC+jktDJgC+hEtBRhC+jktBRhC+hEtH1NFejktH1NFehEtEhOFejktEhOFehEtD1gFejktD1gFehEtAhhFejktAhhFehEtIpNH+jktIpNH+hEtDxOH+jktDxOH+hEtEpgH+jktEpgH+hEtPxgH+jktPxgH+hEtJdNJ+jktJdNJ+hEtC5OJ+jktC5OJ+hEtFdgJ+jktFdgJ+hEtO5gJ+jktO5gJ+hEtKZNLejktKZNLehEtCBOLejktCBOLehEtGZgLejktGZgLehEtOBgLejktOBgLehEtLRNM+jktLRNM+hEtBFOM+jktBFOM+hEtHRgM+jktHRgM+hEtNFgM+jktNFgM+hEtMRNNujktMRNNuhEtAJONujktAJONuhEtIRgNujktIRgNuhEtMJgNujktMJgNuhEtNNNOejktNNNOehEtPNNOejktPNNOehEtJNgOejktJNgOehEtLNgOejktLNgOehEtONNOujktONNOuhEtKNgOujktKNgOuhEtI1F2u3ktI1F2u1EtONm2u3ktONm2u1EtI1FGhLktI1FGhJEtONmGhLktONmGhJEtONNuhfktONNuhdEtKNguhfktKNguhdEtNNNuhfktNNNuhdEtPNNuhfktPNNuhdEtJNguhfktJNguhdEtLNguhfktLNguhdEtMRNvRfktMRNvRdEtAJOvRfktAJOvRdEtIRgvRfktIRgvRdEtMJgvRfktMJgvRdEtLRNwBfktLRNwBdEtBFOwBfktBFOwBdEtHRgwBfktHRgwBdEtNFgwBfktNFgwBdEtKZNxhfktKZNxhdEtCBOxhfktCBOxhdEtGZgxhfktGZgxhdEtOBgxhfktOBgxhdEtJdNzBfktJdNzBdEtC5OzBfktC5OzBdEtFdgzBfktFdgzBdEtO5gzBfktO5gzBdEtIpN1BfktIpN1BdEtDxO1BfktDxO1BdEtEpg1BfktEpg1BdEtPxg1BfktPxg1BdEtH1N3hfktH1N3hdEtEhO3hfktEhO3hdEtD1g3hfktD1g3hdEtAhh3hfktAhh3hdEtHJN6BfktHJN6BdEtFRO6BfktFRO6BdEtDJg6BfktDJg6BdEtBRh6BfktBRh6BdEtGdN9BfktGdN9BdEtF9O9BfktF9O9BdEtCdg9BfktCdg9BdEtB9h9BfktB9h9BdEtF5NARjktF5NARhEtGhOARjktGhOARhEtB5gARjktB5gARhEtChhARjktChhARhEtFZNDhjktFZNDhhEtHBODhjktHBODhhEtBZgDhjktBZgDhhEtDBhDhjktDBhDhhEtE9NHBjktE9NHBhEtHdOHBjktHdOHBhEtA9gHBjktA9gHBhEtDdhHBjktDdhHBhEtEpNKxjktEpNKxhEtHxOKxjktHxOKxhEtApgKxjktApgKxhEtDxhKxjktDxhKxhEtEZNOhjktEZNOhhEtIBOOhjktIBOOhhEtAZgOhjktAZgOhhEtEBhOhjktEBhOhhEtERNShjktERNShhEtIJOShjktIJOShhEtARgShjktARgShhEtEJhShjktEJhShhEtENNWhjktENNWhhEtINOWhjktINOWhhEtANgWhjktANgWhhEtENhWhjktENhWhhEtERNaRjktERNaRhEtIJOaRjktIJOaRhEtARgaRjktARgaRhEtEJhaRjktEJhaRhEtEZNeRjktEZNeRhEtIBOeRjktIBOeRhEtAZgeRjktAZgeRhEtEBheRjktEBheRhEtEpNiBjktEpNiBhEtHxOiBjktHxOiBhEtApgiBjktApgiBhEtDxhiBjktDxhiBhEtE9NlxjktE9NlxhEtHdOlxjktHdOlxhEtA9glxjktA9glxhEtDdhlxjktDdhlxhEtFZNpRjktFZNpRhEtHBOpRjktHBOpRhEtBZgpRjktBZgpRhEtDBhpRjktDBhpRhEtF5NshjktF5NshhEtGhOshjktGhOshhEtB5gshjktB5gshhEtChhshjktChhshhEtGdNvxjktGdNvxhEtF9OvxjktF9OvxhEtCdgvxjktCdgvxhEtB9hvxjktB9hvxhEtHJNyxjktHJNyxhEtFROyxjktFROyxhEtDJgyxjktDJgyxhEtBRhyxjktBRhyxhEtH1N1RjktH1N1RhEtEhO1RjktEhO1RhEtD1g1RjktD1g1RhEtAhh1RjktAhh1RhEtIpN3xjktIpN3xhEtDxO3xjktDxO3xhEtEpg3xjktEpg3xhEtPxg3xjktPxg3xhEtJdN5xjktJdN5xhEtC5O5xjktC5O5xhEtFdg5xjktFdg5xhEtO5g5xjktO5g5xhEtKZN7RjktKZN7RhEtCBO7RjktCBO7RhEtGZg7RjktGZg7RhEtOBg7RjktOBg7RhEtLRN8xjktLRN8xhEtBFO8xjktBFO8xhEtHRg8xjktHRg8xhEtNFg8xjktNFg8xhEtMRN9hjktMRN9hhEtAJO9hjktAJO9hhEtIRg9hjktIRg9hhEtMJg9hjktMJg9hhEtNNN+RjktNNN+RhEtPNN+RjktPNN+RhEtJNg+RjktJNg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n08O/M/hn096/ETin0+E/GHhp08e/MDhp0/x/Nfhp0+K/DXip090/HHhrE8v/LDhrE/g/ObhrE+b/CbirE9i/IHhsE9A/KDhsE/P/PbhsE+s/BbisE9R/JDhsU++/AbisU9jzqAZ2lHuzvAZ2lE013EKwFO+18EKwFM/110KwVMo14UKwVPK160KwVOy19YKwVNL10gKxVPW15kKxVMc15kKxVOm1+oKxVNX1zUKylPh14UKylMR160KylOb1/0KylNi1yEK0lPs13IK0lMG18AK0lOQ1xEL0lNs1w8K3FP3118K3FP71tMK3FOF1yML3FN31/4J6VMB2E4K6VPx1uQK6VN71zUL6VOA1+0J91MK2D4K91Pn1vUK91Ny10UL91OJ194JBlQT2C4KBlTe1gQLBlRp11QLBlSR19AJGFQb2CEKGFTW1hELGFRh12ILGFSY18QJK1Qi2BUKK1TP1h0LK1Ra124LK1Se17oJP1Qo2AoKP1TJ1igLP1RU13gLP1Sj17EJVFQt2AEKVFTE1jELVFRP14ELVFSn16oJalQx2PsJalTA1jgLalRL14gLalSq16UJgVQ02PYJgVS91jwLgVRI140LgVSs16IJmVQ22PMJmVS81j8LmVRG15ALmVSs16EJsFQ22PIJsFS71kALsFRG15ELsFSs16IJyFQ22PMJyFS81j8LyFRG15ALyFSq16UJ31Q02PYJ31S91jwL31RI140L31Sn16oJ9lQx2PsJ9lTA1jgL9lRL14gL9lSj17EJDFUt2AEKDFXE1jELDFVP14ELDFWe17oJIVUo2AoKIVXJ1igLIVVU13gLIVWY18QJNVUi2BUKNVXP1h0LNVVa124LNVWR19AJSFUb2CEKSFXW1hELSFVh12ILSFWJ194JWlUT2C4KWlXe1gQLWlVp11QLWlWA1+0JalUK2D4KalXn1vUKalVy10ULalV31/4JeFUB2E4KeFXx1uQKeFV71zULeFVs1w8KhFX3118KhFX71tMKhFWF1yMLhFVi1yEKjlXs13IKjlUG18AKjlWQ1xELjlVX1zUKllXh14UKllUR160KllWb1/0KllVL10gKnFXW15kKnFUc15kKnFWm1+oKnFU/110Kn1Uo14UKn1XK160Kn1Wy19YKn1U013EKoFW+18EKoFWY3wr8al163y/8al0E4ID8al15S3WZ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PAXeBDoFOAXeBOQEOgXcBDgFNgXcBN4EOAXaBDYFNAXaBNwENgXYBDQFMwXYBNoENAXXBDMFNQXXBNgEMwXZBDUFNwXZBNcENQXbBDcFOQXbBNkENwXdBNsEOQXdBDkFOwXfBN0EOwXfBDsFPQXlBN8EPQXlBD0FPwXnBOUEPwXpBOcEPwXpBD8FQQXrBOkEQQXrBEEFRwXtBOsERwXtBEcFSQXvBO0ESQXvBEkFSwX1BO8ESwX1BEsFTQX3BPUETQX3BE0FTwX5BE8FVQX5BPcETwX7BFUFVwX7BPkEVQX9BPsEVwX9BFcFWQUDBVkFWwUDBf0EWQUFBQMFWwUFBVsFXQUHBV0FYwUHBQUFXQUJBWMFZQUJBQcFYwUPBWUFZwUPBQkFZQURBWcFaQURBQ8FZwUTBWkFbwUTBREFaQUVBW8FcQUVBRMFbwUXBXEFcwUXBRUFcQUZBXMFdQUZBRcFcwUbBXUFdwUbBRkFdQW+Bf4F/AW8BfwF+gW8Bb4F/AW6BfoF+AW6BbwF+gW4BfgF9gW4BboF+AW2BfYF9AW2BbgF9gW0BfQF8wW0BbYF9AWzBfMF9QWzBbQF8wW1BfUF9wW1BbMF9QW3BfcF+QW3BbUF9wW5BbcF+QW5BfkF+wW7BbkF+wW7BfsF/QW9BbsF/QW9Bf0F/wW/Bb0F/wXBBb8F/wXBBf8FAQbDBcEFAQbDBQEGAwbFBcMFAwbFBQMGBQbHBcUFBQbHBQUGBwbJBccFBwbJBQkGCwbJBQcGCQbLBckFCwbNBQsGDQbNBcsFCwbPBQ0GDwbPBc0FDQbRBc8FDwbRBQ8GEQbTBREGEwbTBdEFEQbVBdMFEwbVBRMGFQbXBRUGFwbXBdUFFQbZBRcGGQbZBdcFFwbbBRkGGwbbBdkFGQbdBRsGHQbdBdsFGwbfBR0GHwbfBd0FHQbhBR8GIQbhBd8FHwbjBSEGIwbjBeEFIQblBSMGJQblBeMFIwbnBSUGJwbnBeUFJQYqBDUGNAYpBCoENAY0BrIFrgU1BrIFNAYpBCYEKAQqBCkEKARtBCoEKARtBCgEbwRxBG8EKARrBCoEbQRzBHEEKAR1BHMEKARsBCoEawRuBCoEbAR3BHUEKAR5BHcEKARwBCoEbgR7BHkEKARyBCoEcAR0BCoEcgR9BHsEKAR/BH0EKAR2BCoEdAR4BCoEdgSBBH8EKASDBIEEKAR6BCoEeAR8BCoEegSFBIMEKASHBIUEKAR+BCoEfASABCoEfgSJBIcEKASLBIkEKASCBCoEgASEBCoEggSNBIsEKASPBI0EKASGBCoEhASIBCoEhgSKBCoEiASMBCoEigSOBCoEjASQBCoEjgSSBCoEkASUBCoEkgSWBCoElASYBCoElgSaBCoEmAScBCoEmgSeBCoEnAQ3BY8EKAQ5BTcFKAQ1BY8ENwU1BZEEjwQ7BTkFKAQzBZEENQUzBZUEkwQzBZMEkQQ0BZUEMwU9BTsFKAQ2BZUENAU2BZkElwQ2BZcElQQ/BSgEsgU/BT0FKARBBT8FsgU4BZkENgU6BZ0EmwQ6BZsEmQQ6BZkEOAVHBUEFsgVJBUcFsgU8BZ0EOgVLBUkFsgU+BaEEnwQ+BZ8EnQQ+BZ0EPAVNBUsFsgVABaEEPgVPBU0FsgVGBaUEowRGBaMEoQRGBaEEQAVVBU8FsgVIBacEpQRIBaUERgVXBVUFsgVKBacESAVZBVcFsgVMBakEpwRMBacESgVbBVkFsgVOBagEqgROBaoEqQROBakETAVdBVsFsgVQBagETgVjBV0FsgVWBaYEqARWBagEUAVlBWMFsgVYBaQEpgRYBaYEVgVnBWUFsgVaBaAEogRaBaIEpARaBaQEWAVpBWcFsgVcBaAEWgVvBWkFsgViBSoEngRiBaAEXAViBZ4EoARxBW8FsgVkBSoEYgVzBXEFsgV1BXMFsgV3BXUFsgX1BbIF9wX5BfcFsgX7BfkFsgXzBbIF9QX9BfsFsgX0BbIF8wX/Bf0FsgX2BbIF9AUBBv8FsgX4BbIF9gUDBgEGsgX6BbIF+AUFBgMGsgX8BbIF+gUHBgUGsgX+BXcFsgX+BbIF/AX+BXkFdwUJBgcGsgUABnkF/gUABnsFeQULBgkGsgUCBnsFAAYNBgsGsgUEBoMFgQUEBoEFewUEBnsFAgYPBg0GsgUGBoMFBAYIBoMFBgYIBoYFhQUIBoUFgwUKBoYFCAYMBoYFCgYMBoQFhgUOBoQFDAYOBoIFhAUQBoIFDgYQBnoFgAUQBoAFggUSBnoFEAYSBngFegUUBngFEgYWBngFFAYWBnYFeAU1Bh4GIAY1BiAGIgY1BiIGJAY1BiQGJgY1BiYGKAY1BigGKgY1BioGLAY1BiwGLgY1Bi4GMAY1BjAGMgY1BjIGMQY1BjEGLwY1Bi8GLQY1Bi0GKwY1BisGKQY1BikGJwY1BicGJQY1BiUGIwY1BiMGIQY1BiEGHwY1Bh8GHQY1Bh0GGwY1BhsGGQY1BhkGFwY1BhcGFQY1BhUGEwY1BhMGEQY1BhEGDwY1Bg8GsgU1BioEagVqBSoEaAVoBSoEZgVmBSoEZAU1BmoFcAU1BnAFcgU1BnIFdAU1BnQFdgU1BnYFHAYcBnYFGgYaBnYFGAYYBnYFFgY1BhwGHgYtBC8EJgQtBCYEKQQxBCYELwQrBC0EKQQzBCYEMQQ1BCYEMwQsBCsEKQQuBCwEKQQ3BCYENQQ5BCYENwQwBC4EKQQ7BCYEOQQyBDAEKQQ0BDIEKQQ9BCYEOwQ/BCYEPQQ2BDQEKQRBBCYEPwQ4BDYEKQRDBCYEQQQ6BDgEKQQ8BDoEKQRFBCYEQwQ+BDwEKQRHBCYERQRABD4EKQRJBCYERwRLBCYESQRCBEAEKQREBEIEKQRNBCYESwRGBEQEKQRPBCYETQRIBEYEKQRKBEgEKQRMBEoEKQROBEwEKQRQBE4EKQRSBFAEKQRUBFIEKQRWBFQEKQRYBFYEKQRaBFgEKQRcBFoEKQReBFwEKQTbBCYETwTdBCYE2wTZBE8EUQTZBNsETwTXBNkEUQTXBFEEUwTfBCYE3QTYBFMEVQTYBFUEVwTYBNcEUwTlBCYE3wTnBK4FJgTnBCYE5QTaBNgEVwTcBFcEWQTcBNoEVwTpBK4F5wTeBNwEWQTeBFkEWwTeBFsEXQTrBK4F6QTkBN4EXQTtBK4F6wTmBF8EYQTmBOQEXQTmBF0EXwTvBK4F7QToBOYEYQT1BK4F7wTqBGEEYwTqBGMEZQTqBOgEYQT3BK4F9QT5BK4F9wTsBGUEZwTsBOoEZQTuBOwEZwT7BK4F+QTwBO4EZwTwBGcEaQT9BK4F+wT2BGkEagT2BGoEaAT2BPAEaQQDBa4F/QT4BPYEaAQFBa4FAwX6BGgEZgT6BPgEaAQHBa4FBQX8BGYEZAT8BPoEZgQJBa4FBwUCBWQEYgQCBWIEYAQCBfwEZAQPBa4FCQURBa4FDwUEBQIFYAQTBa4FEQUGBQQFYAQGBV4EKQQGBWAEXgQIBQYFKQQVBa4FEwUXBa4FFQUZBa4FFwUbBa4FGQW1BbcFrgW5Ba4FtwW7Ba4FuQWzBbUFrgW0BbMFrgW9Ba4FuwW2BbQFrgW/Ba4FvQW4BbYFrgXBBa4FvwW6BbgFrgXDBa4FwQXFBa4FwwW8BboFrgW+Ba4FGwW+BbwFrgXHBa4FxQXABRsFIQXABSEFIwXABb4FGwXJBa4FxwXCBcAFIwXLBa4FyQXNBa4FywXEBSMFJQXEBcIFIwXGBSUFJwXGBcQFJQXPBa4FzQXIBScFKQXIBcYFJwXKBcgFKQXKBSkFKgXMBSoFKAXMBcoFKgXOBcwFKAXOBSgFJgXQBc4FJgXQBSYFJAXSBSQFIgXSBdAFJAXUBdIFIgXUBSIFIAXWBdQFIAXWBSAFGgU0BucF6QU0BukF6wU0BusF7QU0Bu0F7wU0Bu8F8QU0BvEF8gU0BvIF8AU0BvAF7gU0Bu4F7AU0BuwF6gU0BuoF6AU0BugF5gU0BuYF5AU0BuQF4gU0BuIF4AU0BuAF3gU0Bs8F0QU0BtEF0wU0BtMF1QU0BtUF1wU0BtcF2QU0Bq4FzwU0BtkF2wU0BtsF3QU0Bt0F3wU0Bt8F4QU0BuEF4wU0BuMF5QU0BuUF5wU0BhIFKQQSBRAFKQQQBQoFKQQKBQgFKQQ0BhQFEgU0BhYFFAU0BhgFFgU0BhoFGAU0BtwFGgXcBdoFGgXaBdgFGgXYBdYFGgU0Bt4F3AXnBScGKQbpBSkGKwbpBecFKQbrBSsGLQbrBekFKwbtBS0GLwbtBesFLQbvBS8GMQbvBe0FLwbxBTEGMgbxBe8FMQbyBTIGMAbyBfEFMgbwBTAGLgbwBfIFMAbuBS4GLAbuBfAFLgbsBe4FLAbsBSwGKgbqBewFKgbqBSoGKAboBeoFKAboBSgGJgbmBegFJgbmBSYGJAbkBeYFJAbkBSQGIgbiBeQFIgbiBSIGIAbgBeIFIAbgBSAGHgbeBeAFHgbeBR4GHAbcBd4FHAbcBRwGGgbaBdwFGgbaBRoGGAbYBRgGFgbYBdoFGAbWBdgFFgbWBRYGFAbUBRQGEgbUBdYFFAbSBRIGEAbSBdQFEgbQBRAGDgbQBdIFEAbOBQ4GDAbOBdAFDgbMBQwGCgbMBc4FDAbKBQoGCAbKBcwFCgbIBQgGBgbIBcoFCAbGBQYGBAbGBcgFBgbEBQQGAgbEBcYFBAbCBQIGAAbCBcQFAgbABQAG/gXABcIFAAa+BcAF/gUbBXcFeQUhBXkFewUhBRsFeQUjBXsFgQUjBSEFewUlBYEFgwUlBSMFgQUnBYMFhQUnBSUFgwUpBYUFhgUpBScFhQUqBYYFhAUqBSkFhgUoBYQFggUoBSoFhAUmBYIFgAUmBSgFggUkBSYFgAUkBYAFegUiBSQFegUiBXoFeAUgBSIFeAUgBXgFdgUaBSAFdgUaBXYFdAUYBRoFdAUYBXQFcgUWBRgFcgUWBXIFcAUUBRYFcAUUBXAFagUSBRQFagUSBWoFaAUQBRIFaAUQBWgFZgUKBRAFZgUKBWYFZAUIBWQFYgUIBQoFZAUGBQgFYgUGBWIFXAUEBVwFWgUEBQYFXAUCBVoFWAUCBQQFWgX8BFgFVgX8BAIFWAX6BFYFUAX6BPwEVgX4BFAFTgX4BPoEUAX2BE4FTAX2BPgETgXwBEwFSgXwBPYETAXuBEoFSAXuBPAESgXsBEgFRgXsBO4ESAXqBEYFQAXqBOwERgXoBEAFPgXoBOoEQAXmBOgEPgVhBF8EnwRhBKEEowRhBJ8EoQRjBKMEpQRjBGEEowRlBKUEpwRlBGMEpQRnBKcEqQRnBGUEpwRpBKkEqgRpBGcEqQRqBKoEqARqBGkEqgRoBKgEpgRoBGoEqARmBKYEpARmBGgEpgRkBGYEpARkBKQEogRiBGQEogRiBKIEoARgBGIEoARgBKAEngReBGAEngReBJ4EnARcBF4EnARcBJwEmgRaBFwEmgRaBJoEmARYBFoEmARYBJgElgRWBFgElgRWBJYElARUBFYElARUBJQEkgRSBFQEkgRSBJIEkARQBJAEjgRQBFIEkAROBFAEjgROBI4EjARMBIwEigRMBE4EjARKBIoEiARKBEwEigRIBIgEhgRIBEoEiARGBIYEhARGBEgEhgREBIQEggREBEYEhARCBEQEggRABIAEfgRABIIEgARABEIEggQ+BH4EfAQ+BEAEfgQ8BHwEegQ8BD4EfAQ6BDwEegQ4BHgEdgQ4BHoEeAQ4BDoEegQ2BDgEdgSuBSgEJgSyBSgErgUnBCMEJQQmBCMEJwQnBK4FJgQnBLEFrgWuBSQEIQSuBbEFJAQjBCQEJQQjBCEEJAQnBCUEJAQnBCQEsQUmBCEEIwQmBK4FIQQoAyIDIQMoAyEDJwMwAycDLwMwAy8DNwMwAygDJwM4AzcDPwM4AzADNwNAAz8DRwNAAzgDPwNIA0cDTwNIA0ADRwNQA08DVwNQA0gDTwNYA1cDXwNYA1ADVwNgA1gDXwNgA18DZwNoA2ADZwNoA2cDbwNwA2gDbwN4A3ADbwN4A28DdwOAA3gDdwOAA3cDfwOIA4ADfwOIA38DhwOQA4gDhwOQA4cDjwOYA5ADjwOYA48DlwOgA5gDlwOgA5cDnwOoA6ADnwOoA58DpwOwA6gDpwOwA6cDrwO4A7ADrwO4A68DtwPAA7gDtwPAA7cDvwPIA78DxwPIA8ADvwPQA8cDzwPQA8gDxwPYA88D1wPYA9ADzwPgA9cD3wPgA9gD1wPoA98D5wPoA+AD3wPwA+cD7wPwA+gD5wP4A+8D9wP4A/AD7wMABPcD/wMABPgD9wMIBP8DBwQIBAAE/wMQBAcEDwQQBAgEBwQYBA8EFwQYBBAEDwQeBBgEFwQeBBcEHQQkAyADHwMkAx8DIwMsAyMDKwMsAysDMwMsAyQDIwM0AzMDOwM0AywDMwM8AzsDQwM8AzQDOwNEA0MDSwNEAzwDQwNMA0sDUwNMA0QDSwNUA1MDWwNUA0wDUwNcA1QDWwNcA1sDYwNkA1wDYwNkA2MDawNsA2QDawN0A2wDawN0A2sDcwN8A3QDcwN8A3MDewOEA3wDewOEA3sDgwOMA4QDgwOMA4MDiwOUA4wDiwOUA4sDkwOcA5QDkwOcA5MDmwOkA5wDmwOkA5sDowOsA6QDowOsA6MDqwO0A6wDqwO0A6sDswO8A7QDswO8A7MDuwPEA7sDwwPEA7wDuwPMA8MDywPMA8QDwwPUA8sD0wPUA8wDywPcA9MD2wPcA9QD0wPkA9sD4wPkA9wD2wPsA+MD6wPsA+QD4wP0A+sD8wP0A+wD6wP8A/MD+wP8A/QD8wMEBPsDAwQEBPwD+wMMBAMECwQMBAQEAwQUBAsEEwQUBAwECwQcBBQEEwQcBBMEGwQgBBwDIQQgBBsDHAMcAx0DHgMcAxsDHQMeAyIEIwQeAx0DIgTTAyAE2wPjA9sDIATLAyAE0wPrA+MDIATzA+sDIATDAyAEywO7AyAEwwP7A/MDIAQDBPsDIASzAxsDIASzAyAEuwMLBAMEIASrAxsDswOjAxsDqwMTBAsEIASbAxsDowMbBBMEIASTAxsDmwMVBBsEIAQNBBUEIASLAxsDkwODAxsDiwMFBA0EIAR7AxsDgwP9AwUEIARzAxsDewP1A/0DIARrAxsDcwNjAxsDawNbAxsDYwNTAxsDWwNLAxsDUwNDAxsDSwM7AxsDQwMzAxsDOwMrAxsDMwMjAxsDKwMfAxsDIwMlAxsDHwMtAxsDJQM1AxsDLQM9AxsDNQMiBO0D9QMiBPUDIATXA9UD3QPXA90D3wPnA90D5QPnA98D3QPPA9UD1wPPA80D1QPPA8UDzQPvA+0DIgTvA+cD5QPvA+UD7QP3A+8DIgTHA8UDzwPHA70DxQO/A70DxwP/A/cDIgQHBP8DIgS3A70DvwO3A7UDvQO3A60DtQMPBAcEIgSvA60DtwOnA60DrwOnA6UDrQMXBA8EIgSfA6UDpwOfA50DpQMdBBcEIgSXA50DnwOXA5UDnQOXA40DlQMZBB0EIgSPA40DlwOPA4UDjQMRBBkEIgSHA4UDjwOHA30DhQMJBBEEIgQBBAkEIgR/A30DhwN3A3UDfQN3A30DfwP5AwEEIgTxA/kDIgRvA3UDdwNvA20DdQNvA2UDbQNnA2UDbwPpA/EDIgRfA2UDZwNfA10DZQNfA1UDXQPhA+kDIgRXA1UDXwPZA+EDIgTRA9kDIgRPA1UDVwNPA00DVQNHA00DTwNHA0UDTQPJA9EDIgTBA8kDIgS5A8EDIgQdA7EDuQMdA6kDsQMdA6EDqQMdA5kDoQMdA5EDmQMdA4kDkQMdA4EDiQMdA3kDgQMdA3EDeQMdA2kDcQMdA2EDaQMdA1kDYQMdA1EDWQMdA0kDUQMdA0EDSQMdAzkDQQMdAzEDOQMdA7kDIgQdAykDMQMdAyEDKQMdAycDIQMdAxsDPQMdAy8DJwMdAzcDLwMdAz8DNwMdA0cDPwMdA0UDRwMdAz0DRQPUA9wDIQTkAyEE3APMA9QDIQTsAyEE5AP0AyEE7APEA8wDIQS8A8QDIQT8AyEE9AMEBCEE/AO0AyEEHAO0A7wDIQQMBCEEBASsA7QDHAOkA6wDHAMUBCEEDAQcBCEEFAScA6QDHAOUA5wDHAMWBCEEHASMA5QDHAMOBCEEFgSEA4wDHAMGBCEEDgR8A4QDHAP+AyEEBgR0A3wDHAP2AyEE/gNsA3QDHANkA2wDHANcA2QDHANUA1wDHANMA1QDHANEA0wDHAM8A0QDHAM0AzwDHAMsAzQDHAMkAywDHAMgAyQDHAMmAyADHAMuAyYDHAM2Ay4DHAM+AzYDHAMjBPYD7gMjBCEE9gPYA94D1gPYA+AD3gPoA+4D5gPoA+YD3gPoA94D4APQA9YDzgPQA84DxgPQA9gD1gPwAyME7gPwA+4D6AP4AyME8APIA8YDvgPIA9ADxgPAA8gDvgMABCME+AMIBCMEAAS4A74DtgO4A7YDrgO4A8ADvgMQBCMECASwA7gDrgOoA64DpgOoA7ADrgMYBCMEEASgA6YDngOgA6gDpgMeBCMEGASYA54DlgOYA5YDjgOYA6ADngMaBCMEHgSQA5gDjgOQA44DhgMSBCMEGgSIA5ADhgOIA4YDfgMKBCMEEgSAA4gDfgMCBCMECgR4A4ADfgN4A34DdgP6AyMEAgTyAyME+gNwA3YDbgNwA24DZgNwA3gDdgNoA3ADZgPqAyME8gNgA2YDXgNgA14DVgNgA2gDZgPiAyME6gNYA2ADVgPaAyME4gPSAyME2gNQA1gDVgNQA1YDTgNIA04DRgNIA1ADTgPKAyME0gPCAyMEygO6AyMEwgMeAyIDKAMeAygDMAMeAzADOAMeAzgDQAMeA0ADSAMeA0YDPgMeA0gDRgMeA7oDsgMeAz4DHAMeA7IDqgMeA6oDogMeAyMEugMeA6IDmgMeA5oDkgMeA5IDigMeA4oDggMeA4IDegMeA3oDcgMeA3IDagMeA2oDYgMeA2IDWgMeA1oDUgMeA1IDSgMeA0oDQgMeA0IDOgMeAzoDMgMeAzIDKgMeAyoDIgMhBCIEIAQhBCMEIgQWBBwEGwQWBBsEFQQOBBUEDQQOBBYEFQQGBA0EBQQGBA4EDQT+AwUE/QP+AwYEBQT2A/0D9QP2A/4D/QPuA/UD7QPuA/YD9QPmA+0D5QPmA+4D7QPeA+UD3QPeA+YD5QPWA94D3QPWA90D1QPOA9YD1QPOA9UDzQPGA84DzQPGA80DxQPGA8UDvQO+A8YDvQO+A70DtQO2A74DtQO2A7UDrQOuA7YDrQOmA64DrQOmA60DpQOmA6UDnQOeA6YDnQOeA50DlQOWA54DlQOWA5UDjQOOA5YDjQOOA40DhQOGA44DhQOGA4UDfQN+A4YDfQN+A30DdQN2A3UDbQN2A34DdQNuA20DZQNuA3YDbQNmA2UDXQNmA24DZQNeA10DVQNeA2YDXQNWA1UDTQNWA14DVQNOA00DRQNOA1YDTQNGA0UDPQNGA04DRQM+Az0DNQM+A0YDPQM2AzUDLQM2Az4DNQMuAy0DJQMuAzYDLQMmAy4DJQMgAyUDHwMgAyYDJQMaBB4EHQQaBB0EGQQSBBkEEQQSBBoEGQQKBBEECQQKBBIEEQQCBAkEAQQCBAoECQT6AwEE+QP6AwIEAQTyA/kD8QPyA/oD+QPqA/ED6QPqA/ID8QPiA+kD4QPiA+oD6QPaA+ID4QPaA+ED2QPSA9oD2QPSA9kD0QPKA9ID0QPKA9EDyQPKA8kDwQPCA8oDwQPCA8EDuQO6A8IDuQO6A7kDsQOyA7oDsQOqA7IDsQOqA7EDqQOqA6kDoQOiA6oDoQOiA6EDmQOaA6IDmQOaA5kDkQOSA5oDkQOSA5EDiQOKA5IDiQOKA4kDgQOCA4oDgQOCA4EDeQN6A3kDcQN6A4IDeQNyA3EDaQNyA3oDcQNqA2kDYQNqA3IDaQNiA2EDWQNiA2oDYQNaA1kDUQNaA2IDWQNSA1EDSQNSA1oDUQNKA0kDQQNKA1IDSQNCA0EDOQNCA0oDQQM6AzkDMQM6A0IDOQMyAzEDKQMyAzoDMQMqAzIDKQMiAykDIQMiAyoDKQMrBSwFHQUcBSsFHQULBR0FDAULBRwFHQX+BAwF/wT+BAsFDAXxBP8E8gTxBP4E/wTgBPIE4QTgBPEE8gTTBOEE1ATTBOAE4QTPBNQE0ATPBNME1ATLBNAEzATLBM8E0ATHBMsEzATHBMwEyATHBMgExATDBMcExAS/BMMExAS/BMQEwAS/BMAEvAS7BL8EvAS3BLsEvAS3BLwEuASzBLcEuASzBLgEtASvBLMEtASvBLQEsQStBK8EsQStBLEErgSwBK0ErgSwBK4EsgS1BLAEsgS1BLIEtgS5BLUEtgS5BLYEugS9BLkEugS9BLoEvgTBBL4EwgTBBL0EvgTFBMIExgTFBMEEwgTFBMYEygTJBMUEygTNBMoEzgTNBMkEygTNBM4E0gTRBM0E0gTVBNIE1gTVBNEE0gTiBNYE4wTiBNUE1gTzBOME9ATzBOIE4wQABfQEAQUABfME9AQNBQEFDgUNBQ4FHwUNBQAFAQUeBQ0FHwUtBR8FLgUtBR4FHwUHAQgBBAEDAQcBBAHwAAQB8QDwAAMBBAHhAPEA4gDhAPAA8QDUAOIA1QDUAOEA4gDHANUAyADHANQA1QC2AMgAtwC2AMcAyACrALcArACrALYAtwCnAKwAqACnAKsArACjAKcAqACjAKgApACfAKMApACfAKQAoACbAJ8AoACbAKAAnACXAJsAnACXAJwAmACXAJgAlACTAJcAlACPAJMAlACPAJQAkACPAJAAjQCLAI8AjQCLAI0AigCJAIsAigCMAIkAigCMAIoAjgCMAI4AkgCRAIwAkgCVAJEAkgCVAJIAlgCZAJUAlgCZAJYAmgCZAJoAngCdAJ4AogCdAJkAngChAJ0AogClAKIApgClAKEAogCpAKYAqgCpAKoArgCpAKUApgCtAK4AuQCtAKkArgC4ALkAygC4AK0AuQDJAMoA1wDJALgAygDWANcA5ADWAMkA1wDjAOQA8wDjANYA5ADyAPMABgHyAOMA8wAFAQYBCgEFAfIABgEJAQUBCgEhBBQCEgIfBCEEEgIzBq4FrQU0Bq4FMwY0BjMGrwU0Bq8FsAWsBLAFrwWsBK8FqwSsBKsEiQGsBIkBigGFAIoBiQGGAIoBhQCGAIUAAQCGAAEAAgCIAAIAAQCIAAEAhwCjAIUApwCrAKcAhQC2AKsAhQCfAAEAhQCfAIUAowDHALYAhQCbAAEAnwCXAAEAmwDUAMcAhQCTAAEAlwDhANQAhQCPAAEAkwDwAOEAhQCLAAEAjwADAfAAhQCJAAEAiwAHAQMBhQCMAAEAiQAWAQcBhQCRAAEAjAAnARYBhQCVAAEAkQA0AScBhQCZAAEAlQBBATQBhQCdAAEAmQBSAUEBhQBfAVIBhQBjAV8BhQBnAWMBhQBrAWcBhQBvAWsBhQBzAW8BhQB3AXMBhQB7AXcBhQCJAXsBhQCJAbgAyQCJAckA1gCJAdYA4wCJAeMA8gCJAfIABQGJAQUBCQGJAQkBGAGJARgBKQGJASkBNgGJATYBQwGJAUMBVAGJAVQBYQGJAWEBZQGJAWUBaQGJAWkBbQGJAW0BcQGJAXEBdQGJAXUBeQGJAXkBfQGJAX0BgQGJAYEBhAGJAYQBhwGJAYcBgwGJAYMBfwGJAX8BewGHAJ0AoQCHAKEApQCHAKUAqQCHAKkArQCHAK0AuACHALgAiQGHAAEAnQASAocAiQHPBMsErwXHBK8FywTTBM8ErwXDBK8FxwTgBNMErwW/BK8FwwTxBOAErwW7BK8FvwT+BPEErwW3BK8FuwQLBf4ErwUcBQsFrwUrBRwFrwUvBSsFrwVCBS8FrwVRBUIFrwVeBVEFrwVrBV4FrwV8BWsFrwWHBXwFrwWLBYcFrwWPBYsFrwWTBY8FrwUzBpkFnQUzBp0FoQUzBqEFpQUzBqUFqAUzBqgFqwUzBqsFpwUzBqcFowUzBqMFnwUzBp8FmwUzBpsFlwUzBpcFkwUzBpMFrwWrBC0FMQWrBDEFRAWrBEQFUwWrBFMFYAWrBGAFbQWrBG0FfgWrBLcEswSrBLMErwSrBK8ErQSrBK0EsASrBLAEtQSrBLUEuQSrBLkEvQSrBL0EwQSrBMEExQSrBMUEyQSrBMkEzQSrBM0E0QSrBNEE1QSrBNUE4gSrBOIE8wSrBPMEAAWrBAAFDQWrBA0FHgWrBB4FLQWrBK8FtwQfBIkBqwQfBBICiQGtBX4FiQWtBYkFjQWtBY0FkQWtBZEFlQWtBZUFmQWtBasEfgWtBR8EqwStBZkFMwasAIYAqACkAKgAhgCgAIYAAgCgAKQAhgC3AIYArADIAIYAtwCcAKAAAgDVAIYAyACYAJwAAgDiAIYA1QCUAJgAAgCQAJQAAgDxAIYA4gAEAYYA8QCNAJAAAgCKAI0AAgAIAYYABAEXAYYACAGOAIoAAgCSAI4AAgAoAYYAFwE1AYYAKAGWAJIAAgBCAYYANQGaAJYAAgCeAJoAAgBTAYYAQgFgAYYAUwFkAYYAYAFoAYYAZAFsAYYAaAFwAYYAbAF0AYYAcAF4AYYAdAF8AYYAeAGKAcoAuQCKAdcAygCKAeQA1wCKAfMA5ACKAQYB8wCKAQoBBgGKARkBCgGKASoBGQGKATcBKgGKAUQBNwGKAVUBRAGKAWIBVQGKAWYBYgGKAWoBZgGKAW4BagGKAXIBbgGKAXYBcgGKAXoBdgGKAX4BegGKAYIBfgGKAYYBggGKAYgBhgGKAYUBiAGKAYABhQGKAXwBgAGKAYYAfAGIAIoBuQCIAJ4AAgCIAKIAngCIAKYAogCIAKoApgCIAK4AqgCIALkArgAUAooBiADQBLAFzATIBMwEsAXUBLAF0ATEBMgEsAXhBLAF1ATABMQEsAW8BMAEsAXyBLAF4QS4BLwEsAX/BLAF8gQMBbAF/wQdBbAFDAUsBbAFHQUwBbAFLAVDBbAFMAVSBbAFQwVfBbAFUgVsBbAFXwV9BbAFbAWIBbAFfQWMBbAFiAWQBbAFjAWUBbAFkAU0BrAFlAU0Bp4FmgU0BqIFngU0BqYFogU0BqoFpgU0BqwFqgU0BqkFrAU0BqQFqQU0BqAFpAU0BpwFoAU0BpgFnAU0BpQFmAWsBIoBFAKsBLQEuASsBLEEtASsBK4EsQSsBLIErgSsBLYEsgSsBLoEtgSsBL4EugSsBMIEvgSsBMYEwgSsBMoExgSsBM4EygSsBNIEzgSsBNYE0gSsBOME1gSsBPQE4wSsBAEF9ASsBA4FAQWsBB8FDgWsBC4FHwWsBDIFLgWsBEUFMgWsBFQFRQWsBGEFVAWsBG4FYQWsBH8FbgWsBLgEsAUhBKwEFAKuBX8FrASuBawEIQSuBYoFfwWuBY4FigWuBZIFjgWuBZYFkgWuBZoFlgWuBTQGmgUUAocAEgIUAogAhwCtBSEEHwSuBSEErQUYAQkBCgEYAQoBGQEYARkBKgEpASoBNwEpARgBKgE2ATcBRAE2ASkBNwFDAUQBVQFDATYBRAFUAVUBYgFUAUMBVQFhAWIBZgFhAVQBYgFlAWYBagFlAWEBZgFpAWUBagFpAWoBbgFtAWkBbgFtAW4BcgFxAW0BcgF1AXEBcgF1AXIBdgF5AXUBdgF5AXYBegF9AXkBegF9AXoBfgGBAX0BfgGBAX4BggGEAYEBggGEAYIBhgGHAYQBhgGHAYYBiAGDAYcBiAGDAYgBhQF/AYMBhQF/AYUBgAF7AX8BgAF7AYABfAF3AXsBfAF3AXwBeAFzAXgBdAFzAXcBeAFvAXMBdAFvAXQBcAFrAXABbAFrAW8BcAFnAWwBaAFnAWsBbAFjAWgBZAFjAWcBaAFfAWQBYAFfAWMBZAFSAWABUwFSAV8BYAFBAVMBQgFBAVIBUwE0AUIBNQE0AUEBQgEnATUBKAEnATQBNQEWASgBFwEWAScBKAEHARYBFwEHARcBCAExBS0FLgUxBS4FMgUxBTIFRQVEBUUFVAVEBTEFRQVTBVQFYQVTBUQFVAVgBWEFbgVgBVMFYQVtBW4FfwVtBWAFbgV+BW0FfwWJBX8FigWJBX4FfwWNBYoFjgWNBY4FkgWNBYkFigWRBY0FkgWVBZEFkgWVBZIFlgWVBZYFmgWZBZUFmgWdBZkFmgWdBZoFngWdBZ4FogWhBZ0FogWlBaEFogWlBaIFpgWlBaYFqgWoBaUFqgWrBagFqgWrBaoFrAWnBasFrAWnBawFqQWnBakFpAWjBacFpAWfBaMFpAWfBaQFoAWbBZ8FoAWbBaAFnAWbBZwFmAWXBZsFmAWTBZgFlAWTBZcFmAWPBZQFkAWPBZMFlAWLBZAFjAWLBY8FkAWHBYwFiAWHBYsFjAV8BYgFfQV8BYcFiAVrBX0FbAVrBXwFfQVeBWwFXwVeBWsFbAVRBV8FUgVRBV4FXwVCBVIFQwVCBVEFUgUvBUMFMAUvBUIFQwUrBS8FMAUrBTAFLAUcAhgCFwIcAhcCGwIkAhsCIwIkAhwCGwIsAiMCKwIsAiQCIwI0AisCMwI0AiwCKwI8AjMCOwI8AjQCMwJEAjsCQwJEAjwCOwJMAkMCSwJMAkQCQwJUAkwCSwJUAksCUwJcAlQCUwJcAlMCWwJkAlwCWwJkAlsCYwJsAmQCYwJsAmMCawJ0AmwCawJ0AmsCcwJ8AnQCcwJ8AnMCewKEAnwCewKEAnsCgwKMAoQCgwKMAoMCiwKUAowCiwKUAosCkwKcApQCkwKcApMCmwKkApwCmwKkApsCowKsAqMCqwKsAqQCowK0AqsCswK0AqwCqwK8ArQCswK8ArMCuwLEArsCwwLEArwCuwLMAsQCwwLMAsMCywLUAssC0wLUAswCywLcAtsC4wLcAtMC2wLcAtQC0wLkAtwC4wLsAuMC6wLsAuQC4wL0AvMC+wL0AusC8wL0AuwC6wL8AvQC+wIEA/sCAwMEA/wC+wIMAwMDCwMMAwQDAwMUAwsDEwMUAwwDCwMgAhoCGQIgAhkCHwIoAh8CJwIoAiACHwIwAicCLwIwAigCJwI4Ai8CNwI4AjACLwJAAjcCPwJAAjgCNwJIAj8CRwJIAkACPwJQAkcCTwJQAkgCRwJYAlACTwJYAk8CVwJgAlgCVwJgAlcCXwJoAmACXwJoAl8CZwJwAmgCZwJwAmcCbwJ4AnACbwJ4Am8CdwKAAngCdwKAAncCfwKIAoACfwKIAn8ChwKQAogChwKQAocCjwKYApACjwKYAo8ClwKgApgClwKgApcCnwKoAqACnwKoAp8CpwKwAqcCrwKwAqgCpwK4Aq8CtwK4ArACrwLAArgCtwLAArcCvwLIAr8CxwLIAsACvwLQAsgCxwLQAscCzwLYAs8C1wLYAtACzwLgAt8C5wLgAtcC3wLgAtgC1wLoAuAC5wLwAucC7wLwAugC5wL4AvcC/wL4Au8C9wL4AvAC7wIAA/gC/wIIA/8CBwMIAwAD/wIQAwcDDwMQAwgDBwMWAw8DFQMWAxADDwMWAhkDGgMWAhUCGQMZAxgDGgMZAxcDGAMYAxMCFAIXAxMCGANbAlMCEwJLAhMCUwJjAlsCEwJDAhMCSwI7AhMCQwJrAmMCEwJzAmsCEwIzAhMCOwIrAhMCMwJ7AhMCFwN7AnMCEwIjAhMCKwKDAnsCFwOLAoMCFwMbAhMCIwKTAosCFwMXAhMCGwKbApMCFwMdAhMCFwIlAhMCHQKjApsCFwOrAqMCFwMtAhMCJQKzAqsCFwM1AhMCLQK7ArMCFwM9AhMCNQLDArsCFwPLAsMCFwPTAssCFwPbAtMCFwPjAtsCFwPrAuMCFwPzAusCFwP7AvMCFwMDA/sCFwMLAwMDFwMTAwsDFwMNAxMDFwMFAw0DFwP9AgUDFwP1Av0CFwMVAj0CRQIVAhMCPQJfAlUCXQJfAlcCVQJPAkUCTQJPAk0CVQJPAlUCVwJnAl0CZQJnAmUCbQJnAl8CXQJHAkUCTwJHAhUCRQI/AhUCRwJvAm0CdQJvAmcCbQJ3Am8CdQI3AhUCPwIvAhUCNwJ/AnUCfQJ/An0ChQJ/AncCdQInAhUCLwKHAn8ChQKPAoUCjQKPAocChQIfAhUCJwKXAo0ClQKXAo8CjQIZAhUCHwKfApUCnQKfAp0CpQKfApcClQIhAhUCGQIpAhUCIQKnAp8CpQKnAqUCrQKvAq0CtQKvAqcCrQIxAhUCKQI5AhUCMQK3Aq8CtQK/ArcCtQK/ArUCvQJBAhUCOQJJAhUCQQLHAr0CxQLHAsUCzQLHAr8CvQLPAscCzQJRAhUCSQLXAs0C1QLXAtUC3QLXAs8CzQJZAhUCUQLfAtcC3QJhAhUCWQJpAhUCYQLnAt0C5QLnAt8C3QLvAucC5QLvAuUC7QJxAhUCaQJ5AhUCcQKBAhUCeQIZAxUDDwMZAw8DBwMZAwcD/wIZA/8C9wIZA/cC7wIZA+8C7QIZA+0C9QIZA/UCFwMZAxUCgQIZA4ECiQIZA4kCkQIZA5ECmQIZA5kCoQIZA6ECqQIZA6kCsQIZA7ECuQIZA7kCwQIZA8ECyQIZA8kC0QIZA9EC2QIZA9kC4QIZA+EC6QIZA+kC8QIZA/EC+QIZA/kCAQMZAwEDCQMZAwkDEQMZAxEDFQNcAhQCVAJMAlQCFAJkAhQCXAJEAkwCFAI8AkQCFAJsAhQCZAJ0AhQCbAI0AjwCFAIsAjQCFAJ8AhgDFAJ8AhQCdAIkAiwCFAKEAhgDfAKMAhgDhAIcAiQCFAIYAhwCFAKUAhgDjAKcAhgDlAIeAhgCFAImAh4CFAKkAhgDnAKsAhgDpAIuAiYCFAK0AhgDrAI2Ai4CFAK8AhgDtAI+AjYCFALEAhgDvALMAhgDxALUAhgDzALcAhgD1ALkAhgD3ALsAhgD5AL0AhgD7AL8AhgD9AIEAxgD/AIMAxgDBAMUAxgDDAMOAxgDFAMGAxgDDgP+AhgDBgP2AhgD/gIWAkYCPgIWAj4CFAJgAlYCWAJgAl4CVgJQAlgCVgJQAlYCTgJoAmYCXgJoAm4CZgJoAl4CYAJIAkYCFgJIAk4CRgJIAlACTgJAAkgCFgJwAnYCbgJwAm4CaAJ4AnYCcAI4AkACFgIwAjgCFgKAAn4CdgKAAoYCfgKAAnYCeAIoAjACFgKIAoYCgAKQAo4ChgKQAoYCiAIgAigCFgKYApYCjgKYAo4CkAIaAiACFgKgAp4ClgKgAqYCngKgApYCmAIiAhoCFgIqAiICFgKoAqYCoAKwAq4CpgKwArYCrgKwAqYCqAIyAioCFgK4ArYCsAI6AjICFgLAAr4CtgLAArYCuAJCAjoCFgJKAkICFgLIAr4CwALIAsYCvgLIAs4CxgLQAs4CyAJSAkoCFgLYAtYCzgLYAs4C0AJaAlICFgLgAt4C1gLgAuYC3gLgAtYC2AJiAloCFgJqAmICFgLoAuYC4ALwAuYC6ALwAu4C5gJyAmoCFgJ6AnICFgKCAnoCFgIaA4oCggIaA5ICigIaA5oCkgIaA6ICmgIaA6oCogIaA7ICqgIaA7oCsgIaA8ICugIaA8oCwgIaA9ICygIaA9oC0gIaA+IC2gIaA+oC4gIaA/IC6gIaA/oC8gIaAwID+gIaAwoDAgMaAxIDCgMaAxYDEgMaA4ICFgIaA+4C8AIaAxgD9gIaA/YC7gIaAxADFgMaAwgDEAMaAwADCAMaA/gCAAMaA/AC+AIWAhMCFQIWAhQCEwIWAxUDEQMSAxEDCQMSAxYDEQMKAwkDAQMKAxIDCQMCAwED+QICAwoDAQP6AvkC8QL6AgID+QLyAvEC6QLyAvoC8QLqAukC4QLqAvIC6QLiAuEC2QLiAuoC4QLaAtkC0QLaAuIC2QLSAtoC0QLSAtECyQLKAtICyQLKAskCwQLCAsoCwQLCAsECuQK6AsICuQK6ArkCsQKyAroCsQKyArECqQKqArICqQKqAqkCoQKiAqoCoQKiAqECmQKaAqICmQKaApkCkQKSApoCkQKSApECiQKKApICiQKCAoECeQKCAokCgQKCAooCiQJ6AoICeQJ6AnkCcQJyAnoCcQJqAmkCYQJqAnECaQJqAnICcQJiAmoCYQJaAmECWQJaAmICYQJSAlkCUQJSAloCWQJKAlECSQJKAlICUQJCAkECOQJCAkkCQQJCAkoCSQI6AkICOQIyAjkCMQIyAjoCOQIqAikCIQIqAjECKQIqAjICMQIiAioCIQIaAiECGQIaAiICIQIUAxMDDQMOAw0DBQMOAxQDDQMGAwUD/QIGAw4DBQP+Av0C9QL+AgYD/QL2AvUC7QL2Av4C9QLuAu0C5QLuAvYC7QLmAuUC3QLmAu4C5QLeAt0C1QLeAuYC3QLWAtUCzQLWAt4C1QLOAtYCzQLOAs0CxQLGAs4CxQLGAsUCvQK+AsYCvQK+Ar0CtQK2Ar4CtQK2ArUCrQKuArYCrQKuAq0CpQKmAq4CpQKmAqUCnQKeAqYCnQKeAp0ClQKWAp4ClQKWApUCjQKOApYCjQKOAo0ChQKGAo4ChQJ+An0CdQJ+AoUCfQJ+AoYChQJ2An4CdQJ2AnUCbQJuAnYCbQJmAmUCXQJmAm0CZQJmAm4CbQJeAmYCXQJWAl0CVQJWAl4CXQJOAlUCTQJOAlYCVQJGAk0CRQJGAk4CTQI+Aj0CNQI+AkUCPQI+AkYCRQI2Aj4CNQIuAjUCLQIuAjYCNQImAiUCHQImAi0CJQImAi4CLQIeAiYCHQIYAh0CFwIYAh4CHQL9Af8BvwH9Ab8BvQH7Ab0BuwH7Af0BvQH5AbsBuQH5AfsBuwH3AbkBtwH3AfkBuQH1AbcBtQH1AfcBtwHzAbUBswHzAfUBtQHxAbMBsQHxAfMBswHvAbEBrwHvAfEBsQHtAe8BrwHtAa8BrQHrAe0BrQHrAa0BqwHpAesBqwHpAasBqQHnAekBqQHnAakBpwHlAecBpwHlAacBpQHjAeUBpQHjAaUBowHhAeMBowHhAaMBoQHfAeEBoQHfAaEBnwHdAd8BnwHdAZ8BnQHbAd0BnQHbAZ0BmwHZAdsBmwHZAZsBmQHXAdkBmQHXAZkBlwHVAZcBlQHVAdcBlwHTAZUBkwHTAdUBlQHRAZMBkQHRAdMBkwHPAZEBjwHPAdEBkQHNAY8BjQHNAc8BjwHLAY0BiwHLAc0BjQHMAYsBjAHMAcsBiwHOAYwBjgHOAcwBjAHQAY4BkAHQAc4BjgHSAZABkgHSAdABkAHUAZIBlAHUAdIBkgHWAdQBlAHWAZQBlgFNAU8B9wBNAfcA9QBLAfUA7wBLAU0B9QBJAe8A7QBJAUsB7wBHAe0A6wBHAUkB7QBFAesA6QBFAUcB6wA/AekA5wA/AUUB6QA9AecA5QA9AT8B5wA7AeUA3wA7AT0B5QA5ATsB3wA5Ad8A3QAzATkB3QAzAd0A2wAxATMB2wAxAdsA2QAvATEB2QAvAdkA0wAtAS8B0wAtAdMA0QArAS0B0QArAdEAzwAlASsBzwAlAc8AzQAjASUBzQAjAc0AywAhASMBywAhAcsAxQAfASEBxQAfAcUAwwAdAR8BwwAdAcMAwQAbAR0BwQAbAcEAvwAVAb8AvQAVARsBvwATAb0AuwATARUBvQARAbsAtQARARMBuwAPAbUAswAPAREBtQANAbMAsQANAQ8BswALAbEArwALAQ0BsQAMAa8AsAAMAQsBrwAOAbAAsgAOAQwBsAAQAbIAtAAQAQ4BsgASAbQAugASARABtAAUAboAvAAUARIBugAaARQBvAAaAbwAvgB1AHcANwB1ADcANQBzADUAMwBzAHUANQBxADMAMQBxAHMAMwBvADEALwBvAHEAMQBtAC8ALQBtAG8ALwBrAC0AKwBrAG0ALQBpACsAKQBpAGsAKwBnACkAJwBnAGkAKQBlAGcAJwBlACcAJQBjAGUAJQBjACUAIwBhAGMAIwBhACMAIQBfAGEAIQBfACEAHwBdAF8AHwBdAB8AHQBbAF0AHQBbAB0AGwBZAFsAGwBZABsAGQBXAFkAGQBXABkAFwBVAFcAFwBVABcAFQBTAFUAFQBTABUAEwBRAFMAEwBRABMAEQBPAFEAEQBPABEADwBNAA8ADQBNAE8ADwBLAA0ACwBLAE0ADQBJAAsACQBJAEsACwBHAAkABwBHAEkACQBFAAcABQBFAEcABwBDAAUAAwBDAEUABQBEAAMABABEAEMAAwBGAAQABgBGAEQABABIAAYACABIAEYABgBKAAgACgBKAEgACABMAAoADABMAEoACgBOAEwADABOAAwADgACAAAACwICAAsCDAICAIgAgwACAIMAAAANAg8CDAINAgwCCwKxAQsCrwGtAa8BCwKzAQsCsQGrAa0BCwKpAasBCwK1AQsCswG3AQsCtQGnAakBCwKlAacBCwK5AQsCtwGjAaUBCwK7AQsCuQG9AQsCuwGhAaMBCwKfAaEBCwK/AQsCvQGdAZ8BCwLBAQsCvwGbAZ0BCwLDAQsCwQHFAQsCwwGZAZsBCwKXAZkBCwLHAQsCxQHJAQsCxwHKAQsCyQHIAQsCygENAqgBpgENAqoBqAENAqwBqgENAq4BrAENArABrgENArIBsAENAgsCyAENArQBsgENArYBtAENArgBtgENAroBuAENArwBugENAr4BvAENAsABvgENAsIBwAENAsQBwgENAsYBxAENAsgBxgHfAI0BjwHlAI0B3wDdAJEBkwHdAI8BkQHdAN8AjwHnAIsBjQHnAI0B5QDbAN0AkwHbAJMBlQHpAIwBiwHpAI4BjAHpAIsB5wDZANsAlQHrAI4B6QDTAJcBCwLTAJUBlwHTANkAlQHtAJABjgHtAI4B6wDRANMACwLvAJIBkAHvAJQBkgHvAJAB7QDPANEACwL1AJQB7wDNAM8ACwL3AJYBlAH3AJgBlgH3AJQB9QDLAM0ACwL5AJgB9wD7AJoBmAH7AJwBmgH7AJgB+QD9AJwB+wD/AJ4BnAH/AJwB/QABAaABngEBAZ4B/wACAaIBoAECAaABAQEAAaQBogEAAaIBAgH+AKYBpAH+AA0CpgH+AKQBAAH8AA0C/gD6AA0C/AD4AA0C+gD2AA0C+ACDAMAAvgCDAMIAwACDAMQAwgCDAMYAxACDAMwAxgCDAM4AzACDANAAzgCDANIA0ACDAA0C9gCDANgA0gCDANoA2ACDANwA2gCDAN4A3ACDAOAA3gCDAOYA4ACDAOgA5gCDAOoA6ACDAOwA6gCDAO4A7ACDAPQA7gCDAPYA9AApALMAJwApALEAswAlACcAswAlALUAuwAlALMAtQArALEAKQArAK8AsQAjACUAuwAjALsAvQAtAK8AKwAtALAArwAtALIAsAAhACMAvQAvALIALQAfAL0AvwAfACEAvQAxALIALwAxALQAsgAdAB8AvwAdAL8AwQAzALQAMQAzALoAtAAbAB0AwQAbAMMAxQAbAMEAwwA1ALoAMwA1ALwAugAZABsAxQA3AIMAvgA3ALwANQA3AL4AvAA5AIMANwA7AIMAOQA9AIMAOwA/AIMAPQBBAIMAPwBCAIMAQQBAAIMAQgA+AIMAQAA8AIMAPgA6AIMAPAA4AIMAOgA2AIMAOAA0AIMANgAyAIMANAAwAIMAMgAuAIMAMAAsAIMALgAqAIMALAAoAIMAKgAmAIMAKAAAABcAGQAAABUAFwAAABMAFQAAABEAEwAAAA8AEQAAAA0ADwAAAAsADQAAAAkACwAAAAcACQAAAAUABwAAAAMABQAAAAQAAwAAAMsACwIAAAYABAAAAAgABgAAAAoACAAAAAwACgAAAA4ADAAAABAADgAAABIAEAAAABQAEgAAABYAFAAAABgAFgAAAIMAJgAAABoAGAAAABwAGgAAAB4AHAAAACAAHgAAACIAIAAAACQAIgAAACYAJAAAAMUAywAAABkAxQDxAe8BDALtAQwC7wHzAfEBDALrAQwC7QHpAQwC6wH1AfMBDAL3AfUBDALnAQwC6QHlAQwC5wH5AfcBDALjAQwC5QH7AfkBDAL9AfsBDALhAQwC4wHfAQwC4QH/Af0BDAIBAv8BDALdAQwC3wHbAQwC3QEDAgECDAIFAgMCDALZAQwC2wHXAQwC2QEHAgUCDAIJAgcCDAIKAgkCDAIIAgoCDAIPAgYCCAIPAgQCBgIPAgICBAIPAgACAgIPAv4BAAIPAvwB/gEPAvoB/AEPAvgB+gEPAvYB+AEPAvQB9gEPAvIB9AEPAvAB8gEPAu4B8AEPAuwB7gEPAuoB7AEPAggCDAIPAugB6gEPAuYB6AE7Ac8BzQE5AdEBzwE5Ac8BOwE9ATsBzQEzAdMB0QEzAdUB0wEzAdEBOQE/Ac0BywE/AT0BzQFFAT8BywFFAcwBzgFFAcsBzAExAdUBMwEvAdUBMQEvAdcB1QEvAQwC1wFHAUUBzgEtAQwCLwFJAc4B0AFJAUcBzgErAQwCLQFLAdIB1AFLAdAB0gFLAUkB0AElAQwCKwFNAUsB1AEjAQwCJQFPAdQB1gFPAdYB2AFPAU0B1AFRAU8B2AFXAVEB2AFXAdoB3AFXAdgB2gFZAdwB3gFZAVcB3AFbAVkB3gFdAVsB3gFdAd4B4AFeAeIB5AFeAeAB4gFeAV0B4AFcAV4B5AFaAeYBDwJaAVwB5AFaAeQB5gFYAVoBDwJWAVgBDwJQAVYBDwJOAVABDwKIAE4BDwKIAEwBTgGIAEoBTAGIAEgBSgGIAEYBSAGIAEABRgGIAD4BQAGIADwBPgGIADoBPAGIADgBOgGIADIBOAGIADABMgGIAC4BMAGIACwBLgGIACYBLAGIACQBJgGIACIBJAGIACABIgGIAB4BIAGIABwBHgGIABoBHAFnABEBDwFpAGcADwFpAA0BCwFpAA8BDQFlABEBZwBjABEBZQBjABMBEQFrAGkACwFhABMBYwBhABUBEwFtAGsACwFtAAsBDAFfABUBYQBfABsBFQFfAB0BGwFvAA4BEAFvAG0ADAFvAAwBDgFdAB0BXwBxAG8AEAFbAB0BXQBbAB8BHQFbACEBHwFzABIBFAFzABABEgFzAHEAEAFZACEBWwB1AHMAFAF3ABoBiAB3ABQBGgF3AHUAFAF5AHcAiAB7AHkAiAB9AHsAiAB/AH0AiACBAH8AiACCAIEAiACAAIIAiAB+AIAAiAB8AH4AiAB6AHwAiAB4AHoAiAB2AHgAiAB0AHYAiAByAHQAiABwAHIAiABuAHAAiABsAG4AiABqAGwAiABoAGoAiABmAGgAiAACAEwATgACAEoATAACAEgASgACAEYASAACAEQARgACAEMARAACAEUAQwACAEcARQACAEkARwACAEsASQACAE0ASwACAE8ATQACAFEATwACAFMAUQACAFUAUwACAFcAVQACAFkAVwACAAwCIwECAGYAiAACACMBIQECAGQAZgACAGIAZAACAGAAYgACACEBWQACAF4AYAACAFwAXgACAFoAXAACAFgAWgACAFYAWAACAFQAVgACAFIAVAACAFAAUgACAE4AUABOAA4AEABQABAAEgBQAE4AEABSABIAFABSAFAAEgBUABQAFgBUAFIAFABWABYAGABWAFQAFgBYABgAGgBYAFYAGABaABoAHABaAFgAGgBcABwAHgBcAFoAHABeAFwAHgBeAB4AIABgAF4AIABgACAAIgBiAGAAIgBiACIAJABkAGIAJABkACQAJgBmAGQAJgBmACYAKABoAGYAKABoACgAKgBqAGgAKgBqACoALABsAGoALABsACwALgBuAGwALgBwAG4ALgBwAC4AMABwADAAMgByAHAAMgByADIANAB0AHIANAB2AHQANAB2ADQANgB4ADYAOAB4AHYANgB6ADgAOgB6ADoAPAB6AHgAOAB8AHoAPAB+AHwAPAB+ADwAPgCAAD4AQACAAH4APgCCAEAAQgCCAEIAQQCCAIAAQACBAIIAQQB/AEEAPwB/AIEAQQB9AD8APQB9AH8APwB7AD0AOwB7AH0APQB5ADsAOQB5AHsAOwB3ADkANwB3AHkAOQAcARoBvgAcAb4AwAAcAcAAwgAeAcIAxAAeARwBwgAgAcQAxgAgAR4BxAAiAcYAzAAiASABxgAkAcwAzgAkASIBzAAmAc4A0AAmASQBzgAsAdAA0gAsASYB0AAuASwB0gAuAdIA2AAwAS4B2AAwAdgA2gAyATAB2gAyAdoA3AA4ATIB3AA4AdwA3gA6ATgB3gA6Ad4A4AA8AToB4AA8AeAA5gA+ATwB5gA+AeYA6ABAAT4B6ABAAegA6gBGAUAB6gBIAUYB6gBIAeoA7ABIAewA7gBKAUgB7gBKAe4A9ABMAUoB9ABOAUwB9ABOAfQA9gBQAfYA+ABQAU4B9gBWAfgA+gBWAfoA/ABWAVAB+ABYAVYB/ABaAVgB/ABaAfwA/gBcAf4AAAFcAVoB/gBeAQABAgFeAVwBAAFdAQIBAQFdAV4BAgFbAQEB/wBbAV0BAQFZAf8A/QBZAVsB/wBXAf0A+wBXAVkB/QBRAfsA+QBRAVcB+wBPAfkA9wBPAVEB+QDWAZYBmAHYAZgBmgHYAdYBmAHaAZoBnAHaAdgBmgHcAZwBngHcAdoBnAHeAZ4BoAHeAdwBngHgAaABogHgAd4BoAHiAaIBpAHiAeABogHkAaQBpgHkAeIBpAHmAeQBpgHmAaYBqAHoAeYBqAHoAagBqgHqAegBqgHqAaoBrAHsAeoBrAHsAawBrgHuAewBrgHuAa4BsAHwAe4BsAHwAbABsgHyAfABsgHyAbIBtAH0AfIBtAH0AbQBtgH2AfQBtgH2AbYBuAH4AfYBuAH4AbgBugH6AfgBugH6AboBvAH8AfoBvAH8AbwBvgH+AfwBvgH+Ab4BwAEAAsABwgEAAv4BwAECAsIBxAECAgACwgEEAsQBxgEEAgICxAEGAsYByAEGAgQCxgEIAgYCyAEKAsgBygEKAsoByQEKAggCyAEJAskBxwEJAgoCyQEHAscBxQEHAgkCxwEFAsUBwwEFAgcCxQEDAgUCwwEBAsMBwQEBAsEBvwEBAgMCwwH/AQECvwGIAA8CDQKIAA0CgwAWAg4CEQIWAg8CDgKIAA4CDwKEAA4CiACEAIgAFAKEABQCEAIUAhECEAIUAhYCEQIQAhECDgKEABACDgIUAg8CFgKIAA8CFAItCS4JKgkpCS0JKgklCSoJJgklCSkJKgkhCSYJIgkhCSUJJgkdCSIJHgkdCSEJIgkZCR4JGgkZCR0JHgkVCRoJFgkVCRkJGgkRCRYJEgkRCRUJFgkNCRIJDgkNCREJEgkJCQ0JDgkJCQ4JCgkJCQoJBgkFCQkJBgkBCQUJBgkBCQYJAgn9CAEJAgn9CAIJ/gj9CP4I+wj5CP0I+wj5CPsI9wj1CPkI9wjxCPUI9wjxCPcI8wjvCPEI8wjvCPMI8AjyCO8I8AjyCPAI9Aj2CPII9Aj2CPQI+Aj6CPYI+Aj6CPgI/Aj/CPoI/Aj/CPwIAAkDCQAJBAkDCf8IAAkHCQQJCAkHCQMJBAkLCQgJDAkLCQcJCAkPCQwJEAkPCQsJDAkTCRAJFAkTCQ8JEAkXCRQJGAkXCRMJFAkbCRgJHAkbCRwJIAkbCRcJGAkfCRsJIAkjCSAJJAkjCR8JIAknCSQJKAknCSMJJAkrCSgJLAkrCScJKAkvCSsJLAkvCSwJMAn1BvkG+gb1BvoG9gbxBvYG8gbxBvUG9gbtBvIG7gbtBvEG8gbpBu4G6gbpBu0G7gblBuoG5gblBukG6gbhBuYG4gbhBuUG5gbdBuIG3gbdBuEG4gbZBt4G2gbZBt0G3gbVBtkG2gbVBtoG1gbRBtUG1gbRBtYG0gbRBtIGzgbNBtEGzgbJBs0GzgbJBs4GygbFBskGygbFBsoGxwbFBscGwwbBBsUGwwbBBsMGvwa9BsEGvwa9Br8GvAa7Br0GvAa7BrwGwAa+BrsGwAbCBr4GwAbCBsAGxAbCBsQGyAbGBsIGyAbGBsgGzAbLBsYGzAbLBswG0AbPBtAG1AbPBssG0AbTBtQG2AbTBs8G1AbXBtMG2AbbBtgG3AbbBtcG2AbbBtwG4AbfBuAG5AbfBtsG4AbjBuQG6AbjBt8G5AbnBugG7AbnBuMG6AbrBuwG8AbrBucG7AbvBvAG9AbvBusG8AbzBu8G9Ab3BvQG+Ab3BvgG/Ab3BvMG9Ab7BvcG/AZ7B3wHeAd3B3gHdAd3B3sHeAdzB3QHcAdzB3cHdAdvB3AHbAdvB3MHcAdrB2wHaAdrB28HbAdnB2gHZAdnB2sHaAdjB2QHYAdjB2cHZAdfB2AHXAdfB2MHYAdbB18HXAdbB1wHWAdXB1sHWAdXB1gHVAdTB1cHVAdTB1QHUAdPB1MHUAdPB1AHTAdLB08HTAdLB0wHSQdHB0sHSQdHB0kHRQdDB0cHRQdDB0UHQQc/B0MHQQc/B0EHPgc9Bz8HPgc9Bz4HQgdABz0HQgdAB0IHRgdEB0AHRgdEB0YHSgdIB0QHSgdIB0oHTgdNB0gHTgdNB04HUgdRB1IHVgdRB00HUgdVB1YHWgdVB1EHVgdZB1oHXgdZB1UHWgddB14HYgddB1kHXgdhB2IHZgdhB10HYgdlB2YHagdlB2EHZgdpB2oHbgdpB2UHagdtB24HcgdtB2kHbgdxB20Hcgd1B3IHdgd1B3YHegd1B3EHcgd5B3UHegd5B3oHfgd9B3kHfgenCKsIrAinCKwIqAijCKgIpAijCKcIqAifCKQIoAifCKMIpAibCKAInAibCJ8IoAiXCJwImAiXCJsInAiTCJgIlAiTCJcImAiPCJQIkAiPCJMIlAiLCI8IkAiLCJAIjAiHCIsIjAiHCIgIhAiHCIwIiAiDCIcIhAh/CIMIhAh/CIQIgAh7CH8IgAh7CIAIfAh3CHsIfAh3CHwIeQhzCHcIeQhzCHkIdQhvCHMIdQhvCHUIcQhtCG8IcQhtCHEIbghwCG0IbghwCHIIdghwCG4Icgh0CHAIdgh0CHYIegh4CHQIegh9CHoIfgh9CHgIegiBCH0IfgiBCH4IggiFCIIIhgiFCIEIggiJCIUIhgiJCIYIigiNCI4IkgiNCIoIjgiNCIkIigiRCI0IkgiVCJYImgiVCJIIlgiVCJEIkgiZCJoIngiZCJUImgidCJ4IogidCJkIngihCJ0IogilCKIIpgilCKEIogipCKoIrgipCKYIqgipCKUIpgitCKkIrghfB1sHOwdXBzsHWwdjB18HOwdTBzsHVwdnB2MHOwdPBzsHUwdLBzsHTwdrB2cHOwdvB2sHOwdHBzsHSwdDBzsHRwdzB28HOwdzBzsHvQc/BzsHQwd3B3MHvQc9BzsHPwd7B3cHvQdABzsHPQd/B3sHvQeDB38HvQdEBzsHQAeHB4MHvQdIBzsHRAdNBzsHSAeLB4cHvQdRBzsHTQePB4sHvQeTB48HvQeXB5MHvQebB5cHvQefB5sHvQejB58HvQenB6MHvQerB6cHvQevB6sHvQe/B7MHrwe/B68HvQe/B4kHjQe/B40HkQe/B5EHlQe/B5UHmQe/B5kHnQe/B50HoQe/B6EHpQe/B6UHqQe/B6kHrQe/B60HsAe/B7AHtAe/B7QHuAe/B7gHuwe/B7sHtwe/B7cHswfBB4kHvwfBB4UHiQfDB4EHhQfDB4UHwQfEB30HgQfEB4EHwwfGB30HxAfIB3kHfQfIB30HxgfKB3UHeQfKB3kHyAfLB3EHdQfLB3UHygfNB3EHywfPB20HcQfPB3EHzQfQB2kHbQfQB20HzwfSB2kH0AfUB2UHaQfUB2kH0gfWB2UH1AfdBtkGOwfVBjsH2QbRBjsH1QbhBt0GOwfhBlEHVQfhBjsHUQfNBjsH0QblBlUHWQflBuEGVQfJBjsHzQbpBlkHXQfpBuUGWQftBl0HYQftBukGXQfFBjsHyQbxBmEHZQfxBu0GYQf1BvEGZQf1BtYH1wf1BmUH1gf5BtkH2wf5BtcH2Qf5BvUG1wf9BtsH3Qf9BvkG2wcBB90H3wcBB/0G3QcFBwEH3wcFB98H4QcJBwUH4QcJB+EH4wcNBwkH4wcNB+MH5QcRBw0H5QcRB+UH5wcVBxEH5wcVB+cH6QcZBxUH6QcZB+sH7QcZB+kH6wcdBxkH7QcdB+0H7wchBx0H7wchB/EH8wchB+8H8QclB/MH9QclByEH8wcpByUH9QcpB/UH9wctBykH9wcVCBMIEQg2BsUGwQY2BsEGvQY2Br0GuwY2BrsGvgY2Br4GwgY2BsIGxgY2BsYGywY2BssGzwY2Bs8G0wY2BtMG1wY2BtcG2wY2BtsG3wY2Bt8G4wY2BuMG5wY2BucG6wY2BusG7wY2Bu8G8wY2BvMG9wY2BvcG+wY2BvsG/wY2Bv8GAwc2BgMHBwc2BgcHCwc2BgsHDwc2Bg8HEwc2BhMHFwc2BhcHGwc2BhsHHwc2Bh8HIwcXCBMIFQgZCBMIFwgZCA8IEwgbCA8IGQgcCAwIDwgcCA8IGwgeCAwIHAgeCAoIDAggCAoIHgggCAgICggiCAgIIAgiCAUICAgjCAUIIgglCAMIBQglCAUIIwgnCAMIJQgoCAMIJwgoCAAIAwgqCP4HAAgqCAAIKAgsCP4HKggsCPwH/gcuCPwHLAgvCPwHLggvCPkH/AcxCPkHLwgxCPcH+QeHCGkIiwiPCIsIaQiDCGkIhwiTCI8IaQh/CGkIgwiXCJMIaQh7CGkIfwibCJcIaQh3CGkIewifCJsIaQijCJ8IaQinCKMIaQirCKcIaQivCKsIaQizCK8IaQizCGkI7Qi3CLMI7Qi7CLcI7QhrCHgIfQhrCHQIeAhrCHAIdAhrCG0IcAhrCG8IbQhrCHMIbwhrCHcIcwhrCGkIdwi/CLsI7QiBCGsIfQjDCL8I7QiFCGsIgQjHCMMI7QiJCGsIhQjLCMcI7QiNCGsIiQjPCMsI7QiRCGsIjQjTCM8I7QiVCGsIkQjXCNMI7QiZCGsIlQjbCNcI7QidCGsImQjfCNsI7QihCGsInQjjCN8I7QilCGcIawilCGsIoQjnCOMI7QipCGQIZwipCGcIpQjrCOcI7QitCGIIZAitCGQIqQjoCOsI7QixCGAIYgixCGIIrQjkCOgI7Qi1CF0IYAi1CGAIsQi5CFsIXQi5CF0ItQjgCOQI7QjdCOAI7Qi9CFgIWwi9CFsIuQjZCN0I7QjBCFYIWAjBCFgIvQjFCFQIVgjFCFYIwQgNCT0IPwgRCT8IQQgRCQ0JPwgJCTsIPQgJCT0IDQkFCTkIOwgFCTcIOQgFCTsICQkVCUEIQwgVCREJQQgZCRUJQwgZCUUIRwgZCUMIRQgBCTUINwgBCTcIBQkdCUcISQgdCRkJRwj9CDMINQj9CDUIAQkhCUkISwghCR0JSQj5CC0H9wf5CPcHMQj5CDEIMwj5CDMI/Qj1CC0H+Qj1CDEHLQclCSEJSwglCUsITQjxCDEH9QjxCDUHMQcpCU0ITwgpCSUJTQjvCDUH8QjvCDYHOQfvCDkHNQctCU8IUQgtCSkJTwjyCDYH7wjyCDIHNgcxCVEIVAgxCS0JUQgxCVQIxQj2CDIH8gg1CTEJxQg1CcUIyQj6CDIH9gj6CC4HMgc5CTUJyQg5CckIzQj/CC4H+gj/CCcHKwf/CCsHLgc9CTkJzQg9Cc0I0QgDCScH/wgDCSMHJwdBCT0J0QhBCdEI1QgHCSMHAwlFCUEJ1QhFCdUI2QhFCdkI7QhJCUUJ7QhNCUkJ7QhRCU0J7QjxCU8JUwnxCVMJVwnxCVcJWwnxCVsJXwnxCV8JYgnxCWIJZgnxCWYJagnxCWoJbQnxCW0JaQnxCQcJCwnxCQsJDwnxCQ8JEwnxCRMJFwnxCRcJGwnxCRsJHwnxCR8JIwnxCSMJJwnxCScJKwnxCSsJLwnxCSMHBwnxCS8JMwnxCTMJNwnxCTcJOwnxCTsJPwnxCT8JQwnxCUMJRwnxCTYGIwfxCUcJSwnxCUsJTwk7B8UGNgbxCWUJ7QhlCWEJ7QhhCV0J7QhdCVkJ7QhZCVUJ7QhVCVEJ7QjxCWkJZQlgBzwHXAdYB1wHPAdUB1gHPAdkBzwHYAdoBzwHZAdQB1QHPAdsBzwHaAdMB1AHPAdJB0wHPAdwBzwHbAd0B74HPAd0BzwHcAdFB0kHPAd4B74HdAdBB0UHPAd8B74HeAc+B0EHPAeAB74HfAdCBz4HPAeEB74HgAdGB0IHPAdKB0YHPAeIB74HhAdOB0oHPAeMB74HiAdSB04HPAeQB74HjAeUB74HkAeYB74HlAecB74HmAegB74HnAekB74HoAeoB74HpAesB74HqAexB74HrAfAB4oHhgfAB44HigfAB5IHjgfAB5YHkgfAB5oHlgfAB54HmgfAB6IHngfAB6YHogfAB6oHpgfAB64HqgfAB7IHrgfAB7YHsgfAB7oHtgfAB7wHugfAB74HsQfAB7kHvAfAB7UHuQfAB7EHtQfCB4YHggfCB8AHhgfFB4IHfgfFB8IHggfHB34HegfHB8UHfgfJB3oHdgfJB8cHegfMB3YHcgfMB8kHdgfOB3IHbgfOB8wHcgfRB24HagfRB84HbgfTB2oHZgfTB9EHagfVB9MHZgfWBtoGPAfeBjwH2gbiBlYHUgfiBlIHPAfiBjwH3gbSBtYGPAfmBlYH4gbmBloHVgfOBtIGPAfqBl4HWgfqBloH5gbKBs4GPAfuBmIHXgfuBl4H6gbHBsoGPAfyBmYHYgfyBmIH7gb2BmYH8gb2BtgH1Qf2BtUHZgf6BtoH2Af6BtgH9gb+BtwH2gf+BtoH+gYCB94H3AcCB9wH/gYGB+AH3gcGB94HAgcKB+IH4AcKB+AHBgcOB+IHCgcOB+QH4gcOB+YH5AcSB+gH5gcSB+YHDgcWB+gHEgcWB+oH6AcaB+oHFgcaB+wH6gceB+wHGgceB+4H7AciB+4HHgciB/AH7gciB/IH8AcmB/QH8gcmB/IHIgcqB/QHJgcqB/YH9AcvB/gH9gcvB/YHKgcWCBIIFAg4BsMGxwY4Br8GwwY4BrwGvwY4BsAGvAY4BsQGwAY4BsgGxAY4BswGyAY4BtAGzAY4BtQG0AY4BtgG1AY4BtwG2AY4BuAG3AY4BuQG4AY4BugG5AY4BuwG6AY4BvAG7AY4BvQG8AY4BvgG9AY4BvwG+AY4BgAH/AY4BgQHAAc4BggHBAc4BgwHCAc4BhAHDAc4BhQHEAc4BhgHFAc4BhwHGAc4BiAHHAc4BiQHIAcYCBYIFAgYCBQIEAgaCA4IDQgaCBAIDggaCBgIEAgdCA0ICwgdCBoIDQgfCAsICQgfCB0ICwghCB8ICQghCAkIBwgkCAYIBAgkCAcIBggkCCEIBwgmCAIIAQgmCAQIAggmCCQIBAgpCAEI/wcpCCYIAQgrCCkI/wcrCP8H/QctCCsI/QctCPsH+gctCP0H+wcwCC0I+gcwCPoH+AcyCDAI+AcyCPgHLweICIwIagiQCGoIjAiECIgIagiUCGoIkAiACIQIagiYCGoIlAh8CIAIagicCGoImAh5CHwIagigCGoInAikCGoIoAioCGoIpAisCGoIqAiwCGoIrAi0CO4Iagi0CGoIsAi4CO4ItAi8CO4IuAhsCHkIaghsCH4IeghsCHoIdghsCHYIcghsCHIIbghsCG4IcQhsCHEIdQhsCHUIeQiCCH4IbAjACO4IvAjECO4IwAiGCIIIbAiKCIYIbAjICO4IxAiOCIoIbAjMCO4IyAiSCI4IbAjQCO4IzAiWCJIIbAjUCO4I0AiaCJYIbAjYCO4I1AjcCO4I2AieCJoIbAiiCJ4IbAiiCGwIaAjhCO4I3AjlCO4I4QimCKIIaAimCGgIZgjpCO4I5QiqCKYIZgiqCGYIZQjsCO4I6QiuCKoIZQiuCGMIYQiuCGUIYwjqCO4I7AiyCK4IYQiyCGEIXwjmCO4I6gi2CF8IXgi2CLIIXwjiCO4I5gi6CFwIWgi6CF4IXAi6CLYIXgjeCO4I4gi+CFoIWQi+CLoIWgjaCO4I3gjCCL4IWQjCCFcIVQjCCFkIVwjGCMIIVQjGCFUIUwgOCT4IPAgOCUAIPggKCQ4JPAgKCTwIOggSCUIIQAgSCUAIDgkWCUQIQggWCUIIEgkGCTgINggGCToIOAgGCQoJOggaCUQIFgkaCUYIRAgCCQYJNggCCTYINAgeCUYIGgkeCUgIRgj+CDQIMgj+CAIJNAgiCUgIHgkiCUoISAj7CDIILwf7CP4IMggmCUoIIgkmCUwISgj3CC8HMwf3CPsILwcqCUwIJgkqCU4ITAjzCDcHOgfzCDMHNwfzCPcIMwfwCPMIOgcuCU4IKgkuCVAITgguCVIIUAgyCcYIUwgyCVIILgkyCVMIUgj0CDoHOAf0CPAIOgc2CcYIMgk2CcoIxgj4CDgHNAf4CPQIOAc6Cc4Iygg6CcoINgn8CDQHMAf8CPgINAc+CdIIzgg+Cc4IOgkACfwIMAcACSwHKAcACTAHLAdCCdIIPglCCdYI0ggECQAJKAcECSgHJAdGCdoI1ghGCe4I2ghGCdYIQgkICQQJJAdKCe4IRglOCe4ISglSCe4ITgnzCQwJCAnzCRAJDAnzCRQJEAnzCRgJFAnzCRwJGAnzCSAJHAnzCSQJIAnzCSgJJAnzCSwJKAnzCTAJLAnzCTQJMAnzCTgJNAnzCTwJOAnzCUAJPAnzCUQJQAnzCUgJRAnzCUwJSAnzCVAJTAnzCVQJUAnzCVgJVAnzCVwJWAnzCWAJXAnzCWQJYAnzCWgJZAnzCWwJaAnzCW4JbAnzCWsJbgnzCQgJJAfzCSQHOAY8BzgGxwbzCe4IZwlnCe4IYwljCe4IXgleCe4IWglaCe4IVglWCe4IUgnzCWcJawntCGoI7gjtCGkIaghqCGsIbAhqCGkIawgWCBcIFQgWCBgIFwgWCBEIEggVCBEIFggRCBQIEggRCBMIFAi+B78HvQe+B8AHvwe9BzwHvge9BzsHPAc7BzYGOAY8BzsHOAbxCTgGNgbzCTgG8QnzCe0I7gjzCfEJ7QjnB+YH6AflB+QH5gflB+YH5wfjB+IH5AfjB+QH5QfhB+AH4gfhB+IH4wffB94H4AffB+AH4QfdB9wH3gfdB94H3wfbB9oH3AfbB9wH3QfZB9gH2gfZB9oH2wfXB9UH2AfXB9gH2QfWB9UH1wfUB9MH1QfUB9UH1gfSB9EH0wfSB9MH1AfQB84H0QfQB9EH0gfPB84H0AfNB8wHzgfNB84HzwfLB8wHzQfKB8wHywfKB8kHzAfIB8kHygfIB8cHyQfGB8cHyAfGB8UHxwfEB8UHxgfEB8IHxQfDB8IHxAfBB8AHwgfBB8IHwwe/B8AHwQfpB+cH6AfpB+gH6gcTCBAIFAgPCA0IDggPCA4IEAgPCBAIEwgMCAsIDQgMCA0IDwgKCAkICwgKCAsIDAgICAcICQgICAkICggFCAQIBggFCAYIBwgFCAcICAgDCAEIAggDCAIIBAgDCAQIBQgACP8HAQgACAEIAwj+B/0H/wf+B/8HAAj8B/0H/gf8B/oH+wf8B/sH/Qf5B/oH/Af5B/gH+gf3B/gH+Qf3B/YH+Af1B/YH9wf1B/QH9gfzB/QH9QfzB/IH9AfxB/IH8wfxB/AH8gfvB/AH8QfvB+4H8AftB+wH7gftB+4H7wfrB+wH7QfrB+oH7AfpB+oH6wc/CD4IQAg9CDwIPgg9CD4IPwg7CDoIPAg7CDwIPQg5CDgIOgg5CDoIOwg3CDYIOAg3CDgIOQg1CDQINgg1CDYINwgzCDIINAgzCDQINQgxCDAIMggxCDIIMwgvCC0IMAgvCDAIMQguCC0ILwgsCCsILQgsCC0ILggqCCkIKwgqCCsILAgoCCYIKQgoCCkIKggnCCYIKAglCCQIJgglCCYIJwgjCCQIJQgiCCQIIwgiCCEIJAggCCEIIgggCB8IIQgeCB8IIAgeCB0IHwgcCB0IHggcCBoIHQgbCBoIHAgZCBgIGggZCBoIGwgXCBgIGQhBCD8IQAhBCEAIQghrCGgIbAhnCGUIZghnCGYIaAhnCGgIawhkCGMIZQhkCGUIZwhiCGEIYwhiCGMIZAhgCF8IYQhgCGEIYghdCFwIXghdCF4IXwhdCF8IYAhbCFkIWghbCFoIXAhbCFwIXQhYCFcIWQhYCFkIWwhWCFUIVwhWCFcIWAhUCFUIVghUCFIIUwhUCFMIVQhRCFIIVAhRCFAIUghPCFAIUQhPCE4IUAhNCE4ITwhNCEwITghLCEwITQhLCEoITAhJCEoISwhJCEgISghHCEgISQhHCEYISAhFCEQIRghFCEYIRwhDCEQIRQhDCEIIRAhBCEIIQwitCK4IsgixCLIItgixCK0Isgi1CLYIugi1CLEItgi5CLoIvgi5CLUIugi9CL4Iwgi9CLkIvgjBCMIIxgjBCL0IwgjFCMYIygjFCMEIxgjJCMoIzgjJCMUIygjNCM4I0gjNCMkIzgjRCM0I0gjRCNII1gjVCNEI1gjVCNYI2gjZCNUI2gjZCNoI3gjdCNkI3gjdCN4I4gjgCN0I4gjgCOII5gjkCOAI5gjkCOYI6gjoCOQI6gjoCOoI7AjrCOgI7AjrCOwI6QjnCOsI6QjnCOkI5QjjCOcI5QjjCOUI4QjfCOEI3AjfCOMI4QjbCN8I3AjbCNwI2AjXCNgI1AjXCNsI2AjTCNQI0AjTCNcI1AjPCNMI0AjLCMwIyAjLCNAIzAjLCM8I0AjHCMgIxAjHCMsIyAjDCMQIwAjDCMcIxAi/CMAIvAi/CMMIwAi7CLwIuAi7CL8IvAi3CLgItAi3CLsIuAizCLQIsAizCLcItAivCLAIrAivCLMIsAirCK8IrAiBB30HfgeBB34HggeFB4IHhgeFB4YHigeFB4EHggeJB4UHigeNB4oHjgeNB4kHigeRB44HkgeRB40HjgeVB5IHlgeVB5EHkgeZB5YHmgeZB5UHlgedB5oHngedB54HogedB5kHmgehB50HogehB6IHpgelB6EHpgepB6UHpgepB6YHqgetB6kHqgetB6oHrgetB64HsgewB60Hsge0B7AHsge0B7IHtge4B7QHtge4B7YHuge7B7gHuge7B7oHvAe3B7sHvAe3B7wHuQezB7cHuQezB7kHtQevB7MHtQevB7UHsQerB68HsQerB7EHrAenB6wHqAenB6sHrAejB6cHqAejB6gHpAefB6QHoAefB6MHpAebB6AHnAebB58HoAeXB5wHmAeXB5sHnAeTB5gHlAeTB5QHkAeTB5cHmAePB5MHkAeLB5AHjAeLB48HkAeHB4wHiAeHB4sHjAeDB4gHhAeDB4cHiAd/B4QHgAd/B4MHhAd7B4AHfAd7B38HgAf7BvwGAAf/BgAHBAf/BvsGAAcDBwQHCAcDB/8GBAcHBwgHDAcHBwMHCAcLBwwHEAcLBwcHDAcPBxAHFAcPBwsHEAcTBxQHGAcTBw8HFAcXBxgHHAcXBxMHGAcbBxcHHAcbBxwHIAcfBxsHIAcjBx8HIAcjByAHJAcjByQHKAcnByMHKAcrBycHKAcrBygHLAcuBysHLAcuBywHMAcyBy4HMAcyBzAHNAc2BzIHNAc2BzQHOAc5BzYHOAc5BzgHOgc1BzkHOgc1BzoHNwcxBzUHNwcxBzcHMwctBzEHMwctBzMHLwcpBy0HLwcpBy8HKgclByoHJgclBykHKgchByUHJgchByYHIgcdByIHHgcdByEHIgcZBx4HGgcZBx0HHgcVBxoHFgcVBxkHGgcRBxYHEgcRBxUHFgcNBxIHDgcNBxEHEgcJBw4HCgcJBw0HDgcFBwoHBgcFBwkHCgcBBwYHAgcBBwUHBgf9BgIH/gb9BgEHAgf5Bv0G/gb5Bv4G+gYvCTAJNAkzCS8JNAk3CTQJOAk3CTMJNAk7CTgJPAk7CTcJOAk/CTwJQAk/CUAJRAk/CTsJPAlDCT8JRAlHCUQJSAlHCUgJTAlHCUMJRAlLCUcJTAlPCUsJTAlPCUwJUAlTCU8JUAlTCVAJVAlXCVMJVAlXCVQJWAlbCVcJWAlbCVgJXAlfCVsJXAlfCVwJYAlfCWAJZAliCV8JZAlmCWIJZAlmCWQJaAlmCWgJbAlqCWYJbAltCWoJbAltCWwJbgltCW4JawlpCW0JawllCWkJawllCWsJZwlhCWUJZwlhCWcJYwldCWEJYwldCWMJXglZCV4JWglZCV0JXglVCVoJVglVCVkJWglRCVYJUglRCVUJVglNCVIJTglNCVEJUglJCU4JSglJCUoJRglJCU0JTglFCUkJRglBCUYJQglBCUIJPglBCUUJRgk9CT4JOgk9CUEJPgk5CToJNgk5CT0JOgk1CTkJNgkxCTYJMgkxCTIJLgkxCTUJNgktCTEJLgmrCa8JsAmrCawJqAmrCbAJrAmnCagJpAmnCasJqAmjCaQJoAmjCacJpAmfCaAJnAmfCaMJoAmbCZwJmAmbCZ8JnAmXCZgJlAmXCZsJmAmTCZQJkAmTCZcJlAmPCZAJjAmPCZMJkAmLCY8JjAmLCYwJiAmHCYsJiAmHCYgJhAmDCYcJhAl/CYMJhAl/CYQJgAl7CX8JgAl7CYAJfAl3CXsJfAl3CXwJeAlzCXcJeAlzCXgJdQlxCXMJdQlxCXUJcgl0CXEJcgl0CXIJdgl5CXQJdgl5CXYJegl9CXoJfgl9CXkJegmBCX4JggmBCX0JfgmFCYEJggmFCYIJhgmJCYYJigmJCYUJhgmNCYkJigmNCYoJjgmRCY4JkgmRCY0JjgmVCZIJlgmVCZEJkgmZCZYJmgmZCZUJlgmdCZoJngmdCZkJmgmhCZ4JogmhCZ0JngmlCaIJpgmlCaEJogmpCaYJqgmpCaUJpgmtCaoJrgmtCakJqgmxCa4JsgmxCa0JrglzBncGeAZzBnQGcAZzBngGdAZvBnAGbAZvBnMGcAZrBmwGaAZrBm8GbAZnBmgGZAZnBmsGaAZjBmQGYAZjBmcGZAZfBmAGXAZfBmMGYAZbBlwGWAZbBl8GXAZXBlgGVAZXBlsGWAZTBlcGVAZTBlQGUAZPBlMGUAZPBlAGTAZLBk8GTAZHBksGTAZHBkwGSAZDBkcGSAZDBkgGRAY/BkMGRAY/BkQGQAY7Bj8GQAY7BkAGPQY5BjsGPQY5Bj0GOgY8BjkGOgY8BjoGPgZBBjwGPgZBBj4GQgZFBkIGRgZFBkEGQgZJBkYGSgZJBkUGRgZNBkkGSgZNBkoGTgZRBk4GUgZRBk0GTgZVBlEGUgZVBlIGVgZZBloGXgZZBlYGWgZZBlUGVgZdBlkGXgZhBl4GYgZhBl0GXgZlBmIGZgZlBmEGYgZpBmYGagZpBmUGZgZtBmoGbgZtBmkGagZxBm4GcgZxBm0GbgZ1BnIGdgZ1BnEGcgZ5BnYGegZ5BnUGdgbyCXAJbwnzCXAJ8glvCXAJugZvCboGuQa6BjgGNwa6BjcGuQbzCTcGOAbzCfIJNwZUBlgGOAZcBjgGWAZgBjgGXAZQBlQGOAZMBlAGOAZkBjgGYAZoBjgGZAZIBkwGOAZEBkgGOAZsBjgGaAZwBjgGbAZABkQGOAY9BkAGOAZ0BjgGcAY6Bj0GOAZ4BjgGdAY+BjoGOAZ8BjgGeAaABjgGfAZCBj4GOAZGBkIGOAaEBjgGgAaIBjgGhAaMBjgGiAaQBjgGjAaUBjgGkAaYBjgGlAacBjgGmAagBjgGnAa6BnoGdga6BnYGcga6BnIGbga6Bm4Gaga6BmoGZga6BmYGYga6BmIGXga6Bl4GWga6BloGVga6BlYGUga6BlIGTga6Bk4GSga6BkoGRga6BkYGOAa6BrgGtga6BrYGsga6BrIGrga6Bq4Gqga6BqoGpga6BqYGoga6BqIGnga6Bp4Gmga6BpoGlga6BpYGkga6BpIGjga6Bo4Giga6BooGhga6BoYGgga6BoIGfga6Bn4GegbzCTgGoAaMCZAJ8wmUCfMJkAmICfMJoAaICYwJ8wmYCfMJlAmECYgJoAaECaAGpAacCfMJmAmgCfMJnAmACYQJpAaACaQGqAakCfMJoAl8CYAJqAZ8CagGrAaoCfMJpAl4CXwJrAZ4CawGsAasCfMJqAl1CbAGtQZ1CXgJsAawCfMJrAlyCbUGuAZyCXUJtQa0CfMJsAm4CfMJtAm8CfMJuAnACfMJvAnECfMJwAnICfMJxAnMCfMJyAnQCfMJzAnUCfMJ0AnYCfMJ1AncCfMJ2AngCfMJ3AnkCfMJ4AnoCfMJ5AntCfMJ6AnwCfMJ7QnuCfMJ8AnqCfMJ7gnmCfMJ6glwCeYJ4glwCeIJ3glwCd4J2glwCdoJ1glwCdYJ0glwCdIJzglwCc4JyglwCcoJxglwCbgGugZwCcYJwglwCcIJvglwCb4JuglwCboJtglwCbYJsglwCbIJrglwCa4JqglwCaoJpglwCaYJoglwCaIJnglwCZ4JmglwCZoJlglwCZYJkglwCZIJjglwCY4JiglwCYoJhglwCYYJgglwCYIJfglwCX4JeglwCXoJdglwCXYJcglwCfMJ5glwCXIJuAZTBjcGVwZbBlcGNwZfBlsGNwZPBjcGUwZLBjcGTwZjBl8GNwZnBmMGNwZHBjcGSwZrBmcGNwZDBjcGRwY/BjcGQwZvBmsGNwY7BjcGPwZzBm8GNwY5BjcGOwZ3BnMGNwY8BjcGOQZ7BncGNwZ/BnsGNwZBBjcGPAZFBjcGQQaDBn8GNwaHBoMGNwaLBocGNwaPBosGNwaTBo8GNwaXBpMGNwabBpcGNwafBpsGNwa5BkUGSQa5BkkGTQa5Bk0GUQa5BlEGVQa5BlUGWQa5BlkGXQa5Bl0GYQa5BmEGZQa5BmUGaQa5BmkGbQa5Bm0GcQa5BnEGdQa5BnUGeQa5BnkGfQa5Bn0GgQa5BoEGhQa5BoUGiQa5BjcGRQa5BokGjQa5Bo0GkQa5BpEGlQa5BpUGmQa5BpkGnQa5Bp0GoQa5BqEGpQa5BqUGqQa5BqkGrQa5Bq0GsQa5BrEGtAa5BrQGtwbyCZ8GNwaLCfIJjwmTCY8J8gmHCZ8G8gmHCfIJiwmXCZMJ8gmbCZcJ8gmDCZ8GhwmDCaMGnwafCZsJ8gl/CaMGgwl/CasGpwZ/CacGowajCZ8J8gl7CasGfwl3Ca8GqwZ3CasGewmnCaMJ8gmrCacJ8glzCbMGrwZzCa8GdwmvCasJ8glxCbcGswZxCbMGcwmzCa8J8gm3CbMJ8gm7CbcJ8gm/CbsJ8gnDCb8J8gnHCcMJ8gnLCccJ8gnPCcsJ8gnTCc8J8gnXCdMJ8gnbCdcJ8gnfCdsJ8gnjCd8J8gnnCeMJ8gnrCecJ8gnvCesJ8gnsCe8J8gnpCewJ8gnlCekJ8glvCbcGcQlvCbEJtQlvCbUJuQlvCbkJvQlvCb0JwQlvCcEJxQlvCcUJyQlvCckJzQlvCc0J0QlvCdEJ1QlvCdUJ2QlvCdkJ3QlvCd0J4QlvCeEJ5QlvCXEJdAlvCXQJeQlvCXkJfQlvCX0JgQlvCYEJhQlvCYUJiQlvCYkJjQlvCY0JkQlvCZEJlQlvCZUJmQlvCZkJnQlvCZ0JoQlvCaEJpQlvCbkGtwZvCaUJqQlvCeUJ8glvCakJrQlvCa0JsQl9BnkGegZ9BnoGfgaBBn4GggaBBn0GfgaFBoIGhgaFBoEGggaJBoYGigaJBoUGhgaNBooGjgaNBokGigaRBo4GkgaRBo0GjgaVBpIGlgaVBpEGkgaZBpUGlgaZBpYGmgadBpkGmgadBpoGngahBp0GngahBp4GogalBqEGogalBqIGpgapBqUGpgapBqYGqgatBqkGqgatBqoGrgaxBq0GrgaxBq4Gsga0BrEGsga0BrIGtga3BrQGtga3BrYGuAazBrcGuAazBrgGtQavBrMGtQavBrAGrAavBrUGsAarBq8GrAanBqgGpAanBqwGqAanBqsGrAajBqQGoAajBqcGpAafBqMGoAabBqAGnAabBp8GoAaXBpsGnAaXBpwGmAaTBpgGlAaTBpcGmAaPBpAGjAaPBpQGkAaPBpMGlAaLBowGiAaLBo8GjAaHBosGiAaDBoQGgAaDBogGhAaDBocGiAZ/BoAGfAZ/BoMGgAZ7Bn8GfAZ3BnwGeAZ3BnsGfAa1CbEJsgm1CbIJtgm5CbYJugm5CbUJtgm9CboJvgm9CbkJugnBCb4JwgnBCb0JvgnFCcIJxgnFCcEJwgnJCcYJygnJCcUJxgnNCcoJzgnNCckJygnRCc0JzgnRCc4J0gnVCdEJ0gnVCdIJ1gnZCdUJ1gnZCdYJ2gndCdkJ2gndCdoJ3gnhCd0J3gnhCd4J4gnlCeEJ4gnlCeIJ5gnpCeUJ5gnpCeYJ6gnsCekJ6gnsCeoJ7gnvCewJ7gnvCe4J8AnrCe8J8AnrCfAJ7QnnCesJ7QnnCegJ5AnnCe0J6AnjCeQJ4AnjCecJ5AnfCeMJ4AnfCeAJ3AnbCd8J3AnbCdwJ2AnXCdgJ1AnXCdsJ2AnTCdcJ1AnPCdAJzAnPCdQJ0AnPCdMJ1AnLCcwJyAnLCc8JzAnHCcsJyAnDCcQJwAnDCcgJxAnDCccJyAm/CcAJvAm/CcMJwAm7Cb8JvAm3CbgJtAm3CbwJuAm3CbsJvAmzCbcJtAmvCbQJsAmvCbMJtAkYCxwLHQsYCx0LGQsUCxkLFQsUCxgLGQsOCxULDwsOCxQLFQsKCw8LCwsKCw4LDwsGCwsLBwsGCwoLCwv+CgcL/wr+CgYLBwv6Cv8K+wr6Cv4K/wr2CvsK9wr2CvoK+wryCvYK9wryCvcK8wrqCvIK8wrqCvMK6wrmCuoK6wrmCusK5wriCuYK5wriCucK4wreCuIK4wreCuMK4AraCt4K4AraCuAK3ArWCtoK3ArWCtwK2ArUCtYK2ArUCtgK1QrXCtQK1QrXCtUK2QrbCtcK2QrbCtkK3QrfCtsK3QrfCt0K4QrkCt8K4QrkCuEK5QroCuUK6QroCuQK5QrsCukK7QrsCugK6Qr0Cu0K9Qr0CuwK7Qr4CvUK+Qr4CvQK9Qr8CvkK/Qr8CvgK+QoAC/0KAQsAC/wK/QoICwELCQsICwALAQsMCwkLDQsMCwgLCQsQCw0LEQsQCwwLDQsWCxELFwsWCxALEQsaCxcLGwsaCxYLFwseCxoLGwseCxsLHws4CjwKPQo4Cj0KOQo0CjkKNQo0CjgKOQowCjUKMQowCjQKNQosCjEKLQosCjAKMQooCi0KKQooCiwKLQokCikKJQokCigKKQogCiUKIQogCiQKJQocCiAKIQocCiEKHQoYChwKHQoYCh0KGQoUChgKGQoUChkKFQoQChQKFQoQChUKEQoMChAKEQoMChEKDQoICgwKDQoICg0KCgoECggKCgoECgoKBgoACgQKBgoACgYKAgr+CQAKAgr+CQIK/wkBCv4J/wkBCv8JAwoFCgEKAwoFCgMKBwoJCgcKCwoJCgUKBwoOCgsKDwoOCgkKCwoSCg4KDwoSCg8KEwoWChMKFwoWChIKEwoaChYKFwoaChcKGwoeChsKHwoeChoKGwoiCh8KIwoiCh4KHwomCiMKJwomCiIKIwoqCicKKwoqCiYKJwouCisKLwouCioKKwoyCi8KMwoyCi4KLwo2CjMKNwo2CjIKMwo6CjcKOwo6CjYKNwo+CjsKPwo+CjoKOwqOC48LkwuSC44LkwuUC5MLlQuUC5ILkwuWC5ULlwuWC5QLlQuoCqYKpwqoCqcKqQqqCqkKqwqqCqgKqQq4CqsKuQq4CqoKqwoxC/0J/AkxC/wJMAv3CfQJ9gn1CfQJ9wmDCvQJ9QmDCoIK9AmCCoMKfwp+Cn8KgQp+CoIKfwqACn4KgQqECoEKhQqECoAKgQqGCoUKhwqGCocKiQqGCoQKhQqICoYKiQqKCokKiwqKCogKiQqMCosKjQqMCooKiwqOCo0KjwqOCo8KkQqOCowKjQqQCo4KkQqiCqAKoQqiCqEKowqkCqMKpQqkCqUKpwqkCqIKowqmCqQKpwq5CpELkAu5CpALuAqMC5ALkQuMC5ELjQuCC40LgwuCC4wLjQt2C4MLdwt2C4ILgws8C3cLPQs8C3YLdwsECz0LBQsECzwLPQusCrAKsQqsCrEKrQquCq0KrwquCqwKrQq0Cq8KtQq0Cq4Krwq8CrUKvQq8CrQKtQpIC0kLewt6C3sLiQt6C0gLewuIC3oLiQuOC4kLjwuOC4gLiQuXC98L3guXC94LlgvcC94L3wvcC98L3QvWC90L1wvWC9wL3QvQC9cL0QvQC9YL1wu0C7oLuwu0C7sLtQuuC7ULrwuuC7QLtQuqC68LqwuqC64LrwukC6sLpQukC6oLqwugC6ULoQugC6QLpQucC6ELnQucC6ALoQueC50LnwueC58LowueC5wLnQuiC6MLqQuiC54LowuoC6ILqQusC6kLrQusC60LswusC6gLqQuyC6wLswu2C7MLtwu2C7ILswvAC7cLwQvAC7YLtwvKC8ELywvKC8sL0wvKC8ALwQvSC8oL0wvYC9IL0wvYC9ML2QvaC9gL2QvaC9kL2wvUC9oL2wvUC9sL1QvOC9ULzwvOC9QL1QvEC88LxQvEC84Lzwu4C8ULuQu4C8QLxQuwC7kLsQuwC7gLuQumC7ELpwumC7ALsQuaC6cLmwuaC5sLmQuaC6YLpwuYC5oLmQuZC4sLiguYC5kLigtZC3MLdQtZC3ELcwt5C1kLdQtLC1kLeQt9C0sLeQsxC0MLSwsxCzcLQwsxC0sLfQuFC38LgQuFC30LfwuLC4ULhwuLC30LhQuLCzELfQubC4sLmQunC4sLmwuxCzELiwuxC4sLpwvLC8ULzwvTC88L1QvTC8sLzwvBC7kLxQvBC8ULywvZC9ML1Qu3C7ELuQu3C7kLwQvbC9kL1QuzCzELsQuzC7ELtwutCzELswupCzELrQujCzELqQufCzELowudCzELnwv9CvkKMQv1CjEL+QrtCjEL9QoBC/0KMQvpCjEL7QoJCwELMQvlCjEL6QoNCwkLMQvhCjEL5QoRCw0LMQvdCjEL4QoXCxELMQvZCjEL3QobCzELnQsbCxcLMQsfCxsLnQuhCyULHwuhCykLJQuhCx8LnQulCykLoQulCy0LKQulCzULLQurCzsLNQurC0ELOwurCzULpQuvC0cLQQuvC0ELqwu1C08LRwu1C1MLTwu1C0cLrwu7C1cLUwu7C10LVwu7C1MLtQu9C2ELXQu9C10Luwu/C2ULYQu/C2ELvQvDC2kLZQvDC2ULvwvHC20LaQvHC28LbQvHC2kLwwvJC28LxwvJC2wLbwvNC2gLbAvNC2wLyQvRC2gLzQvRC2QLaAvXC2QL0QvXC18LZAvXC1sLXwvdC1sL1wvdC1ULWwvfC1ELVQvfC00LUQvfC1UL3Qv9CTEL2Qr9CeMK5wr9CeAK4wr9CdwK4Ar9CdgK3Ar9CdUK2Ar9CdkK1QrTCvcK+wrPCvMK9wrPCvcK0wrvCtMK+wrvCvsK/wrLCusK8wrLCvMKzwoDC+8K/woDC/8KBwvHCucK6wrHCv0J5wrHCusKywoTCwMLBwsTCwcLCwvDCv0Jxwr3CfsJ/Qn3CfkJ+wkhCwsLDwshCxMLCwu/Cv0JwwovCw8LFQsvCyELDwu9Cv0JvwpJCy8LFQtJCxULGQu1Cv0JvQp7CxkLHQt7C0kLGQuvCv0JtQqJCx0LIwuJC3sLHQutCv0JrwqxCv0JrQqPC4kLIwuPCyMLJwuzCv0JsQqTC48LJwu3Cv0Jswq7Cv0JtwqVC5MLJwvBCv0JuwqXC5ULJwuXC0ULTQuXCz8LRQuXCzkLPwuXCzMLOQuXCysLMwuXCycLKwuXC00L3wvFCv0JwQojCh8K9wkbCvcJHwonCiMK9wkXCvcJGworCicK9wkTCvcJFwoPCvcJEwovCisK9wkzCi8K9wkLCvcJDwo3CjMK9wkHCvcJCwo7CjcK9wkDCvcJBwo/CjsK9wn/CfcJAwpDCj8K9wkCCvcJ/wlHCkMK9wlLCkcK9wlPCvcJ/QlPCksK9wlTCk8K/QlXClMK/QlbClcK/Qn1CQoKDQr1CQ0KEQr1CREKFQr1CRUKGQr1CRkKHQr1CR0KIQr1CSEKJQr1CSUKKQr1CSkKLQr1CS0KMQr1CTEKNQr1CTUKOQr1CTkKPQr1CT0KQQr1CUEKRQr1CUUKSQr1CUkKTQr1CU0KUQr1CfcJAgr1CQIKBgr1CQYKCgqTClsK/QmRClsKkwqRCmMKXwqRCl8KWwqVCpMK/QmXCpUK/QmZCpcK/QmPCmMKkQqPCmsKZwqPCmcKYwqbCpkK/QmbCv0JxQqbCsUKyQqdCpsKyQqdCskKzQqNCnMKbwqNCm8KawqNCmsKjwqfCp0KzQqfCs0K0QqhCp8K0QqhCtEK8QqLCn0KewqLCnsKdwqLCncKcwqLCnMKjQqjCqEK8QqjCvEKBQuJCnYKegqJCnoKfQqJCn0KiwqlCqMKBQunCqUKBQunCgULPQuHCnYKiQqHCmkKbQqHCm0KcgqHCnIKdgqFCl0KYQqFCmEKZQqFCmUKaQqFCmkKhwqpCqcKPQupCj0LdwuBCl0KhQqBClUKWQqBClkKXQqrCqkKdwurCncLgwu5CqsKgwu5Co0LkQu5CoMLjQt/ClEKVQp/CvUJUQp/ClUKgQqDCvUJfwpYC3ILcAtYC3QLcgt4C3QLWAtKC3gLWAt8C3gLSguAC34LfAswC0ILNgswC0oLQguEC4ALfAuEC3wLSguEC0oLMAuKC4YLhAuKC4QLMAuaC5gLigumC5oLiguwC4oLMAuwC6YLigvKC84LxAvSC84LygvSC9QLzgvAC8oLxAvAC8QLuAvYC9QL0gu2C8ALuAu2C7gLsAvaC9QL2AuyC7YLsAuyC7ALMAusC7ILMAuoC6wLMAuiC6gLMAueC6ILMAucC54LMAv0CvgKMAv8CjAL+ArsCvQKMAsACzAL/AroCuwKMAsICzALAAvkCugKMAsMCzALCAsQCzALDAvfCuQKMAsWCzALEAvbCt8KMAvXCtsKMAsaC5wLMAsaCzALFgseC5wLGgugCyQLKAugCx4LJAugC5wLHgukC6ALKAukCywLNAukCygLLAuqCzoLQAuqCzQLOguqC6QLNAuuC6oLQAuuC0ALRgu0C04LUgu0C0YLTgu0C64LRgu6C7QLUgu6C1YLXAu6C1ILVgu8C1wLYAu8C7oLXAu+C7wLYAu+C2ALYwvCC74LYwvCC2MLZwvGC2sLbgvGC2cLawvGC8ILZwvIC8YLbgvIC24LagvMC2oLZgvMC8gLagvQC2YLYgvQC8wLZgvWC9ALYgvWC14LWgvWC2ILXgvcC1oLVAvcC9YLWgveC1ALTAveC1QLUAveC9wLVAv8CdcKMAv8CdQK1wr8CdYK1Ar8CdoK1gr8Cd4K2gr8CeIK3gr8CeYK4grSCvoK9grOCtIK9grOCvYK8gruCvoK0gruCv4K+grKCvIK6grKCs4K8goCCwYL/goCC/4K7gr4CfwJ+gnGCuYK/AnGCuoK5grGCsoK6goSCwoLBgsSCwYLAgvCCsYK/An2CfwJ+AkgCwoLEgsgCw4LCgu+CsIK/AkuCxQLDgsuCw4LIAu8Cr4K/AlICxQLLgtICxgLFAu0CrwK/Al6CxgLSAt6CxwLGAuuCrQK/AmICyILHAuICxwLegusCq4K/AmwCqwK/AmOCyILiAuOCyYLIguyCrAK/AmSCyYLjgu2CrIK/Am6CrYK/AmUCyYLkgvACroK/AmWCyoLJguWCzILKguWCzgLMguWCz4LOAuWC0QLPguWC0wLRAuWCyYLlAuWC94LTAvECsAK/AkaCh4K9gkiCvYJHgoWChoK9gkmCvYJIgoSChYK9gkqCvYJJgouCvYJKgoOChIK9gkJCg4K9gkyCvYJLgoFCgkK9gk2CvYJMgoBCgUK9gk6CvYJNgo+CvYJOgr+CQEK9gkACv4J9glCCvYJPgpGCvYJQgpKCvYJRgpOCvwJ9glOCvYJSgpSCvwJTgpWCvwJUgpaCvwJVgr0CVAKTAr0CUwKSAr0CUgKRAr0CUQKQAr0CUAKPAr0CTwKOAr0CTgKNAr0CTQKMAr0CQAK9gn0CTAKLAr0CSwKKAr0CSgKJAr0CSQKIAr0CSAKHAr0CRwKGAr0CRgKFAr0CRQKEAr0CRAKDAr0CQwKCAr0CQgKBAr0CQQKAAqSCvwJWgqQCloKXgqQCl4KYgqQCpIKWgqUCvwJkgqWCvwJlAqYCvwJlgqOCmIKZgqOCmYKagqOCpAKYgqaCsQK/AmaCsgKxAqaCvwJmAqcCswKyAqcCsgKmgqMCmoKbgqMCm4KcQqMCo4KagqeCswKnAqeCtAKzAqgCtAKngqgCvAK0AqKCnEKdQqKCnUKeQqKCowKcQqKCnkKfAqiCvAKoAqiCgQL8AqICnwKeAqICngKdAqICooKfAqkCgQLogqmCjwLBAumCgQLpAqGCogKdAqGCnQKcAqGCnAKbAqGCmwKaAqECmgKZAqECmQKYAqECmAKXAqECoYKaAqoCnYLPAuoCjwLpgqACoQKXAqAClwKWAqAClgKVAqqCoILdguqCnYLqAq4CoILqgq4CpALjAu4CowLggt+ClAK9Al+CoAKVAp+ClQKUAqCCn4K9Am9C7sLugu9C7oLvAu/C7wLvgu/C70LvAvDC74LwgvDC78LvgvHC8ILxgvHC8MLwgvJC8YLyAvJC8cLxgvNC8gLzAvNC8kLyAvRC8wL0AvRC80LzAs2C0MLNws2CzcLMQs2CzELMAtCC0sLQwtCC0MLNgtKC0sLQgtYC1kLSwtYC0sLSgtwC3ELWQtwC1kLWAtyC3MLcQtyC3ELcAt0C3ULcwt0C3MLcgt4C3kLdQt4C3ULdAt8C30LeQt8C3kLeAt+C38LfQt+C30LfAuAC4ELfwuAC38LfguEC4ULgQuEC4ELgAuGC4cLhQuGC4ULhAuKC4sLhwuKC4cLhgv2CfkJ9wn4CfkJ9gn6CfsJ+Qn6CfkJ+An8Cf0J+wn8CfsJ+gmhCqAKngqfCp4KnAqfCqEKngqdCpwKmgqdCp8KnAqbCpoKmAqbCp0KmgqZCpgKlgqZCpsKmAqXCpYKlAqXCpkKlgqVCpQKkgqVCpcKlAqTCpUKkgqRCpIKkAqRCpMKkgqxCrAKsgqzCrIKtgqzCrEKsgq3CrYKugq3CrMKtgq7CroKwAq7CrcKugrBCsAKxArBCrsKwArFCsQKyArFCsEKxArJCsgKzArJCsUKyArNCswK0ArNCskKzArRCtAK8ArRCs0K0ArxCtEK8AoFC/AKBAsFC/EK8ApJC0gLLgsvCy4LIAsvC0kLLgshCyALEgshCy8LIAsTCxILAgsTCyELEgsDCwIL7goDCxMLAgvvCu4K0grvCgML7grTCu8K0grPCtIKzgrPCtMK0grLCs4KygrLCs8KzgrHCsoKxgrHCssKygrDCsYKwgrDCscKxgq/CsIKvgq/CsMKwgq9Cr4KvAq9Cr8KvgpCCj4KPwpCCkMKRwpCCj8KQwpGCkcKSwpGCkIKRwpKCksKTwpKCkYKSwpOCk8KUwpOCkoKTwpSClMKVwpSCk4KUwpWClcKWwpWClIKVwpaClsKXwpaClYKWwpeCl8KYwpeCloKXwpiCl4KYwpiCmMKZwpmCmIKZwpmCmcKawpqCmYKawpqCmsKbwpuCmoKbwpxCm4KbwpxCnMKdwpxCm8Kcwp1CnEKdwp5CnUKdwp5CnsKfQp5CncKewp8CnkKfQp4CnwKfQp4Cn0Kegp0CngKegp0CnoKdgpwCnYKcgpwCnQKdgpsCnIKbQpsCnAKcgpoCmwKbQpoCm0KaQpkCmkKZQpkCmgKaQpgCmQKZQpgCmUKYQpcCmEKXQpcCmAKYQpYCl0KWQpYClwKXQpUClkKVQpUClgKWQpQClUKUQpQClQKVQpMClEKTQpMClAKUQpICk0KSQpICkwKTQpECkkKRQpECkgKSQpACkUKQQpACkQKRQo8CkEKPQo8CkAKQQokCx4LHwskCx8LJQsoCyULKQsoCyQLJQssCykLLQssCygLKQs0Cy0LNQs0CywLLQs6CzULOws6CzQLNQtACzsLQQtACzoLOwtGC0ELRwtGC0ALQQtOC0cLTwtOC0YLRwtSC04LTwtSC08LUwtWC1ILUwtWC1MLVwtcC1YLVwtcC1cLXQtgC1wLXQtgC10LYQtjC2ALYQtjC2ELZQtnC2MLZQtnC2ULaQtnC2kLbQtrC2cLbQtrC20LbwtuC2sLbwtqC24LbwtqC28LbAtmC2oLbAtmC2wLaAtiC2YLaAtiC2gLZAtiC2QLXwteC2ILXwteC18LWwtaC1sLVQtaC14LWwtUC1oLVQtQC1ULUQtQC1ELTQtQC1QLVQtMC00LRQtMC1ALTQtEC0wLRQs+C0ULPws+Cz8LOQs+C0QLRQs4Cz4LOQsyCzkLMwsyCzMLKwsyCzgLOQsqCysLJwsqCzILKwsmCycLIwsmCyoLJwsiCyYLIwscCyMLHQscCyILIwsEDQgNCQ0EDQkNBQ0ADQUNAQ0ADQQNBQ36DAEN+wz6DAANAQ32DPsM9wz2DPoM+wzyDPcM8wzyDPYM9wzqDPMM6wzqDPIM8wzmDOsM5wzmDOoM6wziDOcM4wziDOYM5wzeDOIM4wzeDOMM3wzWDN4M3wzWDN8M1wzSDNYM1wzSDNcM0wzODNIM0wzODNMMzwzKDM4MzwzKDM8MzAzGDMoMzAzGDMwMyAzCDMYMyAzCDMgMxAzADMIMxAzADMQMwQzDDMAMwQzDDMEMxQzHDMMMxQzHDMUMyQzLDMcMyQzLDMkMzQzQDMsMzQzQDM0M0QzUDNEM1QzUDNAM0QzYDNUM2QzYDNQM1QzgDNkM4QzgDNgM2QzkDOEM5QzkDOAM4QzoDOUM6QzoDOQM5QzsDOkM7QzsDOgM6Qz0DO0M9Qz0DOwM7Qz4DPUM+Qz4DPQM9Qz8DPkM/Qz8DPgM+QwCDf0MAw0CDfwM/QwGDQMNBw0GDQINAw0KDQYNBw0KDQcNCw0kDCgMKQwkDCkMJQwgDCUMIQwgDCQMJQwcDCEMHQwcDCAMIQwYDB0MGQwYDBwMHQwUDBkMFQwUDBgMGQwQDBUMEQwQDBQMFQwMDBEMDQwMDBAMEQwIDAwMDQwIDA0MCQwEDAgMCQwEDAkMBQwADAQMBQwADAUMAQz8CwAMAQz8CwEM/Qv4C/wL/Qv4C/0L+Qv0C/gL+Qv0C/kL9gvwC/QL9gvwC/YL8gvsC/AL8gvsC/IL7gvqC+wL7gvqC+4L6wvtC+oL6wvtC+sL7wvxC+0L7wvxC+8L8wv1C/ML9wv1C/EL8wv6C/cL+wv6C/UL9wv+C/oL+wv+C/sL/wsCDP8LAwwCDP4L/wsGDAIMAwwGDAMMBwwKDAcMCwwKDAYMBwwODAsMDwwODAoMCwwSDA8MEwwSDA4MDwwWDBMMFwwWDBIMEwwaDBcMGwwaDBYMFwweDBsMHwweDBoMGwwiDB8MIwwiDB4MHwwmDCMMJwwmDCIMIwwqDCcMKwwqDCYMJwx6DXsNfw1+DXoNfw2ADX8NgQ2ADX4Nfw2CDYENgw2CDYANgQ2UDJIMkwyUDJMMlQyWDJUMlwyWDJQMlQykDJcMpQykDJYMlwwdDekL6AsdDegLHA3jC+AL4gvhC+AL4wtvDOAL4QtvDG4M4AtuDG8MawxqDGsMbQxqDG4MawxsDGoMbQxwDG0McQxwDGwMbQxyDHEMcwxyDHMMdQxyDHAMcQx0DHIMdQx2DHUMdwx2DHQMdQx4DHcMeQx4DHYMdwx6DHkMewx6DHsMfQx6DHgMeQx8DHoMfQyODIwMjQyODI0MjwyQDI8MkQyQDJEMkwyQDI4MjwySDJAMkwylDH0NfA2lDHwNpAx4DXwNfQ14DX0NeQ1uDXkNbw1uDXgNeQ1iDW8NYw1iDW4Nbw0oDWMNKQ0oDWINYw3wDCkN8QzwDCgNKQ2YDJwMnQyYDJ0MmQyaDJkMmwyaDJgMmQygDJsMoQygDJoMmwyoDKEMqQyoDKAMoQw0DTUNZw1mDWcNdQ1mDTQNZw10DWYNdQ16DXUNew16DXQNdQ2DDcsNyg2DDcoNgg3IDcoNyw3IDcsNyQ3CDckNww3CDcgNyQ28DcMNvQ28DcINww2gDaYNpw2gDacNoQ2aDaENmw2aDaANoQ2WDZsNlw2WDZoNmw2QDZcNkQ2QDZYNlw2MDZENjQ2MDZANkQ2IDY0NiQ2IDYwNjQ2KDYkNiw2KDYsNjw2KDYgNiQ2ODY8NlQ2ODYoNjw2UDY4NlQ2YDZUNmQ2YDZkNnw2YDZQNlQ2eDZgNnw2iDZ8Now2iDZ4Nnw2sDaMNrQ2sDaINow22Da0Ntw22DbcNvw22DawNrQ2+DbYNvw3EDb4Nvw3EDb8NxQ3GDcQNxQ3GDcUNxw3ADcYNxw3ADccNwQ26DcENuw26DcANwQ2wDbsNsQ2wDboNuw2kDbENpQ2kDbANsQ2cDaUNnQ2cDaQNpQ2SDZ0Nkw2SDZwNnQ2GDZMNhw2GDYcNhQ2GDZINkw2EDYYNhQ2FDXcNdg2EDYUNdg1FDV8NYQ1FDV0NXw1lDUUNYQ03DUUNZQ1pDTcNZQ0dDS8NNw0dDSMNLw0dDTcNaQ1xDWsNbQ1xDWkNaw13DXENcw13DWkNcQ13DR0NaQ2HDXcNhQ2TDXcNhw2dDR0Ndw2dDXcNkw23DbENuw2/DbsNwQ2/DbcNuw2tDaUNsQ2tDbENtw3FDb8NwQ2jDZ0NpQ2jDaUNrQ3HDcUNwQ2fDR0NnQ2fDZ0Now2ZDR0Nnw2VDR0NmQ2PDR0NlQ2LDR0Njw2JDR0Niw3pDOUMHQ3hDB0N5QzZDB0N4QztDOkMHQ3VDB0N2Qz1DO0MHQ3RDB0N1Qz5DPUMHQ3NDB0N0Qz9DPkMHQ3JDB0NzQwDDf0MHQ3FDB0NyQwHDR0NiQ0HDQMNHQ0LDQcNiQ2NDRENCw2NDRUNEQ2NDQsNiQ2RDRUNjQ2RDRkNFQ2RDSENGQ2XDScNIQ2XDS0NJw2XDSENkQ2bDTMNLQ2bDS0Nlw2hDTsNMw2hDT8NOw2hDTMNmw2nDUMNPw2nDUkNQw2nDT8NoQ2pDU0NSQ2pDUkNpw2rDVENTQ2rDU0NqQ2vDVUNUQ2vDVENqw2zDVkNVQ2zDVsNWQ2zDVUNrw21DVsNsw21DVgNWw25DVQNWA25DVgNtQ29DVQNuQ29DVANVA3DDVANvQ3DDUsNUA3DDUcNSw3JDUcNww3JDUENRw3LDT0NQQ3LDTkNPQ3LDUENyQ3pCx0NxQzpC88M0wzpC8wMzwzpC8gMzAzpC8QMyAzpC8EMxAzpC8UMwQy/DOMM5wy7DN8M4wy7DOMMvwzbDL8M5wzbDOcM6wy3DNcM3wy3DN8MuwzvDNsM6wzvDOsM8wyzDNMM1wyzDOkL0wyzDNcMtwz/DO8M8wz/DPMM9wyvDOkLswzjC+cL6QvjC+UL5wsNDfcM+wwNDf8M9wyrDOkLrwwbDfsMAQ0bDQ0N+wypDOkLqww1DRsNAQ01DQENBQ2hDOkLqQxnDQUNCQ1nDTUNBQ2bDOkLoQx1DQkNDw11DWcNCQ2ZDOkLmwydDOkLmQx7DXUNDw17DQ8NEw2fDOkLnQx/DXsNEw2jDOkLnwynDOkLowyBDX8NEw2tDOkLpwyDDYENEw2DDTENOQ2DDSsNMQ2DDSUNKw2DDR8NJQ2DDRcNHw2DDRMNFw2DDTkNyw2xDOkLrQwPDAsM4wsHDOMLCwwTDA8M4wsDDOMLBwwXDBMM4wv/C+MLAwz7C+ML/wsbDBcM4wsfDBsM4wv3C+ML+wsjDB8M4wvzC+ML9wsnDCMM4wvvC+ML8wsrDCcM4wvrC+ML7wsvDCsM4wvuC+ML6wszDC8M4ws3DDMM4ws7DOML6Qs7DDcM4ws/DDsM6QtDDD8M6QtHDEMM6QvhC/YL+QvhC/kL/QvhC/0LAQzhCwEMBQzhCwUMCQzhCwkMDQzhCw0MEQzhCxEMFQzhCxUMGQzhCxkMHQzhCx0MIQzhCyEMJQzhCyUMKQzhCykMLQzhCy0MMQzhCzEMNQzhCzUMOQzhCzkMPQzhC+ML7gvhC+4L8gvhC/IL9gt/DEcM6Qt9DEcMfwx9DE8MSwx9DEsMRwyBDH8M6QuDDIEM6QuFDIMM6Qt7DE8MfQx7DFcMUwx7DFMMTwyHDIUM6QuHDOkLsQyHDLEMtQyJDIcMtQyJDLUMuQx5DF8MWwx5DFsMVwx5DFcMewyLDIkMuQyLDLkMvQyNDIsMvQyNDL0M3Qx3DGkMZwx3DGcMYwx3DGMMXwx3DF8MeQyPDI0M3QyPDN0M8Qx1DGIMZgx1DGYMaQx1DGkMdwyRDI8M8QyTDJEM8QyTDPEMKQ1zDGIMdQxzDFUMWQxzDFkMXgxzDF4MYgxxDEkMTQxxDE0MUQxxDFEMVQxxDFUMcwyVDJMMKQ2VDCkNYw1tDEkMcQxtDEEMRQxtDEUMSQyXDJUMYw2XDGMNbw2lDJcMbw2lDHkNfQ2lDG8NeQ1rDD0MQQxrDOELPQxrDEEMbQxvDOELawxEDV4NXA1EDWANXg1kDWANRA02DWQNRA1oDWQNNg1sDWoNaA0cDS4NIg0cDTYNLg1wDWwNaA1wDWgNNg1wDTYNHA12DXINcA12DXANHA2GDYQNdg2SDYYNdg2cDXYNHA2cDZINdg22DboNsA2+DboNtg2+DcANug2sDbYNsA2sDbANpA3EDcANvg2iDawNpA2iDaQNnA3GDcANxA2eDaINnA2eDZwNHA2YDZ4NHA2UDZgNHA2ODZQNHA2KDY4NHA2IDYoNHA3gDOQMHA3oDBwN5AzYDOAMHA3sDBwN6AzUDNgMHA30DBwN7AzQDNQMHA34DBwN9Az8DBwN+AzLDNAMHA0CDRwN/AzHDMsMHA3DDMcMHA0GDYgNHA0GDRwNAg0KDYgNBg2MDRANFA2MDQoNEA2MDYgNCg2QDYwNFA2QDRgNIA2QDRQNGA2WDSYNLA2WDSANJg2WDZANIA2aDZYNLA2aDSwNMg2gDToNPg2gDTINOg2gDZoNMg2mDaANPg2mDUINSA2mDT4NQg2oDUgNTA2oDaYNSA2qDagNTA2qDUwNTw2uDaoNTw2uDU8NUw2yDVcNWg2yDVMNVw2yDa4NUw20DbINWg20DVoNVg24DVYNUg24DbQNVg28DVINTg28DbgNUg3CDbwNTg3CDUoNRg3CDU4NSg3IDUYNQA3IDcINRg3KDTwNOA3KDUANPA3KDcgNQA3oC8MMHA3oC8AMwwzoC8IMwAzoC8YMwgzoC8oMxgzoC84MygzoC9IMzgy+DOYM4gy6DL4M4gy6DOIM3gzaDOYMvgzaDOoM5gy2DN4M1gy2DLoM3gzuDPIM6gzuDOoM2gzkC+gL5guyDNIM6AuyDNYM0gyyDLYM1gz+DPYM8gz+DPIM7gyuDLIM6AviC+gL5AsMDfYM/gwMDfoM9gyqDK4M6AsaDQAN+gwaDfoMDA2oDKoM6As0DQANGg00DQQNAA2gDKgM6AtmDQQNNA1mDQgNBA2aDKAM6At0DQ4NCA10DQgNZg2YDJoM6AucDJgM6At6DQ4NdA16DRINDg2eDJwM6At+DRINeg2iDJ4M6AumDKIM6AuADRINfg2sDKYM6AuCDRYNEg2CDR4NFg2CDSQNHg2CDSoNJA2CDTANKg2CDTgNMA2CDRINgA2CDcoNOA2wDKwM6AsGDAoM4gsODOILCgwCDAYM4gsSDOILDgz+CwIM4gsWDOILEgwaDOILFgz6C/4L4gv1C/oL4gseDOILGgzxC/UL4gsiDOILHgztC/EL4gsmDOILIgwqDOILJgzqC+0L4gvsC+oL4gsuDOILKgwyDOILLgw2DOILMgw6DOgL4gs6DOILNgw+DOgLOgxCDOgLPgxGDOgLQgzgCzwMOAzgCzgMNAzgCzQMMAzgCzAMLAzgCywMKAzgCygMJAzgCyQMIAzgCyAMHAzgC+wL4gvgCxwMGAzgCxgMFAzgCxQMEAzgCxAMDAzgCwwMCAzgCwgMBAzgCwQMAAzgCwAM/AvgC/wL+AvgC/gL9AvgC/QL8AvgC/AL7At+DOgLRgx8DEYMSgx8DEoMTgx8DH4MRgyADOgLfgyCDOgLgAyEDOgLggx6DE4MUgx6DFIMVgx6DHwMTgyGDLAM6AuGDLQMsAyGDOgLhAyIDLgMtAyIDLQMhgx4DFYMWgx4DFoMXQx4DHoMVgyKDLgMiAyKDLwMuAyMDLwMigyMDNwMvAx2DF0MYQx2DGEMZQx2DHgMXQx2DGUMaAyODNwMjAyODPAM3Ax0DGgMZAx0DGQMYAx0DHYMaAyQDPAMjgySDCgN8AySDPAMkAxyDHQMYAxyDGAMXAxyDFwMWAxyDFgMVAxwDFQMUAxwDFAMTAxwDEwMSAxwDHIMVAyUDGINKA2UDCgNkgxsDHAMSAxsDEgMRAxsDEQMQAyWDG4NYg2WDGINlAykDG4NlgykDHwNeA2kDHgNbg1qDDwM4AtqDGwMQAxqDEAMPAxuDGoM4AupDacNpg2pDaYNqA2rDagNqg2rDakNqA2vDaoNrg2vDasNqg2zDa4Nsg2zDa8Nrg21DbINtA21DbMNsg25DbQNuA25DbUNtA29DbgNvA29DbkNuA0iDS8NIw0iDSMNHQ0iDR0NHA0uDTcNLw0uDS8NIg02DTcNLg1EDUUNNw1EDTcNNg1cDV0NRQ1cDUUNRA1eDV8NXQ1eDV0NXA1gDWENXw1gDV8NXg1kDWUNYQ1kDWENYA1oDWkNZQ1oDWUNZA1qDWsNaQ1qDWkNaA1sDW0Naw1sDWsNag1wDXENbQ1wDW0NbA1yDXMNcQ1yDXENcA12DXcNcw12DXMNcg3iC+UL4wvkC+UL4gvmC+cL5QvmC+UL5AvoC+kL5wvoC+cL5guNDIwMigyLDIoMiAyLDI0MigyJDIgMhgyJDIsMiAyHDIYMhAyHDIkMhgyFDIQMggyFDIcMhAyDDIIMgAyDDIUMggyBDIAMfgyBDIMMgAx/DIEMfgx9DH4MfAx9DH8MfgydDJwMngyfDJ4MogyfDJ0MngyjDKIMpgyjDJ8MogynDKYMrAynDKMMpgytDKwMsAytDKcMrAyxDLAMtAyxDK0MsAy1DLQMuAy1DLEMtAy5DLgMvAy5DLUMuAy9DLwM3Ay9DLkMvAzdDL0M3AzxDNwM8AzxDN0M3Aw1DTQNGg0bDRoNDA0bDTUNGg0NDQwN/gwNDRsNDA3/DP4M7gz/DA0N/gzvDO4M2gzvDP8M7gzbDNoMvgzbDO8M2gy/DNsMvgy7DL4Mugy7DL8Mvgy3DLoMtgy3DLsMugyzDLYMsgyzDLcMtgyvDLIMrgyvDLMMsgyrDK4MqgyrDK8MrgypDKoMqAypDKsMqgwuDCoMKwwuDC8MMwwuDCsMLwwyDDMMNwwyDC4MMww2DDcMOww2DDIMNww6DDsMPww6DDYMOww+DD8MQww+DDoMPwxCDEMMRwxCDD4MQwxGDEcMSwxGDEIMRwxKDEsMTwxKDEYMSwxODEoMTwxODE8MUwxSDE4MUwxSDFMMVwxWDFIMVwxWDFcMWwxaDFYMWwxdDFoMWwxdDF8MYwxdDFsMXwxhDF0MYwxlDGEMYwxlDGcMaQxlDGMMZwxoDGUMaQxkDGgMaQxkDGkMZgxgDGQMZgxgDGYMYgxcDGIMXgxcDGAMYgxYDF4MWQxYDFwMXgxUDFgMWQxUDFkMVQxQDFUMUQxQDFQMVQxMDFAMUQxMDFEMTQxIDE0MSQxIDEwMTQxEDEkMRQxEDEgMSQxADEUMQQxADEQMRQw8DEEMPQw8DEAMQQw4DD0MOQw4DDwMPQw0DDkMNQw0DDgMOQwwDDUMMQwwDDQMNQwsDDEMLQwsDDAMMQwoDC0MKQwoDCwMLQwQDQoNCw0QDQsNEQ0UDRENFQ0UDRANEQ0YDRUNGQ0YDRQNFQ0gDRkNIQ0gDRgNGQ0mDSENJw0mDSANIQ0sDScNLQ0sDSYNJw0yDS0NMw0yDSwNLQ06DTMNOw06DTINMw0+DToNOw0+DTsNPw1CDT4NPw1CDT8NQw1IDUINQw1IDUMNSQ1MDUgNSQ1MDUkNTQ1PDUwNTQ1PDU0NUQ1TDU8NUQ1TDVENVQ1TDVUNWQ1XDVMNWQ1XDVkNWw1aDVcNWw1WDVoNWw1WDVsNWA1SDVYNWA1SDVgNVA1ODVINVA1ODVQNUA1ODVANSw1KDU4NSw1KDUsNRw1GDUcNQQ1GDUoNRw1ADUYNQQ08DUENPQ08DT0NOQ08DUANQQ04DTkNMQ04DTwNOQ0wDTgNMQ0qDTENKw0qDSsNJQ0qDTANMQ0kDSoNJQ0eDSUNHw0eDR8NFw0eDSQNJQ0WDRcNEw0WDR4NFw0SDRMNDw0SDRYNEw0ODRINDw0IDQ8NCQ0IDQ4NDw0=', in:'jgGPAZABkQGSAZMBlAGVAZYBlwGYAZkBmgGbAZwBnQGeAZ8BoAGhAaIBowGkAaUBpgGnAagBqQGqAasBrAGtAa4BrwGwAbEBsgGzAbQBtQG2AbcBuAG5AboBuwG8Ab0BvgG/AcABwQHCAcMBxAHFAcYBxwHIAckBygHLAcwBzQHOAc8B0AHRAdIB0wHUAdUB1gHXAdgB2QHaAdsB3AHdAd4B3wHgAeEB4gHjAeQB5QHmAecB6AHpAeoB6wHsAe0B7gHvAfAB8QHyAfMB9AH1AfYB9wH4AfkB+gH7AfwB/QH+Af8BAAIBAgICAwIEAgUCBgIHAggCCQIKAgsCDAINAg4CDwIQAhECEgITAhQCFQIWAhcCGAIZAhoCGwIcAh0CHgIfAiACIQIiAiMCJAIlAiYCJwIoAikCKgIrAiwCLQIuAi8CMAIxAjICMwI0AjUCNgI3AjgCOQI6AjsCPAI9Aj4CPwJAAkECQgJDAkQCRQJGAkcCSAJJAkoCSwJMAk0CTgJPAlACUQJSAlMCVAJVAlQGVQZWBlcGWAZZBloGWwZcBl0GXgZfBmAGYQZiBmMGZAZlBmYGZwZoBmkGagZrBmwGbQZuBm8GcAZxBnIGcwZ0BnUGdgZ3BngGeQZ6BnsGfAZ9Bn4GfwaABoEGggaDBoQGhQaGBocGiAaJBooGiwaMBo0GjgaPBpAGkQaSBpMGlAaVBpYGlwaYBpkGmgabBpwGnQaeBp8GoAahBqIGowakBqUGpganBqgGqQaqBqsGrAatBq4GrwawBrEGsgazBrQGtQa2BrcGuAa5BroGuwa8Br0Gvga/BsAGwQbCBsMGxAbFBsYGxwbIBskGygbLBswGzQbOBs8G0AbRBtIG0wbUBtUG1gbXBtgG2QbaBtsG3AbdBt4G3wYGCwcLCAsJCwoLCwsMCw0LDgsPCxALEQsSCxMLFAsVCxYLFwsYCxkLGgsbCxwLHQseCx8LIAshCyILIwskCyULJgsnCygLKQsqCysLLAstCy4LLwswCzELMgszCzQLNQs2CzcLOAs5CzoLOws8Cz0LPgs/C0ALQQtCC0MLRAtFC0YLRwtIC0kLSgtLC0wLTQtOC08LUAtRC1ILUwtUC1ULVgtXC1gLWQtaC1sLXAtdC14LXwtgC2ELYgtjC2QLZQtmC2cLaAtpC2oLawtsC20LbgtvC3ALcQtyC3MLdAt1C3YLdwt4C3kLegt7C3wLfQt+C38LgAuBC4ILgwuEC4ULhguHC4gLiQuKC4sLjAuNC44LjwuQC5ELkguTC5QLlQuWC5cLmAuZC5oLmwucC50LngufC6ALoQuiC6MLpAulC6YLpwuoC6kLqgurC6wLrQuuC68LsAuxC7ILswu0C7ULtgu3C7gLuQu6C7sLvAu9C74LvwvAC8ELwgvDC8QLxQvGC8cLyAvJC8oLywvMC80L/g7/DgAPAQ8CDwMPBA8FDwYPBw8IDwkPCg8LDwwPDQ8ODw8PEA8RDxIPEw8UDxUPFg8XDxgPGQ8aDxsPHA8dDx4PHw8gDyEPIg8jDyQPJQ8mDycPKA8pDyoPKw8sDy0PLg8vDzAPMQ8yDzMPNA81DzYPNw84DzkPOg87DzwPPQ8+Dz8PQA9BD0IPQw9ED0UPRg9HD0gPSQ9KD0sPTA9ND04PTw9QD1EPUg9TD1QPVQ9WD1cPWA9ZD1oPWw9cD10PXg9fD2APYQ9iD2MPZA9lD2YPZw9oD2kPag9rD2wPbQ9uD28PcA9xD3IPcw90D3UPdg93D3gPeQ96D3sPfA99D34Pfw+AD4EPgg+DD4QPhQ+GD4cPiA+JD4oPiw+MD40Pjg+PD5APkQ+SD5MPlA+VD5YPlw+YD5kPmg+bD5wPnQ+eD58PoA+hD6IPow+kD6UPpg+nD6gPqQ+qD6sPrA+tD64Prw+wD7EPsg+zD7QPtQ+2D7cPuA+5D7oPuw+8D70Pvg+/D8APwQ/CD8MPxA/FD8YPxw/ID8kPyg/LD8wPzQ/OD88P0A/RD9IP0w/UD9UP1g/XD9gP2Q/aD9sP3A/dD94P3w/gD+EP4g/jD+QP5Q/mD+cP6A/pD+oP6w/sD+0P7g/vD/AP8Q/yD/MP9A/1D/YP9w/4D/kP+g/7D/wP/Q/+D/8PABABEAIQAxAEEAUQBhAHEAgQCRAKEAsQDBANEA4QDxAQEBEQEhATEBQQFRAWEBcQGBAZEBoQGxAcEB0QHhAfECAQIRAiECMQJBAlECYQJxAoECkQKhArECwQLRAuEC8QMBAxEDIQMxA0EDUQNhA3EDgQORA6EDsQPBA9ED4QPxBAEEEQQhBDEEQQRRBGEEcQSBBJEEoQSxBMEE0QThBPEFAQURBSEFMQVBBVEFYQVxBYEFkQWhBbEFwQXRBeEF8QoBKhEqISoxKkEqUSphKnEqgSqRKqEqsSrBKtEq4SrxKwErESshKzErQStRK2ErcSuBK5EroSuxK8Er0SvhK/EsASwRLCEsMSxBLFEsYSxxLIEskSyhLLEswSzRLOEs8S0BLREtIS0xLUEtUS1hLXEtgS2RLaEtsS3BLdEt4S3xLgEuES4hLjEuQS5RLmEucS6BLpEuoS6xLsEu0S7hLvEvAS8RLyEvMS9BL1EvYS9xL4EvkS+hL7EvwS/RL+Ev8SABMBEwITAxMEEwUTBhMHEwgTCRMKEwsTDBMNEw4TDxMQExETEhMTExQTFRMWExcTGBMZExoTGxMcEx0THhMfEyATIRMiEyMTJBMlEywVLRUuFS8VMBUxFTIVMxU0FTUVNhU3FTgVORU6FTsVPBU9FT4VPxVAFUEVQhVDFUQVRRVGFUcVSBVJFUoVSxVMFU0VThVPFVAVURVSFVMVVBVVFVYVVxVYFVkVWhVbFVwVXRVeFV8VYBVhFWIVYxVkFWUVZhVnFWgVaRVqFWsVbBVtFW4VbxVwFXEVchVzFXQVdRV2FXcVeBV5FXoVexV8FX0VfhV/FYAVgRWCFYMVhBWFFYYVhxWIFYkVihWLFYwVjRWOFY8VkBWRFZIVkxWUFZUVlhWXFZgVmRWaFZsVnBWdFZ4VnxWgFaEVohWjFaQVpRWmFacVqBWpFaoVqxWsFa0VrhWvFbAVsRWyFbMVtBW1FbYVtxW4FbkVuhW7FbwVvRW+Fb8VwBXBFcIVwxXEFcUVxhXHFcgVyRXKFcsVzBXNFc4VzxXQFdEV0hXTFdQV1RXWFdcV2BXZFdoV2xXcFd0V3hXfFeAV4RXiFeMV5BXlFeYV5xXoFekV6hXrFewV7RXuFe8V8BXxFfIV8xX0FfUV9hX3FfgV+RX6FfsV/BX9Ff4V/xUAFgEWAhYDFgQWBRYGFgcWCBYJFgoWCxYMFg0WDhYPFhAWERYSFhMWFBYVFhYWFxYYFhkWGhYbFhwWHRYeFh8WIBYhFiIWIxYAGgEaAhoDGgQaBRoGGgcaCBoJGgoaCxoMGg0aDhoPGhAaERoSGhMaFBoVGhYaFxoYGhkaGhobGhwaHRoeGh8aIBohGiIaIxokGiUaJhonGigaKRoqGisaLBotGi4aLxowGjEaMhozGjQaNRo2GjcaOBo5GjoaOxo8Gj0aPho/GkAaQRpCGkMaRBpFGkYaRxpIGkkaShpLGkwaTRpOGk8aUBpRGlIaUxpUGlUaVhpXGlgaWRpaGlsaXBpdGl4aXxpgGmEaYhpjGmQaZRpmGmcaaBppGmoaaxpsGm0abhpvGnAacRpyGnMadBp1GnYadxp4Gnkaehp7GnwafRp+Gn8agBqBGoIagxqEGoUahhqHGogaiRqKGosajBqNGo4ajxqQGpEakhqTGpQalRqWGpcamBqZGpoamxqcGp0anhqfGqAaoRqiGqMapBqlGqYapxqoGqkaqhqrGqwarRquGq8asBqxGrIasxq0GrUathq3GrgauRq6GrsavBq9Gr4avxrAGsEawhrDGsQaxRrGGscayBrJGsoayxrMGs0azhrPGtAa0RrSGtMa1BrVGtYa1xrYGtka2hrbGtwa3RreGt8a4BrhGuIa4xrkGuUa5hrnGuga6RrqGusa7BrtGu4a7xrwGvEa8hrzGvQa9Rr2Gvca' };
/* 그림 1장: REF4 방화벽 + 배터리(REF4 acc 위치) + 드라이버. 배터리 쪽에서 불이 일렁이고, 닿은 판 · 접지선 · 프레임 접지점을 같은 전위로 파랗게 표시.
   두 층: 배터리 쪽 알루미늄(회색) = REF4 셸, 드라이버 쪽 절연층(황토색) = 같은 셸을 드라이버 쪽으로 조금 옮긴 것(두께 과장). 드라이버는 REF4 시트 자리에 맞게 앞으로 0.1 m */
function FW_BUILD(kit){
  const { T, scene, M, part, ghost, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const F = FRAME_GEO(T);
  /* 12-08: 왼쪽(+z) 옆면 부재는 실선 + 왼쪽 사이드 카울 → 방화벽이 관 · 카울에 맞게 깎여 빈틈없이 막는 것을 보임. 오른쪽은 고스트로 두어 방화벽 모양이 보임 */
  const leftSide = (a, b) => a.z > 0.1 && b.z > 0.1;
  F.tubes.forEach(([a, b, r]) => { if(leftSide(a, b)){ root.add(part(cylBetween(a, b, r, 16), M.steel, {edges:0})); return; } const g = ghost(cylBetween(a, b, r, 10), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.25; root.add(g); });
  root.add(part(F.hoop(['Mb', 'Ms', 'Mt'], F.P(0.67, 1.135, 0)), M.steel, {edges:0}), part(F.hoop(['Fb', 'Fs', 'Ft'], F.P(1.42, 0.625, 0)), M.steel, {edges:0}));   /* 메인 · 프론트 롤후프 */
  root.add(part(sideGeo(T, 1), kit.toon(0x93a6d6, {side:T.DoubleSide, transparent:true, opacity:0.4, depthWrite:false}), {edges:0, outline:false}));   /* 왼쪽 사이드 카울 (카울 카드와 같은 모양 · 색), 12-08 반투명: 뒤 방화벽 · 관이 비침 */
  [[1.61, 0.60, 0.24], [1.61, -0.60, 0.24], [0.0, 0.57, 0.22], [0.0, -0.57, 0.22]].forEach(([x, z, w]) => { const g = ghost(new T.CylinderGeometry(0.262, 0.262, w, 40, 1).rotateX(Math.PI/2), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.2; g.position.set(x, 0.262, z); root.add(g); });
  /* 시트(반투명) + 시트에 앉은 드라이버 (12-07: 안전벨트 카드와 같은 자세 SEAT_POSE, 시트 위치 SEAT_DX) */
  { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(SEAT0_V.map((v, i) => i % 3 === 0 ? v + SEAT_DX : v), 3)); g.setIndex(SEAT0_F); g.computeVertexNormals();
    root.add(part(g, kit.toon(0xb4bac4, {side:T.DoubleSide, transparent:true, opacity:0.32, depthWrite:false}), {edges:25, outline:false})); }   /* 12-08: 0.16 은 너무 투명 → 0.32 (주인공 = 방화벽) */
  root.add(DRIVER(kit, SEAT_POSE));
  const xb = y => y < 0.403 ? 0.832 - 1.088*(y - 0.25) : 0.59 - 0.575*(y - 0.534);   /* 등 뒤 판 배터리 쪽 면의 x: REF4 아래 판(법선 0.68, 0.74) · 위 판(0.87, 0.50), y 0.403 에서 꺾임 */
  /* 방화벽: 알루미늄층(REF4 셸) + 절연층(드라이버 쪽으로 옮긴 복사) */
  /* REF4 방화벽 셸 풀기: FW_V 꼭짓점(m) · FW_F 면 · FW_IN 드라이버 쪽 면 번호 */
  const b8 = x => { const t = atob(x), u = new Uint8Array(t.length); for(let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; };
  const fb = b8(FW_MESH.d), dv = new DataView(fb.buffer), nv = dv.getUint32(0, true), nf = dv.getUint32(4, true), FW_V = new Float32Array(nv*3);
  for(let i = 0; i < nv*3; i++) FW_V[i] = dv.getInt16(8 + 2*i, true)/80000 + FW_MESH.o[i % 3];
  let fo = 8 + nv*6; fo += (4 - fo % 4) % 4; const FW_F = Array.from({length:nf*3}, (_, i) => nv > 65535 ? dv.getUint32(fo + 4*i, true) : dv.getUint16(fo + 2*i, true));
  const ib = b8(FW_MESH.in), idv = new DataView(ib.buffer), FW_IN = Array.from({length:ib.length/(nf > 65535 ? 4 : 2)}, (_, i) => nf > 65535 ? idv.getUint32(4*i, true) : idv.getUint16(2*i, true));
  /* 어깨 뒤 위쪽 세로 테두리 판(가운데 x 0.53 + 양옆 비스듬한 두 장)의 드라이버 쪽 면이 FW_IN 에 빠져 있어 더함 (12-04): 바깥 법선이 앞(+x)을 보는 y 0.62 위 · x 0.57 앞 면 */
  { const has = new Set(FW_IN), Q = i => new T.Vector3(FW_V[3*i], FW_V[3*i + 1], FW_V[3*i + 2]);
    for(let f = 0; f < nf; f++){ if(has.has(f)) continue; const A = Q(FW_F[3*f]), B = Q(FW_F[3*f + 1]), C = Q(FW_F[3*f + 2]), n = B.clone().sub(A).cross(C.clone().sub(A)).normalize(), cy = (A.y + B.y + C.y)/3, cx = (A.x + B.x + C.x)/3;
      if(n.x > 0.85 && cy > 0.62 && cx < 0.57) FW_IN.push(f); } }
  /* 알루미늄층: 꼭짓점 공유 + 면 번호 → 모서리 선은 면 이웃으로 셈(가는 삼각형 · 반올림으로 생기던 깨진 선 없음), 음영은 모서리 각으로 나눔 */
  const shell = creasedGeo(T, FW_V, FW_F, 30); shell.userData.inkPI = FW_F;
  root.add(part(shell, kit.toon(0x9aa3b0, {side:T.DoubleSide}), {edges:25}));
  /* 절연층: 드라이버 쪽 면만 떼어 그 면의 법선(드라이버 쪽)으로 5 mm 띄움 → 판 뒤(배터리 쪽)로 나오지 않음 */
  { const D = new T.Vector3(1.0, 0.6, 0), P = i => new T.Vector3(FW_V[3*i], FW_V[3*i + 1], FW_V[3*i + 2]), acc = new Map(), idx = [];
    FW_IN.forEach(f => { const [a, b, c] = [FW_F[3*f], FW_F[3*f + 1], FW_F[3*f + 2]], A = P(a), B = P(b), C = P(c);
      const n = B.clone().sub(A).cross(C.clone().sub(A)).normalize(), ctr = A.clone().add(B).add(C).multiplyScalar(1/3); if(n.dot(D.clone().sub(ctr)) < 0) n.negate();
      [a, b, c].forEach(i => { if(!acc.has(i)) acc.set(i, new T.Vector3()); acc.get(i).add(n); }); idx.push(a, b, c); });
    const keys = [...acc.keys()], map = new Map(keys.map((k, j) => [k, j])), pos = [];
    keys.forEach(k => { const q = P(k).addScaledVector(acc.get(k).normalize(), 0.005); pos.push(q.x, q.y, q.z); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx.map(i => map.get(i))); g.computeVertexNormals();
    root.add(part(g, kit.toon(0xd8c08a, {side:T.DoubleSide}), {edges:0, outline:false})); }   /* 얇은 막: 외곽선을 따로 그리면 겹친 두 판(뒤 · 옆 방화벽)의 막 경계가 선으로 보임 */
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
  /* 불 (배터리 앞면 = 방화벽을 보는 면에서 나와 위로 솟음, 2026-12-03): 앞면(x 0.66) 아래쪽의 터진 곳(그을린 자리)에서 원뿔이 앞으로 40° 기울어 위로 일렁임.
     아래 판 배터리 쪽 면 x = 0.832 − 1.088(y − 0.25). 끝(최대 1.26 배)이 판에서 2 cm 넘게(판에 수직) 떨어지게 높이를 줄 */
  const flame = new T.Group(); root.add(flame); const fm = [kit.toon(0xf6b04a), kit.toon(0xf28c28)];
  root.add(part(new T.PlaneGeometry(0.44, 0.16).rotateY(Math.PI/2).translate(0.661, 0.17, 0), kit.toon(0x2b2522, {side:T.DoubleSide}), {edges:0, outline:false}));   /* 그을린 자리 (셀이 터진 곳) */
  const TL = 0.70;   /* 앞(+x)으로 기운 각 (rad) */
  const cones = [[0.11, -0.16, 0.035, 0.15], [0.11, 0.0, 0.045, 0.16], [0.11, 0.16, 0.035, 0.14], [0.17, -0.08, 0.03, 0.12], [0.17, 0.09, 0.03, 0.12], [0.22, 0.0, 0.025, 0.09]].map(([y, z, r, h], i) => {
    const c = part(new T.ConeGeometry(r, h, 18).translate(0, h/2, 0), fm[i % 2], {edges:0}); c.position.set(0.664, y, z); c.rotation.z = -TL; flame.add(c); return c; });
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
      { name:'배터리 측: 알루미늄 (접지)', at:v => v.set(xb(0.58) - 0.004, 0.58, 0.18), side:'B' },
      { name:'드라이버 측: 절연층', at:v => v.set(0.62, 0.70, 0.30), side:'B' },
      { name:'관통부: 그로밋으로 밀봉', at:v => v.copy(G).addScaledVector(nP, 0.006).add(new T.Vector3(0, 0.016, 0)), side:'T' },
      { name:'배터리 (고전압)', at:v => v.set(0.40, 0.25, -0.255), side:'B' },
      { name:'피복 손상 고전압 선 (판과 접촉 · 지락)', at:v => v.copy(C), side:'T' },
    ],
    legends:[ { obj:flame, text:'배터리 화재 · 열', color:'#c4500a', anchor:[0.80, 0.14, -0.22], dx:40, dy:0 }, { obj:eq, text:'닿은 판 · 접지선 · 프레임 = 같은 전위', color:'#1d5fb8', anchor:[0.67, 0.36, -0.34], dx:-285, dy:-135 } ] };
}

/* ============================================================
   프레임 시스템 · 시트 · 안전벨트 카드 그림 1장 (2026-12-02 시안)
   - 그림 1장: REF4 시트 셸에 앉은 드라이버, 6점식 벨트(숄더 2 · 랩 2 · 안티서브 2)와 프레임 고정점(숄더 하니스 바 · 아래 옆 관 · 바닥 가로 관),
             퀵 릴리즈(캠락) 버클: 손잡이를 돌리면 텅 4개가 한 번에 빠짐 (움직임)
   ============================================================ */
/* REF4 시트 (img/3d/ref4s.glb cockpit 메시 = 방화벽 · 시트 · 헤드레스트 중 시트, m). 등받이 (0.62, 0.58) → (0.98, 0.12), 앉는 판 → (1.33, 0.24), 앞쪽에 안티서브 벨트 구멍.
   12-04: 옆벽 랩 벨트 구멍은 없앰 (원래 메시 그대로) */
const SEAT0_V = [0.6188,0.5693,0.16,0.6519,0.5795,0.18,0.6642,0.5808,0.187,0.6788,0.5756,0.1942,0.6884,0.5669,0.198,0.6942,0.5581,0.1997,0.7289,0.4462,0.2,0.6626,0.4259,0.16,1.3265,0.2426,0.1886,1.3248,0.2486,0.1911,1.3202,0.2561,0.1945,1.3096,0.2635,0.1982,1.2993,0.2657,0.1997,1.2926,0.2653,0.2,0.9765,0.2153,0.2,0.9917,0.119,0.16,1.3374,0.1738,0.16,0.9917,0.119,-0.16,0.6626,0.4259,-0.16,0.6188,0.5693,-0.16,1.3265,0.2426,-0.1886,1.3239,0.251,-0.1922,1.3154,0.2604,-0.1965,1.3026,0.2655,-0.1994,1.2926,0.2653,-0.2,1.3374,0.1738,-0.16,0.9765,0.2153,-0.2,0.7289,0.4462,-0.2,0.6942,0.5581,-0.1997,0.6519,0.5795,-0.18,0.6635,0.5808,-0.1866,0.6751,0.5774,-0.1925,0.685,0.5709,-0.1968,1.1893,0.1503,-0.06,1.2485,0.1597,-0.06,1.1893,0.1503,0.06,1.2485,0.1597,0.06,0.6617,0.4256,0.1617,0.6178,0.5691,0.1617,0.6567,0.5804,0.1851,0.6958,0.5511,0.2017,0.6665,0.5798,0.1904,0.6779,0.5754,0.196,0.6902,0.5632,0.2007,0.7279,0.4459,0.2017,1.3255,0.2467,0.1925,1.3195,0.2562,0.1967,1.3086,0.2632,0.2003,1.2977,0.265,0.2017,1.3376,0.173,0.1619,0.9919,0.1183,0.1619,0.9766,0.2145,0.2019,0.9757,0.2144,0.2017,0.991,0.1182,0.1617,0.6619,0.4251,0.1617,0.7281,0.4453,0.2017,0.9904,0.1175,-0.16,0.6613,0.4244,-0.16,0.6613,0.4244,0.16,0.9904,0.1175,0.16,0.6169,0.5688,-0.16,0.6169,0.5688,0.16,0.6607,0.4253,0.16,0.6607,0.4253,-0.16,1.3255,0.2467,-0.1925,1.3195,0.2562,-0.1967,1.3086,0.2632,-0.2003,1.2977,0.265,-0.2017,1.3376,0.173,-0.1619,0.9919,0.1183,-0.1619,0.9766,0.2145,-0.2019,0.991,0.1182,-0.1617,0.9757,0.2144,-0.2017,0.6619,0.4251,-0.1617,0.7281,0.4453,-0.2017,0.6178,0.5691,-0.1617,0.6617,0.4256,-0.1617,0.6567,0.5804,-0.1851,0.6665,0.5798,-0.1904,0.6785,0.5749,-0.1962,0.6902,0.5632,-0.2007,0.6958,0.5511,-0.2017,0.7279,0.4459,-0.2017,1.3378,0.1718,-0.16,1.3378,0.1718,0.16,0.9921,0.117,0.16,0.9921,0.117,-0.16,1.1896,0.1483,0.06,1.2489,0.1577,0.06,1.2489,0.1577,-0.06,1.1896,0.1483,-0.06];
const SEAT0_F = [5,6,7,3,4,5,1,2,3,1,3,5,0,5,7,0,1,5,13,15,14,11,13,12,10,13,11,8,10,9,8,13,10,16,15,13,16,13,8,14,15,7,6,14,7,15,17,18,15,18,7,7,18,19,7,19,0,20,21,22,24,22,23,24,20,22,25,20,24,17,24,26,17,25,24,26,27,18,17,26,18,30,32,31,29,32,30,29,28,32,19,28,29,18,27,28,18,28,19,25,17,33,34,25,33,35,17,15,35,33,17,16,36,35,16,34,36,16,35,15,16,25,34,0,7,37,38,0,37,38,39,1,38,1,0,5,43,40,4,42,43,4,43,5,3,42,4,2,41,42,2,42,3,2,39,41,1,39,2,40,44,6,5,40,6,6,37,7,44,37,6,40,37,44,39,42,41,39,43,42,39,40,43,38,37,40,38,40,39,9,45,8,10,46,45,10,45,9,11,47,46,11,46,10,12,48,47,12,47,11,13,48,12,49,16,8,49,8,45,16,50,15,49,50,16,14,15,50,51,14,50,13,51,48,13,14,51,48,51,50,46,47,48,45,46,48,49,48,50,49,45,48,14,52,53,14,53,15,54,15,53,54,7,15,54,55,6,54,6,7,6,55,52,6,52,14,52,54,53,55,54,52,18,17,56,18,56,57,7,58,59,7,59,15,56,58,57,59,58,56,58,7,18,58,18,57,15,59,56,15,56,17,0,19,60,0,60,61,0,61,62,0,62,7,19,18,63,19,63,60,61,60,63,62,61,63,7,62,63,7,63,18,23,67,24,23,66,67,22,65,66,22,66,23,21,64,65,21,65,22,20,64,21,68,64,20,25,68,20,69,25,17,69,68,25,26,69,17,26,70,69,70,24,67,26,24,70,64,66,65,64,67,66,68,67,64,69,70,67,69,67,68,17,71,72,17,72,26,17,18,73,71,17,73,73,27,74,18,27,73,26,72,74,26,74,27,72,73,74,71,73,72,76,19,75,76,18,19,75,29,77,19,29,75,30,78,77,30,77,29,31,79,78,31,78,30,32,79,31,32,80,79,28,81,80,28,80,32,27,82,81,27,81,28,27,18,76,27,76,82,77,78,79,77,80,81,77,79,80,75,77,81,76,81,82,76,75,81,84,83,25,84,25,16,83,90,86,89,90,83,87,85,86,87,86,90,84,87,88,84,88,89,84,85,87,84,89,83,84,15,85,16,15,84,83,86,17,25,83,17,85,15,17,85,17,86,89,33,90,34,33,89,35,90,33,35,87,90,35,36,88,35,88,87,88,36,34,88,34,89];
/* 시트 · 드라이버를 이 프레임의 메인 롤후프(x 0.67)에 맞추려고 REF4 시트를 앞으로 옮긴 양. 드라이버 자세는 등받이 · 앉는 판에 몸통(반지름 0.11)이 닿게 계산 */
const SEAT_DX = 0.065;
const SEAT_POSE = { hip:DRV.H, sh:DRV.NP, helm:{ x:HELM.x, y:HELM.y, r:Math.hypot(DRV.HELM.rx*Math.cos(DRV.PITCH), DRV.HELM.ry*Math.sin(DRV.PITCH)) } };   /* 12-07: 드라이버 모델(DRV)에서 — hip 엉덩이 관절, sh 머리를 돌리는 목 밑, helm.r 헬멧 가장 뒤까지 */
const SEAT_BAR_X = 0.605, SEAT_BAR_Y = 0.566, SEAT_BAR_Z = 0.265;   /* 숄더 하니스 바 (12-07, REF4 프레임에서 잰 값): 메인 롤후프(x 0.67) 뒤 6.5 cm, 높이 0.566, 길이 ±0.265 — 양 끝은 짧은 관으로 롤후프 다리에 이음 */
/* 시트 자세 드라이버의 몸 캡슐 (DRIVER 와 같은 치수): 몸통 · 목 · 헬멧 · 팔 · 다리 */
function seatBodyCaps(T){ const D = DRV, BD = drvBody(T), caps = BD.cap.map(c => [c.a, c.b, c.r1, c.r2]);
  /* 타원체(골반)와 몸통 덩어리: 점이 안에 있으면 표면 + GAP 으로 밀고 표면 법선을 돌려줌 */
  BD.ell.forEach(e => caps.push((p, SNAP, GAP) => { const v = p.clone().sub(e.c), q = e.basis.map((b, i) => v.dot(b)/e.r[i]), rho = Math.hypot(...q); if(rho >= 1 + SNAP/Math.min(...e.r) || rho < 1e-9) return null;
    const sp = e.c.clone(), nr = new T.Vector3(); e.basis.forEach((b, i) => { sp.addScaledVector(b, q[i]/rho*e.r[i]); nr.addScaledVector(b, q[i]/rho/e.r[i]); }); nr.normalize(); p.copy(sp).addScaledVector(nr, GAP); return nr; }));
  caps.push((p, SNAP, GAP) => { const lc = D.loc(p.x, p.y), t = lc.t; if(t < D.SEC[0][0] || t > D.SEC[D.SEC.length - 1][0]) return null; const [, a, b] = D.sec(t); if(a < 0.01) return null;
    const F = D.fr(t), bx = new T.Vector3(F.n[0], F.n[1], 0), bz = new T.Vector3(0, 0, 1), y = lc.nc - D.TB - b, q0 = p.z/a, q1 = y/b, rho = Math.hypot(q0, q1); if(rho >= 1 + SNAP/Math.min(a, b) || rho < 1e-9) return null;
    const s0 = q0/rho, s1 = q1/rho, nr = bz.clone().multiplyScalar(s0/a).addScaledVector(bx, s1/b).normalize(), sp = D.at(t, D.TB + b + s1*b);
    p.set(sp[0], sp[1], s0*a).addScaledVector(nr, GAP); return nr; });
  return caps; }
function seatParts(kit, root){ const { T } = kit;
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(SEAT0_V.map((v, i) => i % 3 === 0 ? v + SEAT_DX : v), 3)); g.setIndex(SEAT0_F); g.computeVertexNormals();
  const seat = kit.part(g, kit.toon(0x59606c, {side:T.DoubleSide}), {edges:0}); root.add(seat);
  seat.add(new T.LineSegments(new T.EdgesGeometry(g, 25), kit.lineMat));
  const drv = DRIVER(kit, SEAT_POSE); root.add(drv); return { seat, drv }; }
/* 벨트 띠: 점들을 이은 곡선을 따라 폭 w 의 납작한 띠. 폭 방향 = 곡선 방향 × up */
function strapGeo(T, pts, w, up, caps, o){ const GAP = o && o.gap != null ? o.gap : 0.004, SNAP = o && o.snap != null ? o.snap : GAP;   /* o: { gap 몸과 띠 중심선 사이, snap 이 거리 안이면 표면으로 붙임 } (랩 벨트만 줌, 12-04) */ const c = new T.CatmullRomCurve3(pts, false, 'centripetal'), N = Math.max(80, (pts.length - 1)*12), pos = [], idx = [], q = new T.Vector3(), seg = new T.Line3();   /* 제어점 구간마다 12칸 이상: 몇 mm 짜리 감기 구간도 매끈하게 */
  /* up: 띠 면의 법선. 벡터 하나 또는 점마다 하나(배열: 점 사이는 섞음, 이웃과 부호를 맞춰 뒤집힘 없이) */
  let ups = null, wd = null; if(Array.isArray(up)){ wd = up.map(v => v.w || null); ups = up.map(v => v.clone().normalize());   /* v.w: 그 점의 띠 폭 방향을 고정 (고리 감기 구간) */ for(let k = 1; k < ups.length; k++) if(ups[k].dot(ups[k - 1]) < 0) ups[k].negate(); }
  const upAt = u => { if(!ups) return up; const t = u*(ups.length - 1), k = Math.min(ups.length - 2, Math.floor(t)), f = t - k; return ups[k].clone().lerp(ups[k + 1], f).normalize(); };
  /* caps: 몸 캡슐 [a, b, r] 목록. 띠의 점이 몸 안에 들어가면 가장 가까운 표면 + 4 mm 로 밀어냄 (벨트가 몸을 뚫지 않게) */
  const out = p => { let dn = null; if(caps) for(let k = 0; k < 2; k++) caps.forEach(c => { if(typeof c === 'function'){ const dd = c(p, SNAP, GAP); if(dd) dn = dd; return; } const [a, b, r1, r2] = c; seg.set(a, b).closestPointToPoint(p, true, q); const L2 = a.distanceToSquared(b), r = r2 == null || L2 < 1e-12 ? r1 : r1 + (r2 - r1)*Math.min(1, Math.max(0, q.clone().sub(a).dot(b.clone().sub(a))/L2)), d = p.distanceTo(q); if(d < r + SNAP){ const dir = p.clone().sub(q).normalize(); p.copy(q).addScaledVector(dir, r + GAP); dn = dir; } }); return dn; };   /* 민 방향(몸 표면 법선)을 돌려줌 → 띠 폭을 표면에 눕힘 */
  /* 1) 중심선 · 폭 벡터 샘플 → 2) 몸 밖으로 밀고 고르게 다듬기를 되풀이(밀린 곳과 안 밀린 곳 사이 계단 없앰) → 3) 밀린 곳은 폭을 몸 표면에 눕힘 (12-04) */
  let prevS = null; const PS = [], SS = [], FX = [];
  for(let i = 0; i <= N; i++){ const p = c.getPoint(i/N), t = c.getTangent(i/N), kk = wd ? Math.min(wd.length - 2, Math.floor(i/N*(wd.length - 1))) : 0, fw = wd && wd[kk] && wd[kk + 1] ? wd[kk].clone().lerp(wd[kk + 1].dot(wd[kk]) < 0 ? wd[kk + 1].clone().negate() : wd[kk + 1], i/N*(wd.length - 1) - kk) : null,   /* 고정 폭 방향끼리는 사이를 섞음 (고리 → 구멍) */
    s = (fw ? fw.clone().addScaledVector(t, -t.dot(fw)) : t.clone().cross(upAt(i/N))).normalize().multiplyScalar((Array.isArray(w) ? (() => { const tt = i/N*(w.length - 1), k = Math.min(w.length - 2, Math.floor(tt)); return w[k] + (w[k + 1] - w[k])*(tt - k); })() : w)/2);   /* w: 수 하나 또는 제어점마다 폭 */
    if(prevS && s.dot(prevS) < 0) s.negate(); prevS = s.clone();   /* 폭 방향이 앞 점과 반대로 뒤집히면 띠가 반 바퀴 꼬임 → 이어지게 (12-04) */
    PS.push(p); SS.push(s); FX.push(!!fw || i === 0 || i === N); }   /* 감기 구간(폭 고정) · 양 끝은 움직이지 않음 */
  if(caps) for(let it = 0; it < 6; it++){ PS.forEach((p, i) => { if(!FX[i]) out(p); });
    const P0 = PS.map(p => p.clone()); for(let i = 1; i < N; i++) if(!FX[i]) PS[i].copy(P0[i - 1]).add(P0[i + 1]).multiplyScalar(0.25).addScaledVector(P0[i], 0.5); }
  PS.forEach((p, i) => { const s = SS[i]; if(!FX[i]){ const dn = out(p); if(dn){ const L0 = s.length(); s.addScaledVector(dn, -s.dot(dn)).setLength(L0); } }
    const a = p.clone().add(s), b = p.clone().sub(s); pos.push(a.x, a.y, a.z, b.x, b.y, b.z); if(i < N) idx.push(2*i, 2*i + 1, 2*i + 2, 2*i + 1, 2*i + 3, 2*i + 2); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
/* 어깨(몸통 끝 구 S, 반지름 r) 위를 넘어 바 B 로 가는 벨트의 옆 단면: 가슴 앞에서 올라와 구를 감고, 접점 Q 에서 바까지 곧게 */
function shoulderPath(T, B, z, E2){ const D = DRV, rb = 0.0125 + 0.004,   /* 바에 바로 감김 (ㄷ자 가이드 윗판 아래로 지남) */ IN = 0.008, front = [], back = [];
  /* 12-07 다시: 드라이버 몸통 덩어리의 z 단면(벨트 두께만큼 부풀림)을 가슴 앞 → 어깨 위 → 바까지 팽팽하게 = 단면 + 바 원의 볼록 껍질을 따라감 */
  for(let t = 0.25; t <= D.SEC[D.SEC.length - 1][0]; t += 0.005){ const [, a, b] = D.sec(t), A = a + IN, Bh = b + IN; if(Math.abs(z) >= A) break; const zi = Math.max(0, Math.abs(z) - 0.0225), kq = Math.sqrt(1 - (zi/A)*(zi/A));   /* 12-08: 띠 안쪽 가장자리(폭 45 mm) 단면 기준 → 승모(목 쪽 어깨)가 띠를 뚫지 않음 */ front.push(D.at(t, D.TB + b + Bh*kq)); if(t > 0.45) back.push(D.at(t, D.TB + b - Bh*kq)); }
  const cl = [...front, ...back.reverse()]; if(E2) cl.push(E2); for(let k = 0; k < 48; k++){ const q = k/48*Math.PI*2; cl.push([B.x + rb*Math.cos(q), B.y + rb*Math.sin(q)]); }
  const srt = cl.slice().sort((u, v) => u[0] - v[0] || u[1] - v[1]), cr = (o, a, b) => (a[0] - o[0])*(b[1] - o[1]) - (a[1] - o[1])*(b[0] - o[0]), lo = [], up = [];
  srt.forEach(p => { while(lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
  srt.slice().reverse().forEach(p => { while(up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); });
  const hull = lo.slice(0, -1).concat(up.slice(0, -1)), onBar = p => Math.abs(Math.hypot(p[0] - B.x, p[1] - B.y) - rb) < 1e-6;   /* 반시계 방향 */
  let k0 = hull.indexOf(E2 || front[0]); if(k0 < 0) k0 = 0; const path = [];   /* 12-07: 텅 앞 끝(E2)에서 어깨 단면에 접하는 직선으로 곧장 → 어깨 위를 타고 → 바 */
  for(let k = 0; k < hull.length; k++){ const p = hull[(k0 + k)%hull.length]; path.push(p); if(onBar(p)) break; }
  if(E2 && path[0] === E2) path.shift();
  const pts = path.map(p => new T.Vector3(p[0], p[1], z)), nrm = path.map((p, k) => { const a = path[Math.max(0, k - 1)], b = path[Math.min(path.length - 1, k + 1)]; return new T.Vector3(b[1] - a[1], -(b[0] - a[0]), 0).normalize(); });
  /* 숄더 하니스 바(반지름 0.0125)를 위 → 뒤 → 아래 → 앞으로 한 바퀴 감고 들어온 벨트 아래에서 끝남 */
  const Tb = path[path.length - 1], at0 = Math.atan2(Tb[1] - B.y, Tb[0] - B.x);
  for(let k = 1; k <= 10; k++){ const a = at0 + k*(2*Math.PI - 0.5)/10; pts.push(new T.Vector3(B.x + rb*Math.cos(a), B.y + rb*Math.sin(a), z)); nrm.push(new T.Vector3(Math.cos(a), Math.sin(a), 0)); }
  return { pts, nrm, T0:new T.Vector3(...path.filter(p => !onBar(p)).pop(), z) }; }

/* 퀵 릴리즈 버클 (캠락, 회전식): 둥근 몸체 + 가운데 손잡이. 숄더 2 · 랩 2 벨트 끝의 텅(금속판)이 둘레 홈에 꽂히고, 안티서브 벨트는 몸체 아래 고리에 고정.
   손잡이를 90° 돌리면 안쪽 캠이 걸쇠를 밀어 텅 4개가 한 번에 스프링으로 튀어나옴.
   버클 면: 골반 앞(B), 면 법선 Nb = 골반 중심 → B 방향. 면 안 좌표: X = −z(세계), Y = 몸통 위쪽, 각도 a 는 +Y 에서 잼 */
/* 랩 벨트 (상반신이 지면에서 60° 이하로 누운 자세 → 옆에서 본 벨트가 지면과 60 ~ 80°): 아래 옆 관 x 1.065 의 탭 → 시트 옆벽 구멍(slot) → 엉덩이뼈를 감아 버클.
   탭 끝 → 골반 (1.13, 0.30): 옆에서 본 각 약 67° (계산 확인) */
const LAP = { x:1.02 };   /* 고정점 x. 12-07: 옆벽 구멍은 없앴지만 경로는 일직선 유지 (옆벽과 겹치는 것은 지윤 확인 후 허용). 12-04: 고정점 x 1.075 → 1.02 (볼트 → 구멍 6.3 → 9.0 cm, 고리 감기 6.8 cm 보다 길게), 옆에서 본 각 54° */
const BK = { B:DRV.BK, n:DRV.BKN, R:0.043,   /* 12-07: 버클 = 드라이버 아랫배 앞 (DRV) */
  slots:[ { a:-22, sd:1, k:'sh' }, { a:22, sd:-1, k:'sh' }, { a:-72, sd:1, k:'lap' }, { a:72, sd:-1, k:'lap' } ],   /* 12-04: 숄더는 가운데로(±30 → ±22, 텅 폭 32 mm 가 안 겹치는 만큼), 랩은 수평선 위로(±100 → ±72) */   /* sd: 벨트가 있는 쪽 (세계 z 부호) */
  t:{ turn0:1.5, turn1:2.1, out0:2.1, out1:2.45, back0:5.0, back1:5.5, in0:5.7, in1:6.5, P:8 } };
/* 안티서브 띠 경로 (12-08): 버클 아래 고리 st → 골반 · 아랫배 앞을 감고 → 앉는 판 구멍 Ph. 띠 가운데 z = sd·0.022 (두 띠가 겹치지 않음),
   띠 폭(40 mm)이 덮는 z 구간의 몸통 · 골반 단면(4 mm 부풀림)과 st · Ph 의 볼록 껍질 중 앞쪽 사슬을 따라감 (허벅지 사이로 지나므로 허벅지는 넣지 않음).
   돌려줌: 점 목록 · 점마다 띠 면 법선(몸 표면 바깥) */
function antiSubPath(T, st, sd, Ph){ const D = DRV, ZC = sd*0.022, z0 = Math.abs(ZC) - 0.02, z1 = Math.abs(ZC) + 0.02, IN = 0.004, cl = [];
  const keep = (x, y, z) => { const az = Math.abs(z); if(az >= z0 && az <= z1 && Math.sign(z || sd) === sd) cl.push([x, y]); };
  for(let t = -0.025; t <= 0.30; t += 0.005){ const [, a, b] = D.sec(t); for(let j = 0; j < 96; j++){ const q = j/96*Math.PI*2, p = D.at(t, D.TB + b - (b + IN)*Math.cos(q)); keep(p[0], p[1], (a + IN)*Math.sin(q)); } }
  const E = drvBody(T).ell[0]; for(let i = 1; i < 40; i++) for(let j = 0; j < 96; j++){ const u = i/40*Math.PI, v = j/96*Math.PI*2, c = [Math.sin(u)*Math.cos(v), Math.sin(u)*Math.sin(v), Math.cos(u)];
    const p = E.c.clone(); E.basis.forEach((b, k) => p.addScaledVector(b, c[k]*(E.r[k] + IN))); keep(p.x, p.y, p.z); }
  const S0 = [st.x, st.y], S1 = [Ph.x, Ph.y]; cl.push(S0, S1);
  const srt = cl.slice().sort((u, v) => u[0] - v[0] || u[1] - v[1]), cr = (o, a, b) => (a[0] - o[0])*(b[1] - o[1]) - (a[1] - o[1])*(b[0] - o[0]), lo = [], up = [];
  srt.forEach(p => { while(lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
  srt.slice().reverse().forEach(p => { while(up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); });
  const hull = lo.slice(0, -1).concat(up.slice(0, -1)), i0 = hull.indexOf(S0), i1 = hull.indexOf(S1), n = hull.length, A = [], B = [];
  for(let k = i0; ; k = (k + 1)%n){ A.push(hull[k]); if(k === i1) break; } for(let k = i0; ; k = (k - 1 + n)%n){ B.push(hull[k]); if(k === i1) break; }
  const mx = P => P.reduce((s, p) => s + p[0], 0)/P.length, ch = mx(A) > mx(B) ? A : B;   /* 앞쪽(x 큰) 사슬 */
  /* 고르게: 길이를 따라 10 mm 간격으로 다시 뽑음 */
  const L = [0]; for(let k = 1; k < ch.length; k++) L.push(L[k - 1] + Math.hypot(ch[k][0] - ch[k - 1][0], ch[k][1] - ch[k - 1][1]));
  const NS = Math.max(4, Math.round(L[L.length - 1]/0.012)), pts = [];
  for(let m = 0; m <= NS; m++){ const s = m/NS*L[L.length - 1]; let k = 1; while(k < L.length - 1 && L[k] < s) k++; const f = (s - L[k - 1])/Math.max(1e-9, L[k] - L[k - 1]); pts.push([ch[k - 1][0] + (ch[k][0] - ch[k - 1][0])*f, ch[k - 1][1] + (ch[k][1] - ch[k - 1][1])*f]); }
  const cx = mx(cl), cy = cl.reduce((s, p) => s + p[1], 0)/cl.length;
  const P3 = pts.map((p, m) => new T.Vector3(p[0], p[1], m === 0 ? st.z : ZC)), N3 = pts.map((p, m) => { const a = pts[Math.max(0, m - 1)], b = pts[Math.min(pts.length - 1, m + 1)], tx = b[0] - a[0], ty = b[1] - a[1];
    const nn = new T.Vector3(ty, -tx, 0).normalize(); if(nn.x*(p[0] - cx) + nn.y*(p[1] - cy) < 0) nn.negate(); return nn; });
  return { pts:P3, nrm:N3 }; }
function SEAT_BUILD(kit, opt){ opt = opt || {};
  const { T, scene, M, part, ghost, cylBetween } = kit;
  const root = new T.Group(); scene.add(root);
  const F = FRAME_GEO(T), N = FRAME_NODES;
  const Z = !!opt.zoom;   /* 확대 그림: 버클과 벨트 끝만 (핸들 · 팔이 가리지 않게) */
  const isMF = (a, b) => [a, b].every(v => ['Mb', 'Fb'].some(k => Math.abs(v.x - N[k][0]) < 1e-6 && Math.abs(v.y - N[k][1]) < 1e-6 && Math.abs(Math.abs(v.z) - N[k][2]) < 1e-6)) && Math.abs(a.x - b.x) > 0.1;   /* 아래 옆 관 (Mb → Fb): 랩 · 안티서브 고정점이 있어 실선 */
  const SW = [];   /* 용접한 한 덩어리: 아래 옆 관 + 메인 롤후프 + 숄더 하니스 바 + 벨트 탭 → 끝에서 합집합으로 구움 */
  const isDiag = (a, b) => a.z*b.z < 0 && Math.abs(a.x - b.x) > 0.1 && a.x > 0.6 && b.x < 1.5 && Math.min(a.y, b.y) < 0.2;   /* 시트 아래 바닥 대각 (Mb ↔ 반대쪽 Fb): 벨트 설명에 필요 없어 뺌 (12-04) */
  if(!Z){ F.tubes.forEach(([a, b, r]) => { if(isDiag(a, b)) return; if(isMF(a, b)){ SW.push(cylBetween(a, b, r, 16)); return; } const g = ghost(cylBetween(a, b, r, 10), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.25; root.add(g); });
    SW.push(F.hoop(['Mb', 'Ms', 'Mt'], F.P(0.67, 1.135, 0)));
    seatParts(kit, root); }
  /* 벨트 고정점 (프레임 주 구조물): 숄더 하니스 바(메인 롤후프 다리 사이), 아래 옆 관(Mb → Fb), 바닥 가로 관(REF4 위치를 시트와 같이 옮김) */
  const zHoop = y => N.Ms[2] + (N.Mt[2] - N.Ms[2])*(y - N.Ms[1])/(N.Mt[1] - N.Ms[1]);
  const zb = zHoop(SEAT_BAR_Y); if(!Z){ SW.push(cylBetween(new T.Vector3(SEAT_BAR_X, SEAT_BAR_Y, -SEAT_BAR_Z), new T.Vector3(SEAT_BAR_X, SEAT_BAR_Y, SEAT_BAR_Z), 0.0125, 16));
    [1, -1].forEach(sd => SW.push(cylBetween(new T.Vector3(SEAT_BAR_X, SEAT_BAR_Y, sd*SEAT_BAR_Z), new T.Vector3(0.67, SEAT_BAR_Y, sd*zb), 0.0125, 16), new T.SphereGeometry(0.0125, 16, 12).translate(SEAT_BAR_X, SEAT_BAR_Y, sd*SEAT_BAR_Z)));   /* 바 끝 → 롤후프 다리 (REF4), 꺾인 곳은 구로 메움 */
    /* ㄷ자 벨트 가이드 (벨트마다, 12-08 뒤집음): 관 꼭대기에 세워 용접한 다리 두 장 + 그 위를 덮는 윗판 → 벨트가 윗판 아래 · 관 위로 지나 옆으로도 위로도 빠지지 않음.
       안쪽 폭 = 벨트 폭 45 mm + 양쪽 4 mm, 윗판 아래 = 관 윗면에서 11.5 mm (벨트 위 여유). 판 너비 20 mm (관 지름 25.4 mm 보다 좁게), 관을 뚫지 않음 */
    [1, -1].forEach(sd => { const zc = sd*0.09, gi = 0.0225 + 0.004, TF = 0.003, WX = 0.020, y0 = SEAT_BAR_Y + 0.007, y1 = SEAT_BAR_Y + 0.024;
      SW.push(new T.BoxGeometry(WX, TF, 2*(gi + TF)).translate(SEAT_BAR_X, y1 + TF/2, zc));   /* 윗판 */
      [-1, 1].forEach(e => SW.push(new T.BoxGeometry(WX, y1 + TF - y0, TF).translate(SEAT_BAR_X, (y0 + y1 + TF)/2, zc + e*(gi + TF/2)))); }); }   /* 다리 (아래 끝은 관 안으로 묻혀 용접) */
  const sideAt = x => { const t = (x - N.Mb[0])/(N.Fb[0] - N.Mb[0]); return [N.Mb[1] + (N.Fb[1] - N.Mb[1])*t, N.Mb[2] + (N.Fb[2] - N.Mb[2])*t]; };
  /* 벨트 고정점: 관(중심 Tc, 축 ax)에 용접한 탭(끝이 둥근 판, 구멍) + 벨트 끝 금속 고리(구멍 쪽이 둥글고 벨트 쪽으로 넓어지는 판)를 볼트 하나로 겹쳐 고정.
     탭은 관에 수직으로 서고(u), 고리는 볼트 축(b)을 중심으로 돌아 벨트가 당기는 방향 t 를 향함. 벨트 시작점(고리의 벨트 구멍)을 돌려줌 */
  const tab = (Tc, t, ax, tgt, wd) => { t = t.clone().normalize(); ax = ax.clone().normalize(); const rT = 0.0125, H = 0.03;
    /* 판 방향: 판 = 관 축 · u 면 (관과 나란하게 용접). wd(띠 폭 방향)를 주면 판을 관 둘레로만 돌려 고리 창 폭이 wd 에 가장 가깝게 함 (12-08, 랩 벨트) */
    const frame = t => { if(!wd){ const u = t.clone().addScaledVector(ax, -t.dot(ax)).normalize(); return { u, xa:ax, bA:u.clone().cross(ax).normalize() }; }
      const w = wd.clone().addScaledVector(t, -wd.dot(t)).normalize(), b0 = w.clone().cross(t); let bA = b0.addScaledVector(ax, -b0.dot(ax)).normalize(), u = ax.clone().cross(bA);   /* 12-08: 판은 관 축과 나란하게 두고 관 둘레로만 돌림 */
      if(u.dot(t) < 0){ bA.negate(); u.negate(); } return { u, xa:ax, bA }; };
    if(tgt) for(let k = 0; k < 6; k++){ const u0 = frame(t).u; t = tgt.clone().sub(Tc.clone().addScaledVector(u0, rT + H)).normalize(); }   /* tgt: 볼트에서 그 점을 곧게 향하도록 (관 중심 기준이면 고리 끝에서 띠가 꺾임) */
    const FR = frame(t), u = FR.u, bA = FR.bA, tw = t.clone().cross(bA).normalize(), xa = FR.xa;
    const P = Tc.clone().addScaledVector(u, rT + H);
    const ts = new T.Shape(); ts.moveTo(-0.022, -(rT - 0.0035)); ts.lineTo(0.022, -(rT - 0.0035)); for(let k = 0; k <= 24; k++){ const q = Math.PI*k/24; ts.lineTo(0.022*Math.cos(q), H + 0.022*Math.sin(q)); }   /* 같은 점을 두 번 넣지 않음 */
    const th = new T.Path(); th.absarc(0, H, 0.0055, 0, Math.PI*2, true); ts.holes.push(th);
    const fs = new T.Shape(); fs.absarc(0, 0, 0.013, Math.PI*0.5, Math.PI*1.5, false); fs.lineTo(0.05, -0.031); fs.lineTo(0.058, -0.031); fs.lineTo(0.058, 0.031); fs.lineTo(0.05, 0.031); fs.lineTo(0, 0.013);
    const fh = new T.Path(); fh.absarc(0, 0, 0.0055, 0, Math.PI*2, true); fs.holes.push(fh);
    const fw = new T.Path(); fw.moveTo(0.04, -0.0245); fw.lineTo(0.047, -0.0245); fw.lineTo(0.047, 0.0245); fw.lineTo(0.04, 0.0245); fw.lineTo(0.04, -0.0245);   /* 벨트 창: 벨트 폭(45 mm)보다 조금 넓게 */ fs.holes.push(fw);
    if(!Z){ [-rT, rT - 0.004].forEach(o => SW.push(new T.ExtrudeGeometry(ts, {depth:0.004, bevelEnabled:false}).translate(0, rT - 0.002, o).applyMatrix4(new T.Matrix4().makeBasis(xa, u, bA)).translate(Tc.x, Tc.y, Tc.z)));   /* 브래킷 두 장 (관에 용접, 이중 전단): 두 장 바깥면 = 관 바깥지름, 관 중심에 맞춤. 고리는 가운데 */
      root.add(part(new T.ExtrudeGeometry(fs, {depth:0.003, bevelEnabled:false, curveSegments:16}).translate(0, 0, -0.0015).applyMatrix4(new T.Matrix4().makeBasis(t, tw.clone().negate(), bA)).translate(P.x, P.y, P.z), metal, {edges:30}));   /* 벨트 끝 고리 */
      root.add(part(new T.CylinderGeometry(0.0048, 0.0048, 0.036, 12).translate(0, -0.0005, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), bA)).translate(P.x, P.y, P.z), M.dark, {edges:0}));   /* 볼트 (두 장 · 고리를 지남, 12-08 스페이서 없음) */
      [rT + 0.002, -rT - 0.002].forEach(o => root.add(part(new T.CylinderGeometry(0.0085, 0.0085, 0.004, 6).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), bA)).translate(P.x + bA.x*o, P.y + bA.y*o, P.z + bA.z*o), M.dark, {edges:20}))); }   /* 볼트 머리 · 너트 */
    const out = P.clone().addScaledVector(t, 0.0435); out.bn = bA; out.t = t; out.tw = tw; return out; };
  /* 띠 끝 감기 (12-04 다시): 당기는 쪽에서 온 띠가 막대(창 t 0.047 ~ 고리 끝 0.058) 앞면을 지나 창 쪽 막대 모서리(t 0.047)를 반 바퀴 돌아 창으로 빠지고,
     막대 뒷면을 따라 다시 당기는 방향으로 나가 고리 끝 밖에서 처음 띠 뒤에 겹쳐(재봉) 끝남. 되접힘 없이 반 바퀴 한 번.
     A = 창 가운데 · 고리 두께 가운데(b 0). 점 (t, b) = 고리 구멍 기준 당기는 방향 · 볼트 축 거리(고리 두께 ±1.5 mm, 감는 반지름 3.5 mm). 띠 면 법선 = 진행 방향 × 폭 방향(tw) */
  const LOOP = [[0.066, -0.0013], [0.060, -0.0029], [0.053, -0.0035], [0.0475, -0.0034], [0.0447, -0.0024], [0.0436, 0], [0.0447, 0.0024], [0.0475, 0.0034], [0.053, 0.0035], [0.060, 0.0029], [0.068, 0.0014]];
  const thru = A => LOOP.map(([tt, bb]) => A.clone().addScaledVector(A.t, tt - 0.0435).addScaledVector(A.bn, bb));
  const thruN = A => { const P = thru(A); return P.map((p, k) => { const n = P[Math.min(P.length - 1, k + 1)].clone().sub(P[Math.max(0, k - 1)]).cross(A.tw).normalize(); n.w = A.tw; return n; }); };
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
  const spAt = i => { if(sp[i]) return sp[i]; const z = BK.slots[i].sd*0.09, tp = tLoop(i, 0).pts, E = tp[tp.length - 1]; return (sp[i] = shoulderPath(T, new T.Vector3(SEAT_BAR_X, SEAT_BAR_Y, z), z, [E.x, E.y])); };   /* 텅 감기(tLoop)가 정해진 뒤 계산 */
  BK.slots.forEach(sl => {
    });
  const radW = a => X.clone().multiplyScalar(Math.sin(a)).addScaledVector(Y, Math.cos(a));   /* 버클 면 안 바깥 방향 (세계) */
  /* 텅 감기 (12-04): 벨트 쪽에서 온 띠가 텅 막대(구멍 위 끝 y 0.033 ~ 텅 끝 0.038) 앞면을 지나 구멍 쪽 막대 모서리를 반 바퀴 돌아 구멍으로 빠지고,
     막대 뒷면을 따라 다시 바깥으로 나가 텅 끝 밖에서 처음 띠 뒤에 겹쳐 끝남 (고정부 고리 감기와 같은 꼴). 점 (y, b) = 텅 중심선 거리 · 버클 면 법선 거리.
     텅 구멍 폭 22 mm 에 맞춰 감기는 곳 띠 폭 TW 20 mm, 바깥으로 가며 45 mm 로 넓어짐. 순서 = 꼬리 → 나가는 쪽 */
  const TW = 0.020, TLOOP = [[0.058, -0.0011], [0.048, -0.0016], [0.041, -0.0029], [0.036, -0.003], [0.033, -0.003], [0.0309, -0.0021], [0.030, 0], [0.0309, 0.0021], [0.033, 0.003], [0.037, 0.0031], [0.041, 0.003], [0.048, 0.0017], [0.058, 0.0012], [0.110, 0.0012]];   /* 마지막 점: 텅에서 곧게 5 cm 나간 뒤에 넓어지고 돌기 시작 (바로 돌면 접힘). 이 점은 텅이 튀어나와도 그대로 → 해제 때 그 사이 띠만 짧아짐 (12-04) */
  const tLoop = (i, e) => { const a = BK.slots[i].a*Math.PI/180, rr = BK.R - 0.016 + 0.04*e, pz = 0.004*e, wv = X.clone().multiplyScalar(Math.cos(a)).addScaledVector(Y, -Math.sin(a));
    const r0 = BK.R - 0.016, pts = TLOOP.map(([y, b], k) => k === TLOOP.length - 1 ? L(Math.sin(a)*(r0 + y), Math.cos(a)*(r0 + y), b) : L(Math.sin(a)*(rr + y), Math.cos(a)*(rr + y), pz + b));
    const nrm = pts.map((p, k) => { const n = pts[Math.min(pts.length - 1, k + 1)].clone().sub(pts[Math.max(0, k - 1)]).cross(wv).normalize(); n.w = wv; return n; });
    return { pts, nrm }; };
  /* 랩 벨트 탭: 볼트에서 띠 직선 방향(텅 앞 6 cm 점 Q)을 곧게 향함 → 고리에서 나온 띠가 꺾이지 않음 (12-07) */
  BK.slots.forEach((sl, i) => { if(sl.k !== 'lap') return; const [ya, za] = sideAt(LAP.x), Tc = new T.Vector3(LAP.x, ya, sl.sd*za), tp = tLoop(i, 0).pts, nT = TLOOP.length, E = tp[nT - 1], Q = E.clone().addScaledVector(E.clone().sub(tp[nT - 2]).normalize(), 0.06);
    /* 띠가 허벅지(캡슐 축 a → b)에 처음 닿는 곳에서 표면에 납작하게 놓이는 폭 방향 = 진행 방향 × 표면 법선 → 고리 창 폭을 이 방향으로 (12-07) */
    const LG = drvJoints(T).leg.find(l => l.sd === sl.sd), ta = LG.H, tb = LG.K, t0 = Q.clone().sub(Tc).normalize(), sg = new T.Line3(ta, tb), cp = new T.Vector3();
    let best = 1e9, nC = null; for(let k = 0; k <= 200; k++){ const q = Tc.clone().addScaledVector(t0, Tc.distanceTo(Q)*k/200); sg.closestPointToPoint(q, true, cp); const d = q.distanceTo(cp); if(d < best){ best = d; nC = q.clone().sub(cp).normalize(); } }
    lapA.push(tab(Tc, t0, tubeAx(sl.sd), Q, tLoop(i, 0).nrm[nT - 1].w)); });   /* 12-07: 고리 창 폭 = 텅 폭 방향 → 직선 구간에서 띠가 꼬이지 않음 */
  /* 랩 벨트 경로: 아래 lapPath (옆에서 본 직선 + 몸 표면으로 밀림) */
  const LAPW = {};
  const lapPath = (i, sd) => { if(LAPW[sd]) return LAPW[sd];
    /* 12-04 다시: 고정부 고리 끝(X0) → 텅 앞 곧은 끝(E) 직선 (옆에서 보면 한 줄. 12-07: 옆벽 구멍은 없앴고 옆벽과 겹침은 허용).
       1 cm 마다 점을 두고 폭 방향은 고리(tw) → 텅(wv)으로 섞음. 몸통 · 허벅지와 겹치는 점은 strapGeo 가 몸 표면 위로 밀고(폭은 표면에 눕힘) 고르게 다듬음 */
    const A = lapA[i - 2], E = tLoop(i, 0).pts[TLOOP.length - 1], wv = tLoop(i, 0).nrm[TLOOP.length - 1].w, TH = thru(A), THN = thruN(A), X0 = TH[TH.length - 1], tw0 = THN[THN.length - 1].w;
    /* 끝 6 cm 는 텅 방향으로 휘어 들어감: 2차 베지어 X0 → Q(E 에서 텅 바깥쪽 6 cm) → E. 폭도 이 구간에서 W → TW */
    const tD = E.clone().sub(tLoop(i, 0).pts[TLOOP.length - 2]).normalize(), Q = E.clone().addScaledVector(tD, 0.06);
    const bz = f => X0.clone().multiplyScalar((1 - f)*(1 - f)).addScaledVector(Q, 2*f*(1 - f)).addScaledVector(E, f*f);
    const w1 = wv.dot(tw0) < 0 ? wv.clone().negate() : wv, wE = tw0;
    const pre = [...TH], preN = [...THN], wl = TH.map(() => W), Lb = X0.distanceTo(Q) + Q.distanceTo(E), nn = Math.floor(Lb/0.01);
    /* 폭 방향: 허벅지에 닿기 전까지는 고리 창 폭(tw0) 그대로 → 닿은 뒤 텅 폭으로 (12-07) */
    const LG = drvJoints(T).leg.find(l => l.sd === sd), ta = LG.H, tb = LG.K, sg = new T.Line3(ta, tb), cp = new T.Vector3();
    let fc = 1; for(let k = 1; k < nn; k++){ const q = bz(k/nn); sg.closestPointToPoint(q, true, cp); if(q.distanceTo(cp) < 0.075 + 0.012){ fc = k/nn; break; } }
    for(let k = 1; k < nn; k++){ const f = k/nn, P = bz(f), dv = bz(Math.min(1, f + 0.01)).sub(bz(Math.max(0, f - 0.01))), w = wE.clone().lerp(w1, Math.max(0, (f - fc)/(1 - fc + 1e-6))).normalize();
      pre.push(P); preN.push(dv.cross(w).normalize()); wl.push(TW + (W - TW)*Math.min(1, P.distanceTo(E)/0.06)); }   /* 폭 고정 안 함 → 몸에 밀리면 표면에 눕음 */
    const nE = E.clone().sub(Q).cross(wv).normalize(); nE.w = wv; pre.push(E); preN.push(nE); wl.push(TW);
    return (LAPW[sd] = { pre, preN, wl }); };
  /* 한 벨트의 점 · 면 법선 · 폭 (텅 감기 = TW, 나머지 W) */
  const stDef = (i, end, e) => { const sl = BK.slots[i], sd = sl.sd;
    if(Z){ const d = radW(sl.a*Math.PI/180); return { pts:[end, end.clone().addScaledVector(d, 0.05), end.clone().addScaledVector(d, 0.1)], nrm:Nb, w:W }; }   /* 확대 그림: 짧은 벨트 끝 */
    const TL0 = tLoop(i, e), nL = TLOOP.length;
    if(sl.k === 'sh') return { pts:[...TL0.pts, ...spAt(i).pts], nrm:[...TL0.nrm, ...spAt(i).nrm], w:[...Array(nL).fill(TW), ...spAt(i).pts.map(() => W)] };
    const LP = lapPath(i, sd);
    return { pts:[...LP.pre, ...TL0.pts.reverse().slice(1)], nrm:[...LP.preN, ...TL0.nrm.reverse().slice(1)], w:[...LP.wl, ...Array(nL - 1).fill(TW)] }; };   /* E 는 LP 끝에 들어 있음 */
  /* 안티서브 벨트 2: 몸체 아래 고리 → 다리 사이 → 앉는 판의 사각 구멍(REF4: x 1.254 ~ 1.314, z ±0.06) → 판 아래에서 양쪽으로 갈라져 아래 옆 관(Mb → Fb)의 탭에 고정 (풀리지 않음) */
  const xa = 1.30, [yaT, zaT] = sideAt(xa);
  /* 띠 면: 고리에서는 버클 면(Nb), 다리 사이로 내려가며 허벅지 안쪽을 보도록(±z) 돌아 허벅지를 감고, 구멍 옆 모서리(z ±0.06)를 감아 꺾인 뒤 판 아래에서는 바닥을 봄(y) */
  [1, -1].forEach(sd => { const a = (180 + sd*14)*Math.PI/180, st = L(Math.sin(a)*(BK.R + 0.012), Math.cos(a)*(BK.R + 0.012), 0);   /* 왼쪽 띠는 왼쪽 고리에서 */
    const Tc = new T.Vector3(xa, yaT, sd*zaT), HX = 1.284, HYb = 0.153, HZ = 0.060, CR = 0.005;   /* 12-08: 구멍 옆 모서리 = 앉는 판 아랫면(y 0.153) · z ±0.06. 띠가 구멍 안쪽 벽을 타고 내려와 이 모서리를 감고 탭으로 */
    const dY = Tc.y - HYb, dZ = (Tc.z - sd*HZ)*sd, th = Math.atan2(dZ, -dY), arc = [], arcN = [];   /* 감는 각 = 아래 방향 → 탭 방향 */
    for(let k = 0; k <= 6; k++){ const q = th*k/6, ry = -Math.sin(q), rz = -Math.cos(q); arc.push(new T.Vector3(HX, HYb + CR*ry, sd*(HZ + CR*rz))); arcN.push(new T.Vector3(0, -ry, -sd*rz)); }   /* 면 법선 = 모서리 쪽 */
    const end = Z ? null : tab(Tc, arc[6].clone().sub(Tc), tubeAx(sd));   /* 탭은 모서리를 감고 나온 점을 향함 */
    /* 12-08 다시: 고리에서 나오자마자 띠를 돌려(면이 버클 면 → 허벅지 안쪽 ±z) 허벅지 안쪽 면을 감싸며 내려와 구멍으로. 옆에서 본 경로는 몸 기준(antiSubPath),
       띠 폭이 옆에서 보이는 면에 눕는 만큼(20 mm) 몸 밖으로 내고, z 는 허벅지 캡슐(+3 mm)을 넘지 않게 줄임 */
    const AP = Z ? null : antiSubPath(T, st, sd, new T.Vector3(HX - 0.02, 0.172, sd*0.05)), bodyP = [], bodyN = [];
    if(!Z){ const TH = drvBody(T).cap.filter(c => c.k === 'thigh' && Math.sign(c.a.z) === sd)[0], K = AP.pts.map((q, m) => m).filter(m => AP.pts[m].distanceTo(st) > 0.022), nK = K.length, sm = u => u*u*(3 - 2*u);
      const inTh = q => { const ab = TH.b.clone().sub(TH.a), L2 = ab.dot(ab), u = Math.min(1, Math.max(0, q.clone().sub(TH.a).dot(ab)/L2)), c = TH.a.clone().addScaledVector(ab, u); return q.distanceTo(c) < TH.r1 + (TH.r2 - TH.r1)*u + 0.003; };
      K.forEach((m, j) => { const s = j/Math.max(1, nK - 1), f = sm(Math.min(1, 0.75 + s/0.1)), w = AP.nrm[m], hw = (TW + (0.04 - TW)*Math.min(1, AP.pts[m].distanceTo(st)/0.06))/2, q = AP.pts[m].clone().addScaledVector(w, hw*f);   /* 12-08: 버클 쪽은 랩 · 숄더처럼 폭 TW(20 mm) → 6 cm 에 걸쳐 40 mm */
        let z = 0.013 + (0.05 - 0.013)*s; const hit = zz => [0, 1, -1].some(e => inTh(new T.Vector3(q.x + w.x*hw*e*f, q.y + w.y*hw*e*f, sd*zz)));
        while(z > 0.006 && hit(z)) z -= 0.001; q.z = sd*z; bodyP.push(q); bodyN.push(Nb.clone().multiplyScalar(1 - f).add(new T.Vector3(0, 0, -sd*f)).normalize())   /* 12-08: 도는 방향 = 면 법선이 버클 면 → 몸 가운데 쪽(−sd·z) (지윤 지적: 반대로) */; }); }
    const pts = Z ? [st, st.clone().addScaledVector(radW(a), 0.05), st.clone().addScaledVector(radW(a), 0.1)] : [st, st.clone().addScaledVector(radW(a), 0.015), ...bodyP, ...arc, ...thru(end).reverse()]; asb.push(pts);
    const nr = Z ? Nb : [Nb, Nb.clone().multiplyScalar(0.6).add(new T.Vector3(0, 0, -sd*0.8)).normalize(), ...bodyN, ...arcN, ...thruN(end).reverse()];
    const wa = Z ? 0.04 : pts.map(q => TW + (0.04 - TW)*Math.min(1, q.distanceTo(st)/0.06));
    root.add(part(strapGeo(T, pts, wa, nr, Z ? caps : null), belt, {edges:0, outline:false})); });   /* 12-08: 몸 밀어내기 없음 (경로가 이미 몸 · 허벅지 밖, 밀면 폭이 몸에 눕혀져 다시 앞을 봄) */
  let lastE = -1;
  /* 12-07: 띠는 잠김(e 0) · 풀림(e 1) 두 모양만 몸에 맞춰 한 번 계산해 두고, 그 사이는 꼭짓점을 섞음 (매 프레임 다시 계산하면 버벅임) */
  const GE = [], mkG = (i, e) => { const sl = BK.slots[i], D0 = stDef(i, tPose(i, e), e); return strapGeo(T, D0.pts, D0.w, D0.nrm, caps, sl.k === 'lap' ? { gap:0.002, snap:0.012 } : null); };
  const setE = e => { if(Math.abs(e - lastE) < 1e-4) return; lastE = e; BK.slots.forEach((sl, i) => { const ge = GE[i] || (GE[i] = [mkG(i, 0), mkG(i, 1)]); tPose(i, e);
      const A = ge[0].attributes.position.array, B = ge[1].attributes.position.array, m = straps[i];
      if(!m.geometry.userData.mix){ m.geometry.dispose(); m.geometry = ge[0].clone(); m.geometry.userData.mix = 1; }
      const P = m.geometry.attributes.position, Q = P.array; for(let k = 0; k < Q.length; k++) Q[k] = A[k] + (B[k] - A[k])*e; P.needsUpdate = true; m.geometry.computeVertexNormals(); }); };
  const relTag = new T.Object3D(); relTag.position.copy(L(0, 0, 0.02)); root.add(relTag);
  const ease = t => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2, cl = q => Math.min(1, Math.max(0, q)), Q = BK.t;
  /* 한 바퀴 8 s: 잠김 → 손잡이 90° (1.5 → 2.1 s) → 텅 4개 튀어나옴 (2.1 → 2.45 s) → 풀린 채 머묾 → 손잡이 제자리 (5.0 → 5.5 s) → 텅 다시 꽂음 (5.7 → 6.5 s) */
  function pose(u){ const t = u*Q.P;
    const h = ease(cl((t - Q.turn0)/(Q.turn1 - Q.turn0))) - ease(cl((t - Q.back0)/(Q.back1 - Q.back0)));
    const e = 1 - Math.pow(1 - cl((t - Q.out0)/(Q.out1 - Q.out0)), 3) - ease(cl((t - Q.in0)/(Q.in1 - Q.in0)));
    handle.rotation.z = -h*Math.PI/2; setE(Math.max(0, e)); relTag.visible = e > 0.5; }
  pose(0);
  const call = opt.zoom ? [
      { name:'해제 레버 (회전식)', at:v => v.copy(L(0, 0.03, 0.02)), side:'T' },
      { name:'텅 (벨트 끝 금속판)', at:v => { const a = BK.slots[1].a*Math.PI/180, rr = BK.R + 0.01 + 0.04*Math.max(0, lastE); return v.copy(L(Math.sin(a)*rr, Math.cos(a)*rr, 0.004)); }, side:'T' },
      { name:'버클 몸체', at:v => v.copy(L(BK.R*0.75, -BK.R*0.6, 0.006)), side:'B' },
      { name:'안티서브 벨트 (몸체에 고정)', at:v => v.copy(asb[0][1]), side:'B' },
      { name:'숄더 벨트', at:v => v.copy(stDef(0, tPose(0, Math.max(0, lastE)), Math.max(0, lastE)).pts[1]), side:'T' },
      { name:'랩 벨트', at:v => v.copy(stDef(3, tPose(3, Math.max(0, lastE)), Math.max(0, lastE)).pts[1]), side:'B' },
    ] : [
      { name:'숄더 하니스 바 (어깨 높이)', at:v => v.set(SEAT_BAR_X, SEAT_BAR_Y + 0.012, -0.2), side:'T' },
      { name:'숄더 벨트', at:v => v.copy(spAt(1).pts[2]), side:'T' },
      { name:'시트 (성형 셸)', at:v => v.set(0.80 + SEAT_DX, 0.36, -0.19), side:'T' },
      { name:'랩 벨트 (골반)', at:v => { const q = lapPath(3, -1).pre; return v.copy(q[q.length - 2]); }, side:'B' },   /* 허벅지를 감는 곳 */
      { name:'퀵 릴리즈 버클', at:v => v.copy(L(0, 0.02, 0.02)), side:'T' },
      { name:'안티서브 벨트 (→ 하부 측면 관)', at:v => v.copy(asb[1][2]), side:'B' },
      { name:'벨트 고정점 (프레임 관)', at:v => v.copy(lapA[1]), side:'B' },
    ];
  if(!Z) root.add(part(bakeGeo(T, 'seat_frame', () => ({ add:SW })), M.steel, {edges:30}));
  return { root, pose, callouts:call,
    legends:[ { obj:relTag, text:'레버를 돌리면 텅 4개 동시 해제', color:'#c0392b', anchor:[0, 0, 0], dx:16, dy:26 } ] };
}

/* ============================================================
   프레임 시스템 · 헤드레스트 카드 그림 1장 (2026-12-02 시안)
   - 그림 1장: 시트 자세 드라이버의 헬멧 바로 뒤 헤드레스트 패드(REF4 크기: 두께 45 · 높이 210 · 폭 130 mm, 면적 273 cm²)와
             받침판 · 메인 롤후프에 거는 브래킷. 패드 가운데 = 헬멧 뒤 가운데.
             뒤 충격 때 머리: ① 패드가 멀면(간격 85 mm) 머리가 더 젖혀지고 빨라진 뒤 부딪힘, ② 가까우면(15 mm) 바로 닿아 폼이 받아 줌
   ============================================================ */
const HR = { x1:+(HELM.x - SEAT_POSE.helm.r - 0.015).toFixed(3), t:0.045, h:0.21, w:0.13, yc:+HELM.y.toFixed(3), plate:0.004 }; HR.far = +(HR.x1 - 0.07).toFixed(3);   /* 12-07: 헬멧 뒤 15 mm (②) · 85 mm (①), 높이 = 헬멧 가운데 */   /* 패드 앞면 x · 두께 · 높이 · 폭 · 가운데 높이(헬멧 가운데), 받침판 두께, ① 의 패드 앞면 */
function hrPad(kit, root){ const { T, M, part } = kit;
  const s = new T.Shape(), hw = HR.w/2, hh = HR.h/2, rc = 0.012;   /* 앞에서 본 모서리 둥근 사각형 (z, y) */
  s.moveTo(-hw + rc, -hh); s.lineTo(hw - rc, -hh); s.absarc(hw - rc, -hh + rc, rc, -Math.PI/2, 0); s.lineTo(hw, hh - rc); s.absarc(hw - rc, hh - rc, rc, 0, Math.PI/2); s.lineTo(-hw + rc, hh); s.absarc(-hw + rc, hh - rc, rc, Math.PI/2, Math.PI); s.lineTo(-hw, -hh + rc); s.absarc(-hw + rc, -hh + rc, rc, Math.PI, Math.PI*1.5);
  const pg = r4Geo(T, 'hrPad').translate(-0.5897, -0.7534, 0);   /* REF4 패드 (앞면 x 0.5897 → 0, 가운데 높이 0.7534 → 0): 두께 45 · 높이 210 · 폭 130 mm (12-03 부품 통일) */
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
  /* 뒤 충격 때 머리: 목 밑(SEAT_POSE.sh)을 축으로 뒤로 돎. 같은 각가속도 α 로 돌다가 패드 앞면에 닿으면 폼이 눌리며 멈추고 되돌아옴.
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
   입력 둘: 로워 암 각 θL(바퀴 위아래) · 랙 이동 s(조향, +z). 로워 암 → 어퍼 암(두 볼조인트 거리 고정) → 킹핀축 둘레 각 ψ(타이로드 길이 고정) → 너클 강체 변환
   ============================================================ */
const SUSP_HP = { F:{ UIf:[1.7747, 0.2895, 0.2467], UIr:[1.4247, 0.2895, 0.2466], LIf:[1.7747, 0.1329, 0.2126], LIr:[1.4247, 0.1329, 0.2126],
  UBJ:[1.5928, 0.3476, 0.5166], LBJ:[1.6065, 0.1527, 0.5615], TRO:[1.6607, 0.2014, 0.5500], TRI:[1.6166, 0.1710, 0.2206] } };
/* 뒤 왼쪽 하드포인트 (REF4 ref4car.glb: 로드엔드 볼 중심 · A암 바깥 끝 · 토 바 끝, 2026-12-03 「차체란?」 그림). 안쪽 앞(f) = x 큰 쪽 */
const SUSP_HP_R = { UIf:[0.1247, 0.3112, 0.2515], UIr:[-0.0003, 0.3112, 0.2515], LIf:[0.1247, 0.1557, 0.2180], LIr:[-0.0003, 0.1557, 0.2180],
  UBJ:[0.0002, 0.3677, 0.5029], LBJ:[0.0237, 0.1707, 0.5395], TRO:[0.0837, 0.1706, 0.5391], TRI:[0.1847, 0.1557, 0.2180] };
function suspKin(T, H){ const V = a => new T.Vector3(...a), P = {}; for(const k in H) P[k] = V(H[k]);
  const rot = (p, a0, u, th) => p.clone().sub(a0).applyAxisAngle(u, th).add(a0);
  const uL = P.LIf.clone().sub(P.LIr).normalize(), uU = P.UIf.clone().sub(P.UIr).normalize();
  const dUL = P.UBJ.distanceTo(P.LBJ), dTR = P.TRO.distanceTo(P.TRI);
  const frame = (L, U, R) => { const e1 = U.clone().sub(L).normalize(), e2 = R.clone().sub(L); e2.sub(e1.clone().multiplyScalar(e2.dot(e1))).normalize(); const e3 = e1.clone().cross(e2);
    return new T.Matrix4().makeBasis(e1, e2, e3).setPosition(L); };
  const F0i = frame(P.LBJ, P.UBJ, P.TRO).invert();
  let thU = 0, psi = 0;
  /* θL: 로워 암 각(+ = 바퀴 위로), s: 랙 이동(m). 결과 = 너클 변환 M(처음 자세 → 지금) + 점들 */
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
   - 그림 1: REF4 앞 왼쪽 너클(주인공)에 허브 · 휠 · 캘리퍼, 어퍼 · 로워 암 끝, 타이로드. 한 바퀴 12 s 동안
             ① 바퀴가 돎(베어링) → ② 바퀴가 오르내림(두 볼조인트가 A암 끝을 따라) → ③ 조향(두 볼조인트를 잇는 킹핀축 둘레). 움직임은 suspKin 으로 풂
   - 그림 2: 앞 · 옆에서 본 킹핀축: 킹핀 경사 · 스크럽 반경(앞), 캐스터(옆). REF4 하드포인트 그대로 (킹핀 경사 약 13°, 캐스터 약 4°, 스크럽 약 6 mm)
   ============================================================ */
/* REF4 앞바퀴 축 방향 (베어링 메시에서 잰 값): 위가 안쪽으로 3.0° = 정적 캠버 */
const SUSP_CAM = [0.0042, 0.0526, 0.9986];
const UP_T = { P:12, ph(u){ const t = u*12; return { i:Math.min(2, Math.floor(t/4)), q:(t % 4)/4 }; } };
function UPRIGHT_BUILD(kit, o){ o = o || {};
  const { T, scene, M, part, ghost } = kit;
  const A = o.asm ? { bj:[], kb:[] } : null;   /* o.asm: 그림 2(조립)용 — 움직일 부품 핸들을 모아 돌려줌 */
  const root = new T.Group(); scene.add(root);
  const H = SUSP_HP.F, add3 = (a, d) => a.map((v, k) => v + d[k]), HK = o.bj ? Object.assign({}, H, { UBJ:add3(H.UBJ, o.bj.U), LBJ:add3(H.LBJ, o.bj.L) }) : H, K = suspKin(T, HK), [cx, cy, cz] = SUSP_W.F;   /* o.bj (12-14 조향축): 볼조인트 옮김 {U:[dx,dy,dz], L:[…]} → 너클 · A암을 매끄럽게 휘어 맞춤 */
  /* 너클 (주인공) + 어퍼 볼조인트 브래킷: 너클 변환 M 을 그대로 행렬로 */
  const kn = new T.Group(); kn.matrixAutoUpdate = false; root.add(kn);
  { const km = o.toe ? M.dark : M.hero, a = part(suspGeo(T, 'F_knu'), km, {edges:35}), b = part(suspGeo(T, 'F_knb'), km, {edges:35});   /* o.toe: 얼라이먼트(토) 시안 = 타이로드가 주인공 */ kn.add(a, b); if(A){ A.knu = a; A.knb = b; } }
  /* 바퀴 쪽: 허브 · 휠 · 디스크는 너클에 달려 돎, 캘리퍼는 너클에 고정, 타이어는 고스트 */
  /* 바퀴 묶음 축 = REF4 베어링 축 (위가 안쪽으로 약 3° 기울어진 정적 캠버, SUSP_CAM). 너클 · 베어링 · 허브 · 휠이 한 축 */
  const cg = new T.Group(); cg.position.set(cx, cy, cz); if(!o.zeroAlign) cg.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(...SUSP_CAM)); kn.add(cg);   /* o.zeroAlign (12-14 조향축): 캠버 · 토 0 */
  const wh = suspWheel(kit, {ghostRim:!o.solidRim, stud:true}); cg.add(wh);   /* o.solidRim (12-14 조향축): 휠 불투명. o.halfRim: 앞쪽(바퀴 지역 +x) 반을 지움 (o.halfTire 와 같이) */
  if(o.halfRim){ const rp = wh.children.find(q => q.userData.asm === 'rim'), Q = new T.Vector3();
    rp.children.forEach(m => { const g = m.geometry, pos = g.attributes.position, idx = g.index, n = m.isLineSegments ? 2 : 3, cnt = idx ? idx.count : pos.count, out = [], nrm = [], NA = g.attributes.normal;
      for(let f = 0; f < cnt; f += n){ const ids = []; Q.set(0, 0, 0); for(let k = 0; k < n; k++){ const ii = idx ? idx.getX(f + k) : f + k; ids.push(ii); Q.x += pos.getX(ii)/n; }
        if(Q.x > 0) continue; ids.forEach(ii => { out.push(pos.getX(ii), pos.getY(ii), pos.getZ(ii)); if(NA) nrm.push(NA.getX(ii), NA.getY(ii), NA.getZ(ii)); }); }
      const ng = new T.BufferGeometry(); ng.setAttribute('position', new T.Float32BufferAttribute(out, 3)); if(NA) ng.setAttribute('normal', new T.Float32BufferAttribute(nrm, 3)); m.geometry = ng; }); }
  const calG = new T.Group(); calG.add(wh.userData.cal); cg.add(calG);
  if(!A){ if(o.halfTire){ const hg = halfTireGeo(T, 64); cg.add(part(hg.shell, kit.toon(0x3b4049, {side:T.DoubleSide}), {edges:0}), part(hg.cap, kit.toon(0x6b7380, {side:T.DoubleSide}), {edges:0})); }   /* o.halfTire (12-14 조향축 앞 그림): 앞쪽 반을 잘라낸 타이어 + 단면 */
    else cg.add(o.tire ? part(tireGeo(T, 48), kit.toon(0x3b4049), {edges:0}) : ghost(tireGeo(T, 48), 40)); }   /* o.tire (12-13 얼라이먼트 그림 1): 실제 타이어 */
  if(A){ A.kn = kn; A.cg = cg; A.wh = wh; A.calG = calG; A.brg = []; }
  /* 볼 · 케이지 공전: 안륜이 ω 로 돌고 바깥륜이 서 있으면 케이지는 ω/2 · (1 − 볼 지름/피치 지름) = ω/2 · (1 − 11.9/54) ≈ 0.39 ω 로 돎 */
  const brgSpin = [], CAGE = 0.5*(1 - 11.9/54);
  /* 베어링 6008 두 개 (안지름 40 · 바깥지름 68 · 폭 15 mm, REF4 STEP 에서 잰 모양): 너클 구멍 안, 허브 축을 받침. 실 없는 열린 깊은 홈 볼 베어링
     안륜(바깥면에 볼 홈) · 바깥륜(안쪽면에 볼 홈, 홈 중심 반지름 27 · 홈 반지름 6.1 mm) · 볼 9개(지름 11.9 mm) · 케이지(볼 사이 띠). 각각 따로인 부품 */
  { const mm = 0.001, arc = (cr, cz, R, a0, a1, n) => Array.from({length:n + 1}, (_, i) => { const t = (a0 + (a1 - a0)*i/n)*Math.PI/180; return [cr + R*Math.cos(t), cz + R*Math.sin(t)]; });
    const lat = (pts, seg) => new T.LatheGeometry(pts.map(([r, z]) => new T.Vector2(r*mm, z*mm)), seg || 64).rotateX(Math.PI/2);
    const inner = lat([[20, -6.7], [20.8, -7.5], [23.5, -7.5], ...arc(27, 0, 6.1, -125, -235, 24), [23.5, 7.5], [20.8, 7.5], [20, 6.7], [20, -6.7]]);
    const outer = lat([[29.5, -7.5], [33.2, -7.5], [34, -6.7], [34, 6.7], [33.2, 7.5], [29.5, 7.5], ...arc(27, 0, 6.1, 65.8, -65.8, 24), [29.5, -7.5]]);
    const cage = bakeGeo(T, 'brg_cage', () => ({ add:[lat([[25.9, -1.0], [27.9, -1.0], [27.9, 1.0], [25.9, 1.0], [25.9, -1.0]], 72)],
      sub:Array.from({length:9}, (_, k) => new T.SphereGeometry(6.1*mm, 24, 16).translate(27*mm*Math.cos(k*2*Math.PI/9), 27*mm*Math.sin(k*2*Math.PI/9), 0)) }));
    [-0.0507, -0.0307].forEach(z0 => { const bg = new T.Group(); bg.position.z = z0; cg.add(bg);
      const ir = part(inner.clone(), M.steel, {edges:40}), sp = new T.Group(); bg.add(ir, part(outer.clone(), M.steel, {edges:40}), sp);   /* 안륜 = 허브와 같이 돎, 바깥륜 = 너클에 고정 */
      sp.add(part(cage.clone(), M.alloy, {edges:30}));
      for(let k = 0; k < 9; k++) sp.add(part(new T.SphereGeometry(5.95*mm, 20, 14).translate(27*mm*Math.cos(k*2*Math.PI/9), 27*mm*Math.sin(k*2*Math.PI/9), 0), M.steel, {edges:0}));
      brgSpin.push({ ir, sp }); if(A) A.brg.push(bg); }); }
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
  /* 볼트 축 = REF4 A암 안쪽 로드엔드 하우징 눈 축(위 = axU, 아래 = axL; 다리와 수직, 내적 0.0004) → 판이 REF4 하우징 · 다리와 나란함 */
  [['LIf', 'UIf'], ['LIr', 'UIr']].forEach(([l, u]) => { [l, u].forEach(k => { const ax = (k[0] === 'U' ? axU : axL).clone().normalize(), d = q0[k[0]].clone().sub(V(H[k])); bAx[k] = ax;
      eB[k] = d.addScaledVector(ax, -d.dot(ax)).normalize(); ft[k] = V(H[k]).addScaledVector(eB[k], -ZC); });
    tAx[l] = tAx[u] = ft[u].clone().sub(ft[l]).normalize(); });
  const foot = k => ft[k].clone();   /* 볼 중심 → 관 중심 */
  const FG = [], tube = (a, b, r) => FG.push(kit.cylBetween(a, b, r || RT, 20));   /* 프레임 관 + 브래킷 판 = 용접된 한 덩어리 → 모아서 합집합으로 구움 (upframe) */
  const gTube = (a, b) => { const g = ghost(kit.cylBetween(a, b, RT, 10), 20); g.children[1].material = kit.ghostLine.clone(); g.children[1].material.opacity = 0.25; root.add(g); };
  const node = k => foot(k).addScaledVector(tAx[k], -D0);
  [['LIf', 'UIf'], ['LIr', 'UIr']].forEach(([l, u]) => tube(node(l).addScaledVector(tAx[l], -0.05), foot(u).addScaledVector(tAx[u], 0.10)));   /* 세로 관 */
  [['LIf', 'LIr'], ['UIf', 'UIr']].forEach(([f, r]) => { const A = node(f), B = node(r), d = A.clone().sub(B).normalize();
    if(o.noHoriz) return; tube(B.clone().addScaledVector(d, -0.06), A.clone().addScaledVector(d, 0.06)); gTube(A.clone().addScaledVector(d, 0.06), A.clone().addScaledVector(d, 0.20)); gTube(B.clone().addScaledVector(d, -0.06), B.clone().addScaledVector(d, -0.16)); });   /* 앞뒤 관 */
  if(!o.noHoriz) ['LIf', 'LIr', 'UIf', 'UIr'].forEach(k => { const A = node(k); tube(A, A.clone().setZ(A.z - 0.07)); gTube(A.clone().setZ(A.z - 0.07), A.clone().setZ(0.02)); });   /* o.noHoriz (12-14 조향축 옆 그림): 세로 관만 */   /* 안쪽 가로 관 */
  /* 브래킷 판 (프레임 관에 용접 → 관과 합집합): 관에 닿는 두 점 + 끝 반원의 볼록 껍질. 관을 감싸는 오목한 홈은 관과 합쳐지며 저절로 생김 */
  const bShape = () => { const f0 = 100*Math.PI/180, pts = [[RT*Math.sin(f0), RT*Math.cos(f0)], [-RT*Math.sin(f0), RT*Math.cos(f0)]];
    for(let q = 0; q <= 32; q++){ const t = Math.PI*q/32; pts.push([RTIP*Math.cos(t), ZC + RTIP*Math.sin(t)]); }
    const hl = hull2(pts), sh = new T.Shape(); sh.moveTo(...hl[0]); hl.slice(1).forEach(q => sh.lineTo(...q)); sh.closePath();
    const h = new T.Path(); h.absarc(0, ZC, 0.0042, 0, Math.PI*2, true); sh.holes.push(h); return sh; };   /* M8 볼트 구멍 */
  ['UIf', 'UIr', 'LIf', 'LIr'].forEach(k => { const G = new T.Group(); G.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(bAx[k].clone().cross(eB[k]), bAx[k], eB[k])); G.position.copy(foot(k)); root.add(G);   /* 지역 y = 볼트 축, 원점 = 볼 높이의 관 중심 */
    const yLo = -GAP - TP/2, yHi = GAP + TP/2;
    [yLo, yHi].forEach(y => { const g = new T.ExtrudeGeometry(bShape(), {depth:TP, bevelEnabled:false, curveSegments:32}); g.translate(0, 0, -TP/2); g.rotateX(Math.PI/2); g.translate(0, y, 0); FG.push(g.applyMatrix4(new T.Matrix4().compose(G.position, G.quaternion, new T.Vector3(1, 1, 1)))); });
    /* M8 볼트 · 너트 (REF4 로드엔드 볼 구멍 8 mm): 너트 밖으로 3 피치, 스페이서 = 볼 옆면(±6 mm) → 판 */
    const yNb = yLo - TP/2 - 0.0065, yEnd = yNb - 0.004;
    G.add(part(boltGeo(T, 0.004, yEnd, yHi + TP/2, true, 0.0075, 0.0055, 0.00125, yEnd + 0.0006, yEnd + 0.02).translate(0, 0, ZC), M.dark, {edges:0}));
    G.add(part(hexNut(T, 0.0075, 0.0065, 0.0041, yNb + 0.00325).translate(0, 0, ZC), M.dark, {edges:30}));
    [[yLo + TP/2, -0.006], [0.006, yHi - TP/2]].forEach(([a, b]) => G.add(part(new T.CylinderGeometry(0.0065, 0.0065, b - a, 20).translate(0, (a + b)/2, ZC), M.steel, {edges:0}))); });
  root.add(part(o.noHoriz ? mergeGeo(T, FG) : bakeGeo(T, 'upframe', () => ({ add:FG })), M.steel, {edges:30}));
  /* REF4 부품: 안쪽 로드엔드 볼 4(프레임 볼트에 물려 서 있음) · 랙 끝 브래킷 + 6 mm 볼(랙과 함께 z 로 움직임) */
  root.add(part(r4Geo(T, 'ballIn'), M.steel, {edges:30}));
  const clv = new T.Group(); root.add(clv); clv.add(part(r4Geo(T, 'rp'), M.steel, {edges:30}), part(r4Geo(T, 'ballTRI'), M.steel, {edges:30}));
  /* 너클 쪽 볼트 · 너트 · 스페이서 (브래킷 쪽과 같은 M8 볼트 · 너트, 너트 밖으로 나사산이 몇 피치 나옴): 너클과 함께 움직임. 볼 3개(어퍼 · 로워 볼조인트 · 타이로드 바깥) = REF4
     [볼 중심, 볼트 축, 귀 바깥면 위 · 아래(축 방향 m, REF4 너클에서 잼), 귀 안쪽면, 머리 위?, 볼 반폭, 구면 베어링?]. 로워 볼조인트는 위에서 꽂을 수 없어 아래에서 위로 꽂음.
     어퍼 · 로워 볼조인트 = 구면 베어링(REF4: 볼 지름 16 mm · 폭 12 mm, A암 통에 압입): 볼은 볼트에 물려 너클과 함께 움직이고, 통(A암)이 볼 위에서 기울어짐 */
  /* 어퍼 · 로워 볼조인트 = 킹핀축의 두 끝 → 킹핀축(파란 점선)과 같은 파란색, 타이로드 바깥 볼은 강철색 */
  const kpM = A ? M.steel : kit.toon(0x5b8fe0); kn.add(part(r4Geo(T, 'ballUBJ'), kpM, {edges:30}), part(r4Geo(T, 'ballLBJ'), kpM, {edges:30}), part(r4Geo(T, 'ballTRO'), M.steel, {edges:30}));
  [[H.UBJ, axU, 0.019, -0.019, 0.014, true], [H.LBJ, axL, 0.022, -0.019, 0.014, false], [H.TRO, axL, 0.022, -0.022, 0.012, true]].forEach(([p, a0, tHi, tLo, tIn, up]) => {
    const a = up ? a0.clone().normalize() : a0.clone().normalize().negate(), hi = up ? tHi : -tLo, lo = up ? tLo : -tHi;
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), a), yNb = lo - 0.0065, yEnd = yNb - 0.004;
    const bo = part(boltGeo(T, 0.004, yEnd, hi, true, 0.0075, 0.0055, 0.00125, yEnd + 0.0006, yEnd + 0.02).applyQuaternion(q).translate(...p), M.dark, {edges:0});
    const nu = part(hexNut(T, 0.0075, 0.0065, 0.0041, yNb + 0.00325).applyQuaternion(q).translate(...p), M.dark, {edges:30}); kn.add(bo, nu);
    const spc = [[-tIn, -0.006], [0.006, tIn]].map(([s0, s1]) => { const g = part(new T.CylinderGeometry(0.0065, 0.0065, s1 - s0, 20).translate(0, (s0 + s1)/2, 0).applyQuaternion(q).translate(...p), M.steel, {edges:0}); kn.add(g); return g; });
    if(A) A.bj.push({ bolt:bo, nut:nu, spc, c:p.slice(), a:a.clone() }); });   /* a = 볼트 머리 쪽 (꽂는 방향 = −a) */
  /* 너클 ↔ 너클 브래킷(어퍼 볼조인트 귀) 볼트 2개: REF4 구멍(M8, 브래킷 두께 10 mm + 너클 9.6 mm, 축 ≈ 바퀴 축). 안쪽(브래킷)에서 바깥쪽(너클)으로 꽂고 너클 바깥면에 너트 */
  { const n = new T.Vector3(0.004, 0.053, 0.999).normalize(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), n), yN = 0.0096, yE = yN + 0.0065 + 0.00375;
    [[1.605, 0.3511, 0.5464], [1.581, 0.3511, 0.5465]].forEach(c => { const bo = part(boltGeo(T, 0.004, -0.010, yE, false, 0.0075, 0.0053, 0.00125, yE - 0.016, yE - 0.0005).applyQuaternion(q).translate(...c), M.dark, {edges:0});
      const nu = part(hexNut(T, 0.0075, 0.0065, 0.0041, yN + 0.00325).applyQuaternion(q).translate(...c), M.dark, {edges:30}); kn.add(bo, nu); if(A) A.kb.push({ bolt:bo, nut:nu, c, a:n.clone() }); }); }   /* a = 꽂는 방향 (안 → 밖) */
  /* 막대: 단위 원통을 두 점 사이에 맞춤 (A암 네 다리 · 타이로드 · 랙) */
  const Y = new T.Vector3(0, 1, 0), unit = new T.CylinderGeometry(1, 1, 1, 14);
  const rod = (r, mat) => { const g = part(unit, mat, {edges:0}); g.userData.r = r; root.add(g); return g; };
  const setRod = (g, a, b) => { const d = b.clone().sub(a), L = d.length(); g.position.copy(a).add(b).multiplyScalar(0.5); g.quaternion.setFromUnitVectors(Y, d.normalize()); g.scale.set(g.userData.r, L, g.userData.r); };
  const rack = rod(0.010, M.dark);
  /* 타이로드 = REF4 (관 + 양 끝 로드엔드 하우징 + 고정 너트): 두 볼(랙 쪽 · 너클 쪽) 사이 길이가 일정한 링크 → 매 장면 처음 방향을 지금 방향으로 돌려 놓음 */
  const tie = part(r4Geo(T, 'tie'), o.toe ? M.hero : M.steel, {edges:30}); tie.matrixAutoUpdate = false; root.add(tie);
  /* A암 = REF4 (관 용접 본체 + 안쪽 로드엔드 하우징 2 · 고정 너트 2 + 바깥 구면 베어링 통 · 베어링 + 푸시로드 탭). 안쪽 두 볼을 잇는 축으로만 도는 강체 → 매 장면 그 축 둘레 회전 하나로 놓음 */
  const r0 = K.solve(0, 0), armQ0 = { U:r0.UBJ.clone(), L:r0.LBJ.clone() }, armM = {};
  ['U', 'L'].forEach(k => { const g = part(r4Geo(T, 'arm' + k), M.steel, {edges:30}); g.matrixAutoUpdate = false; root.add(g); armM[k] = g; });
  const hinge = (k, q) => { const A = V(H[k + 'If']), a = V(H[k + 'Ir']).sub(A).normalize(), v0 = armQ0[k].clone().sub(A), v1 = q.clone().sub(A);
    v0.addScaledVector(a, -v0.dot(a)); v1.addScaledVector(a, -v1.dot(a)); const th = Math.atan2(a.dot(v0.clone().cross(v1)), v0.dot(v1));
    armM[k].matrix.makeTranslation(A.x, A.y, A.z).multiply(new T.Matrix4().makeRotationAxis(a, th)).multiply(new T.Matrix4().makeTranslation(-A.x, -A.y, -A.z)); armM[k].matrixWorldNeedsUpdate = true; };
  if(o.bj){   /* 너클: 볼조인트 둘레(3.5 cm 안 = 통째, 6.5 cm 밖 = 그대로)만 옮김 → 베어링 자리 · 타이로드 자리는 그대로. 작은 부품(볼 · 볼트 · 너트)은 통째로. A암: 안쪽 축에서 멀수록 더 (바깥 끝 = 볼조인트만큼) */
    const U0 = V(H.UBJ), L0 = V(H.LBJ), dU = V(o.bj.U), dL = V(o.bj.L), P = new T.Vector3(), D = new T.Vector3(), Cn = new T.Vector3();
    const sm = x => { const s = Math.min(1, Math.max(0, (x - 0.035)/0.03)); return 1 - s*s*(3 - 2*s); };
    const fld = (q, out) => out.copy(dU).multiplyScalar(sm(q.distanceTo(U0))).addScaledVector(dL, sm(q.distanceTo(L0)));
    const move = (m, f) => { m.geometry = m.geometry.clone(); const a = m.geometry.attributes.position; for(let k = 0; k < a.count; k++){ P.fromBufferAttribute(a, k); f(P, D); a.setXYZ(k, P.x + D.x, P.y + D.y, P.z + D.z); } a.needsUpdate = true; m.geometry.computeBoundingSphere(); };
    kn.children.forEach(ch => { if(ch === cg) return; const ms = []; ch.traverse(m => { if(m.geometry && m.geometry.attributes.position) ms.push(m); }); if(!ms.length) return;
      ms[0].geometry.computeBoundingSphere(); const bs = ms[0].geometry.boundingSphere;
      if(bs.radius < 0.03){ fld(Cn.copy(bs.center), D); const d = D.clone(); ms.forEach(m => move(m, (q, out) => out.copy(d))); }
      else ms.forEach(m => move(m, fld)); });
    ['U', 'L'].forEach(k => { const A0 = V(H[k + 'If']), ax = V(H[k + 'Ir']).sub(A0).normalize(), B0 = V(H[k + 'BJ']), dk = k === 'U' ? dU : dL;
      const pd = q => { const v = q.clone().sub(A0); return v.addScaledVector(ax, -v.dot(ax)).length(); }, L1 = pd(B0);
      armM[k].traverse(m => { if(m.geometry && m.geometry.attributes.position) move(m, (q, out) => out.copy(dk).multiplyScalar(Math.min(1, pd(q)/L1))); }); }); }
  /* 킹핀축 (두 볼조인트를 잇는 선, 위아래로 늘림) */
  const kp = new T.Line(new T.BufferGeometry(), new T.LineDashedMaterial({color:0x2f6fd0, dashSize:0.012, gapSize:0.008})); root.add(kp);
  const kpTag = new T.Object3D(); root.add(kpTag);
  function pose(u){ const { i, q } = UP_T.ph(u), w = Math.sin(q*Math.PI*2);
    const thL = i === 1 ? 0.085*w : 0, s = i === 2 ? (o.rack || 0.012)*w : 0, phi = o.noSpin ? 0 : -u*Math.PI*6;   /* 바퀴는 세 단계 내내 돎 (4 s 에 한 바퀴) */
    const r = K.solve(thL, s); kn.matrix.copy(r.M); kn.matrixWorldNeedsUpdate = true; wh.rotation.z = phi; brgSpin.forEach(b => { b.ir.rotation.z = phi; b.sp.rotation.z = phi*CAGE; });
    const rq = new T.Quaternion().setFromRotationMatrix(r.M), pu = r.UBJ, pl = r.LBJ;
    hinge('U', pu); hinge('L', pl); clv.position.z = s;
    { const d0 = r0.TRO.clone().sub(r0.TRI).normalize(), d1 = r.TRO.clone().sub(r.TRI).normalize(), qt = new T.Quaternion().setFromUnitVectors(d0, d1);
      tie.matrix.makeTranslation(r.TRI.x, r.TRI.y, r.TRI.z).multiply(new T.Matrix4().makeRotationFromQuaternion(qt)).multiply(new T.Matrix4().makeTranslation(-r0.TRI.x, -r0.TRI.y, -r0.TRI.z)); tie.matrixWorldNeedsUpdate = true; }
    setRod(rack, r.TRI.clone().setZ(r.TRI.z - 0.032), r.TRI.clone().setZ(0.05));
    const k = r.UBJ.clone().sub(r.LBJ).normalize(); kp.geometry.dispose(); kp.geometry = new T.BufferGeometry().setFromPoints([r.UBJ.clone().addScaledVector(k, 0.10), r.LBJ.clone().addScaledVector(k, -0.12)]); kp.computeLineDistances();
    kpTag.position.copy(r.LBJ.clone().addScaledVector(k, -0.12)); }
  if(A){ kp.visible = false; Object.assign(A, { root, pose, tie, arm:armM, H }); pose(0); return A; }
  if(o.toe){   /* 얼라이먼트(토) 시안 12-08: 랙은 그대로, 타이로드 길이만 늘고 줄어 너클이 킹핀축 둘레로 돎 (위에서 봄, 길이 ±5 mm = 그림용 과장) */
    const TRI0 = r0.TRI.clone(), L0 = r0.TRO.distanceTo(TRI0), CW = new T.Vector3(cx, cy, cz), yT = cy + 0.27;
    const lineOf = (col, dash) => { const l = new T.Line(new T.BufferGeometry(), dash ? new T.LineDashedMaterial({color:col, dashSize:0.014, gapSize:0.01}) : new T.LineBasicMaterial({color:col})); root.add(l); return l; };
    const ref = lineOf(0x4b5563, true), hd = rod(0.0025, kit.toon(0xc0392b)), refTag = new T.Object3D(), hdTag = new T.Object3D(); root.add(refTag, hdTag);
    const setL = (l, a, b) => { l.geometry.dispose(); l.geometry = new T.BufferGeometry().setFromPoints([a, b]); if(l.computeLineDistances) l.computeLineDistances(); };
    const lg = { obj:hdTag, text:'토인 0.0°', color:'#c0392b', anchor:[0, 0, 0], dx:8, dy:0 };
    kp.visible = false;
    function poseT(u){ const w = Math.sin(u*Math.PI*2), r = K.solve(0, 0.005*w);
      kn.matrix.copy(r.M); kn.matrixWorldNeedsUpdate = true; hinge('U', r.UBJ); hinge('L', r.LBJ); clv.position.z = 0;
      const d0 = r0.TRO.clone().sub(TRI0).normalize(), d1 = r.TRO.clone().sub(TRI0), k = d1.length()/L0; d1.normalize();
      const S = new T.Matrix4().set(1 + (k - 1)*d0.x*d0.x, (k - 1)*d0.x*d0.y, (k - 1)*d0.x*d0.z, 0, (k - 1)*d0.y*d0.x, 1 + (k - 1)*d0.y*d0.y, (k - 1)*d0.y*d0.z, 0, (k - 1)*d0.z*d0.x, (k - 1)*d0.z*d0.y, 1 + (k - 1)*d0.z*d0.z, 0, 0, 0, 0, 1);
      tie.matrix.makeTranslation(TRI0.x, TRI0.y, TRI0.z).multiply(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(d0, d1))).multiply(S).multiply(new T.Matrix4().makeTranslation(-TRI0.x, -TRI0.y, -TRI0.z)); tie.matrixWorldNeedsUpdate = true;
      setRod(rack, TRI0.clone().setZ(TRI0.z - 0.032), TRI0.clone().setZ(0.05));
      const c = CW.clone().applyMatrix4(r.M), a = new T.Vector3(...SUSP_CAM).transformDirection(r.M), f = new T.Vector3(a.z, 0, -a.x).normalize(), toe = Math.atan2(-f.z*Math.sign(cz), f.x)*180/Math.PI;
      const P = c.clone().setY(yT); setL(ref, P.clone().add(new T.Vector3(-0.24, 0, 0)), P.clone().add(new T.Vector3(0.24, 0, 0))); setRod(hd, P.clone().addScaledVector(f, -0.24), P.clone().addScaledVector(f, 0.24));
      refTag.position.copy(P).add(new T.Vector3(-0.24, 0, 0)); hdTag.position.copy(P).addScaledVector(f, 0.24);
      if(lg.el) lg.el.textContent = (toe >= 0 ? '토인 ' : '토아웃 ') + Math.abs(toe).toFixed(1) + '°'; }
    poseT(0.25);
    return { root, pose:poseT,
      callouts:[ { name:'타이로드 (길이 조절)', obj:tie, at:v => v.set(1.6386, 0.1942, 0.3853) } ],
      legends:[ lg, { obj:refTag, text:'직진 방향', color:'#7c8696', anchor:[0, 0, 0], dx:-6, dy:0, end:true } ],
      stages:['토: 타이로드 길이를 바꾸면 바퀴가 볼조인트 축을 중심으로 돎'], stage:() => 0 }; }
  pose(0.2);
  return { root, pose, kn,
    callouts:[
      { name:'어퍼 볼조인트 (어퍼 암)', obj:kn, at:v => v.set(...H.UBJ), side:'L' },
      { name:'로워 볼조인트 (로워 암)', obj:kn, at:v => v.set(...H.LBJ), side:'L' },
      { name:'스티어링 암', obj:kn, at:v => v.set(1.6439, 0.2134, 0.5428) },   /* 너클에서 타이로드 쪽으로 뻗은 팔, 타이로드 볼에서 16 mm 안쪽 표면 (REF4 너클 메시에서 고른 점) */
      { name:'타이로드', obj:tie, at:v => v.set(1.6386, 0.1942, 0.3853) },   /* 타이로드 관 가운데 윗면 (처음 자세) */
      { name:'캘리퍼 고정부', obj:kn, at:v => v.set(1.5183, 0.2868, 0.5476) },   /* 너클의 캘리퍼 장착 보스(위쪽) 아래, 너클 안쪽 면 */
    ],
    legends:[
      { obj:kpTag, text:'킹핀축', color:'#2f6fd0', anchor:[0, 0, 0], dx:6, dy:-4 },
    ],
    /* 단계 글: 좌측 상단 고정 */
    stages:['① 휠 회전: 휠 베어링이 허브를 지지', '② 상하 이동: 볼조인트가 어퍼 · 로워 암 끝의 궤적을 따름', '③ 조향: 너클이 킹핀축을 중심으로 회전'], stage:u => UP_T.ph(u).i };
}
/* ============================================================
   너클 카드 그림 2 (2026-12-03): 조립. 그림 1 부품 그대로(UPRIGHT_BUILD asm).
   - 시작 = 패스너를 뺀 핵심 부품을 축을 따라 띄운 분해도 + 점선(들어갈 길). 차체 쪽(프레임 · 어퍼 · 로워 암 · 볼조인트 · 타이로드)은 기준으로 고정
   - 부품이 점선을 따라 하나씩 들어가 앉으면, 그 체결 구멍 양쪽(볼트는 꽂는 쪽, 너트는 반대쪽)에서 패스너가 서서히 나타나 돌며 체결 (다른 부품을 지나가도 됨)
   - 순서: 너클 브래킷 → 너클, 너클 → 볼조인트, 휠 베어링 → 너클, 디스크 → 허브(보빈), 허브(휠 볼트가 박힌 채) → 베어링(로크 와셔 · 로크 너트), 캘리퍼 → 너클, 휠 → 허브(휠 너트)
   - 끝나면 머문 뒤 패스너가 사라지고 분해도로 되돌아가 반복. 시간 = 초
   ============================================================ */
const ASM_T = { P:15.5, HOLD:2.0, RF:[13.6, 14.0], RC:[13.9, 15.2],
  ST:[[0, '분해도: 패스너를 뺀 핵심 부품'], [2.0, '① 너클 브래킷 → 너클'], [3.5, '② 너클 → 어퍼 · 로워 볼조인트, 타이로드'], [5.2, '③ 휠 베어링 → 너클'], [6.1, '④ 브레이크 디스크 → 허브'],
      [7.1, '⑤ 허브 → 휠 베어링, 로크 너트 체결'], [8.8, '⑥ 캘리퍼 → 너클'], [10.3, '⑦ 휠 → 허브'], [12.1, '조립 완료']] };
function UPRIGHT_ASM_BUILD(kit){
  const { T } = kit, A = UPRIGHT_BUILD(kit, {asm:true}), root = A.root, Pd = ASM_T.P; kit.scene.updateMatrixWorld(true);
  const V = (...a) => new T.Vector3(...a), ez = t => t <= 0 ? 0 : t >= 1 ? 1 : t*t*(3 - 2*t);
  /* 부모 → root 회전 (root 좌표 = 사이트 좌표). 너클 묶음(kn)은 처음 자세에서 단위 행렬 */
  const relQ = o => { const q = new T.Quaternion(); for(let x = o; x && x !== root; x = x.parent) q.premultiply(x.quaternion); return q; };
  const toLoc = (par, w) => w.clone().applyQuaternion(relQ(par).invert()), toRoot = (par, l) => l.clone().applyQuaternion(relQ(par));
  const cam = V(...SUSP_CAM).normalize(), nKB = V(0.004, 0.053, 0.999).normalize();
  const tag = k => A.wh.children.filter(x => x.userData.asm === k), cal = A.calG.children[0], ctag = k => cal.children.filter(x => x.userData.asm === k);
  /* 핵심 부품: 방향(root) · 거리 · 들어가는 시간 · 부모 마디(부모가 아직 떠 있으면 같이 떠 있음) */
  const N = [], node = (objs, d, L, t0, t1, par) => { const n = { objs:objs.map(o => ({ o, p0:o.position.clone(), q:relQ(o.parent).invert() })), d:d.clone().normalize(), L, t0, t1, par, off:V(0, 0, 0) }; N.push(n); return n; };
  const cgR = l => toRoot(A.cg, V(...l));
  const knu = node([A.knu], cam, 0.13, 3.5, 4.5, null);
  const brk = node([A.knb], nKB.clone().negate(), 0.05, 2.0, 2.8, knu);
  const bI = node([A.brg[0]], cam.clone().negate(), 0.06, 5.2, 6.0, knu), bO = node([A.brg[1]], cam, 0.06, 5.4, 6.2, knu);
  const hub = node(tag('hub').concat(tag('wbolt')), cam, 0.15, 7.1, 8.0, knu);   /* 휠 볼트는 허브에 처음부터 박혀 있음 (허브와 한 묶음) */
  const disc = node(tag('disc'), cam.clone().negate(), 0.045, 6.1, 6.8, hub);
  const calN = node([A.calG], cgR([-1, 0, 0]), 0.09, 8.8, 9.6, knu);
  const rim = node(tag('rim'), cam, 0.32, 10.3, 11.2, knu);
  /* 점선: 앉을 자리(부품 상자 가운데) → 지금 자리 */
  const box = new T.Box3(), wc = V(0, 0, 0);
  N.forEach(n => { box.makeEmpty(); n.objs.forEach(x => box.expandByObject(x.o)); n.c0 = root.worldToLocal(box.getCenter(wc).clone());
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(6), 3));
    n.line = new T.Line(g, new T.LineDashedMaterial({color:0x5b6270, dashSize:0.010, gapSize:0.007, transparent:true, opacity:0.8})); root.add(n.line); });
  /* 패스너: 처음엔 안 보임. 들어갈 시간이 되면 꽂는 쪽 뒤(L)에서 서서히 나타나 축을 따라 들어가며 돎(오른나사: 들어가는 방향 둘레 + 회전). host = 붙는 핵심 부품(그 부품이 아직 떠 있으면 같이) */
  const fadeable = obj => { const ms = []; obj.traverse(x => { if(!x.material) return; let m;
      if(x.material.isShaderMaterial){ const u0 = x.material.uniforms; m = new T.ShaderMaterial({ uniforms:{ uColor:u0.uColor, uPx:u0.uPx, uOrtho:u0.uOrtho, uOp:{value:1} }, vertexShader:x.material.vertexShader,
          fragmentShader:'uniform vec3 uColor; uniform float uOp; void main(){ gl_FragColor = vec4(uColor, uOp); }', side:T.BackSide, transparent:true }); m.userData.sh = 1; }
      else { m = x.material.clone(); m.transparent = true; m.userData.o0 = x.material.opacity; }
      x.material = m; ms.push(m); });
    return op => ms.forEach(m => { if(m.userData.sh) m.uniforms.uOp.value = op; else m.opacity = m.userData.o0*op; m.depthWrite = op > 0.99; }); };
  const F = [], fast = (obj, c, a, L, t0, t1, spin, host) => { const par = obj.parent, W = new T.Group(); par.add(W); W.add(obj); obj.position.copy(c).negate();
    F.push({ W, c:c.clone(), a:a.clone().normalize(), L, t0, t1, spin, host, q:relQ(par).invert(), op:fadeable(obj) }); };
  A.kb.forEach(f => { const c = V(...f.c); fast(f.bolt, c, f.a, 0.035, 2.6, 3.3, 3, brk); fast(f.nut, c, f.a.clone().negate(), 0.03, 2.9, 3.6, 2, brk); });
  A.bj.forEach(f => { const c = V(...f.c); f.spc.forEach(g => fast(g, c, f.a, 0, 4.3, 4.6, 0, knu));
    fast(f.bolt, c, f.a.clone().negate(), 0.04, 4.4, 5.1, 3, knu); fast(f.nut, c, f.a, 0.03, 4.7, 5.4, 2, knu); });
  const Z = V(0, 0, 1), Zn = V(0, 0, -1);
  tag('bobbin').forEach(g => fast(g, V(0, 0, 0), Zn, 0.025, 6.6, 7.2, 0, disc));
  tag('washer').forEach(g => fast(g, V(0, 0, 0), Z, 0.03, 7.8, 8.3, 0, hub));
  tag('locknut').forEach(g => fast(g, V(0, 0, 0), Z, 0.035, 8.1, 8.9, 2, hub));
  ctag('cbolt').forEach(g => { g.children[0].geometry.computeBoundingBox(); const b = g.children[0].geometry.boundingBox; fast(g, V((b.min.x + b.max.x)/2, (b.min.y + b.max.y)/2, 0), Z, 0.035, 9.4, 10.1, 3, null); });
  ctag('cnut').forEach(g => { g.children[0].geometry.computeBoundingBox(); const b = g.children[0].geometry.boundingBox; fast(g, V((b.min.x + b.max.x)/2, (b.min.y + b.max.y)/2, 0), Zn, 0.03, 9.7, 10.4, 2, null); });
  tag('wnut').forEach((g, i) => { const q = SUSP_REF4.wpos[i]; fast(g, V(q[0], q[1], 0), Zn, 0.035, 11.0, 11.8, 2, rim); });
  /* 라벨 점: 움직이는 부품에 붙임 (분해도에서만 보임) */
  const ext = (obj, d) => { let best = -1e9; const p = V(0, 0, 0), v = V(0, 0, 0); obj.traverse(x => { if(!x.isMesh || x.material.isShaderMaterial) return; const a = x.geometry.attributes.position;
      for(let i = 0; i < a.count; i++){ v.fromBufferAttribute(a, i); const s2 = v.dot(d); if(s2 > best){ best = s2; p.copy(v); } } }); return p; };
  const tags = [], lt = (par, p) => { const o = new T.Object3D(); o.position.copy(p); par.add(o); tags.push(o); return o; };
  const H = A.H, mid = (a, b) => V(...H[a]).add(V(...H[b])).multiplyScalar(0.5);
  const tKnu = lt(A.knu, ext(A.knu, V(0.3, 1, 0).normalize())), tBrg = lt(A.brg[1], V(0, 0.034, 0)), tHub = lt(tag('hub')[0], ext(tag('hub')[0], V(0, 1, 0.15).normalize())),
    tCal = lt(A.calG, ext(cal.children[0], V(-1, 0.2, 0).normalize())), tAU = lt(root, mid('UIr', 'UBJ')), tAL = lt(root, mid('LIr', 'LBJ')), tTie = lt(root, V(1.6386, 0.1942, 0.3853));
  function pose(u){ const tau = u*Pd, back = tau >= ASM_T.RC[0];
    const prog = n => back ? 1 - ez((tau - ASM_T.RC[0])/(ASM_T.RC[1] - ASM_T.RC[0])) : ez((tau - n.t0)/(n.t1 - n.t0));
    N.forEach(n => { n.off.copy(n.par ? n.par.off : V(0, 0, 0)).addScaledVector(n.d, n.L*(1 - prog(n))); const own = n.off;
      n.objs.forEach(x => x.o.position.copy(x.p0).add(own.clone().applyQuaternion(x.q)));
      const a = n.c0.clone(), b = n.c0.clone().add(own), L = own.length(); n.line.visible = L > 0.003;
      if(n.line.visible){ const d = own.clone().normalize(), pa = n.line.geometry.attributes.position; a.addScaledVector(d, -0.02); b.addScaledVector(d, 0.02); pa.setXYZ(0, a.x, a.y, a.z); pa.setXYZ(1, b.x, b.y, b.z); pa.needsUpdate = true; n.line.computeLineDistances(); } });
    const r0 = ASM_T.RF[0], r1 = ASM_T.RF[1];
    F.forEach(f => { if(tau < f.t0 || tau >= r1){ f.W.visible = false; return; } f.W.visible = true;
      const e = ez((tau - f.t0)/(f.t1 - f.t0)); let op = Math.min(1, (tau - f.t0)/(0.35*(f.t1 - f.t0))); if(tau >= r0) op *= 1 - (tau - r0)/(r1 - r0); f.op(op);
      f.W.position.copy(f.c).addScaledVector(f.a, -f.L*(1 - e)); if(f.host) f.W.position.add(f.host.off.clone().applyQuaternion(f.q));
      f.W.quaternion.setFromAxisAngle(f.a, f.spin*2*Math.PI*(e - 1)); });
    const lab = tau < ASM_T.HOLD - 0.15 || tau > ASM_T.RC[1]; tags.forEach(o => o.visible = lab); }
  pose(0);
  return { root, pose,
    /* 글자는 빈 곳에: 바퀴 쪽은 왼쪽 줄, 너클 · 어퍼 암은 위 줄, 로워 암은 아래 줄, 타이로드는 두 암 사이라 오른쪽 줄 */
    callouts:[ { name:'너클', obj:tKnu, anchor:[0, 0, 0], side:'T' }, { name:'휠 베어링', obj:tBrg, anchor:[0, 0, 0], side:'L' }, { name:'허브', obj:tHub, anchor:[0, 0, 0], side:'L' }, { name:'캘리퍼', obj:tCal, anchor:[0, 0, 0], side:'L' },
      { name:'어퍼 암', obj:tAU, anchor:[0, 0, 0], side:'T' }, { name:'로워 암', obj:tAL, anchor:[0, 0, 0], side:'B' }, { name:'타이로드', obj:tTie, anchor:[0, 0, 0], side:'R' } ],
    stages:ASM_T.ST.map(x => x[1]), stage:u => { const tau = u*Pd; if(tau >= ASM_T.RC[0]) return 0; let i = 0; ASM_T.ST.forEach((x, k) => { if(tau >= x[0]) i = k; }); return i; } };
}
/* 그림 2: 뒤 · 안쪽 옆에서 본 킹핀축 (그림 1 첫 시점과 같은 쪽). 화면 좌표(오른쪽 +)로 그린 뒤 W 로 바꿈. 뒤 = 안쪽(−z)이 오른쪽, 안쪽 옆 = 앞(+x)이 오른쪽.
   바퀴는 REF4 베어링 축(SUSP_CAM, 정적 캠버 3°)대로 기울여 너클 장착면과 평행 */
function UPRIGHT_KP_BUILD(kit, opt){ opt = opt || {};   /* 12-13 얼라이먼트 시안: opt.front = 왼쪽 그림을 앞에서 본 것으로(좌우 뒤집음), opt.trail = 옆 그림에 트레일 */
  const { T, scene, part } = kit;
  const root = new T.Group(); scene.add(root);
  const W = (x, y, z) => new T.Vector3(-x, y, z || 0), H = SUSP_HP.F, [cx, cy, cz] = SUSP_W.F, R0 = SUSP_W.R0, hw = SUSP_W.hw;
  const OA = 0.30, OB = 1.02;   /* 두 그림의 바퀴 중심 화면 x */
  const SA = opt.front ? 1 : -1, fA = p => [OA + SA*(p[2] - cz), p[1]], fB = p => [OB + (p[0] - cx), p[1]];   /* 3D → 화면 (뒤 · 안쪽 옆) */
  const lm = (c, d) => d ? new T.LineDashedMaterial({color:c, dashSize:0.012, gapSize:0.008}) : new T.LineBasicMaterial({color:c});
  const L = (pts, c, d) => { const l = new T.Line(new T.BufferGeometry().setFromPoints(pts.map(([x, y]) => W(x, y, 0.01))), lm(c, d)); if(d) l.computeLineDistances(); root.add(l); return l; };
  /* 너클 실루엣: 메시를 그 방향 화면으로 옮겨 놓음 */
  const kmesh = (fn, z0, key) => { const g = suspGeo(T, key || 'F_knu').clone(), p = g.attributes.position.array;
    for(let i = 0; i < p.length; i += 3){ const [sx, sy] = fn([p[i], p[i + 1], p[i + 2]]), dz = z0(p[i], p[i + 2]); p[i] = -sx; p[i + 1] = sy; p[i + 2] = dz; }
    g.computeVertexNormals(); root.add(part(g, kit.toon(0xa57be6, {side:T.DoubleSide}), {edges:35})); };
  /* 뒤에서 본 그림만 너클(과 두 볼조인트 · 킹핀축)을 안쪽으로 DK 옮겨 그림: 스크럽 반경을 알아보기 쉽게 (REF4 그대로면 약 8 mm) */
  const DK = 0.035, fAk = p => fA([p[0], p[1], p[2] - DK]);
  ['F_knu', 'F_knb'].forEach(k => { kmesh(fAk, (x) => -(x - cx)*0.2, k); kmesh(fB, (x, z) => -(z - cz)*0.2, k); });   /* 너클 + 어퍼 볼조인트 브래킷 */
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
  if(opt.trail){ L([[OB, -0.035], [B.g[0], -0.035]], 0x1f8a5b); L([[OB, -0.02], [OB, -0.05]], 0x1f8a5b); L([[B.g[0], -0.02], [B.g[0], -0.05]], 0x1f8a5b); }   /* 트레일: 접지 중심(바퀴 중심 아래) ~ 킹핀축 지면점 */
  const tag = (x, y) => { const o = new T.Object3D(); o.position.copy(W(x, y)); root.add(o); return o; };
  const tKA = tag(...eA), tCA = tag(...eB), tSR = tag((gc[0] + A.g[0])/2, -0.04), tAx = tag(A.top[0], A.top[1]), tAxB = tag(B.top[0], B.top[1]);
  const tFront = tag(OA, R0*2 + 0.06), tSide = tag(OB, R0*2 + 0.06), tTr = tag((OB + B.g[0])/2, -0.04);
  return { root,
    legends:[
      { obj:tFront, text:opt.front ? '앞에서' : '뒤에서', color:'#3a4550', anchor:[0, 0, 0], dx:-20, dy:-6 },
      { obj:tSide, text:'안쪽 옆에서', color:'#3a4550', anchor:[0, 0, 0], dx:-36, dy:-6 },
      { obj:tAx, text:'킹핀축', color:'#2f6fd0', anchor:[0, 0, 0], dx:6, dy:-6 },
      { obj:tAxB, text:'킹핀축', color:'#2f6fd0', anchor:[0, 0, 0], dx:-6, dy:-6, end:true },
      { obj:tKA, text:'킹핀 경사각', color:'#c86400', anchor:[0, 0, 0], dx:10, dy:4 },
      { obj:tCA, text:'캐스터 각', color:'#c86400', anchor:[0, 0, 0], dx:-10, dy:4, end:true },
      { obj:tSR, text:'스크럽 반경', color:'#c0392b', anchor:[0, 0, 0], dx:-30, dy:16 },
    ].concat(opt.trail ? [{ obj:tTr, text:'트레일', color:'#1f8a5b', anchor:[0, 0, 0], dx:-18, dy:16 }] : []) };
}
/* 「바퀴 각도 (캠버 · 토)」 그림 (12-14, REF4 차 전체 = CHASSIS_BUILD bare): which 1 = 앞에서 본 캠버, which 2 = 위에서 본 토 (앞바퀴 둘, 킹핀축 둘레 조향으로 ±5° 그림용 과장).
   표시선은 화면 좌표(2D)로 늘 위에 그림. 바퀴 축 방향을 화면에 투영해 바퀴 가운데 면 · 진행 방향을 구함 → 부호 실수 없이 좌우 바퀴 모두 같은 식 */
function ALIGN_CAR_BUILD(kit, which){
  const { T, scene } = kit, root = new T.Group(); scene.add(root);
  const V = (...a) => new T.Vector3(...a), R0 = SUSP_W.R0, xF = SUSP_W.F[0], xR = SUSP_W.R[0];
  const W = (x, y) => V(-x, y, 0), D2 = w => [-w.x, w.y];
  const CH = CHASSIS_BUILD(kit, 3, { bare:true }), C4 = CH.corners; scene.remove(CH.root);
  const hold = new T.Group(); hold.matrixAutoUpdate = false; hold.add(CH.root); root.add(hold);
  /* 차 좌표 (x 앞 · y 위 · z 옆) → 세계: 1 = 앞에서(차 앞이 카메라 쪽), 2 = 위에서(차 앞이 화면 오른쪽, 차 위가 카메라 쪽) */
  const B = which === 1 ? [[0, 0, 1], [0, 1, 0], [-1, 0, 0]] : [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],   /* 12-14: 카메라 쪽 = 장면 +z (INK3D real 이 장면을 z 로 뒤집음) */ A3 = which === 1 ? V(xF, 0, 0) : V((xF + xR)/2, 0, 0);
  hold.matrix.makeBasis(...B.map(v => V(...v))).multiply(new T.Matrix4().makeTranslation(-A3.x, -A3.y, -A3.z));
  CH.body(0, 0, 0); root.updateMatrixWorld(true);
  /* 차 좌표에서 바퀴 축의 위 성분 (= sin 캠버, 좌우 거울이라 왼쪽 코너만 봄) → 캠버 0 이 되는 cb 를 할선법으로 */
  const invR = () => { CH.root.updateMatrixWorld(true); return new T.Matrix4().copy(CH.root.matrixWorld).invert(); };
  const ay = (K, cb) => { K.set(0, 0, 0, 0, 0, 0, cb); const iv = invR(); return V(0, 0, 1).transformDirection(K.cg.matrixWorld).transformDirection(iv).y; };
  const zeroCb = K => { let a = 0, b = 0.02, fa = ay(K, a), fb = ay(K, b); for(let k = 0; k < 8 && Math.abs(fb) > 1e-9; k++){ const c = b - fb*(b - a)/(fb - fb + (fb - fa) || 1e-12); a = b; fa = fb; b = c; fb = ay(K, b); } K.set(0, 0, 0, 0, 0, 0, 0); return b; };
  const CBF = zeroCb(C4.FL), CBR = zeroCb(C4.RL);
  const top = (o, ro) => { o.renderOrder = ro || 20; root.add(o); return o; };
  const lm = (c, d) => d ? new T.LineDashedMaterial({color:c, dashSize:0.02, gapSize:0.013, depthTest:false}) : new T.LineBasicMaterial({color:c, depthTest:false});
  const mkL = (c, d) => top(new T.Line(new T.BufferGeometry(), lm(c, d)));
  const setP = (l, pts) => { l.geometry.dispose(); l.geometry = new T.BufferGeometry().setFromPoints(pts.map(([x, y]) => W(x, y))); if(l.material.isLineDashedMaterial) l.computeLineDistances(); };
  const L = (pts, c, d) => { const l = mkL(c, d); setP(l, pts); return l; };
  const mkFan = () => top(new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({color:0xe07b00, transparent:true, opacity:0.25, depthTest:false, depthWrite:false, side:T.DoubleSide})), 19);
  const tag = () => { const o = new T.Object3D(); root.add(o); return o; };
  const AC = 0xe07b00, REF = 0x7c8696, DK = 0x3a4550, RED = 0xc0392b;
  /* 각 표시 하나 (기준 방향 e0 → 바퀴 방향 e1, 꼭짓점 o, 반지름 r) */
  const mark = () => ({ ref:mkL(REF, true), ln:mkL(RED), arc:mkL(AC), fan:mkFan(), t:tag() });
  const CNEG = 0x2f6fd0, CPOS = 0xc0392b, CZ = 0x7c8696, hex = c => '#' + c.toString(16).padStart(6, '0');   /* 12-14 지윤: 네거티브(토 인) · 포지티브(토 아웃) 색을 다르게, 선 · 각 · 글 한 색 */
  const paint = (m, l, c) => { [m.ln, m.arc, m.fan].forEach(o => o.material.color.setHex(c)); l.color = hex(c); if(l.el) l.el.style.color = hex(c); };
  const setMark = (m, o, e0, e1, r, back) => { const a0 = Math.atan2(e0[1], e0[0]), a1 = Math.atan2(e1[1], e1[0]);
    setP(m.ref, [[o[0] - e0[0]*back, o[1] - e0[1]*back], [o[0] + e0[0]*(r + 0.04), o[1] + e0[1]*(r + 0.04)]]);
    setP(m.ln, [[o[0] - e1[0]*back, o[1] - e1[1]*back], [o[0] + e1[0]*(r + 0.04), o[1] + e1[1]*(r + 0.04)]]);
    const arc = []; for(let k = 0; k <= 16; k++){ const a = a0 + (a1 - a0)*k/16; arc.push([o[0] + r*Math.cos(a), o[1] + r*Math.sin(a)]); }
    setP(m.arc, arc); const tri = []; for(let k = 0; k < 16; k++) tri.push(o, arc[k], arc[k + 1]);
    m.fan.geometry.dispose(); m.fan.geometry = new T.BufferGeometry().setFromPoints(tri.map(([x, y]) => W(x, y)));
    m.t.position.copy(W(o[0] + e0[0]*(r + 0.04), o[1] + e0[1]*(r + 0.04))); return (a1 - a0)*180/Math.PI; };
  /* 바퀴 하나의 화면 정보: 중심 c, 투영한 바퀴 축 a(단위) */
  const wheel = K => { root.updateMatrixWorld(true); const c = D2(K.cg.getWorldPosition(V())), w = V(0, 0, 1).transformDirection(K.cg.matrixWorld), a = [-w.x, w.y], n = Math.hypot(...a); return { c, a:[a[0]/n, a[1]/n] }; };
  const LG = [], FW = [C4.FL, C4.FR];
  if(which === 1){
    /* 앞에서: 뒷바퀴 · 메인 롤후프 뒤 부재를 지움 (차 좌표 x < XC 인 삼각형 · 선분, 앞 코너 둘은 그대로) */
    const XC = 0.645; C4.RL.G.visible = C4.RR.G.visible = false;
    { const iv = invR(), keep = new Set([C4.FL.G, C4.FR.G, C4.RL.G, C4.RR.G]), done = new Map(), P = V();
      const under = o => { for(let q = o; q; q = q.parent) if(keep.has(q)) return true; return false; };
      const objs = []; CH.root.traverse(o => { if((o.isMesh || o.isLineSegments) && !under(o)) objs.push(o); });
      objs.forEach(o => { const g = o.geometry, M4 = iv.clone().multiply(o.matrixWorld), key = g.uuid + (o.isLineSegments ? 'L' : 'M');
        if(done.has(key)){ o.geometry = done.get(key); return; }
        const pos = g.attributes.position, idx = g.index, n = o.isLineSegments ? 2 : 3, cnt = idx ? idx.count : pos.count, out = [], nrm = [], NA = g.attributes.normal;
        for(let f = 0; f < cnt; f += n){ let sx = 0; const ids = []; for(let k = 0; k < n; k++){ const i = idx ? idx.getX(f + k) : f + k; ids.push(i); P.fromBufferAttribute(pos, i).applyMatrix4(M4); sx += P.x; }
          if(sx/n < XC) continue; ids.forEach(i => { out.push(pos.getX(i), pos.getY(i), pos.getZ(i)); if(NA) nrm.push(NA.getX(i), NA.getY(i), NA.getZ(i)); }); }
        const ng = new T.BufferGeometry(); ng.setAttribute('position', new T.Float32BufferAttribute(out, 3)); if(NA) ng.setAttribute('normal', new T.Float32BufferAttribute(nrm, 3));
        if(o.material && o.material.isLineDashedMaterial) { o.geometry = ng; o.computeLineDistances(); } else o.geometry = ng; done.set(key, ng); }); }
    const ws0 = FW.map(wheel), xc = (ws0[0].c[0] + ws0[1].c[0])/2;
    L([[xc - 0.95, 0], [xc + 0.95, 0]], REF); L([[xc, 0.02], [xc, 0.66]], REF, true);
    const ms = FW.map(() => mark()), lgC = ms.map(m => ({ obj:m.t, text:'캠버', color:'#c86400', anchor:[0, 0, 0], dx:-4, dy:-8, end:true })); lgC.forEach(l => LG.push(l));
    const AMP = 5*Math.PI/180;   /* 그림용 ±5° (네거티브 ↔ 포지티브) */
    function pose(u){ const cb = CBF + AMP*Math.sin(2*Math.PI*u); FW.forEach(K => K.set(0, 0, 0, 0, 0, 0, cb));
      FW.forEach((K, k) => { const { c, a } = wheel(K); let w = [-a[1], a[0]]; if(w[1] < 0) w = [-w[0], -w[1]];
        const p = [c[0] - w[0]*R0, c[1] - w[1]*R0], ang = setMark(ms[k], p, [0, 1], w, 0.62, 0), deg = Math.abs(ang), right = p[0] > xc, inward = Math.sign(w[0]) === Math.sign(xc - p[0]);
        lgC[k].end = !right; lgC[k].dx = right ? 4 : -4;
        paint(ms[k], lgC[k], deg < 0.3 ? CZ : inward ? CNEG : CPOS);
        if(lgC[k].el) lgC[k].el.textContent = deg < 0.3 ? '캠버 0°' : (inward ? '네거티브 캠버 ' : '포지티브 캠버 ') + deg.toFixed(1) + '°'; }); }
    pose(0);
    return { root, legends:LG, pose };
  }
  /* 토: 앞바퀴 둘. st 부호는 실제로 돌려 보고 토 인이 + 가 되게 정함 */
  const toeIn = (K, yc) => { const { c, a } = wheel(K); let h = [-a[1], a[0]]; if(h[0] < 0) h = [-h[0], -h[1]];
    return { c, h, deg:Math.atan2(Math.sign(yc - c[1])*h[1], h[0])*180/Math.PI }; };
  const yc0 = (wheel(C4.FL).c[1] + wheel(C4.FR).c[1])/2;
  /* 12-14 지윤: 뒷바퀴 토도 움직임, 앞바퀴와 반 주기 어긋나게 (앞 · 뒤 토는 따로 맞춘다는 것이 보이게). 토만 보이게 네 바퀴 모두 캠버 0 */
  const AW = [C4.FL, C4.FR, C4.RL, C4.RR], CBW = [CBF, CBF, CBR, CBR], PH = [0, 0, 0.25, 0.25];
  const SG = AW.map((K, k) => { K.set(0, 0, 0, 0, 0, 0.05, CBW[k]); const d = toeIn(K, yc0).deg; K.set(0, 0, 0, 0, 0, 0, CBW[k]); return d > 0 ? 1 : -1; });
  const ms = AW.map(() => mark()), lgT = ms.map(m => ({ obj:m.t, text:'토', color:'#c86400', anchor:[0, 0, 0], dx:8, dy:0 })); lgT.forEach(l => LG.push(l));
  /* 진행 방향 화살표: 차 앞쪽 */
  { const x0 = wheel(C4.FL).c[0] + 0.45, y = yc0; L([[x0, y], [x0 + 0.22, y]], DK); const hd = top(new T.Mesh(new T.ShapeGeometry(new T.Shape([W(x0 + 0.27, y), W(x0 + 0.20, y + 0.03), W(x0 + 0.20, y - 0.03)].map(v => new T.Vector2(v.x, v.y)))), new T.MeshBasicMaterial({color:DK, depthTest:false, side:T.DoubleSide})), 21);
    const o = tag(); o.position.copy(W(x0 + 0.13, y)); LG.push({ obj:o, text:'앞쪽', color:'#3a4550', anchor:[0, 0, 0], dx:-22, dy:-18 }); }
  const DEG = 5*Math.PI/180;
  function pose(u){ AW.forEach((K, k) => K.set(0, 0, 0, 0, 0, SG[k]*Math.sin(2*Math.PI*(u + PH[k]))*DEG, CBW[k]));
    AW.forEach((K, k) => { const r = toeIn(K, yc0), m = ms[k], ang = setMark(m, r.c, [1, 0], r.h, 0.40, 0.40), up = r.c[1] > yc0;
      m.t.position.copy(W(r.c[0] - 0.05, r.c[1] + (up ? 0.17 : -0.17))); lgT[k].dy = up ? -6 : 8; lgT[k].dx = -30; const a = Math.abs(r.deg); paint(m, lgT[k], a < 0.3 ? CZ : r.deg > 0 ? CNEG : CPOS); if(lgT[k].el) lgT[k].el.textContent = a < 0.3 ? '토 0°' : (r.deg > 0 ? '토 인 ' : '토 아웃 ') + a.toFixed(1) + '°'; }); }
  pose(0);
  return { root, legends:LG, pose };
}
/* 「바퀴 궤적」 · 「힘의 경로」 그림 (12-14 시안, REF4 실제 모델 · 하드포인트 그대로, suspKin 으로 풂)
   which 1 = 앞에서: 왼쪽 앞바퀴만 범프 ↔ 리바운드, 두 A암 연장선 → 순간 중심 · 정면 스윙암 길이 · 캠버 변화
   which 2 = 앞에서: 같은 움직임, 타이로드 연장선과 순간 중심 · 토 변화 (REF4 vs 안쪽 끝을 30 mm 올린 경우)
   which 3 = 앞에서: 차체 롤, 접지 중심 → 순간 중심 선 두 개가 만나는 롤 센터 · 무게중심 · 롤 모멘트 팔
   which 4 = 옆에서: 제동 피치, 앞 · 뒤 암 피벗 축(수평 · 평행 → 순간 중심 무한대 → 안티 0 %) + 축을 기울인 예 */
function GEO_BUILD(kit, which){
  const { T, scene } = kit, root = new T.Group(); scene.add(root);
  const V = (...a) => new T.Vector3(...a), R0 = SUSP_W.R0, xF = SUSP_W.F[0], xR = SUSP_W.R[0], SIDE = which === 4 || which === 8;
  const W = (x, y) => V(-x, y, 0), D2 = w => [-w.x, w.y];
  const CH = CHASSIS_BUILD(kit, 3, { bare:true, armsOnly:which === 9, pivotX:SIDE ? (xF + xR)/2 : 0 }), C4 = CH.corners; scene.remove(CH.root);
  const hold = new T.Group(); hold.matrixAutoUpdate = false; hold.add(CH.root); root.add(hold);
  const B = SIDE ? [[-1, 0, 0], [0, 1, 0], [0, 0, 1]] : [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], A3 = SIDE ? V((xF + xR)/2, 0, 0) : V(xF, 0, 0);
  hold.matrix.makeBasis(...B.map(v => V(...v))).multiply(new T.Matrix4().makeTranslation(-A3.x, -A3.y, -A3.z));
  CH.body(0, 0, 0); root.updateMatrixWorld(true);
  /* 앞에서 볼 때: 뒷바퀴 · 메인 롤후프 뒤 부재를 지움 (「바퀴 각도」 그림 1 과 같은 방법) */
  if(!SIDE){ const XC = 0.645; C4.RL.G.visible = C4.RR.G.visible = false;
    const iv = new T.Matrix4().copy(CH.root.matrixWorld).invert(), keep = new Set([C4.FL.G, C4.FR.G, C4.RL.G, C4.RR.G]), done = new Map(), P = V();
    const under = o => { for(let q = o; q; q = q.parent) if(keep.has(q)) return true; return false; };
    const objs = []; CH.root.traverse(o => { if((o.isMesh || o.isLineSegments) && !under(o)) objs.push(o); });
    objs.forEach(o => { const g = o.geometry, M4 = iv.clone().multiply(o.matrixWorld), key = g.uuid + (o.isLineSegments ? 'L' : 'M');
      if(done.has(key)){ o.geometry = done.get(key); return; }
      const pos = g.attributes.position, idx = g.index, n = o.isLineSegments ? 2 : 3, cnt = idx ? idx.count : pos.count, out = [], nrm = [], NA = g.attributes.normal;
      for(let f = 0; f < cnt; f += n){ let sx = 0; const ids = []; for(let k = 0; k < n; k++){ const i = idx ? idx.getX(f + k) : f + k; ids.push(i); P.fromBufferAttribute(pos, i).applyMatrix4(M4); sx += P.x; }
        if(sx/n < XC) continue; ids.forEach(i => { out.push(pos.getX(i), pos.getY(i), pos.getZ(i)); if(NA) nrm.push(NA.getX(i), NA.getY(i), NA.getZ(i)); }); }
      const ng = new T.BufferGeometry(); ng.setAttribute('position', new T.Float32BufferAttribute(out, 3)); if(NA) ng.setAttribute('normal', new T.Float32BufferAttribute(nrm, 3));
      if(o.material && o.material.isLineDashedMaterial){ o.geometry = ng; o.computeLineDistances(); } else o.geometry = ng; done.set(key, ng); }); }
  /* 12-14 지윤: 주인공 = 색을 칠한 코너의 A암(+ 타이로드). 푸시로드 · 벨크랭크 · 쇽은 뺌, 프레임 · 다른 코너 · 그 밖의 부품은 옅은 회색 외곽선만 (표시선이 묻히지 않게) */
  const HU = kit.M.hero, HT = kit.toon(0x4a7fe0), PU = 0x8a5cd6;   /* A암 = 보라, 타이로드 = 파랑 (각 연장선과 같은 색) */
  const emph = (Ks, tieHero) => { Object.values(C4).forEach(c => [c.push, c.bc, c.shU, c.shL, c.coil].forEach(g => { g.visible = false; }));
    const FM = new T.MeshBasicMaterial({color:0xffffff, polygonOffset:true, polygonOffsetFactor:1, polygonOffsetUnits:1}), FLn = new T.LineBasicMaterial({color:0xc4cad3});
    const OM = kit.outlineMat.clone(); OM.uniforms.uColor.value = new T.Color(0xb9c0ca); OM.uniforms.uPx = kit.outlineMat.uniforms.uPx; OM.uniforms.uOrtho = kit.outlineMat.uniforms.uOrtho;   /* 외곽선 = 옅은 회색 (굵기는 원래 것과 같이 움직임) */
    const keep = new Set(Ks.map(K => K.G)), fade = o => { if(keep.has(o)) return; if(o.isMesh) o.material = o.material === kit.outlineMat ? OM : FM; else if(o.isLine || o.isLineSegments) o.material = FLn; o.children.forEach(fade); };
    fade(CH.root); const paintG = (g, m) => g.traverse(o => { if(o.isMesh){ o.material = m; o.renderOrder = 5; } });
    Ks.forEach(K => { paintG(K.arm.U, HU); paintG(K.arm.L, HU); if(tieHero) paintG(K.tie, HT); else { keep.delete(K.G); fade(K.tie); } }); };
  /* 표시선 도우미 (늘 위) */
  const top = (o, ro) => { o.renderOrder = ro || 20; root.add(o); return o; };
  const lm = (c, d) => d ? new T.LineDashedMaterial({color:c, dashSize:0.02, gapSize:0.013, depthTest:false}) : new T.LineBasicMaterial({color:c, depthTest:false});
  const mkL = (c, d, ro) => top(new T.Line(new T.BufferGeometry(), lm(c, d)), ro);
  const setP = (l, pts) => { l.geometry.dispose(); l.geometry = new T.BufferGeometry().setFromPoints(pts.map(([x, y]) => W(x, y))); if(l.material.isLineDashedMaterial) l.computeLineDistances(); };
  const L = (pts, c, d, ro) => { const l = mkL(c, d, ro); setP(l, pts); return l; };
  const mkDot = (c, r) => top(new T.Mesh(new T.CircleGeometry(r || 0.012, 24), new T.MeshBasicMaterial({color:c, depthTest:false})), 22);
  const at = (o, p) => { o.position.copy(W(p[0], p[1])); };
  const tag = () => { const o = new T.Object3D(); root.add(o); return o; };
  const AC = 0xe07b00, REF = 0x7c8696, DK = 0x3a4550, BLU = 0x2f6fd0, RED = 0xc0392b, GR = 0x8d96a3;
  const LG = [], lab = (text, color, dx, dy, end) => { const l = { obj:tag(), text, color, anchor:[0, 0, 0], dx:dx || 0, dy:dy || 0, end:!!end }; LG.push(l); return l; };
  const setT = (l, s) => { l.text = s; if(l.el) l.el.textContent = s; };
  /* 코너 좌표(왼쪽 기준) → 화면 2D */
  const toS = (K, a) => D2(V(...a).applyMatrix4(K.G.matrixWorld));
  const toSv = (K, v) => D2(v.clone().applyMatrix4(K.G.matrixWorld));
  const carS = v => D2(v.clone().applyMatrix4(CH.root.matrixWorld));
  const mid = (a, b) => a.map((v, k) => (v + b[k])/2);
  const cross2 = (p1, p2, p3, p4) => { const d = (p1[0] - p2[0])*(p3[1] - p4[1]) - (p1[1] - p2[1])*(p3[0] - p4[0]); if(Math.abs(d) < 1e-12) return null;
    const a = p1[0]*p2[1] - p1[1]*p2[0], b = p3[0]*p4[1] - p3[1]*p4[0]; return [(a*(p3[0] - p4[0]) - (p1[0] - p2[0])*b)/d, (a*(p3[1] - p4[1]) - (p1[1] - p2[1])*b)/d]; };
  const ext = (p, q, s) => [p[0] + (q[0] - p[0])*s, p[1] + (q[1] - p[1])*s];
  /* 지금 자세의 두 볼조인트 · 타이로드 바깥 끝 (코너 좌표): A암 · 타이로드 행렬이 처음 점을 옮김 */
  const H = SUSP_HP.F, r0 = suspKin(T, H).solve(0, 0);
  const now = K => ({ UBJ:V(...H.UBJ).applyMatrix4(K.arm.U.matrix), LBJ:V(...H.LBJ).applyMatrix4(K.arm.L.matrix) });
  const icOf = K => { const n = now(K), u1 = toS(K, mid(H.UIf, H.UIr)), u2 = toSv(K, n.UBJ), l1 = toS(K, mid(H.LIf, H.LIr)), l2 = toSv(K, n.LBJ); return { u1, u2, l1, l2, ic:cross2(u1, u2, l1, l2) }; };
  const AMP = 0.025, PER = 6;
  /* 바퀴 상하 dy(차체 대비) → 너클 회전각 · 토 (앞 코너 기구학 직접) */
  const K0 = suspKin(T, H), WC = V(...SUSP_W.F);
  const thOf = dy => { let th = 0; for(let i = 0; i < 30; i++){ const f = t => WC.clone().applyMatrix4(K0.solve(t, 0).M).y - WC.y - dy, h = 1e-5, d = (f(th + h) - f(th - h))/(2*h), s = f(th)/d; th -= s; if(Math.abs(s) < 1e-10) break; } return th; };
  const toeOf = th => { const a = V(0, 0, 1).transformDirection(K0.solve(th, 0).M); return Math.atan2(a.x, a.z)*180/Math.PI; }, TOE0 = toeOf(0);
  /* 캠버 표시 (「바퀴 각도」 카드와 같은 모양): 접지점에서 세로 기준선(점선) ~ 바퀴 가운데 면, 호 + 부채꼴, 네거티브 = 파랑 */
  const camMarkOf = (K, sg, r) => { const cRef = mkL(REF, true), cLn = mkL(BLU), cArc = mkL(BLU), cFan = top(new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({color:BLU, transparent:true, opacity:0.25, depthTest:false, side:T.DoubleSide})), 19), cT = lab('', '#2f6fd0', 6, -4);
    return () => { const c = D2(K.cg.getWorldPosition(V())), wz = V(0, 0, 1).transformDirection(K.cg.matrixWorld); let w = [wz.y, wz.x], n = Math.hypot(...w); w = [w[0]/n, w[1]/n]; if(w[1] < 0) w = [-w[0], -w[1]];
      const p = [c[0] - w[0]*R0, c[1] - w[1]*R0], a0 = Math.PI/2, a1 = Math.atan2(w[1], w[0]), arc = [];
      for(let k = 0; k <= 16; k++){ const e = a0 + (a1 - a0)*k/16; arc.push([p[0] + r*Math.cos(e), p[1] + r*Math.sin(e)]); }
      setP(cRef, [p, [p[0], p[1] + r + 0.06]]); setP(cLn, [p, [p[0] + w[0]*(r + 0.06), p[1] + w[1]*(r + 0.06)]]); setP(cArc, arc);
      const tri = []; for(let k = 0; k < 16; k++) tri.push(p, arc[k], arc[k + 1]); cFan.geometry.dispose(); cFan.geometry = new T.BufferGeometry().setFromPoints(tri.map(([x, y]) => W(x, y)));
      at(cT.obj, [p[0] + w[0]*(r + 0.06), p[1] + w[1]*(r + 0.06)]); const inward = Math.sign(w[0]) !== Math.sign(sg), d = Math.abs(a1 - a0)*180/Math.PI;
      setT(cT, (inward ? '네거티브 캠버 ' : '포지티브 캠버 ') + d.toFixed(1) + '°'); }; };
  /* 12-15 그림 5 · 6: 앞 왼쪽 코너만 (프레임 · 반대쪽 코너는 지움) + 바퀴 상하에 따른 캠버 · 토 곡선 (세로 = 바퀴 상하, 범프가 위) */
  if(which === 5 || which === 6){
    const K = C4.FL, CAM = which === 5; CH.body(0, 0, 0); const r0c = K.set(0, 0, 0, 0, 0), g0 = -r0c.cam; root.updateMatrixWorld(true);
    const xs0 = carS(r0c.p)[0], sg = Math.sign(xs0), N = 50, cur = [];
    for(let i = 0; i <= N; i++){ const h = -AMP + 2*AMP*i/N; const v = CAM ? (-K.set(0, 0, 0, h, 0).cam - g0)*180/Math.PI : toeOf(thOf(h)) - TOE0; cur.push([h, v]); }
    K.set(0, 0, 0, 0, 0); root.updateMatrixWorld(true);
    emph([K], !CAM); const kG = K.G, under = o => { for(let q = o; q; q = q.parent) if(q === kG) return true; return false; };
    CH.root.traverse(o => { if((o.isMesh || o.isLine || o.isLineSegments) && !under(o)) o.visible = false; });
    /* 차체 쪽 피벗 (프레임을 지웠으므로 고정점 표시) */
    const pv = [mid(H.UIf, H.UIr), mid(H.LIf, H.LIr)].concat(CAM ? [] : [H.TRI]).map(() => mkDot(DK, 0.010)), pvP = [mid(H.UIf, H.UIr), mid(H.LIf, H.LIr)].concat(CAM ? [] : [H.TRI]);
    L([[xs0 - sg*0.42, 0], [xs0 + sg*0.32, 0]], REF);
    /* 그래프 (화면 왼쪽): 가로 = 캠버 · 토 변화, 세로 = 바퀴 상하 */
    const vmax = Math.max(...cur.map(c => Math.abs(c[1]))), SC = CAM ? 1.5 : 0.1, gx = [xs0 - sg*1.22, xs0 - sg*0.57].sort((a, b) => a - b), gy = [0.10, 0.74], xc = (gx[0] + gx[1])/2, yc = (gy[0] + gy[1])/2;
    /* 네거티브 캠버 · 토 인(음수) = 차 안쪽 = 화면에서 바퀴 반대쪽 */
    const X = v => xc + sg*v/SC*(gx[1] - gx[0])/2, Y = h => yc + h/AMP*(gy[1] - gy[0])/2;
    [-1, -0.5, 0.5, 1].forEach(f => L([[xc + f*(gx[1] - gx[0])/2, gy[0]], [xc + f*(gx[1] - gx[0])/2, gy[1]]], 0xe3e7ec));
    [-1, -0.5, 0.5, 1].forEach(f => L([[gx[0], yc + f*(gy[1] - gy[0])/2], [gx[1], yc + f*(gy[1] - gy[0])/2]], 0xe3e7ec));
    L([[xc, gy[0] - 0.02], [xc, gy[1] + 0.02]], DK); L([[gx[0] - 0.02, yc], [gx[1] + 0.02, yc]], DK);
    L(cur.map(([h, v]) => [X(v), Y(h)]), BLU);
    const lb = (t, c, p, dx, dy, end) => { const l = lab(t, c, dx, dy, end); at(l.obj, p); return l; };
    lb('범프 +25 mm', '#3a4550', [xc, gy[1] + 0.02], 0, -12); lb('리바운드 −25 mm', '#3a4550', [xc, gy[0] - 0.02], 0, 12);
    const nL = CAM ? '−' + SC.toFixed(1) + '°' : '토 인 ' + SC.toFixed(1) + '°', pL = CAM ? '+' + SC.toFixed(1) + '°' : '토 아웃 ' + SC.toFixed(1) + '°';
    lb(nL, '#3a4550', [X(-SC), yc], 0, 14); lb(pL, '#3a4550', [X(SC), yc], 0, 14);
    lb(CAM ? '캠버 변화 (°)' : '토 변화 (°)', '#2f6fd0', [gx[0], gy[1] + 0.02], 0, -12);
    if(CAM){ const k0 = (cur[N/2 + 1][1] - cur[N/2 - 1][1])/((cur[N/2 + 1][0] - cur[N/2 - 1][0])*1000); lb('가운데 기울기 ' + Math.abs(k0).toFixed(3) + ' °/mm', '#2f6fd0', [X(cur[N*0.8|0][1]), Y(cur[N*0.8|0][0])], 70, 0); }
    const dot = mkDot(AC, 0.013), rH = lab('', '#3a4550', 0, 0), rV = lab('', '#c86400', 0, 20); [rH, rV].forEach(l => at(l.obj, [xs0 - sg*0.45, 0.88]));
    const cm = CAM ? camMarkOf(K, sg, 0.56) : null, base = hold.matrix.clone(), Tm = new T.Matrix4();
    function pose(u){ const hT = AMP*Math.sin(2*Math.PI*u); CH.body(0, 0, 0); const r = K.set(0, 0, 0, hT, 0);
      hold.matrix.copy(base).multiply(Tm.makeTranslation(0, -r.p.y, 0)); root.updateMatrixWorld(true);
      pv.forEach((d, k) => at(d, toS(K, pvP[k])));
      const v = CAM ? (-r.cam - g0)*180/Math.PI : toeOf(thOf(hT)) - TOE0; at(dot, [X(v), Y(hT)]);
      const mm = hT*1000; setT(rH, '바퀴 ' + (Math.abs(mm) < 0.5 ? '0 mm' : (mm > 0 ? '범프 +' : '리바운드 −') + Math.abs(mm).toFixed(0) + ' mm'));
      setT(rV, CAM ? '캠버 변화 ' + (Math.abs(v) < 0.005 ? '0.00' : (v > 0 ? '+' : '−') + Math.abs(v).toFixed(2)) + '°' : (Math.abs(v) < 0.005 ? '토 변화 0.00°' : (v > 0 ? '토 아웃 ' : '토 인 ') + Math.abs(v).toFixed(2) + '°'));
      if(cm) cm(); }
    pose(0); return { root, legends:LG, pose };
  }
  /* 12-15 「순간 중심」 그림 (which 9): 차를 앞에서 본 전체 (프레임 · 다른 코너는 옅게, 타이로드는 뺌). 차체 · 노면 고정, 앞 왼쪽 바퀴만 ±70 mm 상하 (그림용 과장, 그림 1 의 범프와 같은 값. 노면은 한 줄 그대로).
     두 암 연장선 → 순간 중심, 접지 중심까지 정면 스윙암 길이, 차체에 대한 순간 중심 자취(점선, 고정 곡선) */
  if(which === 9){
    const K = C4.FL, AMP9 = 0.070; CH.body(0, 0, 0); const r0c = K.set(0, 0, 0, 0, 0); root.updateMatrixWorld(true);
    const xs0 = carS(r0c.p)[0], sg = Math.sign(xs0);
    emph([K], false);
    const pvP = [mid(H.UIf, H.UIr), mid(H.LIf, H.LIr)], pv = pvP.map(() => mkDot(DK, 0.010));
    { const gl = L([[xs0 - sg*2.02, 0], [xs0 + sg*0.20, 0]], REF, false, 1); gl.material.depthTest = true; }   /* 노면은 타이어 뒤 (리바운드 때 타이어를 가로지르지 않게) */
    const lU = mkL(PU, true), lL = mkL(PU, true), icD = mkDot(AC, 0.015), icT = lab('순간 중심', '#c86400', 0, -18);
    const uT = lab('어퍼 암 연장선', '#8a5cd6', 0, -8, true), lT = lab('로워 암 연장선', '#8a5cd6', 0, 14);
    const dim = mkL(AC), dimA = mkL(AC), dimB = mkL(AC), dT = lab('', '#c86400', 0, 14), cpD = mkDot(DK, 0.010);
    const rH = lab('', '#3a4550', 0, 0, true); at(rH.obj, [xs0 + sg*0.25, 0.69]);   /* 움직이는 바퀴 바로 위 */
    const trail = []; for(let i = 0; i <= 40; i++){ K.set(0, 0, 0, -AMP9 + 2*AMP9*i/40, 0); root.updateMatrixWorld(true); trail.push(icOf(K).ic); }
    L(trail, AC, true); { const t = lab('순간 중심 자취', '#c86400', -6, 14, true); at(t.obj, trail[17]); }
    pv.forEach((d, k) => at(d, toS(K, pvP[k])));
    function pose(u){ const hT = AMP9*Math.sin(2*Math.PI*u), r = K.set(0, 0, 0, hT, 0); root.updateMatrixWorld(true);
      const g = icOf(K), ic = g.ic, cp = carS(r.p); setP(lU, [g.u2, ic]); setP(lL, [g.l2, ic]); at(icD, ic); at(icT.obj, ic);
      at(uT.obj, ext(g.u2, ic, 0.55)); at(lT.obj, ext(g.l2, ic, 0.55)); at(cpD, cp);
      const yd = -0.13; setP(dim, [[cp[0], yd], [ic[0], yd]]); setP(dimA, [[cp[0], yd - 0.015], [cp[0], cp[1]]]); setP(dimB, [[ic[0], yd - 0.015], [ic[0], ic[1]]]);
      at(dT.obj, [(cp[0] + ic[0])/2, yd]); setT(dT, '정면 스윙암 길이 l = ' + Math.abs(cp[0] - ic[0]).toFixed(2) + ' m');
      const mm = hT*1000; setT(rH, '바퀴 ' + (Math.abs(mm) < 0.5 ? '0 mm' : (mm > 0 ? '범프 +' : '리바운드 −') + Math.abs(mm).toFixed(0) + ' mm')); }
    pose(0); return { root, legends:LG, pose };
  }
  if(which === 1 || which === 2){
    /* 12-14 A안: 한쪽 요철이 아니라 표준 두 경우로 봄 — 그림 1 = 차체 롤(캠버 보상), 그림 2 = 헤이브(두 바퀴 같이 범프, 범프 스티어). 기하 값은 한 코너의 차체 대비 움직임으로 정해짐 */
    const K = C4.FL, ref = [C4.FL, C4.FR].map(c => c.set(0, 0, 0, 0, 0)), xs = ref.map(q => carS(q.p)[0]), sg = Math.sign(xs[0] - xs[1]);
    /* 12-14 지윤: 주인공 = 앞 왼쪽 A암(그림 1 · 2) · 타이로드(그림 2). 푸시로드 · 벨크랭크 · 쇽은 뺌, 프레임 · 반대쪽 코너는 옅은 선만 (표시선이 묻히지 않게) */
    emph([K], which === 2);
    L([[xs[0] + sg*0.45, 0], [xs[1] - sg*0.45, 0]], REF);
    const lU = mkL(PU, true), lL = mkL(PU, true), icD = mkDot(AC, 0.014), icT = lab('순간 중심', '#c86400', 0, -16);
    const RX = [xs[0] - sg*0.3, 1.13];   /* 숫자는 색을 칠한 앞 왼쪽 코너 것 */
    const sgn = d => (Math.abs(d) < 0.005 ? '0.00' : (d > 0 ? '+' : '−') + Math.abs(d).toFixed(2));
    if(which === 1){
      const RA = 3*Math.PI/180, c0 = -ref[0].cam;   /* 캠버 = −cam (+ = 위가 바깥, 범프에서 네거티브로 감을 앞 그림에서 확인) */
      const dim = mkL(AC), dimA = mkL(AC), dimB = mkL(AC), dT = lab('', '#c86400', 0, 14);
      const r1 = lab('', '#3a4550', 0, 0), r2 = lab('', '#8a5cd6', 0, 20), r4 = lab('', '#c86400', 0, 40); [r1, r2, r4].forEach(l => at(l.obj, RX));
      const camMark = camMarkOf(K, sg, 0.74);
      function pose(u){ const ro = RA*Math.sin(2*Math.PI*u), rs = CH.body(0, ro, 0); root.updateMatrixWorld(true);
        const g = icOf(K), cp = carS(rs[0].p), ic = g.ic;
        setP(lU, [g.u2, ext(g.u2, ic, 1.06)]); setP(lL, [g.l2, ext(g.l2, ic, 1.06)]); at(icD, ic); at(icT.obj, ic);
        const yd = -0.05; setP(dim, [[cp[0], yd], [ic[0], yd]]); setP(dimA, [[cp[0], yd - 0.015], [cp[0], yd + 0.015]]); setP(dimB, [[ic[0], yd - 0.015], [ic[0], ic[1]]]);
        at(dT.obj, [(cp[0] + ic[0])/2, yd]); setT(dT, '정면 스윙암 길이 l = ' + Math.abs(cp[0] - ic[0]).toFixed(2) + ' m');
        const phi = Math.abs(ro)*180/Math.PI, outer = rs[0].travel > rs[1].travel, dg = (-rs[0].cam - c0)*180/Math.PI, dGain = dg - (outer ? 1 : -1)*phi;
        setT(r1, phi < 0.05 ? '차체 롤 0°' : '차체 롤 ' + phi.toFixed(1) + '° · ' + (outer ? '바깥' : '안쪽') + ' 바퀴');
        setT(r2, 'A암이 만든 캠버 변화 ' + sgn(dGain) + '°'); setT(r4, phi < 0.05 ? '롤로 잃는 캠버를 되찾음' : '롤로 잃은 캠버의 ' + Math.round(100*Math.abs(dGain)/phi) + ' % 회복'); camMark(); }
      pose(0); return { root, legends:LG, pose };
    }
    /* which 2: 헤이브 — 두 바퀴 같이 범프 ↔ 리바운드, 차체가 내려오고 땅은 고정. 타이로드 연장선 (파랑). 12-14 지윤: 가상 타이로드(빨간 점선) 뺌 */
    const base = hold.matrix.clone(), Tm = new T.Matrix4();
    const lT = mkL(BLU, true), triD = mkDot(BLU, 0.009);
    const bT = lab('', '#3a4550', 0, 0), rdR = lab('', '#2f6fd0', 0, 20), tT = lab('타이로드 연장선', '#2f6fd0', -70, -14); [bT, rdR].forEach(l => at(l.obj, RX));
    function pose(u){ const hT = AMP*Math.sin(2*Math.PI*u); CH.body(0, 0, 0); const r = K.set(0, 0, 0, hT, 0); C4.FR.set(0, 0, 0, hT, 0);
      hold.matrix.copy(base).multiply(Tm.makeTranslation(0, -r.p.y, 0)); root.updateMatrixWorld(true);   /* 바퀴가 땅에 붙게 차체를 내림 */
      const g = icOf(K), ic = g.ic; setP(lU, [g.u2, ext(g.u2, ic, 1.06)]); setP(lL, [g.l2, ext(g.l2, ic, 1.06)]); at(icD, ic); at(icT.obj, ic);
      const th = thOf(hT), tri = toS(K, H.TRI), tro = toSv(K, K0.solve(th, 0).TRO);
      const span = (ic[0] - tro[0])/(tri[0] - tro[0]) + 0.08;
      setP(lT, [tri, ext(tro, tri, span)]);   /* 연장선은 타이로드 안쪽 끝부터 (부품은 파란 실물로 보임) */ at(triD, tri); at(tT.obj, tri);
      const dR = toeOf(th) - TOE0, f = d => (Math.abs(d) < 0.005 ? '0.00' : (d > 0 ? '토 아웃 ' : '토 인 ') + Math.abs(d).toFixed(2)) + '°';
      const bump = hT*1000; setT(bT, '같이 ' + (Math.abs(bump) < 0.5 ? '0 mm' : (bump > 0 ? '범프 +' : '리바운드 −') + Math.abs(bump).toFixed(0) + ' mm'));
      setT(rdR, f(dR)); }
    pose(0); return { root, legends:LG, pose };
  }
  if(which === 3 || which === 7){   /* 3 = 차체 롤 ±3° (그림용), 7 = 12-15 두 바퀴 같이 ±25 mm (차체가 내려감, 땅 고정) */
    const ws = [C4.FL, C4.FR], RA = 3*Math.PI/180, HV = which === 7, base = hold.matrix.clone(), Tm = new T.Matrix4();
    const r0s = CH.body(0, 0, 0); root.updateMatrixWorld(true);
    const xs = r0s.slice(0, 2).map(q => carS(q.p)[0]); L([[Math.min(...xs) - 0.4, 0], [Math.max(...xs) + 0.4, 0]], REF);
    emph(ws, false); const lc = ws.map(() => mkL(AC, true)), la = ws.map(() => [mkL(PU, true), mkL(PU, true)]), icD = ws.map(() => mkDot(PU, 0.009));
    const rcD = mkDot(AC, 0.016), rcT = lab('롤 센터', '#c86400', 16, 16), cgT = lab('무게중심', '#3a4550', -16, -16, true), armT = lab('롤 모멘트 팔', '#3a4550', 8, 0), rT = lab('', '#3a4550', 0, 0);
    const cgL = mkL(DK), cgQ = [0, 1].map(() => top(new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({color:0x111111, depthTest:false, side:T.DoubleSide})), 23)), cgW = top(new T.Mesh(new T.CircleGeometry(0.026, 32), new T.MeshBasicMaterial({color:0xffffff, depthTest:false})), 22);
    const dimL = mkL(DK), cgPt = V(xF, LOADTR.H, 0);
    const rT2 = lab('', '#c86400', 0, 20); let rc0 = null;
    function pose(u){ const ro = HV ? 0 : RA*Math.sin(2*Math.PI*u), hT = HV ? AMP*Math.sin(2*Math.PI*u) : 0; let rs = CH.body(0, ro, 0);
      if(HV){ rs = ws.map(K => K.set(0, 0, 0, hT, 0)); hold.matrix.copy(base).multiply(Tm.makeTranslation(0, -rs[0].p.y, 0)); }
      root.updateMatrixWorld(true);
      const cps = rs.slice(0, 2).map(q => carS(q.p)), ics = ws.map(K => icOf(K));
      ws.forEach((K, k) => { const g = ics[k]; setP(la[k][0], [g.u2, g.ic]); setP(la[k][1], [g.l2, g.ic]); at(icD[k], g.ic); setP(lc[k], [cps[k], ext(cps[k], g.ic, 1.0)]); });
      const rc = cross2(cps[0], ics[0].ic, cps[1], ics[1].ic); at(rcD, rc); at(rcT.obj, rc); setT(rcT, '롤 센터 ' + (rc[1]*1000).toFixed(0) + ' mm');
      const cg = D2(cgPt.clone().applyMatrix4(CH.bodyM(0, ro)).applyMatrix4(CH.root.matrixWorld)), rr = 0.026;
      at(cgW, cg); cgW.position.z = 0; const ring = []; for(let k = 0; k <= 40; k++){ const a = 2*Math.PI*k/40; ring.push([cg[0] + rr*Math.cos(a), cg[1] + rr*Math.sin(a)]); } setP(cgL, ring);
      [[Math.PI/2, Math.PI], [1.5*Math.PI, 2*Math.PI]].forEach(([a0, a1], k) => { const tri = []; for(let j = 0; j < 12; j++){ const b0 = a0 + (a1 - a0)*j/12, b1 = a0 + (a1 - a0)*(j + 1)/12; tri.push(W(...cg), W(cg[0] + rr*Math.cos(b0), cg[1] + rr*Math.sin(b0)), W(cg[0] + rr*Math.cos(b1), cg[1] + rr*Math.sin(b1))); } cgQ[k].geometry.dispose(); cgQ[k].geometry = new T.BufferGeometry().setFromPoints(tri); });
      at(cgT.obj, [cg[0] + 0.02, cg[1]]); const xd = cg[0] + 0.07; setP(dimL, [[xd, rc[1]], [xd, cg[1]]]); at(armT.obj, [xd, (rc[1] + cg[1])/2]);
      at(rT.obj, [-0.86, 0.80]); at(rT2.obj, [-0.86, 0.80]);
      if(!HV){ setT(rT, '차체 롤 ' + Math.abs(ro*180/Math.PI).toFixed(1) + '° (그림용)'); return; }
      if(rc0 === null) rc0 = rc[1]; const mm = hT*1000, d = (rc[1] - rc0)*1000;
      setT(rT, '같이 ' + (Math.abs(mm) < 0.5 ? '0 mm' : (mm > 0 ? '범프 +' : '리바운드 −') + Math.abs(mm).toFixed(0) + ' mm'));
      setT(rT2, Math.abs(d) < 0.5 ? '롤 센터 이동 0 mm' : '롤 센터 ' + (d > 0 ? '올라감 ' : '내려감 ') + Math.abs(d).toFixed(0) + ' mm'); }
    pose(0); return { root, legends:LG, pose };
  }
  /* which 4: 옆에서, 제동 피치 (앞이 내려감) · which 8: 12-15 가속 피치 (뒤가 내려감). 12-15 지윤: 가상 예(축을 기울인 회색 점선) 뺌
     기준점(앞 = 접지 중심, 아웃보드 브레이크 / 뒤 = 바퀴 중심, 차체에 고정된 구동계)에서 측면 순간 중심 방향(= 평행한 축 방향)으로 그은 선 → 기울기 0 → 안티 0 % */
  const ACC = which === 8, PA = 2*Math.PI/180, ws = [C4.FL, C4.RL], HS = [SUSP_HP.F, SUSP_HP_R];
  CH.body(0, 0, 0); root.updateMatrixWorld(true);
  const SX = x => x - A3.x, xf = SX(xF), xr = SX(xR); L([[xr - 0.55, 0], [xf + 0.75, 0]], REF);
  const ax = ws.map(() => [mkL(BLU), mkL(BLU)]), axT = lab('', '#2f6fd0', 0, -14), axT2 = lab('', '#c86400', 0, 6), pT = lab('', '#3a4550', 0, 0);
  /* 안티 선 (정지 자세에서 한 번): 주인공 코너 = 제동은 앞, 가속은 뒤 */
  { const k = ACC ? 1 : 0, K = ws[k], h = HS[k], Mx = K.G.matrixWorld, p = D2(V(...h.UIr).applyMatrix4(Mx)), q = D2(V(...h.UIf).applyMatrix4(Mx)), d = [q[0] - p[0], q[1] - p[1]], n = Math.hypot(...d);
    const wc = D2(K.cg.getWorldPosition(V())), rp = ACC ? wc : [wc[0], 0], dir = [d[0]/n, d[1]/n], s = (ACC ? 1 : -1)*Math.sign(dir[0])*0.62;   /* 차 가운데 쪽으로 */
    const q2 = [rp[0] + dir[0]*s, rp[1] + dir[1]*s], nn = [-dir[1]*0.010, dir[0]*0.010];   /* 땅선과 겹쳐도 보이게 굵은 띠 */
    top(new T.Mesh(new T.BufferGeometry().setFromPoints([[rp[0] + nn[0], rp[1] + nn[1]], [q2[0] + nn[0], q2[1] + nn[1]], [q2[0] - nn[0], q2[1] - nn[1]], [rp[0] + nn[0], rp[1] + nn[1]], [q2[0] - nn[0], q2[1] - nn[1]], [rp[0] - nn[0], rp[1] - nn[1]]].map(([x, y]) => W(x, y))), new T.MeshBasicMaterial({color:AC, depthTest:false, side:T.DoubleSide})), 21);
    const dt = mkDot(AC, 0.016); at(dt, rp);
    const t = lab(ACC ? '기준점: 바퀴 중심' : '기준점: 접지 중심', '#c86400', 0, 0); at(t.obj, [rp[0], -0.10]); }
  function pose(u){ const s = 0.5 - 0.5*Math.cos(2*Math.PI*u), pc = (ACC ? 1 : -1)*PA*s; CH.body(pc, 0, 0); root.updateMatrixWorld(true);
    ws.forEach((K, k) => { const h = HS[k], Mx = K.G.matrixWorld;
      const line = (a, b, l) => { const p = D2(V(...a).applyMatrix4(Mx)), q = D2(V(...b).applyMatrix4(Mx)), d = [q[0] - p[0], q[1] - p[1]], n = Math.hypot(...d); setP(l, [[p[0] - d[0]/n*0.35, p[1] - d[1]/n*0.35], [q[0] + d[0]/n*0.35, q[1] + d[1]/n*0.35]]); };
      line(h.UIr, h.UIf, ax[k][0]); line(h.LIr, h.LIf, ax[k][1]); });
    [axT, axT2].forEach(l => { at(l.obj, [xf + 0.70, -0.20]); l.end = true; l.dy = l === axT ? 10 : 30; });
    setT(axT, '그림의 차: ' + (ACC ? '뒤' : '앞') + ' 암 피벗 축이 평행 → 측면 순간 중심 없음');
    setT(axT2, '기준점에서 축 방향으로 그은 선이 수평 → 안티 ' + (ACC ? '스쿼트' : '다이브') + ' 0 %');
    at(pT.obj, [xr - 0.50, 1.30]); setT(pT, s < 0.05 ? '정지' : (ACC ? '가속: 뒤가 내려감 ' : '제동: 앞이 내려감 ') + (s*2).toFixed(1) + '° (그림용)'); }
  pose(0); return { root, legends:LG, pose };
}
/* 12-15 「A암」 그림: REF4 앞 왼쪽 코너 3D — 차체 · 어퍼 · 로워 암 · 너클 · 허브 · 디스크 · 캘리퍼 · 휠 · 타이어만. 접지점에 횡력(앞 절반) · 제동력(뒤 절반)이 작용할 때 네 다리의 축력.
   축력 = 너클의 힘 · 모멘트 평형 6식 (미지수 = 어퍼 다리 2 · 로워 다리 2 · 타이로드 · 푸시로드, 모두 두 힘 부재. 푸시로드 힘은 어퍼 볼조인트에 작용하는 것으로 둠). 외력은 횡력 · 제동력만 (정적 수직 하중 제외), 화살표 길이 ∝ 축력 크기 */
function ARM_FORCE(T){ const H = SUSP_HP.F, V = a => new T.Vector3(...a), cam = V(SUSP_CAM).normalize(), dn = V([0, -1, 0]), c = V(SUSP_W.F), d = dn.clone().addScaledVector(cam, -dn.dot(cam)).normalize(), cp = c.clone().addScaledVector(d, SUSP_W.R0);
  const PA = V([1.5997, 0.3606, 0.4638]), PB = V([1.5997, 0.5680, 0.3141]), U = V(H.UBJ), Lo = V(H.LBJ), R = V(H.TRO);
  const LK = [[U, V(H.UIf).sub(U)], [U, V(H.UIr).sub(U)], [Lo, V(H.LIf).sub(Lo)], [Lo, V(H.LIr).sub(Lo)], [R, V(H.TRI).sub(R)], [U, PB.clone().sub(PA)]].map(([p, e]) => [p, e.normalize()]);
  const solve = F => { const A = [0, 1, 2, 3, 4, 5].map(() => []), m = cp.clone().cross(F); LK.forEach(([p, e], k) => { const q = p.clone().cross(e); [e.x, e.y, e.z, q.x, q.y, q.z].forEach((v, i) => { A[i][k] = v; }); }); [F.x, F.y, F.z, m.x, m.y, m.z].forEach((v, i) => { A[i][6] = -v; });
    for(let i = 0; i < 6; i++){ let b = i; for(let r = i + 1; r < 6; r++) if(Math.abs(A[r][i]) > Math.abs(A[b][i])) b = r; [A[i], A[b]] = [A[b], A[i]];
      for(let r = 0; r < 6; r++) if(r !== i){ const f = A[r][i]/A[i][i]; for(let k = i; k < 7; k++) A[r][k] -= f*A[i][k]; } }
    return A.map((r, i) => r[6]/r[i]); };   /* + = 인장 */
  return { cp, lat:solve(V([0, 0, -1])), brk:solve(V([-1, 0, 0])) }; }
function ARM_BUILD(kit){ const { T, scene, M } = kit, V = (...a) => new T.Vector3(...a), CH = CHASSIS_BUILD(kit, 3, { bare:true, armsOnly:true, flOnly:true }), root = CH.root, K = CH.corners.FL, H = SUSP_HP.F;
  CH.body(0, 0, 0); ['FR', 'RL', 'RR'].forEach(k => { CH.corners[k].G.visible = false; });
  [K.arm.U, K.arm.L].forEach(g => g.traverse(o => { if(o.isMesh && o.material !== kit.outlineMat) o.material = M.hero; }));
  /* 차체 · 휠 · 타이어는 옅게 (A암 · 너클 · 허브가 가려지지 않게) */
  const under = (o, g) => { for(let q = o; q; q = q.parent) if(q === g) return true; return false; }, FLn = new T.LineBasicMaterial({color:0xaab2be, transparent:true, opacity:0.8});
  const thin = (o, c, op) => { if(o.isLineSegments) o.material = FLn; else if(o.isMesh){ if(o.material === kit.outlineMat) o.visible = false; else { o.material = new T.MeshBasicMaterial({color:c, transparent:true, opacity:op, depthWrite:false, side:T.FrontSide}); o.renderOrder = 4; } } };
  root.traverse(o => { if((o.isMesh || o.isLineSegments) && !Object.values(CH.corners).some(c => under(o, c.G))){ const br = o.material === M.dark; thin(o, br ? 0x7f8a9a : 0xc3cbd6, br ? 0.9 : 0.42); } });   /* A암 브래킷은 조금 짙게 (피벗이 차체에 붙은 것이 보이게) */
  K.spin.children.forEach((g, i) => { if(i < 2) g.traverse(o => thin(o, i ? 0x3b4049 : 0xcfd6df, i ? 0.22 : 0.35)); });   /* 0 휠 · 1 타이어 (2 = 허브는 그대로) */
  /* 디스크(허브와 같이 돎) · 캘리퍼(너클에 고정): 제동 토크가 캘리퍼를 거쳐 너클로 들어가는 것이 보이게 */
  K.spin.add(kit.part(whlGeo(T, 'disc'), M.steel, {edges:40}), kit.part(whlGeo(T, 'bobbin'), M.dark, {edges:35}));
  const cal = suspWheel(kit).userData.cal; K.cg.add(cal);
  const Q = ARM_FORCE(T), CT = 0x2f6fd0, CC = 0xc0392b, Y = V(0, 1, 0), LG = [];
  /* 축력에 따른 다리 신축 (그림용 과장): 부호 = 축력의 부호, 크기 = DLM·√(축력 / 그 하중에서 가장 큰 축력). 실제 ΔL 은 축력에 비례하지만 작은 쪽(어퍼 암)도 보이게 제곱근으로 줄여 그림, 축력의 비는 화살표 길이가 나타냄. 차체 쪽 두 피벗은 고정 → 새 길이 둘로 꼭짓점이 정해짐.
     암은 두 피벗을 잇는 선을 고정한 아핀 변환으로 늘이고 줄임(곧은 다리는 곧게 남음). 너클은 강체라 두 볼조인트 사이 거리가 그대로 되게 어퍼 암을 피벗 축 둘레로 조금 돌려 맞춤 */
  const DLM = 0.018, ARM = [['U', 0], ['L', 2]].map(([a, i]) => { const A = V(...H[a + 'If']), B = V(...H[a + 'Ir']), C = V(...H[a + 'BJ']), x = B.clone().sub(A), b = x.length(); x.normalize(); const q = C.clone().sub(A), cx = q.dot(x), y = q.clone().addScaledVector(x, -cx), h = y.length(); y.normalize();
    return { a, i, A, B, C, x, y, b, h, L1:A.distanceTo(C), L2:B.distanceTo(C) }; });
  const KNL = ARM[0].C.distanceTo(ARM[1].C);
  const dL = (N, k) => Math.sign(N[k])*DLM*Math.sqrt(Math.abs(N[k])/Math.max(...N.slice(0, 4).map(Math.abs)));
  const apex = (o, N, w) => { const l1 = o.L1 + w*dL(N, o.i), l2 = o.L2 + w*dL(N, o.i + 1), cx = (l1*l1 - l2*l2 + o.b*o.b)/(2*o.b), h = Math.sqrt(l1*l1 - cx*cx); return o.A.clone().addScaledVector(o.x, cx).addScaledVector(o.y, h); };
  const affine = (o, P) => { const d = P.clone().sub(o.C).divideScalar(o.h), y = o.y, e = [d.x*y.x, d.x*y.y, d.x*y.z, d.y*y.x, d.y*y.y, d.y*y.z, d.z*y.x, d.z*y.y, d.z*y.z], k = -y.dot(o.A);   /* x → x + d·(y·(x − A)) */
    return new T.Matrix4().set(1 + e[0], e[1], e[2], d.x*k, e[3], 1 + e[4], e[5], d.y*k, e[6], e[7], 1 + e[8], d.z*k, 0, 0, 0, 1); };
  const about = (o, t) => new T.Matrix4().makeTranslation(o.A.x, o.A.y, o.A.z).multiply(new T.Matrix4().makeRotationAxis(o.x, t)).multiply(new T.Matrix4().makeTranslation(-o.A.x, -o.A.y, -o.A.z));
  const kn = K.cg.parent, kn0 = kn.matrix.clone(), put = (g, m) => { g.matrix.copy(m); g.matrixWorldNeedsUpdate = true; };
  const strain = (N, w) => { const [U, Lw] = ARM, pU = apex(U, N, w), pL = apex(Lw, N, w); let t = 0; for(let i = 0; i < 20; i++){ const f = q => pU.clone().applyMatrix4(about(U, q)).distanceTo(pL) - KNL, e = 1e-5, s = f(t)/((f(t + e) - f(t - e))/(2*e)); t -= s; if(Math.abs(s) < 1e-9) break; }
    const R = about(U, t), u = pU.clone().applyMatrix4(R); put(K.arm.U, R.multiply(affine(U, pU))); put(K.arm.L, affine(Lw, pL));
    const q = new T.Quaternion().setFromUnitVectors(U.C.clone().sub(Lw.C).normalize(), u.clone().sub(pL).normalize()), M4 = new T.Matrix4().makeTranslation(pL.x, pL.y, pL.z).multiply(new T.Matrix4().makeRotationFromQuaternion(q)).multiply(new T.Matrix4().makeTranslation(-Lw.C.x, -Lw.C.y, -Lw.C.z));
    put(kn, M4.clone().multiply(kn0)); return { U:u, L:pL, M4, t }; };
  /* 바퀴 구름: 횡력 동안 굴러가고, 제동력 동안 느려져 멈춤. 한 주기에 정확히 NR 바퀴 (반복 이음매 없음) */
  const NR = 2, VS = (() => { const n = 800, v = x => x < 0.06 ? x/0.06 : x < 0.60 ? 1 : x < 0.92 ? (0.92 - x)/0.32 : 0, S = [0]; for(let i = 0; i < n; i++) S.push(S[i] + v((i + 0.5)/n)); return u => { const f = Math.min(1, Math.max(0, u))*n, i = Math.min(n - 1, Math.floor(f)); return (S[i] + (S[i + 1] - S[i])*(f - i))/S[n]; }; })();
  const mat = c => new T.MeshBasicMaterial({color:c, depthTest:false, transparent:true});
  const arrow = (c, r) => { const g = new T.Group(), m = mat(c), sh = new T.Mesh(new T.CylinderGeometry(r, r, 1, 14).translate(0, 0.5, 0), m), hd = new T.Mesh(new T.ConeGeometry(r*2.7, r*6, 18).translate(0, -r*3, 0), m); g.add(sh, hd); g.renderOrder = 30; sh.renderOrder = hd.renderOrder = 30; root.add(g);
    return (a, b, c2) => { const d = b.clone().sub(a), n = d.length(); g.visible = n > r*6.5; if(!g.visible) return; g.position.copy(a); g.quaternion.setFromUnitVectors(Y, d.normalize()); sh.scale.y = n - r*5; hd.position.y = n; if(c2 != null) m.color.setHex(c2); }; };
  const lab = (text, color, dx, dy, end) => { const o = new T.Object3D(); root.add(o); const l = { obj:o, text, color, anchor:[0, 0, 0], dx, dy, end:!!end }; LG.push(l); return l; };
  const setL = (l, t, c) => { if(l.el){ l.el.textContent = t; if(c) l.el.style.color = c; } };
  const LEG = [['U', 'UIf', 'UBJ'], ['U', 'UIr', 'UBJ'], ['L', 'LIf', 'LBJ'], ['L', 'LIr', 'LBJ']].map(([a, i, o], k) => { const A = V(...H[i]), B = V(...H[o]), d = B.clone().sub(A), L = d.length(); d.normalize();
    return { A, k:a, a1:arrow(CT, 0.0055), a2:arrow(CT, 0.0055), l:lab('', '#2f6fd0', a === 'U' ? 34 : 20, 0) }; });
  const fA = arrow(0xc86400, 0.010), fT = lab('', '#c86400', 8, 16), SC = 0.070, mx = Math.max(...Q.lat.slice(0, 4).concat(Q.brk.slice(0, 4)).map(Math.abs));
  function pose(u){ const LT = u < 0.5, t = (u % 0.5)*2, e = x => x*x*(3 - 2*x), w = e(Math.min(1, Math.max(0, Math.min(t, 1 - t)/0.30))), N = LT ? Q.lat : Q.brk, S = strain(N, w); K.spin.rotation.z = -2*Math.PI*NR*VS(u);
    LEG.forEach((g, k) => { g.d = S[g.k].clone().sub(g.A); g.c = g.A.clone().addScaledVector(g.d, 0.5); g.d.normalize(); const f = N[k]*w/mx, n = 0.036 + SC*Math.abs(f), gap = 0.012, on = w > 0.05, ten = f > 0, c = ten ? CT : CC, p = s => g.c.clone().addScaledVector(g.d, s);
      const m = on ? n*Math.min(1, w*1.5) : 0; if(ten){ g.a1(p(-gap), p(-gap - m), c); g.a2(p(gap), p(gap + m), c); } else { g.a1(p(-gap - m), p(-gap), c); g.a2(p(gap + m), p(gap), c); }
      g.l.obj.position.copy(g.A); setL(g.l, on ? (ten ? '인장' : '압축') : '', ten ? '#2f6fd0' : '#c0392b'); });
    const c = Q.cp.clone().applyMatrix4(S.M4), n = 0.24*w, y = c.y + 0.012; if(LT) fA(V(c.x, y, c.z + 0.02 + n), V(c.x, y, c.z + 0.02)); else fA(V(c.x + n, y, c.z), V(c.x, y, c.z));   /* 화살 끝 = 접지 중심 */
    fT.obj.position.copy(LT ? V(c.x, y, c.z + 0.27) : V(c.x + 0.20, y, c.z)); setL(fT, w > 0.05 ? (LT ? '횡력' : '제동력') : ''); }
  pose(0.25); return { root, legends:LG, pose, Q, strain, callouts:[{ name:'캘리퍼', obj:K.cg, anchor:[-0.118, 0.02, -0.005], side:'L' }, { name:'디스크', obj:K.cg, anchor:[-0.045, 0.082, -0.006], side:'L' }] }; }
/* 12-15 「더블 위시본과 순간 중심」 그림 1: 형식 넷(강체 차축 · 스윙 액슬 · 맥퍼슨 스트럿 · 더블 위시본)을 앞에서, 같은 차체 롤 ±4°(그림용) 동안 바깥 바퀴 캠버(노면 기준).
   일반 치수 도식(그림의 차 아님): 트레드 1.2 m, 타이어 반지름 0.23 m. 차체는 정해 둔 점 둘레로 롤하고, 바퀴마다 링크 각을 풀어 접지점을 땅에 붙임 */
function SUSPTYPE_BUILD(kit){
  const { T, scene, M, part } = kit, root = new T.Group(); scene.add(root);
  const V = (...a) => new T.Vector3(...a), W = (x, y, z) => V(-x, y, z || 0), Yv = V(0, 1, 0), ZL = 0.30;   /* 링크는 타이어 · 차체 앞(ZL)에 그려 가려지지 않게 */
  const RW = 0.23, BW = 0.19, TR = 0.60, PH = 7*Math.PI/180, HZ = 0.07;   /* 12-15: 차이가 잘 보이게 범프 70 mm · 롤 7° (FS 실제보다 큼, 형식 비교용) */
  const rot = (p, a) => [p[0]*Math.cos(a) - p[1]*Math.sin(a), p[0]*Math.sin(a) + p[1]*Math.cos(a)], add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const ang = v => Math.atan2(v[1], v[0]), len = v => Math.hypot(v[0], v[1]);
  const LG = [], tag = p => { const o = new T.Object3D(); o.position.copy(W(p[0], p[1], ZL)); root.add(o); return o; };
  const lab = (text, color, p, dx, dy, end) => { const l = { obj:tag(p), text, color, anchor:[0, 0, 0], dx:dx || 0, dy:dy || 0, end:!!end }; LG.push(l); return l; };
  const setT = (l, s) => { l.text = s; if(l.el) l.el.textContent = s; };
  const mkL = (c, d) => { const l = new T.Line(new T.BufferGeometry(), d ? new T.LineDashedMaterial({color:c, dashSize:0.02, gapSize:0.013, depthTest:false}) : new T.LineBasicMaterial({color:c, depthTest:false})); l.renderOrder = 20; root.add(l); return l; };
  const setP = (l, pts) => { l.geometry.dispose(); l.geometry = new T.BufferGeometry().setFromPoints(pts.map(([x, y]) => W(x, y, ZL + 0.05))); if(l.material.isLineDashedMaterial) l.computeLineDistances(); };
  /* 부품 */
  const rodG = {}, rod = (r, mat) => { const g = part(rodG[r] || (rodG[r] = new T.CylinderGeometry(r, r, 1, 20)), mat); root.add(g); return g; };
  const setRod = (g, a, b, z) => { const A = W(a[0], a[1], z == null ? ZL : z), B = W(b[0], b[1], z == null ? ZL : z), d = B.clone().sub(A), n = d.length(); g.position.copy(A).add(B).multiplyScalar(0.5); g.quaternion.setFromUnitVectors(Yv, d.normalize()); g.scale.set(1, Math.max(n, 1e-4), 1); };
  const prof = [], CR = 0.045, RI = 0.13; prof.push(new T.Vector2(RI, -BW/2)); for(let k = 0; k <= 8; k++){ const e = -Math.PI/2 + k/8*Math.PI/2; prof.push(new T.Vector2(RW - CR + CR*Math.cos(e), -BW/2 + CR + CR*Math.sin(e))); }
  for(let k = 0; k <= 8; k++){ const e = k/8*Math.PI/2; prof.push(new T.Vector2(RW - CR + CR*Math.cos(e), BW/2 - CR + CR*Math.sin(e))); } prof.push(new T.Vector2(RI, BW/2));
  const tireGeo = new T.LatheGeometry(prof, 72).rotateZ(Math.PI/2);
  const tire = () => { const g = part(tireGeo, M.rubber, {edges:60}); root.add(g); return g; };
  const setWheel = (g, c, up) => { g.position.copy(W(c[0], c[1], 0)); g.rotation.set(0, 0, Math.atan2(up[0], up[1])); };   /* 화면 x 가 세계 −x 라 각의 부호가 바뀜 */
  const boxG = (w, h) => new T.BoxGeometry(w, h, 0.30), body = (w, h) => { const g = part(boxG(w, h), M.alloy); root.add(g); return g; };
  const setBody = (g, c, a) => { g.position.copy(W(c[0], c[1], 0)); g.rotation.set(0, 0, -a); };
  const dotM = new T.MeshBasicMaterial({color:0x3a4550, depthTest:false}), dot = () => { const m = new T.Mesh(new T.CircleGeometry(0.012, 20), dotM); m.renderOrder = 22; root.add(m); return m; };
  const setDot = (m, p) => m.position.copy(W(p[0], p[1], ZL + 0.06));
  /* 한 바퀴의 링크 각 θ 를 풀어 접지점 높이 0 (뉴턴) */
  const solve = (f, x0) => { let x = x0 || 0; for(let i = 0; i < 40; i++){ const h = 1e-6, y = f(x), d = (f(x + h) - f(x - h))/(2*h), s = y/d; x -= s; if(Math.abs(s) < 1e-11) break; } return x; };
  /* 형식별 정의: 차체 고정점은 차체 좌표(정지 자세), wheel(θ, s) → {c 바퀴 중심, up 바퀴 면 위 방향, draw 링크 점} 차체 좌표 */
  const TYPES = [
   { n:'강체 차축', note:'좌우 바퀴가 한 축에 묶임', O:[0, 0.36], box:[0.40, 0.22, 0.47] },
   { n:'스윙 액슬', note:'반축 = 짧은 스윙암', O:[0, 0.15], box:[0.40, 0.34, 0.25],
     wheel:(th, s) => { const P = [s*0.05, RW], c = add(P, rot(sub([s*TR, RW], P), th)); return { c, up:rot([0, 1], th), pts:[P, c] }; } },
   { n:'맥퍼슨 스트럿', note:'스트럿 위 끝을 바퀴 위 차체가 받침', O:[0, 0.15], box:[0.40, 0.66, 0.41], deck:[1.04, 0.10, 0.69],
     wheel:(th, s) => { const LI = [s*0.20, 0.13], B0 = [s*0.57, 0.10], Tt = [s*0.47, 0.68], B = add(LI, rot(sub(B0, LI), th)), a = ang(sub(Tt, B)) - ang(sub(Tt, B0));
       return { c:add(B, rot(sub([s*TR, RW], B0), a)), up:rot([0, 1], a), pts:[LI, B, Tt] }; } },
   { n:'더블 위시본', note:'두 암의 길이 · 각도로 궤적을 정함', O:[0, 0.15], box:[0.40, 0.34, 0.25],
     wheel:(th, s) => { const UI = [s*0.20, 0.313], LI = [s*0.20, 0.13], U0 = [s*0.52, 0.36], B0 = [s*0.56, 0.10], Lu = len(sub(U0, UI)), Lk = len(sub(U0, B0));
       const B = add(LI, rot(sub(B0, LI), th)), d = len(sub(UI, B)), aa = (Lk*Lk - Lu*Lu + d*d)/(2*d), hh = Math.sqrt(Math.max(Lk*Lk - aa*aa, 0)), e = sub(UI, B).map(v => v/d), P0 = add(B, [e[0]*aa, e[1]*aa]);
       const cand = [add(P0, [-e[1]*hh, e[0]*hh]), add(P0, [e[1]*hh, -e[0]*hh])], U = len(sub(cand[0], U0)) < len(sub(cand[1], U0)) ? cand[0] : cand[1], a = ang(sub(U, B)) - ang(sub(U0, B0));
       return { c:add(B, rot(sub([s*TR, RW], B0), a)), up:rot([0, 1], a), pts:[UI, U, LI, B] }; } } ];
  const PAN = [[-0.86, 0.74], [0.86, 0.74], [-0.86, -0.58], [0.86, -0.58]];   /* 칸마다 땅 가운데 */
  const HERO = M.hero, KN = M.steel;
  const P = TYPES.map((ty, i) => { const o = PAN[i], sh = p => add(o, p), Q = { ty, o, sh };
    setP(mkL(0x7c8696), [sh([-0.78, 0]), sh([0.78, 0])]);
    lab(ty.n, '#1d232a', sh([-0.66, 1.15]), 0, 0);
    Q.wh = [tire(), tire()]; Q.bd = body(ty.box[0], ty.box[1]); if(ty.deck) Q.dk = body(ty.deck[0], ty.deck[1]);
    /* 캠버 표시: 양쪽 바퀴 (0 화면 왼쪽 = 롤 안쪽, 1 화면 오른쪽 = 롤 바깥). 숫자는 바퀴마다 한 줄 */
    Q.cm = [0, 1].map(() => { const m = { ref:mkL(0x7c8696, true), ln:mkL(0x2f6fd0), arc:mkL(0x2f6fd0), fan:new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({color:0x2f6fd0, transparent:true, opacity:0.30, depthTest:false, side:T.DoubleSide})) }; m.fan.renderOrder = 19; root.add(m.fan); return m; });
    Q.cT = [1, 0].map(k => lab('', '#2f6fd0', sh([-0.66, 1.15]), 0, k ? 16 : 32)).reverse();   /* [왼쪽, 오른쪽]: 오른쪽(바깥) 글이 윗줄 */
    if(i === 0){ Q.beam = rod(0.028, HERO); Q.spr = [0, 1].map(() => { const g = part(kit.springGeo(0.045, 4, 0.008), KN, {edges:0}); root.add(g); return g; }); }
    if(i === 1) Q.sh2 = [rod(0.018, HERO), rod(0.018, HERO)];
    if(i === 2){ Q.arm = [rod(0.011, HERO), rod(0.011, HERO)]; Q.tube = [rod(0.028, HERO), rod(0.028, HERO)]; Q.prod = [rod(0.010, KN), rod(0.010, KN)]; Q.kn = [rod(0.014, KN), rod(0.014, KN)]; }
    if(i === 3){ Q.arm = [0, 1, 2, 3].map(() => rod(0.011, HERO)); Q.kn = [rod(0.016, KN), rod(0.016, KN)]; Q.stub = [rod(0.014, KN), rod(0.014, KN)]; }
    Q.dots = [0, 1, 2, 3].map(() => dot()); return Q; });
  let th0 = {}; const camG = (r, k) => (k ? 1 : -1)*Math.atan2(r.up[0], r.up[1])*180/Math.PI;   /* 캠버(°): + = 위가 차 바깥 */
  function pose(u){ const HV = u < 0.5, w2 = 0.5 - 0.5*Math.cos(4*Math.PI*(HV ? u : u - 0.5)), phi = HV ? 0 : PH*w2, hz = HV ? HZ*w2 : 0, a = -phi;   /* 앞 반 = 두 바퀴 같이 범프 0 → 70 mm → 0 (차체가 hz 만큼 내려감, 한 방향이라 최대값이 하나), 뒤 반 = 차체 롤 0 → 7° → 0 한 방향 (화면 오른쪽이 내려감 → 오른쪽 = 바깥 바퀴, 캠버 표시는 두 바퀴) */
    P.forEach((Q, i) => { const ty = Q.ty, O = ty.O, Bw = p => Q.sh(add(add(O, rot(sub(p, O), a)), [0, -hz]));   /* 차체 좌표 → 화면 */
      setBody(Q.bd, Bw([0, ty.box[2]]), a); if(Q.dk) setBody(Q.dk, Bw([0, ty.deck[2]]), a);
      const res = [-1, 1].map((s, k) => {
        if(i === 0) return { c:Q.sh([s*TR, RW]), up:[0, 1] };
        const key = i + ':' + s, f = th => { const w = ty.wheel(th, s), c = Bw(w.c), up = rot(w.up, a); return c[1] - RW*up[1] - Q.o[1]; };
        const th = th0[key] = solve(f, th0[key] || 0), w = ty.wheel(th, s); return { c:Bw(w.c), up:rot(w.up, a), pts:w.pts.map(Bw) }; });
      res.forEach((r, k) => setWheel(Q.wh[k], r.c, r.up));
      Q.dots.forEach(d => { d.visible = false; });
      if(i === 0){ setRod(Q.beam, res[0].c, res[1].c); [-1, 1].forEach((s, k) => { const A = Q.sh([s*0.14, RW + 0.03]), Bp = Bw([s*0.14, ty.box[2] - ty.box[1]/2]), g = Q.spr[k], d = sub(Bp, A);
        g.position.copy(W(A[0], A[1], ZL)); g.quaternion.setFromUnitVectors(Yv, W(d[0], d[1], 0).normalize()); g.scale.set(1, len(d), 1); }); }
      if(i === 1) res.forEach((r, k) => { setRod(Q.sh2[k], r.pts[0], r.pts[1]); setDot(Q.dots[k], r.pts[0]); Q.dots[k].visible = true; });
      if(i === 2) res.forEach((r, k) => { const [LI, B, Tt] = r.pts, dv = sub(Tt, B), n = len(dv), e = [dv[0]/n, dv[1]/n], b1 = add(B, [e[0]*0.10, e[1]*0.10]), b2 = add(B, [e[0]*0.36, e[1]*0.36]);
        setRod(Q.arm[k], LI, B); setRod(Q.tube[k], b1, b2); setRod(Q.prod[k], b2, Tt); setRod(Q.kn[k], B, b1);
        setDot(Q.dots[2*k], LI); setDot(Q.dots[2*k + 1], Tt); Q.dots[2*k].visible = Q.dots[2*k + 1].visible = true; });
      if(i === 3) res.forEach((r, k) => { const [UI, U, LI, B] = r.pts; setRod(Q.arm[2*k], UI, U); setRod(Q.arm[2*k + 1], LI, B); setRod(Q.kn[k], B, U); setRod(Q.stub[k], add(B, sub(U, B).map(v => v*0.5)), r.c);
        setDot(Q.dots[2*k], UI); setDot(Q.dots[2*k + 1], LI); Q.dots[2*k].visible = Q.dots[2*k + 1].visible = true; });
      /* 두 바퀴 캠버 (노면 기준): 접지점에서 세로 기준(점선) · 바퀴 면(실선). 네거티브 = 위가 안쪽 = 파랑, 포지티브 = 빨강 */
      Q.last = res; const L2 = 0.70, f = v => (Math.abs(v) < 0.05 ? '0.0' : (v > 0 ? '+' : '−') + Math.abs(v).toFixed(1)) + '°', mx = HV ? Q.mxH : Q.mxR;   /* 최대 = 범프 70 mm 때 · 롤 7° 때 (그 구간 동안 남김) */
      res.forEach((r, k) => { const m = Q.cm[k], g = camG(r, k), cp = [r.c[0] - RW*r.up[0], r.c[1] - RW*r.up[1]], col = g > 0.05 ? 0xc0392b : 0x2f6fd0, a0 = Math.PI/2, a1 = Math.atan2(r.up[1], r.up[0]), arc = [], tri = [];
        for(let n = 0; n <= 16; n++){ const e = a0 + (a1 - a0)*n/16; arc.push([cp[0] + L2*Math.cos(e), cp[1] + L2*Math.sin(e)]); }
        setP(m.ref, [cp, [cp[0], cp[1] + L2]]); setP(m.ln, [cp, arc[16]]); setP(m.arc, arc); [m.ln, m.arc, m.fan].forEach(l => l.material.color.setHex(col));
        for(let n = 0; n < 16; n++) tri.push(cp, arc[n], arc[n + 1]); m.fan.geometry.dispose(); m.fan.geometry = new T.BufferGeometry().setFromPoints(tri.map(([x, y]) => W(x, y, ZL + 0.04)));
        const l = Q.cT[k]; setT(l, HV && !k ? '' : (HV ? '두 바퀴 캠버 ' : k ? '바깥 바퀴 캠버 ' : '안쪽 바퀴 캠버 ') + f(g) + (mx ? ' (최대 ' + f(mx[k]) + ')' : '')); if(l.el) l.el.style.color = g > 0.05 ? '#c0392b' : '#2f6fd0'; }); });
    root.updateMatrixWorld(true); }
  /* 최대값: 범프 +70 mm(u = 0.25) · 롤 7°(u = 0.75) 자세의 두 바퀴 캠버를 미리 구함 */
  pose(0.25); P.forEach(Q => { Q.mxH = Q.last.map(camG); }); pose(0.75); P.forEach(Q => { Q.mxR = Q.last.map(camG); }); th0 = {};
  pose(0); return { root, legends:LG, pose };
}
/* 부품 카드 세팅 그림 (12-14 시안): REF4 앞 왼쪽 코너를 앞에서 확대, 바퀴 범프 ↔ 리바운드 ±25 mm 동안 푸시로드 · 벨크랭크 · 댐퍼가 함께 움직임
   hero = 'push' | 'bc' | 'damp' : 주인공 부품만 강조색. 숫자 = 바퀴 상하 · 댐퍼 변위 · 그 순간의 모션비(댐퍼 변위 / 바퀴 변위, 중앙 차분) */
function SETUP_BUILD(kit, hero){
  const { T, scene } = kit, root = new T.Group(); scene.add(root);
  const V = (...a) => new T.Vector3(...a), xF = SUSP_W.F[0], W = (x, y) => V(-x, y, 0);
  const CH = CHASSIS_BUILD(kit, 3, { bare:true }), C4 = CH.corners; scene.remove(CH.root);
  const hold = new T.Group(); hold.matrixAutoUpdate = false; hold.add(CH.root); root.add(hold);
  hold.matrix.makeBasis(V(0, 0, 1), V(0, 1, 0), V(-1, 0, 0)).multiply(new T.Matrix4().makeTranslation(-xF, 0, 0));
  CH.body(0, 0, 0); C4.RL.G.visible = C4.RR.G.visible = false;
  const K = C4.FL, paint = (g, m) => g.traverse(o => { if(o.isMesh) o.material = m; });
  const HM = kit.M.hero; if(hero === 'push') paint(K.push, HM); else if(hero === 'bc') paint(K.bc, HM);
  const top = (o, ro) => { o.renderOrder = ro || 20; root.add(o); return o; }, tag = () => { const o = new T.Object3D(); root.add(o); return o; };
  const LG = [], lab = (text, color, dx, dy) => { const l = { obj:tag(), text, color, anchor:[0, 0, 0], dx, dy }; LG.push(l); return l; }, setT = (l, s) => { l.text = s; if(l.el) l.el.textContent = s; };
  const gl = top(new T.Line(new T.BufferGeometry(), new T.LineBasicMaterial({color:0x7c8696, depthTest:false})));   /* 땅 = 바퀴 밑 판, 바퀴와 함께 오르내림 */
  const tA = lab('', '#3a4550', 0, 0), tB = lab('', '#c86400', 0, 20), tC = lab('', '#2f6fd0', 0, 40), tD = lab('', '#2f6fd0', 0, 60);
  [tA, tB, tC, tD].forEach(l => l.obj.position.copy(W(0.80, 0.62)));
  const AMP = 0.025, tr = h => K.set(0, 0, 0, h, 0).travel;
  function pose(u){ const h = AMP*Math.sin(2*Math.PI*u), e = 0.001, mr = (tr(h + e) - tr(h - e))/(2*e), d = tr(h); root.updateMatrixWorld(true);
    const cy = new T.Vector3().copy(K.set(0, 0, 0, h, 0).p).applyMatrix4(CH.root.matrixWorld).y; root.updateMatrixWorld(true); gl.geometry.dispose(); gl.geometry = new T.BufferGeometry().setFromPoints([W(0.2, cy), W(0.85, cy)]);
    const b = h*1000; setT(tA, Math.abs(b) < 0.5 ? '바퀴 상하 0 mm' : (b > 0 ? '바퀴 범프 +' : '바퀴 리바운드 ') + Math.abs(b).toFixed(0) + ' mm');
    setT(tB, '댐퍼 ' + (d >= 0 ? '압축 ' : '늘어남 ') + Math.abs(d*1000).toFixed(1) + ' mm'); setT(tC, '모션비 ' + mr.toFixed(2)); setT(tD, '휠 레이트 = 스프링 강성 × ' + (mr*mr).toFixed(2)); }
  pose(0); return { root, legends:LG, pose };
}
/* 「얼라이먼트」 그림 (12-13, REF4 실제 모델): 앞 왼쪽 코너(UPRIGHT_BUILD)를 두 방향에서 본 것을 한 그림에 나란히.
   which 1 = 바퀴 각도: 왼쪽 앞에서(캠버), 오른쪽 위에서(토 인 ↔ 토 아웃, UPRIGHT_BUILD toe 와 같은 움직임)
   which 2 = 조향축: 왼쪽 앞에서(킹핀 경사 · 스크럽 반경), 오른쪽 바깥 옆에서(캐스터 · 트레일). 타이어 · 림은 고스트라 너클 · 볼조인트가 보임
   각 · 거리는 REF4 정적 자세 값 그대로 (캠버 약 3°). 표시선은 늘 위에 그림(depthTest 끔) */
function ALIGN_REAL_BUILD(kit, which){
  const { T, scene } = kit, root = new T.Group(); scene.add(root);
  const V = (...a) => new T.Vector3(...a), H = SUSP_HP.F, [cx, cy, cz] = SUSP_W.F, R0 = SUSP_W.R0;
  let ZD = 0; const W = (x, y, z) => V(-x, y, z === undefined ? ZD : z);   /* 12-14 3D: 셋째 값 = 깊이. 없으면 ZD(킹핀축 지면점 깊이) 면 위 */
  /* 보는 방향 (차 좌표 x 앞 · y 위 · z 왼쪽 바퀴 쪽 → 화면 세계 좌표, 카메라는 -z 에서 +z 로 봄) */
  const BAS = { front:[[0, 0, 1], [0, 1, 0], [-1, 0, 0]], top:[[0, 1, 0], [0, 0, 1], [1, 0, 0]], side:[[-1, 0, 0], [0, 1, 0], [0, 0, -1]] };   /* 12-14: 장면이 z 로 뒤집혀 있어(INK3D real) 카메라 쪽 = 장면 +z. 옆 = 바퀴 안쪽(차 가운데 쪽)에서 봄 → 너클이 휠 · 디스크에 안 가림 */
  /* 코너 하나: 차 좌표 점 A3 가 화면 (x0, y0) 에 오게 놓음. mir = 오른쪽 바퀴(z 거울) */
  const corner = (o, view, A3, x0, y0, mir) => { const c = UPRIGHT_BUILD(kit, o); scene.remove(c.root); const g = new T.Group(); g.matrixAutoUpdate = false; g.add(c.root); root.add(g);
    const [a, b, d] = BAS[view].map(v => V(...v));
    g.matrix.makeTranslation(-x0, y0, 0).multiply(new T.Matrix4().makeBasis(a, b, d)).multiply(new T.Matrix4().makeScale(1, 1, mir ? -1 : 1)).multiply(new T.Matrix4().makeTranslation(-A3[0], -A3[1], -A3[2]));
    g.updateMatrixWorld(true); c.g = g; c.toD = v => { const w = v.clone().applyMatrix4(g.matrix); return [-w.x, w.y, w.z]; }; return c; };
  const hideKP = c => c.root.children.forEach(ch => { if(ch.isLine && ch.material.isLineDashedMaterial && ch.material.color.getHex() === 0x2f6fd0) ch.visible = false; });
  /* 표시선 도우미 (늘 위, ro = 그리는 순서) */
  const top = (o, ro) => { o.renderOrder = ro || 20; root.add(o); return o; };
  const L = (pts, c, d, ro) => { const m = d ? new T.LineDashedMaterial({color:c, dashSize:0.014, gapSize:0.009, depthTest:false}) : new T.LineBasicMaterial({color:c, depthTest:false}); const l = new T.Line(new T.BufferGeometry().setFromPoints(pts.map(q => W(...q))), m); if(d) l.computeLineDistances(); return top(l, ro); };
  const shapeOf = pts => { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(-x, y) : s.moveTo(-x, y)); return s; };
  const fill = (pts, c, op, ro) => { const m = top(new T.Mesh(new T.ShapeGeometry(shapeOf(pts)), new T.MeshBasicMaterial({color:c, transparent:op < 1, opacity:op, depthTest:false, depthWrite:false, side:T.DoubleSide})), ro || 19); m.position.z = ZD; return m; };
  const dot = (p, c, r, ro) => { const m = new T.Mesh(new T.SphereGeometry(r || 0.008, 16, 12), new T.MeshBasicMaterial({color:c, depthTest:false})); m.position.copy(W(...p)); return top(m, ro || 21); };
  const tag = (x, y, z) => { const o = new T.Object3D(); o.position.copy(W(x, y, z)); root.add(o); return o; };
  const mkL = (c, d) => top(new T.Line(new T.BufferGeometry(), d ? new T.LineDashedMaterial({color:c, dashSize:0.014, gapSize:0.009, depthTest:false}) : new T.LineBasicMaterial({color:c, depthTest:false})));
  const setP = (l, pts) => { l.geometry.dispose(); l.geometry = new T.BufferGeometry().setFromPoints(pts.map(q => W(...q))); if(l.material.isLineDashedMaterial) l.computeLineDistances(); };
  const AC = 0xe07b00, BLU = 0x2f6fd0, REF = 0x7c8696, DK = 0x3a4550;
  /* 각 표시: 꼭짓점 o 의 세로 기준선(점선)과 방향 ang(세로에서 잰 각, 화면 오른쪽 +) 사이 부채꼴 + 호 */
  const angMark = (o, ang, r, h) => { L([o, [o[0], o[1] + h]], REF, true);
    const arc = []; for(let k = 0; k <= 24; k++){ const e = ang*k/24; arc.push([o[0] + r*Math.sin(e), o[1] + r*Math.cos(e)]); }
    fill([o].concat(arc), AC, 0.22); L(arc, AC); return arc[24]; };
  /* 바퀴 가운데 면이 땅과 만나는 점(접지 중심) · 그 면 안의 위 방향 · 킹핀축 지면점 (차 좌표, 왼쪽 앞바퀴) */
  const ax = which >= 3 ? V(0, 0, 1) : V(...SUSP_CAM).normalize(),   /* 12-14 지윤: 조향축 그림은 캠버 · 토 0 */ upIn = V(0, 1, 0).addScaledVector(ax, -ax.y).normalize();
  const C3 = V(cx, cy, cz), P3 = C3.clone().addScaledVector(upIn, -cy/upIn.y);
  /* 12-14 지윤: 앞 그림 = 킹핀 경사만(캐스터 0: 어퍼 볼조인트를 앞뒤로 옮김) + 스크럽 반경 +8 mm(두 볼조인트를 안쪽으로), 옆 그림 = 캐스터만(킹핀 경사 0: 위 · 아래 볼조인트를 반씩 옆으로) */
  const UB = V(...H.UBJ), LB0 = V(...H.LBJ), kz = (UB.z - LB0.z)/(UB.y - LB0.y);
  const BJ = which === 3 ? (() => { const dz = (cz - 0.008) - (LB0.z - kz*LB0.y); return { U:[cx - UB.x, 0, dz], L:[cx - LB0.x, 0, dz] }; })()   /* 12-14: 두 볼조인트 앞뒤 = 바퀴 중심 → 캐스터 0 · 트레일 0 */
           : which === 4 ? (() => { const dt = Math.tan(8*Math.PI/180) - (LB0.x - UB.x)/(UB.y - LB0.y);   /* 12-14 지윤: 캐스터 4° → 8° (그림용으로 키움). 바퀴 중심 높이의 축 위치는 그대로 두고 기울임 → 트레일도 늘어남 */
               return { U:[-(UB.y - cy)*dt, 0, (LB0.z - UB.z)/2], L:[-(LB0.y - cy)*dt, 0, (UB.z - LB0.z)/2] }; })() : null;
  const U3 = BJ ? UB.clone().add(V(...BJ.U)) : UB, L3 = BJ ? LB0.clone().add(V(...BJ.L)) : LB0, K3 = U3.clone().sub(L3).normalize(), G3 = L3.clone().addScaledVector(K3, -L3.y/K3.y);
  const LG = [];
  if(which === 1){   /* 캠버: 앞에서 본 두 앞바퀴 */
    const A3 = [cx, 0, 0], cs = [false, true].map(m => corner({ tire:true }, 'front', A3, 0, 0, m));
    cs.forEach(c => { hideKP(c); c.pose(0.2); });
    const xs = cs.map(c => c.toD(P3)[0]); L([[Math.min(...xs) - 0.22, 0], [Math.max(...xs) + 0.22, 0]], REF);
    cs.forEach(c => { const p = c.toD(P3), q = c.toD(P3.clone().addScaledVector(upIn, 2*R0 + 0.07)), ang = Math.atan2(q[0] - p[0], q[1] - p[1]);
      L([p, q], 0xc0392b); const e = angMark(p, ang, 0.60, 0.66), inR = ang > 0;   /* 위가 화면 오른쪽 = 차 가운데 쪽 */
      LG.push({ obj:tag(e[0], e[1]), text:'네거티브 캠버 ' + Math.abs(ang*180/Math.PI).toFixed(1) + '°', color:'#c86400', anchor:[0, 0, 0], dx:inR ? 6 : -6, dy:-4, end:!inR }); });
    LG.push({ obj:tag(0, 0.60), text:'차 가운데', color:'#7c8696', anchor:[0, 0, 0], dx:-22, dy:0 });
    L([[0, 0.02], [0, 0.56]], REF, true);
    return { root, legends:LG };
  }
  if(which === 2){   /* 토: 위에서 본 두 앞바퀴 (UPRIGHT_BUILD toe 와 같은 움직임, 그림용 과장 약 ±5°) */
    const A3 = [cx, 0, 0], cs = [false, true].map(m => corner({ toe:true, tire:true }, 'top', A3, 0, 0, m));
    const hds = cs.map(c => { const hd = c.root.children.find(ch => ch.userData && ch.userData.r === 0.0025);
      c.root.children.forEach(ch => { if(ch === hd || (ch.isLine && ch.material.isLineDashedMaterial && ch.material.color.getHex() === 0x4b5563)) ch.visible = false; }); return hd; });
    const RL = 0.33, ov = cs.map(() => ({ ref:mkL(REF, true), hd:mkL(0xc0392b), arc:mkL(AC), fan:top(new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({color:AC, transparent:true, opacity:0.25, depthTest:false, depthWrite:false, side:T.DoubleSide})), 19), t:tag(0, 0) }));
    const lgT = ov.map((o, k) => ({ obj:o.t, text:'토', color:'#c86400', anchor:[0, 0, 0], dx:0, dy:-12 }));
    lgT.forEach(l => LG.push(l));
    /* 진행 방향 화살표 (차 가운데) */
    { const y0 = 0.08, y1 = 0.30, hw = 0.022; L([[0, y0], [0, y1 - 0.03]], DK); fill([[0, y1], [-hw, y1 - 0.045], [hw, y1 - 0.045]], DK, 1, 21);
      LG.push({ obj:tag(0, y1), text:'진행 방향', color:'#3a4550', anchor:[0, 0, 0], dx:-24, dy:-10 }); }
    function pose(u){ cs.forEach(c => c.pose(u));
      const hd0 = hds[0]; const f = V(0, 1, 0).applyQuaternion(hd0.quaternion); if(f.x < 0) f.negate();
      const toe = Math.atan2(-f.z*Math.sign(cz), f.x)*180/Math.PI;   /* + = 토 인 (UPRIGHT_BUILD 와 같은 식) */
      hds.forEach((hd, k) => { hd.updateMatrixWorld(true); const w = V().setFromMatrixPosition(hd.matrixWorld), d = V(0, 1, 0).transformDirection(hd.matrixWorld);
        let dx = -d.x, dy = d.y; if(dy < 0){ dx = -dx; dy = -dy; } const n = Math.hypot(dx, dy); dx /= n; dy /= n;
        const c = [-w.x, w.y], ang = Math.atan2(dx, dy), o = ov[k];
        setP(o.ref, [[c[0], c[1] - RL], [c[0], c[1] + RL + 0.02]]); setP(o.hd, [[c[0] - dx*RL, c[1] - dy*RL], [c[0] + dx*RL, c[1] + dy*RL]]);
        const arc = []; for(let q = 0; q <= 16; q++){ const e = ang*q/16; arc.push([c[0] + RL*Math.sin(e), c[1] + RL*Math.cos(e)]); }
        setP(o.arc, arc); const tri = []; for(let q = 0; q < 16; q++) tri.push(c, arc[q], arc[q + 1]);
        o.fan.geometry.dispose(); o.fan.geometry = new T.BufferGeometry().setFromPoints(tri.map(([x, y]) => W(x, y)));
        o.t.position.copy(W(c[0], c[1] + RL + 0.02)); lgT[k].end = c[0] > 0; lgT[k].dx = c[0] > 0 ? 14 : -14;
        const a = Math.abs(toe); if(lgT[k].el) lgT[k].el.textContent = a < 0.3 ? '토 0°' : (toe > 0 ? '토 인 ' : '토 아웃 ') + a.toFixed(1) + '°'; }); }
    pose(0);
    return { root, legends:LG, pose };
  }
  /* 조향축 (12-14): which 3 = 앞에서(킹핀 경사 · 스크럽 반경), 4 = 바퀴 바깥 옆에서(캐스터 · 트레일, 오른쪽이 차 앞).
     앞 = 타이어 앞쪽 반을 잘라 단면으로, 로워 볼조인트 앞 너클을 조금 파냄 / 옆 = 불투명 타이어(옆에서는 휠 안쪽을 가리지 않음), 가로 관 없음.
     바퀴는 랙으로 좌우 조향 (UPRIGHT_BUILD 단계 ③ 과 같은 움직임). 타이어 중심선 · 거리는 매 장면 다시 잼 */
  const RACK = 0.026;   /* 12-14: 조향축 카드만 랙 ±26 mm (바퀴 약 ±25°, FS 최대 조향 수준) → 킹핀 경사 효과가 보이게 */
  const A3 = [cx, 0, cz], F = which === 3, c = corner(F ? { halfTire:true, noHoriz:true, solidRim:true, halfRim:true, noSpin:true, zeroAlign:true, bj:BJ, rack:RACK } : { tire:true, noHoriz:true, solidRim:true, noSpin:true, zeroAlign:true, bj:BJ, rack:RACK }, F ? 'front' : 'side', A3, 0, 0); hideKP(c); c.pose(0.2);
  if(F){   /* 로워 볼조인트 앞(카메라 쪽) 너클 옆벽만: 시선 방향으로 볼을 가리는 삼각형 · 모서리 선을 지움 */
    const kp = c.kn.children[0], LB = L3, RC = 0.016, cut = q => q.x > LB.x + 0.002 && q.x < LB.x + 0.04 && Math.hypot(q.y - LB.y, q.z - LB.z) < RC, Q = V();   /* 12-14 지윤: 너클을 반으로 자르지 않고, 로워 볼조인트 앞(카메라 쪽) 옆벽에만 작은 창을 냄 (시선 방향 원통 안) */
    [...kp.children, ...(c.kn.children[1] ? c.kn.children[1].children : [])].forEach(o => { if(!o.geometry) return; const g = o.geometry, pos = g.attributes.position, idx = g.index, n = o.isLineSegments ? 2 : 3, cnt = idx ? idx.count : pos.count, out = [], nrm = [], NA = g.attributes.normal;
      for(let f = 0; f < cnt; f += n){ const ids = []; Q.set(0, 0, 0); for(let k = 0; k < n; k++){ const ii = idx ? idx.getX(f + k) : f + k; ids.push(ii); Q.x += pos.getX(ii)/n; Q.y += pos.getY(ii)/n; Q.z += pos.getZ(ii)/n; }
        if(cut(Q)) continue; ids.forEach(ii => { out.push(pos.getX(ii), pos.getY(ii), pos.getZ(ii)); if(NA) nrm.push(NA.getX(ii), NA.getY(ii), NA.getZ(ii)); }); }
      if(out.length/3 === cnt) return; const ng = new T.BufferGeometry(); ng.setAttribute('position', new T.Float32BufferAttribute(out, 3)); if(NA) ng.setAttribute('normal', new T.Float32BufferAttribute(nrm, 3)); o.geometry = ng;
      if(o.isMesh && o.material && o.material.side === T.FrontSide){ o.material = o.material.clone(); o.material.side = T.DoubleSide; } }); }   /* 잘린 부품만 양면 (안쪽 면이 보이게). 윤곽용 뒷면 껍질(BackSide)은 그대로 */
  const i = F ? 0 : 1, g = c.toD(G3), u = c.toD(U3), l = c.toD(L3), tp = c.toD(U3.clone().addScaledVector(K3, (0.50 - U3.y)/K3.y)), RED = 0xc0392b;
  ZD = g[2]; L([[g[0] - 0.40, 0], [g[0] + 0.40, 0]], REF);
  const kL = L([g, tp], BLU); dot(u, BLU); dot(l, BLU); const gDot = dot(g, BLU, 0.007);
  const ang = Math.atan2(tp[0] - g[0], tp[1] - g[1]), e = angMark(g, ang, 0.44, 0.50);
  LG.push({ obj:tag(...tp), text:'킹핀축', color:'#2f6fd0', anchor:[0, 0, 0], dx:F ? -8 : 6, dy:-4, end:F });
  LG.push({ obj:tag(e[0], e[1]), text:(i ? '캐스터 각 ' : '킹핀 경사각 ') + Math.abs(ang*180/Math.PI).toFixed(1) + '°', color:'#c86400', anchor:[0, 0, 0], dx:i ? 8 : -16, dy:4, end:!i });
  /* 움직이는 표시: 타이어 중심선 · 접지 중심 · 거리 치수 (보조선을 땅 아래로, 간격이 좁아 화살표는 바깥에서 안쪽으로) */
  const cl = mkL(RED), ex = [mkL(RED), mkL(RED)], dl = mkL(RED), wDot = dot([0, 0], RED, 0.009), pDot = dot([0, 0], RED, 0.007);
  const hd = [0, 1].map(() => top(new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({color:RED, depthTest:false, side:T.DoubleSide})), 21));
  const tCl = tag(0, 0), tDim = tag(0, 0), lgCl = { obj:tCl, text:'타이어 중심선', color:'#c0392b', anchor:[0, 0, 0], dx:-6, dy:0, end:true }, lgD = { obj:tDim, text:'', color:'#c0392b', anchor:[0, 0, 0], dx:F ? -6 : 6, dy:0, end:F };   /* 앞 그림은 왼쪽(오른쪽 아래 = 확대 칩) */
  LG.push(lgCl, lgD);
  const tri = (m, pts) => { m.geometry.dispose(); m.geometry = new T.BufferGeometry().setFromPoints(pts.map(q => W(...q))); };
  const HOLD = 0.3;   /* 처음 30 % 는 곧은 자세(스크럽 반경 · 트레일은 곧은 자세에서 정의) → 치수 보임, 나머지는 좌우 조향 */
  function pose(uu){ LG.forEach(l => { if(l.el && !l.bgOn){ l.bgOn = 1; Object.assign(l.el.style, { background:'rgba(255,255,255,.88)', padding:'0 4px', borderRadius:'4px' }); } });   /* 첫 화면을 키워 글이 타이어 위에 올라가므로 흰 바탕 */
    const st = uu >= HOLD; c.pose(st ? (8 + 4*(uu - HOLD)/(1 - HOLD))/12 : 8/12);   /* UP_T 단계 ③ (조향) 한 주기 */
    [ex[0], ex[1], dl, hd[0], hd[1]].forEach(o => o.visible = !st); if(lgD.el) lgD.el.style.visibility = st ? 'hidden' : 'visible';
    const KM = c.kn.matrix, wc3 = C3.clone().applyMatrix4(KM), ax3 = ax.clone().transformDirection(KM), up3 = V(0, 1, 0).addScaledVector(ax3, -ax3.y).normalize(), p3 = wc3.clone().addScaledVector(up3, -wc3.y/up3.y);
    const zP = p3.clone().applyMatrix4(c.g.matrix).z, zG = G3.clone().applyMatrix4(c.g.matrix).z, redTop = zP > zG;   /* 12-14 지윤: 2D 라도 앞뒤가 느껴지게 */
    pDot.renderOrder = cl.renderOrder = redTop ? 24 : 21; gDot.renderOrder = kL.renderOrder = redTop ? 21 : 24;
    const wc = c.toD(wc3), pc = c.toD(p3), tt = [2*wc[0] - pc[0], 2*wc[1] - pc[1], 2*wc[2] - pc[2]]; setP(cl, [tt, pc]);   /* 12-14 지윤: 중심선은 타이어 위 끝 → 접지점 (바퀴 중심을 지나는 지름) */ wDot.position.copy(W(...wc)); pDot.position.copy(W(...pc));
    tCl.position.copy(W(pc[0] + (wc[0] - pc[0])*0.12, wc[1]*0.12, pc[2]));
    const yb = -0.032, x0 = Math.min(pc[0], g[0]), x1 = Math.max(pc[0], g[0]), AH = 0.03;
    setP(ex[0], [[pc[0], -0.004], [pc[0], yb - 0.012]]); setP(ex[1], [[g[0], -0.004], [g[0], yb - 0.012]]); setP(dl, [[x0 - AH - 0.04, yb], [x1 + AH + 0.04, yb]]);
    tri(hd[0], [[x0, yb], [x0 - AH, yb + 0.008], [x0 - AH, yb - 0.008]]); tri(hd[1], [[x1, yb], [x1 + AH, yb + 0.008], [x1 + AH, yb - 0.008]]);
    tDim.position.copy(W(F ? x0 - AH - 0.04 : x1 + AH + 0.04, yb));
    const sv = Math.round((i ? G3.x - p3.x : p3.z - G3.z)*1000), txt = (i ? '트레일 ' : '스크럽 반경 ') + (sv < 0 ? '−' : '') + Math.abs(sv) + ' mm';   /* 부호: 스크럽 + = 접지 중심이 킹핀 지면점보다 바깥, 트레일 + = 뒤 */ lgD.text = txt; if(lgD.el) lgD.el.textContent = txt; }
  pose(0);
  return { root, legends:LG, pose };
  return { root, legends:LG };
}
/* 「얼라이먼트」 그림 1 (12-13 감 잡기 시안): 왼쪽 = 앞에서 본 두 바퀴(네거티브 캠버), 오른쪽 = 위에서 본 두 바퀴(토 인 ↔ 토 아웃, 움직임).
   각도는 보이게 키운 값(캠버 6°, 토 ±6°). 바퀴 크기는 REF4 (지름 2·R0, 폭 2·hw) */
const ALIGN_ANG = { PER:6, CAM:6*Math.PI/180, TOE:6*Math.PI/180 };
function ALIGN_ANG_BUILD(kit){
  const { T, scene } = kit, root = new T.Group(); scene.add(root);
  const W = (x, y, z) => new T.Vector3(-x, y, z || 0), R0 = SUSP_W.R0, hw = SUSP_W.hw;
  const L = (pts, c, d, z) => { const m = d ? new T.LineDashedMaterial({color:c, dashSize:0.014, gapSize:0.009}) : new T.LineBasicMaterial({color:c}); const l = new T.Line(new T.BufferGeometry().setFromPoints(pts.map(([x, y]) => W(x, y, z || 0.01))), m); if(d) l.computeLineDistances(); root.add(l); return l; };
  const shapeOf = pts => { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(-x, y) : s.moveTo(-x, y)); return s; };
  const fill = (pts, c, z, op) => { const m = new T.Mesh(new T.ShapeGeometry(shapeOf(pts)), new T.MeshBasicMaterial({color:c, transparent:op != null, opacity:op == null ? 1 : op, depthWrite:false, side:T.DoubleSide})); m.position.z = z || 0; root.add(m); return m; };
  const rot = (c, a) => ([x, y]) => [c[0] + x*Math.cos(a) + y*Math.sin(a), c[1] - x*Math.sin(a) + y*Math.cos(a)];   /* a > 0: 위가 오른쪽(화면)으로 */
  const rr = (w, h, r) => { const p = [], q = (cx, cy, a0) => { for(let k = 0; k <= 6; k++){ const a = a0 + k/6*Math.PI/2; p.push([cx + r*Math.cos(a), cy + r*Math.sin(a)]); } };
    q(w - r, h - r, 0); q(-w + r, h - r, Math.PI/2); q(-w + r, -h + r, Math.PI); q(w - r, -h + r, Math.PI*1.5); return p; };
  const TIRE = 0x4a5260, EDGE = 0x2b3340, REF = 0x8a94a6, AC = 0xe07b00, BLU = 0x2f6fd0;
  const tag = (x, y) => { const o = new T.Object3D(); o.position.copy(W(x, y)); root.add(o); return o; };
  /* 왼쪽: 앞에서 본 두 바퀴. 위가 차 안쪽(가운데)으로 기욺 = 네거티브 캠버. 바퀴는 접지점(바닥 가운데)을 중심으로 기울임 */
  const XA = 0.0, TA = 0.33, G = 0.0;
  L([[XA - TA - 0.20, G], [XA + TA + 0.20, G]], REF);
  const tireF = rr(hw, R0, 0.03).map(([x, y]) => [x, y + R0]);   /* 접지점 원점 */
  [-1, 1].forEach(s => { const c = [XA + s*TA, G], a = s*ALIGN_ANG.CAM*-1, f = rot(c, a);   /* 왼쪽 바퀴(s=-1)는 위가 오른쪽(+), 오른쪽 바퀴는 위가 왼쪽 */
    fill(tireF.map(f), TIRE, 0.0); L(tireF.concat([tireF[0]]).map(f), EDGE, false, 0.012);
    L([f([0, -0.02]), f([0, 2*R0 + 0.05])], 0xffffff, true, 0.014);   /* 바퀴 가운데 면 */
    L([[c[0], G], [c[0], G + 2*R0 + 0.08]], REF, true, 0.013); });    /* 세로 기준선 */
  /* 차체 자리 (가운데 상자, 흐리게) */
  fill([[XA - 0.16, 0.12], [XA + 0.16, 0.12], [XA + 0.16, 0.42], [XA - 0.16, 0.42]], 0xdfe3ea, -0.01);
  /* 캠버 각 (오른쪽 바퀴): 세로 기준선 ~ 바퀴 가운데 면 */
  { const c = [XA + TA, G], a = -ALIGN_ANG.CAM, r = 2*R0 - 0.04, n = 16, arc = []; for(let k = 0; k <= n; k++){ const b = a*k/n; arc.push([c[0] + r*Math.sin(b), c[1] + r*Math.cos(b)]); }
    fill([c].concat(arc), AC, 0.02, 0.22); L(arc, AC, false, 0.03); }
  /* 오른쪽: 위에서 본 두 바퀴 (화면 위 = 차 앞), 토 각은 pose 에서 */
  const XB = 1.18, TB = 0.30, YB = 0.30;
  const tireT = rr(hw, R0, 0.025), wT = [-1, 1].map(s => { const m = fill(tireT, TIRE, 0.0), l = L(tireT.concat([tireT[0]]), EDGE, false, 0.012), cl = L([[0, -R0 - 0.03], [0, R0 + 0.05]], 0xffffff, true, 0.014);
    [m, l, cl].forEach(o => { o.matrixAutoUpdate = false; }); return { s, objs:[m, l, cl] }; });
  [-1, 1].forEach(s => L([[XB + s*TB, YB - R0 - 0.05], [XB + s*TB, YB + R0 + 0.09]], REF, true, 0.013));
  fill([[XB - 0.12, YB - 0.30], [XB + 0.12, YB - 0.30], [XB + 0.12, YB + 0.22], [XB - 0.12, YB + 0.22]], 0xdfe3ea, -0.01);
  /* 진행 방향 화살표 */
  { const x = XB, y0 = YB + R0 + 0.04, y1 = YB + R0 + 0.20; L([[x, y0], [x, y1]], BLU); fill([[x - 0.018, y1 - 0.03], [x + 0.018, y1 - 0.03], [x, y1 + 0.005]], BLU, 0.02); }
  const toeFan = wT.map(() => { const m = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({color:AC, transparent:true, opacity:0.28, depthWrite:false, side:T.DoubleSide})); m.position.z = 0.02; root.add(m); return m; });
  const tCam = tag(XA + TA + 0.02, G + 2*R0 - 0.02), tF = tag(XA, YB + R0 + 0.33), tT = tag(XB, YB + R0 + 0.33), tDir = tag(XB + 0.02, YB + R0 + 0.14), tToe = tag(XB - TB, YB + R0 + 0.13);
  const LG = [
    { obj:tF, text:'앞에서: 캠버', color:'#3a4550', anchor:[0, 0, 0], dx:-40, dy:0 },
    { obj:tT, text:'위에서: 토', color:'#3a4550', anchor:[0, 0, 0], dx:-30, dy:0 },
    { obj:tCam, text:'네거티브 캠버', color:'#c86400', anchor:[0, 0, 0], dx:8, dy:0 },
    { obj:tDir, text:'진행 방향', color:'#2f6fd0', anchor:[0, 0, 0], dx:8, dy:0 },
    { obj:tToe, text:'토 인', color:'#c86400', anchor:[0, 0, 0], dx:-14, dy:0 },
  ];
  function pose(u){ const a = ALIGN_ANG.TOE*Math.cos(2*Math.PI*u);   /* a > 0 = 토 인 (앞이 안쪽으로 모임) */
    wT.forEach(({ s, objs }, i) => { const c = [XB + s*TB, YB], b = -s*a;   /* 왼쪽(s=-1) 바퀴 앞이 오른쪽으로 = 토 인 */
      const mtx = new T.Matrix4().makeTranslation(-c[0], c[1], 0).multiply(new T.Matrix4().makeRotationZ(b));   /* 화면 x = -world x: 화면에서 시계 방향 b 만큼 */
      objs.forEach(o => { o.matrix.copy(mtx); });
      const r = R0 + 0.07, n = 12, pts = [[c[0], c[1]]]; for(let k = 0; k <= n; k++){ const e = b*k/n; pts.push([c[0] + r*Math.sin(e), c[1] + r*Math.cos(e)]); }
      const tri = []; for(let k = 1; k < pts.length - 1; k++) tri.push(pts[0], pts[k], pts[k + 1]);
      toeFan[i].geometry.setFromPoints(tri.map(([x, y]) => W(x, y, 0))); });
    if(LG[4].el) LG[4].el.textContent = Math.abs(a) < 0.25*ALIGN_ANG.TOE ? '토 0' : a > 0 ? '토 인' : '토 아웃'; }
  pose(0);
  return { root, pose, legends:LG };
}
const INK_FIGS = {
  chassis: () => INK_PILOT.chassis(),   /* 「차체란?」 (2026-12-03 시안 확정, 그림은 INK_PILOT 과 같이 씀) */
  suspension: () => INK_PILOT.suspension(),   /* 「서스펜션이란?」 (12-08 시안 확정) */
  toe: () => INK_PILOT.align(),   /* 토 조절 (12-09 캠버 심 카드에서 분리, 토 3D 는 12-08 시안 확정). 캠버 심 카드는 기존 그림(COMP_FIG) 그대로 */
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
    { build:SIS_BUILD, view:{ target:new THREE.Vector3(1.05, 0.40, 0), th:0.95, ph:1.12, r:3.6 }, anim:{ period:6 }, margin:10, px:0.75, controls:false, aria:'옆면의 측면 충돌 보호 구조 세 부재(위 · 아래 · 대각)와 롤후프, 드라이버. 옆에서 부딪히면 세 부재가 두 롤후프 노드 사이에서 보처럼 휨 (끌면 회전)' },
  ],
  ia: () => [
    { build:IA_BUILD, view:{ target:new THREE.Vector3(2.15, 0.36, 0.05), th:1.42, ph:1.15, r:1.8 }, anim:{ period:14 }, margin:10, px:0.75, controls:false, aria:'앞 벌크헤드 · 안티 인트루전 플레이트 · 충격 흡수 장치. 벽이 부딪히면 장치가 앞에서부터 접히며 찌그러짐 (끌면 회전)' },
    { build:IA_GRAPH_BUILD, view:{ target:new THREE.Vector3(-0.52, 0.52, 0), half:0.66, mode:'side' }, anim:{ period:14 }, margin:10, controls:false, fixed:true, aria:'힘과 찌그러진 거리: 같은 에너지를 장치 없이 짧게 멈추면 큰 힘, 장치로 길게 찌그러지면 작고 일정한 힘' },
  ],
  firewall: () => [
    { build:FW_BUILD, view:{ target:new THREE.Vector3(0.66, 0.29, -0.06), th:-1.60, ph:1.3, r:1.6 }, anim:{ period:6 }, margin:10, px:0.75, controls:false, aria:'방화벽: 배터리 쪽 알루미늄 · 드라이버 쪽 절연층, 배터리 쪽 불과 누설 전류가 접지선으로 빠지는 길 (끌면 회전)' },
  ],
  seat: () => [
    { build:SEAT_BUILD, view:{ target:new THREE.Vector3(0.95, 0.38, 0), th:-0.7, ph:1.15, r:2.0 }, anim:{ period:8 }, margin:10, px:0.75, controls:false, aria:'시트에 앉은 드라이버와 6점식 벨트, 숄더 하니스 바 · 아래 옆 관 · 바닥 가로 관 고정점, 퀵 릴리즈 버클이 풀리는 움직임 (끌면 회전)' },
  ],
  headrest: () => [
    { build:HEAD_BUILD, view:{ target:new THREE.Vector3(0.70, 0.78, 0), th:-1.9, ph:1.15, r:1.2 }, anim:{ period:12 }, margin:10, px:0.75, controls:false, aria:'헬멧 바로 뒤 헤드레스트 패드 · 받침판 · 메인 롤후프 브래킷. 뒤 충격 때 패드가 멀면 머리가 더 젖혀지고 빨라진 뒤 부딪히고, 가까우면 바로 닿아 폼이 받아 줌 (끌면 회전)' },
  ],
  load: () => INK_PILOT.load(),   /* 12-12 카드 반영: 하중 이동 그림 2장 (좌 · 우 선회 · 가속 · 제동, 시범 페이지와 같은 정의) */
  grip: () => INK_PILOT.grip({ real:true }),   /* 12-13 반영: 그림 2 왼쪽 차 = REF4 모델 */   /* 12-12 카드 반영: 접지와 그립 (고무 마찰 · 하중 민감도, 시범 페이지와 같은 정의) */
  slipratio: () => INK_PILOT.long(),   /* 12-12 카드 반영: 슬립률과 종방향 힘 */
  slipangle: () => INK_PILOT.slip(),   /* 12-12 카드 반영: 슬립각과 횡력 */
  alignment: () => INK_PILOT.alignment(),   /* 12-14 카드 반영: 바퀴 각도 (캠버 · 토), 시범 페이지와 같은 정의 */
  steeraxis: () => INK_PILOT.steeraxis(),   /* 12-14 카드 반영: 조향축 (킹핀축), 시범 페이지와 같은 정의 */
  upright: () => INK_PILOT.upright(),   /* 너클: 그림 1 움직임 · 그림 2 조립 (2026-12-03 카드 반영, 시범 페이지와 같은 정의) */
};
/* 그림이 2장이 아닌 카드: 칸 수 (THREE 를 불러오기 전에 카드 HTML 을 만들 때 씀) */
const INK_N = { sis:1, firewall:1, seat:1, headrest:1, toe:1 };
const INK_STATIC = {};   /* 3D 가 아닌 기존 그림(COMP_FIG)을 둘 자리 번호 (지금은 없음) */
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
/* REF4 바퀴 쪽 부품(캘리퍼 조립품 · 디스크 · 보빈) 풀기: 바퀴 묶음 좌표, Int16 0.01 mm + 면 → 모서리 각으로 나눈 법선 + 면 이웃 모서리 선 */
const WHL_GEO = {};
function whlGeo(T, key){ if(!WHL_GEO[key]){ const t = atob(SUSP_WHL_HI[key]), b = new Uint8Array(t.length); for(let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i);
    const dv = new DataView(b.buffer), nv = dv.getUint32(0, true), nf = dv.getUint32(4, true), P = new Float32Array(nv*3), I = new Uint32Array(nf*3);
    for(let i = 0; i < nv*3; i++) P[i] = dv.getInt16(8 + 2*i, true)*1e-5;
    let o = 8 + nv*6; o += (4 - o % 4) % 4; for(let i = 0; i < nf*3; i++) I[i] = nv > 65535 ? dv.getUint32(o + 4*i, true) : dv.getUint16(o + 2*i, true);
    const g = creasedGeo(T, P, I, 30); g.userData.inkPI = I; WHL_GEO[key] = g; }
  const g = WHL_GEO[key].clone(); g.userData.inkPI = WHL_GEO[key].userData.inkPI; return g; }
/* REF4 서스 부품 풀기 (SUSP_REF4: o 기준 Int16 칸 s + 면) → 모서리 각으로 나눈 법선 + 면 이웃 모서리 선 */
const R4_GEO = {};
function r4Geo(T, key){ if(!R4_GEO[key]){ const e = SUSP_REF4[key], t = atob(e.d), b = new Uint8Array(t.length); for(let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i);
    const dv = new DataView(b.buffer), nv = dv.getUint32(0, true), nf = dv.getUint32(4, true), P = new Float32Array(nv*3), I = new Uint32Array(nf*3);
    for(let i = 0; i < nv*3; i++) P[i] = dv.getInt16(8 + 2*i, true)*e.s + e.o[i % 3];
    let o = 8 + nv*6; o += (4 - o % 4) % 4; for(let i = 0; i < nf*3; i++) I[i] = nv > 65535 ? dv.getUint32(o + 4*i, true) : dv.getUint16(o + 2*i, true);
    const g = creasedGeo(T, P, I, 30); g.userData.inkPI = I; R4_GEO[key] = g; }
  const g = R4_GEO[key].clone(); g.userData.inkPI = R4_GEO[key].userData.inkPI; return g; }
/* 앞 어퍼 암에서 푸시로드 브래킷(판 + 부싱, 따로 떨어진 두 조각)만 뺀 기하 (12-15 「순간 중심」 · 「A암」 그림) */
function armPlainGeo(T){ const g = r4Geo(T, 'armU'), P = g.attributes.position, N = g.attributes.normal, I = g.userData.inkPI, nf = I.length/3, par = new Map(), key = i => [P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.round(v*1e5)).join(',');
  const find = a => { while(par.get(a) !== a){ par.set(a, par.get(par.get(a))); a = par.get(a); } return a; }, K = []; for(let i = 0; i < nf*3; i++){ const k = key(i); K.push(k); if(!par.has(k)) par.set(k, k); }
  for(let f = 0; f < nf; f++){ par.set(find(K[3*f]), find(K[3*f + 1])); par.set(find(K[3*f + 1]), find(K[3*f + 2])); }
  const bb = new Map(); for(let i = 0; i < nf*3; i++){ const r = find(K[i]), b = bb.get(r) || [9, -9, 9, -9]; b[0] = Math.min(b[0], P.getX(i)); b[1] = Math.max(b[1], P.getX(i)); b[2] = Math.min(b[2], P.getZ(i)); b[3] = Math.max(b[3], P.getZ(i)); bb.set(r, b); }
  const pos = [], nrm = [], idx = []; for(let f = 0; f < nf; f++){ const b = bb.get(find(K[3*f])); if(b[0] > 1.54 && b[1] < 1.65 && b[2] > 0.43 && b[3] < 0.50) continue;
    for(let q = 3*f; q < 3*f + 3; q++){ pos.push(P.getX(q), P.getY(q), P.getZ(q)); nrm.push(N.getX(q), N.getY(q), N.getZ(q)); idx.push(I[q]); } }
  const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(nrm, 3)); o.userData.inkPI = Uint32Array.from(idx); return o; }
function suspWheel(kit, o){ o = o || {}; const { T, M, part } = kit, g = new T.Group();   /* o.ghostRim: 휠(림 · 살)을 고스트로 (안쪽 부품이 주인공일 때) */
  const lathe = (pts, seg) => new T.LatheGeometry(pts.map(([r, z]) => new T.Vector2(r, z)), seg || 64).rotateX(Math.PI/2);   /* (반지름, 축) → 축 Z */
  /* 휠 · 허브 · 휠 볼트 · 디스크 · 보빈 = REF4 부품 그대로 (STEP 에서 곱게 뽑아 줄인 메시, SUSP_REF4 · SUSP_WHL_HI). 좌표 = 바퀴 묶음(축 z, 바깥 +z)
     림 = OZ 13인치 마그네슘 휠(타이어 몸체는 빼고 tireGeo 고스트를 따로 씀). 허브 = 축끝 나사 · 베어링 자리 · 디스크 캐리어(보빈 8) · 휠 장착 플랜지가 한 덩어리,
     로크 와셔 안쪽 귀가 걸리는 키 홈을 파냄. 휠 볼트 = M12 4개(휠 바깥에서 허브 플랜지 암나사로). 디스크 = 플로팅 디스크(휜 홈 24개 한 줄, 큰 창 4개, 보빈 자리 8) */
  const tg = (x, k) => { x.userData.asm = k; return x; };   /* 그림 2(조립)에서 찾을 이름 */
  const rimG = r4Geo(T, 'rim'); g.add(tg(o.ghostRim ? kit.ghost(rimG, 75) : part(rimG, kit.toon(0xeef1f5, {side:T.DoubleSide}), {edges:75}), 'rim'));   /* 휠 모서리 선 기준 75°: 살 둘레 잔선 없앰 (12-08, 휠 쓰는 모든 그림) */
  g.add(tg(part(r4Geo(T, 'hub'), M.steel, {edges:70}), 'hub'));   /* 줄인 메시의 완만한 꺾임은 선으로 그리지 않음 (허브 실제 모서리는 90°) */
  SUSP_REF4.wpos.forEach(q => g.add(tg(part(r4Geo(T, 'wbolt').translate(...q), M.dark, {edges:40}), 'wbolt')));   /* 휠 볼트 4 (같은 모양 하나를 네 자리로) */
  /* 휠 너트 (REF4 조립품에는 없음): 휠 장착판 바깥면(+35.4 mm)에 원뿔 자리로 앉는 M12 너트 — 원뿔 + 육각 + 윗면 모따기 = 한 부품(합집합으로 구움), 볼트 끝이 너트 밖으로 약 10 mm */
  { const z0 = 0.0354, nutG = bakeGeo(T, 'wheelnut', () => ({ add:[new T.CylinderGeometry(0.0105, 0.0066, 0.006, 24).rotateX(Math.PI/2).translate(0, 0, z0 + 0.003),
      new T.CylinderGeometry(0.011, 0.011, 0.012, 6).rotateX(Math.PI/2).translate(0, 0, z0 + 0.012), new T.CylinderGeometry(0.0088, 0.011, 0.0016, 6).rotateX(Math.PI/2).translate(0, 0, z0 + 0.0188)],
      sub:[new T.CylinderGeometry(0.0062, 0.0062, 0.04, 24).rotateX(Math.PI/2).translate(0, 0, z0 + 0.01)] }));
    SUSP_REF4.wpos.forEach(q => g.add(tg(part(nutG.clone().translate(q[0], q[1], 0), M.dark, {edges:30}), 'wnut'))); }
    /* 로크 와셔 + 로크너트 (REF4: AW08 · AN08 M40×1.5 = MB8 · KM8 규격): 너클 안쪽에서 베어링 안륜을 눌러 잡음.
       너트 = 둥근 너트(바깥 반지름 29 · 두께 9 mm), 둘레 홈 4개(폭 6 · 깊이 2.5 mm, 훅 스패너 자리 겸 와셔 귀 자리), 와셔 쪽 면 바깥은 깎임(REF4).
       와셔 = 평판 고리(두께 1.25 mm) + 안쪽 귀(폭 6 mm → 축 키 홈 폭 6 mm 에 걸려 와셔가 축과 함께 돎) + 바깥 귀 13개(폭 6 mm = 너트 홈 폭).
       너트를 조인 뒤 홈과 마주한 바깥 귀 하나를 홈 속으로 접어 넣음 → 너트가 와셔(= 축)에 대해 돌 수 없어 풀리지 않음 */
  { const mm = 0.001, KA = Math.PI/2, KB = KA + Math.PI/2;   /* KA = 키 홈 · 안쪽 귀, KB = 접은 귀 · 그 앞의 너트 홈 */
      const rad = (w, r0, r1, z0, z1, a) => new T.BoxGeometry(w*mm, (r1 - r0)*mm, (z1 - z0)*mm).translate(0, (r0 + r1)/2*mm, (z0 + z1)/2*mm).rotateZ(a - Math.PI/2);   /* 방향 a 로 뻗은 판 (반지름 r0 → r1) */
      const wsh = bakeGeo(T, 'lockwasher', () => { const add = [lathe([[20.0, -59.50], [26.2, -59.50], [26.2, -58.25], [20.0, -58.25], [20.0, -59.50]].map(([r, z]) => [r*mm, z*mm]), 96), rad(6, 18.75, 20.5, -59.5, -58.25, KA)];
        for(let k = 1; k < 13; k++) add.push(rad(6, 25.5, 31.0, -59.5, -58.25, KB + k*2*Math.PI/13));   /* 평평한 귀 12개 */
        add.push(rad(6, 25.5, 27.75, -59.5, -58.25, KB), rad(6, 26.5, 27.75, -66.0, -58.25, KB));   /* 접은 귀: 뿌리 + 너트 홈 바닥을 따라 꺾여 들어간 부분 */
        return { add }; });
      g.add(tg(part(wsh, M.steel, {edges:35}), 'washer'));
      const nut = bakeGeo(T, 'locknut', () => ({ add:[lathe([[19.6, -68.5], [28.2, -68.5], [29.0, -67.7], [29.0, -62.1], [24.3, -59.5], [19.6, -59.5], [19.6, -68.5]].map(([r, z]) => [r*mm, z*mm]), 96)],
        sub:Array.from({length:4}, (_, k) => rad(6, 26.5, 31.0, -70, -58, KB + k*Math.PI/2)) }));
      g.add(tg(part(nut, M.dark, {edges:30}), 'locknut')); }
  g.add(tg(part(whlGeo(T, 'disc'), M.steel, {edges:40}), 'disc'), tg(part(whlGeo(T, 'bobbin'), M.dark, {edges:35}), 'bobbin'));
  /* 캘리퍼 = REF4 캘리퍼 조립품 그대로 (STEP 에서 곱게 뽑은 메시, SUSP_WHL_HI): 안쪽 · 바깥 반쪽, 두 쪽을 잇는 볼트 2, 패드 가이드 핀 2, 패드 2, 피스톤 2, 블리드 스크루 4.
     장착: 안쪽 반쪽 귀 면 = 너클 보스 면(축 방향 −31.9 mm, 맞닿음), 귀 구멍은 M8 암나사 → 볼트를 너클 뒤(보스 뒷면 −41.9 mm)에서 꽂아 캘리퍼 귀에 체결 */
  const cal = new T.Group(); g.userData.cal = cal; const cM = M.dark;   /* 캘리퍼는 너클에 붙어 돌지 않음 → 묶음에 넣지 않고 따로 돌려줌 */
  cal.add(part(whlGeo(T, 'calIn'), cM, {edges:30}), part(whlGeo(T, 'calOut'), cM, {edges:30}));
  cal.add(part(whlGeo(T, 'calBolt'), M.steel, {edges:30}), part(whlGeo(T, 'calGuide'), M.steel, {edges:30}), part(whlGeo(T, 'calPad'), M.steel, {edges:30}),
    part(whlGeo(T, 'calPiston'), M.alloy, {edges:30}), part(whlGeo(T, 'calBleed'), M.steel, {edges:30}));
  /* 장착 볼트 2개 (M8 × 30) + 너트: 캘리퍼 귀 = 두께 5.8 mm 판(z −31.9 → −26.1 mm, 관통 구멍, REF4). 너클 보스 뒷면(−41.9)에서 꽂아 보스(10 mm) · 귀를 지나
     귀 윗면에 너트, 너트 밖으로 나사산 3 피치 (다른 볼트와 같은 방식) */
  [[-0.0826, -0.0308], [-0.0829, 0.0297]].forEach(([x, y]) => { const yN = 0.0261, yE = yN - 0.0065 - 0.00375;
    cal.add(tg(part(boltGeo(T, 0.004, yE, 0.0419, true, 0.0075, 0.0055, 0.00125, yE + 0.0006, yE + 0.016).rotateX(-Math.PI/2).translate(x, y, 0), M.steel, {edges:0}), 'cbolt'));
    cal.add(tg(part(hexNut(T, 0.0075, 0.0065, 0.0041, yN - 0.00325).rotateX(-Math.PI/2).translate(x, y, 0), M.steel, {edges:30}), 'cnut')); });
  return g; }
/* REF4 앞바퀴: 휠 중심 · 타이어 치수 (20.0 × 7.0-13, 지름 526 mm, 옆 폭 225 mm) */
const SUSP_W = { F:[1.600, 0.2632, 0.5905], R:[0.000, 0.2632, 0.5665], R0:0.2632, rb:0.1651, hw:0.1125 };
/* 타이어: 반단면 윤곽(반지름 r, 축 방향 w)을 바퀴 축(Z) 둘레로 돌림. 트레드는 홈 없이 평평, 어깨는 둥글게, 옆면(사이드월)은 불룩 */
/* 타이어 단면 윤곽 (REF4 Goodyear 20.0×7.0-13 을 STEP 에서 뽑아 축을 지나는 면으로 자른 바깥 윤곽, [반지름, 축 방향] m, 비드 → 트레드 → 비드).
   트레드 반지름은 바퀴 중심 높이(SUSP_W.R0)에 맞춰 비드는 그대로 둔 채 4.7 mm 늘림 (CAD 타이어는 바퀴 중심 높이보다 조금 작음) */
const TIRE_PROF = [[0.1685,-0.0888], [0.1749,-0.0895], [0.1808,-0.0919], [0.1867,-0.094], [0.1928,-0.0958], [0.1989,-0.0974], [0.2031,-0.0982], [0.2093,-0.0992], [0.2133,-0.0997], [0.2177,-0.1001], [0.2241,-0.1004], [0.2304,-0.1003], [0.2367,-0.1], [0.243,-0.0993], [0.2493,-0.0984], [0.2568,-0.0968], [0.2611,-0.094], [0.2629,-0.09], [0.2632,-0.085], [0.2632,-0.08], [0.2632,-0.075], [0.2632,-0.07], [0.2632,-0.065], [0.2632,-0.06], [0.2632,-0.055], [0.2632,-0.05], [0.2632,-0.045], [0.2632,-0.04], [0.2632,-0.035], [0.2632,-0.03], [0.2632,-0.025], [0.2632,-0.02], [0.2632,-0.015], [0.2632,-0.01], [0.2632,-0.005], [0.2632,0.0], [0.2632,0.005], [0.2632,0.01], [0.2632,0.015], [0.2632,0.02], [0.2632,0.025], [0.2632,0.03], [0.2632,0.035], [0.2632,0.04], [0.2632,0.045], [0.2632,0.05], [0.2632,0.055], [0.2632,0.06], [0.2632,0.065], [0.2632,0.07], [0.2632,0.075], [0.2632,0.08], [0.2632,0.085], [0.2629,0.09], [0.2611,0.094], [0.2568,0.0968], [0.2493,0.0984], [0.243,0.0993], [0.2367,0.1], [0.2304,0.1003], [0.2241,0.1004], [0.2177,0.1001], [0.2133,0.0997], [0.2093,0.0992], [0.2031,0.0982], [0.1989,0.0974], [0.1928,0.0958], [0.1867,0.094], [0.1808,0.0919], [0.1749,0.0895], [0.1685,0.0888]];
function halfTireGeo(T, segs){   /* 12-14: 윤곽을 축 둘레로 반 바퀴(지역 x < 0 쪽)만 돌림. 단면 = 윤곽 다각형(비드 사이는 곧게 닫음)을 y = ±r 자리에 */
  const pr = TIRE_PROF.map(([r, w]) => new T.Vector2(r, w)), shell = new T.LatheGeometry(pr, segs || 64, Math.PI, Math.PI); shell.rotateX(Math.PI/2);
  /* 12-14 지윤: 단면은 속이 빈 고무 벽만 (윤곽을 안쪽으로 TH 만큼 밀어 띠로) */
  const P = TIRE_PROF, n = P.length, TH = 0.009; let A2 = 0; for(let k = 0; k < n; k++){ const [x0, y0] = P[k], [x1, y1] = P[(k + 1)%n]; A2 += x0*y1 - x1*y0; }
  const sg = A2 > 0 ? 1 : -1, IN = P.map((q, k) => { const a = P[Math.max(k - 1, 0)], b = P[Math.min(k + 1, n - 1)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty); return [q[0] - sg*ty/l*TH, q[1] + sg*tx/l*TH]; });
  const caps = [1, -1].map(s => { const pos = [], put = ([r, w]) => pos.push(0, s*r, w);
    for(let k = 0; k < n - 1; k++){ put(P[k]); put(P[k + 1]); put(IN[k + 1]); put(P[k]); put(IN[k + 1]); put(IN[k]); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; });
  return { shell, cap:mergeGeo(T, caps) }; }
function tireGeo(T, segs){ const pr = TIRE_PROF.map(([r, w]) => new T.Vector2(r, w));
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
function TIRE_BUILD(kit, opt){ opt = opt || {};   /* opt.plain: 타이어 · 휠 카드용 (슬립 없이 굴러가기만, 화살표 · 범례 없음). 12-08 슬립 그림은 「접지와 그립」 카드로 */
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
  const mer = []; { const pr = TIRE_PROF.map(([r, w]) => [r*1.004, w*1.01]);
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
  if(opt.plain){ trv.visible = hdg.visible = arc.visible = false; }
  function pose(u){ const e = opt.plain ? 0 : TIRE_T.e(u), t = tMax*e, al = Math.atan(k*t), c = Math.cos(al), s = Math.sin(al);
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
    callouts:(opt.slip ? a => a.filter(c => c.name === '접지면') : a => a)([   /* opt.slip: 접지와 그립 카드 = 접지면만 (부품 이름은 타이어 · 휠 카드에서) */
      { name:'슬릭 트레드 (홈 없음)', at:v => v.set(cx + 0.10, cy + 0.243, cz + 0.03), side:'T' },
      { name:'사이드월', at:v => v.set(cx + 0.17, cy + 0.10, cz + 0.0976), side:'L' },   /* REF4 타이어 옆면 (반지름 197 mm 에서 축 방향 97.6 mm) */
      { name:'휠', obj:inner, at:v => v.set(cx + 0.110, cy - 0.135, cz + 0.105), side:'L' },
      { name:'휠 볼트', obj:wh, at:v => v.set(SUSP_REF4.wpos[3][0], SUSP_REF4.wpos[3][1], 0.058) },   /* 휠과 같이 도는 볼트 끝 (REF4 위치) */
      { name:'접지면', obj:pTag, at:v => v.set(0, 0, 0), side:'B' },
    ]),
    legends:opt.plain ? [] : [
      { obj:trTag, text:'진행 방향', color:'#2f6fd0', anchor:[0, 0, 0], dx:-6, dy:-12, end:true },
      { obj:hdTag, text:'휠 평면', color:'#3a4550', anchor:[0, 0, 0], dx:-6, dy:14, end:true },
      { obj:alTag, text:'α', color:'#3a4550', anchor:[0, 0, 0], dx:-2, dy:0, end:true },
      { obj:fyTag, text:'횡력 F_y', color:'#2f6fd0', anchor:[0, 0, 0], dx:6, dy:-4 },
    ] };
}
function TIRE_SLIP_BUILD(kit, opt){ opt = opt || {};   /* opt.load (12-09 접지 시안): 그래프에 하중 2배 곡선 · 「F_z 곡선 × 2」 점선을 더해 하중 민감도를 보임 */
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
  /* opt.load: 하중 2배 = 미끄러지는 한계 1.7배(마찰 계수 15 % 감소), 코너링 강성 1.4배 (그림용 값). 그래프 가로 = 하중 2배 곡선이 포화하는 α 까지 */
  const Fy2 = t => { let q = 0; const n = 200; for(let i = 0; i < n; i++){ const x = -1 + (i + 0.5)*2/n; q += Math.min((1 - x)*1.4*t, 1.7*Y0*(1 - x*x))*2/n; } return q; };
  const tG = opt.load ? 1.3 : tMax, FyG = opt.load ? 2*Fy(2*Y0) : FyMax;
  const gx = t => G[0] + GW*t/tG, gy = f => G[1] + GH*f/FyG;
  const t2N = new T.Object3D(), tDb = new T.Object3D(), t1N = new T.Object3D(); root.add(t2N, tDb, t1N);
  if(opt.load){ const P2 = [], PD = []; for(let j = 0; j <= 120; j++){ const tj = tG*j/120; P2.push(W(gx(tj), gy(Fy2(tj)), 0.01)); PD.push(W(gx(tj), gy(2*Fy(tj)), 0.01)); }
    root.add(new T.Line(new T.BufferGeometry().setFromPoints(P2), lm(0x6a3fb5)));
    const dl = new T.Line(new T.BufferGeometry().setFromPoints(PD), new T.LineDashedMaterial({color:0x8a94a6, dashSize:0.012, gapSize:0.009})); dl.computeLineDistances(); root.add(dl);
    t2N.position.copy(W(gx(1.15), gy(Fy2(1.15)))); tDb.position.copy(W(gx(1.0), gy(2*Fy(1.0)))); t1N.position.copy(W(gx(0.62), gy(Fy(0.62)))); }
  /* 기울기 삼각형 (Δα, ΔF_y): 파란 구간은 크게, 빨간 구간은 거의 0 */
  const tri = (t1, t2, col) => { const F1 = Fy(t1), F2 = Fy(t2), l = new T.Line(new T.BufferGeometry().setFromPoints([W(gx(t1), gy(F1), 0.01), W(gx(t2), gy(F1), 0.01), W(gx(t2), gy(F2), 0.01)]), new T.LineDashedMaterial({color:col, dashSize:0.008, gapSize:0.006}));
    l.computeLineDistances(); root.add(l); const da = new T.Object3D(), df = new T.Object3D(); da.position.copy(W((gx(t1) + gx(t2))/2, gy(F1))); df.position.copy(W(gx(t2), (gy(F1) + gy(F2))/2)); root.add(da, df); return {l, da, df, t2}; };
  const triB = tri(0.06*tMax, 0.24*tMax, 0x2f6fd0), triR = tri(0.72*tMax, 0.96*tMax, 0xe5482f); if(opt.load) [triB, triR].forEach(q => q.l.parent.remove(q.l));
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
    [triB, triR].forEach(q => { q.l.visible = q.da.visible = q.df.visible = !opt.load && t >= q.t2; }); }
  pose(0.75);
  return { root, pose,
    legends:[
      { obj:headTag, text:'휠 평면', color:'#3a4550', anchor:[0, 0, 0], dx:8, dy:-12 },
      { obj:travelTag, text:'진행 방향', color:'#2f6fd0', anchor:[0, 0, 0], dx:-2, dy:-14, end:true },
      { obj:alTag, text:'α', color:'#3a4550', anchor:[0, 0, 0], dx:-2, dy:0, end:true },
      { obj:stickTag, text:'점착 영역', color:'#2f6fd0', anchor:[0, 0, 0], dx:14, dy:-18, end:true },
      { obj:slipTag, text:'미끄럼 영역', color:'#c0392b', anchor:[0, 0, 0], dx:14, dy:30 },
      { obj:FaTag, text:'횡력 F_y', color:'#2f6fd0', anchor:[0, 0, 0], dx:8, dy:6 },
      { obj:axX, text:'슬립각 α', color:'#3a4550', anchor:[0, 0, 0], dx:0, dy:16, end:true },
      { obj:axY, text:'횡력 F_y', color:'#3a4550', anchor:[0, 0, 0], dx:-8, dy:0, rot:true },
      { obj:triB.da, text:'Δα', color:'#2f6fd0', anchor:[0, 0, 0], dx:-8, dy:10 },
      { obj:triB.df, text:'ΔF_y', color:'#2f6fd0', anchor:[0, 0, 0], dx:5, dy:0 },
      { obj:triR.df, text:'ΔF_y ≈ 0', color:'#c0392b', anchor:[0, 0, 0], dx:-46, dy:24 },
      { obj:limTag, text:'한계 μ × 압력', color:'#5b6270', anchor:[0, 0, 0], dx:-6, dy:30, end:true },
      { obj:rlTag, text:'구름 방향', color:'#3a4550', anchor:[0, 0, 0], dx:-8, dy:4, end:true },
    ].filter(l => !opt.load || ![triB.da, triB.df, triR.df].includes(l.obj)).concat(opt.load ? [
      { obj:t1N, text:'하중 F_z', color:'#2f6fd0', anchor:[0, 0, 0], dx:6, dy:12 },
      { obj:t2N, text:'하중 2F_z', color:'#6a3fb5', anchor:[0, 0, 0], dx:0, dy:12, end:true },
      { obj:tDb, text:'F_z 곡선 × 2', color:'#5b6270', anchor:[0, 0, 0], dx:-40, dy:-12 },
    ] : []) };
}
/* ============================================================
   「접지와 그립」 그림 1 (12-09 시안, pilot/grip.html): 고무 마찰 = 접착 + 히스테리시스
   - 왼쪽: 옆에서 본 바퀴. 왼쪽으로 구르며(구동) 접지면에서 노면이 고무를 앞으로 붙잡는 마찰력
   - 오른쪽: 접지면 원형 확대. 구동 중 고무는 노면에 대해 뒤쪽(오른쪽)으로 조금씩 미끄러짐.
     고무 밑면 h(x): 요철 오르막 면은 바로 따라 오르고, 내리막 면에서는 늦게 펴져 기울기 s 보다 빨리 내려오지 못함
     (점탄성 지연을 그림으로: 고무가 가는 방향으로 훑으며 h(x) = max(노면(x), h(x − dx) − s·dx))
     → 닿은 곳(초록) = 접착. 오르막 면을 미는 압력(주황, 면에 수직)의 가로 성분이 모두 왼쪽 = 히스테리시스 마찰
   - 정상 상태로 미끄러지므로 변형 모양은 노면에 대해 그대로이고, 고무 속 점만 오른쪽으로 흘러감. 요철 · 변형 크기는 그림용 값
   ============================================================ */
function GRIP_RUB_BUILD(kit){
  const { T, scene } = kit;
  const root = new T.Group(); scene.add(root);
  const W = (x, y) => new T.Vector3(-x, y, 0);   /* 화면 오른쪽 = +x */
  const mat = (c, o) => new T.MeshBasicMaterial(Object.assign({color:c, side:T.DoubleSide, depthTest:false, depthWrite:false}, o || {}));
  const add = (o, r) => { o.renderOrder = r; root.add(o); return o; };
  const lineObj = (pts, c, r) => add(new T.Line(new T.BufferGeometry().setFromPoints(pts.map(p => W(p[0], p[1]))), new T.LineBasicMaterial({color:c, depthTest:false})), r);
  const triGeo = tris => new T.BufferGeometry().setFromPoints(tris.map(p => W(p[0], p[1])));
  const triMesh = (tris, m, r) => add(new T.Mesh(triGeo(tris), m), r);
  const ribbon = (pts, w) => { const v = []; for(let i = 0; i < pts.length - 1; i++){ const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0)/L*w/2, ny = (x1 - x0)/L*w/2;
    v.push([x0 + nx, y0 + ny], [x0 - nx, y0 - ny], [x1 + nx, y1 + ny], [x0 - nx, y0 - ny], [x1 - nx, y1 - ny], [x1 + nx, y1 + ny]); } return v; };
  const arrowTris = (p0, p1, w, hl) => { const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy), ux = dx/L, uy = dy/L, b = [p1[0] - ux*hl, p1[1] - uy*hl], hw = Math.max(w*1.6, hl*0.55);
    return ribbon([p0, b], w).concat([[b[0] - uy*hw, b[1] + ux*hw], [b[0] + uy*hw, b[1] - ux*hw], p1]); };
  const tag = (x, y) => { const o = new T.Object3D(); o.position.copy(W(x, y)); root.add(o); return o; };
  const circ = (cx, cy, r, n) => Array.from({length:(n || 96) + 1}, (_, j) => [cx + r*Math.cos(j/(n || 96)*2*Math.PI), cy + r*Math.sin(j/(n || 96)*2*Math.PI)]);
  /* ---- 왼쪽: 옆에서 본 바퀴 (REF4 20.0 × 7.0-13 비율: 휠 반지름 / 타이어 반지름 = 0.65) ---- */
  const GY = 0.16, R = 0.25, dP = 0.012, C = [0.38, GY + R - dP], hP = 0.095;   /* hP = 3D 모델 접지면 반길이(눌림 20 mm, 크기 맞춤 뒤) */
  triMesh([[0.04, GY], [0.72, GY], [0.72, GY - 0.05], [0.04, GY], [0.72, GY - 0.05], [0.04, GY - 0.05]], mat(0xdfe3ea), 1);
  lineObj([[0.04, GY], [0.72, GY]], 0x3a4550, 3);
  /* 12-11: 노면 무늬(짧은 세로 줄)가 노면 속도로 오른쪽(뒤)으로 흐름 = 한 주기에 LG1·sT, 접지면 트레드와 같은 속도. 양 끝은 흐려짐 */
  const NMK = 20, mkG = new T.BufferGeometry(); mkG.setAttribute('position', new T.BufferAttribute(new Float32Array((NMK + 2)*6), 3)); mkG.setAttribute('color', new T.BufferAttribute(new Float32Array((NMK + 2)*6), 3));
  add(new T.LineSegments(mkG, new T.LineBasicMaterial({vertexColors:true, depthTest:false})), 2);
  const mkC0 = new T.Color(0xdfe3ea), mkC1 = new T.Color(0x8a94a6), mkC = new T.Color();
  const marks = u => { const sp = LG1*sT/NMK, off = (LG1*sT*u) % sp, P = mkG.attributes.position.array, Cc = mkG.attributes.color.array; let k = 0;
    for(let j = -1; j <= NMK; j++){ const x = 0.04 + off + j*sp; if(x < 0.04 || x > 0.72) continue; const e = Math.min(1, Math.min(x - 0.04, 0.72 - x)/0.06); mkC.copy(mkC0).lerp(mkC1, e);
      const a = W(x, GY - 0.006), b = W(x - 0.012, GY - 0.044); P.set([a.x, a.y, a.z, b.x, b.y, b.z], k*6); Cc.set([mkC.r, mkC.g, mkC.b, mkC.r, mkC.g, mkC.b], k*6); k++; }
    mkG.setDrawRange(0, k*2); mkG.attributes.position.needsUpdate = mkG.attributes.color.needsUpdate = true; };
  /* 바퀴: 타이어 · 휠 카드의 3D 모델(TIRE_LOAD_BUILD 맨몸: 하중으로 눌린 타이어 + 구동 토크로 휜 고무 결 + REF4 휠)을 그대로 씀.
     모델 앞(−x) → 화면 왼쪽이 되게 x 를 뒤집고, 크기는 타이어 반지름 R 에 맞춤. 모델 땅(y = 0) = GY */
  const LG1 = 0.9, TL = TIRE_LOAD_BUILD(kit, { bare:true, kap:2*Math.PI*SUSP_W.R0/LG1 - 1 }), sT = R/SUSP_W.R0;   /* 12-11: 노면 한 바퀴 LG1 = 0.9 m (κ 0.84, 최대 비틀림 45.6°, 작은 바퀴라 크게) */ scene.remove(TL.root); root.add(TL.root); TL.root.renderOrder = 0;
  TL.root.scale.set(-sT, sT, sT); TL.root.position.set(-C[0] + sT*SUSP_W.F[0], GY, -sT*SUSP_W.F[2]);
  triMesh(ribbon([[C[0] + hP, GY + 0.002], [C[0] - hP, GY + 0.002]], 0.008), mat(0x2f6fd0), 5);   /* 접지면 */
  /* 타이어 · 휠 카드처럼 접지면 가운데에서 두 머리가 맞닿음: 마찰력(노면 → 타이어, 앞 = 왼쪽) · 타이어가 노면을 미는 힘(뒤 = 오른쪽), 작용 · 반작용 */
  const LF = 0.16;
  triMesh(arrowTris([C[0] + LF, GY - 0.028], [C[0], GY - 0.028], 0.012, 0.04), mat(0x2f6fd0), 6);
  triMesh(arrowTris([C[0] - LF, GY - 0.028], [C[0], GY - 0.028], 0.012, 0.04), mat(0x237a3d), 6);
  triMesh(arrowTris([C[0] + 0.13, C[1] + R + 0.09], [C[0] - 0.13, C[1] + R + 0.09], 0.006, 0.03), mat(0x3a4550), 6);
  const tFr = tag(C[0] + 0.01, GY - 0.028), tPu = tag(C[0] - 0.01, GY - 0.028), tTr = tag(C[0], C[1] + R + 0.09), tPatch = tag(C[0] + 0.07, GY - 0.06);
  /* ---- 원형 확대: 작은 원(접지면) → 큰 원, 바깥 접선 두 개로 이음 ---- */
  const c1 = [C[0], GY + 0.004], r1 = 0.055, Z = [1.25, 0.60], RZ = 0.47;
  lineObj(circ(c1[0], c1[1], r1, 48), 0x5b6270, 7); lineObj(circ(Z[0], Z[1], RZ, 160), 0x5b6270, 7);
  { const dx = Z[0] - c1[0], dy = Z[1] - c1[1], L = Math.hypot(dx, dy), g = Math.acos((r1 - RZ)/L), a0 = Math.atan2(dy, dx);
    [g, -g].forEach(s => { const nx = Math.cos(a0 + s), ny = Math.sin(a0 + s); lineObj([[c1[0] + r1*nx, c1[1] + r1*ny], [Z[0] + RZ*nx, Z[1] + RZ*ny]], 0x8a94a6, 0); }); }
  /* 노면 요철 (세 가지 크기) 과 고무 밑면 */
  const road = x => Z[1] - 0.12 + 0.060*Math.sin(2*Math.PI*x/0.36 + 0.6) + 0.020*Math.sin(2*Math.PI*x/0.13 + 1.9) + 0.007*Math.sin(2*Math.PI*x/0.05 + 0.3);
  const dX = 0.002, X0 = Z[0] - RZ - 0.5, NX = Math.round((2*RZ + 0.5)/dX), xs = [], rd = [], hh = []; let hp = road(X0);
  for(let i = 0; i <= NX; i++){ const x = X0 + i*dX, r = road(x), h = Math.max(r, hp - 0.75*dX); xs.push(x); rd.push(r); hh.push(h); hp = h; }
  const i0 = Math.round(0.5/dX), chord = x => Math.sqrt(Math.max(0, RZ*RZ - (x - Z[0])**2));
  const xsZ = xs.slice(i0), rdZ = rd.slice(i0), hZ = hh.slice(i0);
  /* 노면: 원 아래끝 ~ 노면 */
  { const v = []; for(let i = 0; i < xsZ.length - 1; i++){ const q = [i, i + 1].map(k => { const x = xsZ[k], c = chord(x), lo = Z[1] - c, hi = Math.min(Math.max(rdZ[k], lo), Z[1] + c); return [[x, lo], [x, hi]]; }); v.push(q[0][0], q[0][1], q[1][0], q[0][1], q[1][1], q[1][0]); } triMesh(v, mat(0xc3c8d1), 1); }
  { const v = []; for(let i = 0; i < xsZ.length; i++){ const c = chord(xsZ[i]); if(c > 0 && rdZ[i] > Z[1] - c && rdZ[i] < Z[1] + c) v.push([xsZ[i], rdZ[i]]); } lineObj(v, 0x3a4550, 4); }
  /* 고무: 밑면 h ~ 원 위끝 */
  { const v = []; for(let i = 0; i < xsZ.length - 1; i++){ const q = [i, i + 1].map(k => { const x = xsZ[k], c = chord(x), hi = Z[1] + c, lo = Math.min(Math.max(hZ[k], Z[1] - c), hi); return [[x, lo], [x, hi]]; }); v.push(q[0][0], q[0][1], q[1][0], q[0][1], q[1][1], q[1][0]); } triMesh(v, mat(0xb3b9c4), 2); }
  { const v = []; for(let i = 0; i < xsZ.length; i++){ const c = chord(xsZ[i]); if(c > 0 && hZ[i] > Z[1] - c && hZ[i] < Z[1] + c) v.push([xsZ[i], hZ[i]]); } lineObj(v, 0x161b26, 4); }
  /* 고무 속 변형 선: 밑면 모양이 깊이에 따라 매끄러워지며 줄어듦. 그 위로 고무 속 점이 오른쪽으로 흘러감 */
  const smooth = (arr, wN) => arr.map((_, i) => { let s = 0, n = 0; for(let k = Math.max(0, i - wN); k <= Math.min(arr.length - 1, i + wN); k++){ s += arr[k]; n++; } return s/n; });
  const hbar = hZ.reduce((s, v) => s + v, 0)/hZ.length, DL = [0.04, 0.08, 0.125].map((d, k) => { const sm = smooth(hh, 8 + 10*k).slice(i0), f = Math.exp(-d/0.07); return sm.map(v => hbar + d + 0.02 + (v - hbar)*f); });
  DL.forEach(ys => { const v = []; for(let i = 0; i < xsZ.length; i += 2){ const c = chord(xsZ[i]); if(c > 0 && ys[i] > Z[1] - c && ys[i] < Z[1] + c) v.push([xsZ[i], ys[i]]); } add(new T.Line(new T.BufferGeometry().setFromPoints(v.map(p => W(p[0], p[1]))), new T.LineBasicMaterial({color:0x5b6270, transparent:true, opacity:0.55, depthTest:false})), 3); });
  const DX = 0.09, dotM = mat(0x3a4550), dots = []; DL.forEach((ys, k) => { for(let j = 0; j < Math.ceil(2*RZ/DX) + 2; j++){ const m = add(new T.Mesh(new T.CircleGeometry(0.0065, 12), dotM), 4); dots.push({m, k, j}); } });
  /* 접착(초록 띠) · 히스테리시스 압력(주황 화살표) */
  const segs = []; { let cur = null; for(let i = 0; i < xsZ.length; i++){ const c = chord(xsZ[i]), inside = c > 0.02 && rdZ[i] > Z[1] - c + 0.01 && rdZ[i] < Z[1] + c - 0.01, on = inside && hZ[i] - rdZ[i] < 1e-6;
    if(on){ if(!cur){ cur = []; segs.push(cur); } cur.push([xsZ[i], rdZ[i]]); } else cur = null; } }
  segs.filter(s => s.length > 2).forEach(s => triMesh(ribbon(s, 0.009), mat(0x1a9a6c), 5));
  const slope = i => (rdZ[Math.min(i + 1, rdZ.length - 1)] - rdZ[Math.max(i - 1, 0)])/(2*dX);
  const arr = []; let lastX = -9; for(let i = 0; i < xsZ.length; i++){ const c = chord(xsZ[i]), sl = slope(i); if(!(c > 0.06 && hZ[i] - rdZ[i] < 1e-6 && sl > 0.45 && xsZ[i] - lastX > 0.028)) continue;
    lastX = xsZ[i]; const n = Math.hypot(sl, 1), nx = -sl/n, ny = 1/n, Lr = 0.045*Math.min(1, sl/1.4) + 0.015, p0 = [xsZ[i] + nx*0.006, rdZ[i] + ny*0.006]; arr.push({p0, p1:[p0[0] + nx*Lr, p0[1] + ny*Lr]}); }
  arr.forEach(a => triMesh(arrowTris(a.p0, a.p1, 0.006, 0.018), mat(0xc86400), 6));
  /* 고무가 미끄러지는 방향 · 마찰력 */
  triMesh(arrowTris([Z[0] - 0.13, Z[1] + 0.30], [Z[0] + 0.13, Z[1] + 0.30], 0.006, 0.03), mat(0x3a4550), 6);
  triMesh(arrowTris([Z[0] + 0.11, Z[1] + 0.16], [Z[0] - 0.15, Z[1] + 0.16], 0.012, 0.04), mat(0x2f6fd0), 6);
  const tSl = tag(Z[0], Z[1] + 0.30), tFz = tag(Z[0] - 0.15, Z[1] + 0.16);
  const big = segs.filter(s => s.length > 2).sort((p, q) => q.length - p.length)[0] || [[Z[0], Z[1]]], tAd = tag(...big[Math.floor(big.length/2)]);
  const aH = arr.slice().sort((p, q) => Math.abs(p.p0[0] - Z[0] + 0.15) - Math.abs(q.p0[0] - Z[0] + 0.15))[0], tHy = aH ? tag(...aH.p1) : tag(Z[0], Z[1]);
  let gBest = null; { let s = -1; for(let i = 0; i < xsZ.length; i++){ const c = chord(xsZ[i]), g = hZ[i] - rdZ[i]; if(c > 0.25 && g > s){ s = g; gBest = [xsZ[i], (hZ[i] + rdZ[i])/2]; } } } const tGap = tag(...gBest);
  const tRoad = tag(Z[0] + 0.20, Z[1] - 0.36);
  function pose(u){ TL.pose(u); marks(u);   /* 바퀴: 한 주기에 한 바퀴, 왼쪽으로 구름 · 노면 무늬 흐름 */
    const sh = u*DX*3; dots.forEach(d => { const x = Z[0] - RZ - DX + ((d.j*DX + sh + d.k*DX*0.33) % ((Math.ceil(2*RZ/DX) + 2)*DX)), i = Math.round((x - xsZ[0])/dX), c = chord(x);
      const ok = i >= 0 && i < xsZ.length && c > 0 && Math.abs(DL[d.k][i] - Z[1]) < c - 0.008; d.m.visible = ok; if(ok) d.m.position.copy(W(x, DL[d.k][i])); }); }
  pose(0);
  return { root, pose,
    callouts:[ { name:'접지면', at:v => v.copy(W(C[0] - 0.03, GY + 0.003)), side:'L' } ],
    legends:[
      { obj:tTr, text:'진행 방향', color:'#3a4550', anchor:[0, 0, 0], dx:0, dy:-14 },
      { obj:tFr, text:'마찰력', color:'#2f6fd0', anchor:[0, 0, 0], dx:2, dy:20 },
      { obj:tPu, text:'타이어가 노면을 미는 힘', color:'#237a3d', anchor:[0, 0, 0], dx:-2, dy:20, end:true },
      { obj:tSl, text:'고무가 미끄러지는 방향', color:'#3a4550', anchor:[0, 0, 0], dx:-60, dy:-14 },
      { obj:tFz, text:'마찰력', color:'#2f6fd0', anchor:[0, 0, 0], dx:-6, dy:0, end:true },
      { obj:tAd, text:'접착', color:'#14805a', anchor:[0, 0, 0], dx:-12, dy:-16 },
      { obj:tHy, text:'히스테리시스', color:'#b45a00', anchor:[0, 0, 0], dx:-8, dy:-14, end:true },
      { obj:tGap, text:'늦게 펴짐', color:'#5b6270', anchor:[0, 0, 0], dx:-6, dy:-12, end:true },
      { obj:tRoad, text:'노면 요철', color:'#3a4550', anchor:[0, 0, 0], dx:0, dy:0 },
    ] };
}
/* ============================================================
   「차체란?」 그림 (2026-12-03 시안 3, pilot/chassis.html)
   - 장면: 차가 달리며 앞 왼쪽 바퀴가 연석(사다리꼴)을 넘음. 카메라 · 차는 제자리, 땅 · 연석 · 점선이 뒤로 흐름, 바퀴가 돎.
     연석은 앞바퀴를 넘은 뒤 흐려지며 사라짐 (뒷바퀴는 안 밟음)
   - 프레임 색 = 단계 (① 연한 빨강 · ② 연한 파랑). 앞 끝 · 뒤 끝에 기울기 표시(수직 점선 + 프레임 축 실선 + 각도 숫자).
     ① 앞 · 뒤 기울기 같음(한 덩어리로 기움) ② 앞만 크게 기울고 뒤는 거의 수평 = 비틀림. 쇽업소버(스프링 · 댐퍼) = 주황, 네 코너 모두
   - 차체 자세 = 준정적 비틀림(warp) 모델: 네 바퀴 휠레이트 같음, 연석 높이 h 를 차체 강체 운동(롤 · 피치)과 스프링 변위와 프레임 비틀림이 나눠 받음
       스프링 변위 w = (1 - f)·h/4 : 앞 왼쪽 · 뒤 오른쪽 눌림, 앞 오른쪽 · 뒤 왼쪽 늘어남 (대각 하중 이동)
       f = 프레임이 받는 몫 (① 0 = 강성 충분, ② 0.98 = 강성 부족, 과장)
       앞 차체 롤 = (h - 2w)/(2b), 뒤 차체 롤 = w/b, 차이 = 프레임 비틀림
     → ② 에서는 스프링 · 댐퍼가 덜 움직이고(하중이 스프링으로 덜 감) 앞 차체가 더 기울어 바퀴도 더 기욺
   - 앞 두 코너 = REF4 부품 · 하드포인트 기구학(suspKin), 접지점 높이를 연석 윤곽(바퀴 반지름으로 굴린 값)에 맞춰 풂. 오른쪽 = 왼쪽을 z 로 뒤집음
   - 동적 거동(댐퍼 속도 힘 · 튐)은 넣지 않음. 접지면 폭 = 그림용 값 (바퀴가 땅에 대해 기운 만큼 줄임)
   ============================================================ */
const CH_T = { S:5.5, P:13, H:0.11, F:[0, 0.98], V:0.40, X0:2.55,   /* 12-04: 연석이 바퀴 가까이(x 2.55)에서 0.25 s 만에 나타남, 한 바퀴 5.5 s. 약한 차체 F 0.8 → 0.9 → 0.98 (12-08 더 무름) */
  ST:['강성 충분: 스프링 · 댐퍼가 연석 높이를 받아 냄', '강성 부족: 프레임이 비틀려 스프링 · 댐퍼는 덜 움직이고 바퀴가 더 기욺',
    '서스펜션 없음: 연석을 오르내릴 때 차체와 함께 바퀴가 뜨고, 충격이 그대로 와 승차감이 나쁨', '서스펜션 있음: 서스펜션이 충격을 흡수해 차체는 일정, 네 바퀴는 노면에 붙고 승차감이 좋음'] };
CH_T.SC = 3*Math.PI*SUSP_W.R0/CH_T.V;   /* 「차체란?」 한 바퀴 시간 (12-08): 휠 1.5바퀴 ≈ 6.2 s (휠 살 · 볼트가 함께 맞는 반 바퀴 단위) */   CH_T.SS = 3*Math.PI*SUSP_W.R0/CH_T.V;   /* 「서스펜션이란?」 한 바퀴 시간 (12-08): 휠이 정확히 1.5바퀴(휠 살 6쌍 · 볼트 4개가 함께 맞는 반 바퀴 단위) 굴러 끝 · 시작이 이어짐 ≈ 6.2 s */
function CHASSIS_BUILD(kit, ST0, opt){ opt = opt || {};   /* opt.bare (12-10 「슬립각과 횡력」 그림 1): 차 · 서스만 (땅 · 연석 · 그림자 · 표시 없음), 정지 */   /* ST0 = 0 강성 충분 · 1 강성 부족 (그림 두 장, 같은 주기 · 같은 시계라 함께 연석을 넘음) */
  const { T, scene, M, part, ghost } = kit;
  const root = new T.Group(); scene.add(root);
  const V = (...a) => new T.Vector3(...a), cl = (t, a, b) => Math.min(b, Math.max(a, t));
  const { L, Rr, tubes, weld, r1, r2 } = FRAME_GEO(T), H = SUSP_HP.F;
  /* 프레임 비틀림 분포 (12-04): 강성이 약한 곳에 몰림. 프론트 롤후프(x 1.42) ~ 앞 서스 받침(Ab x 1.77) 칸 = 1, 그 뒤(메인 롤후프 포함) = 0.02 (길이당 비틀림 비).
     비트는 힘은 앞 서스 받침에서 들어오므로 그 앞(벌크헤드까지)은 비틀림이 더 늘지 않음 → 약한 차체는 앞 칸만 비틀리고 메인 롤후프는 거의 그대로. 강한 차체는 비틀림 0 */
  const xR = -0.10, xF = 2.18, xH = 1.42, xS = 1.77, KR = 0.02, yA = 0.30;   /* 12-08: 0.12 → 0.02, 메인 롤후프 기울기 1.44° → 0.41° (연석 최고점) */
  const cum = x => { x = cl(x, xR, xF); return KR*(Math.min(x, xH) - xR) + cl(x - xH, 0, xS - xH); }, frac = x => cum(x)/cum(xF);
  /* 프레임 비틀림: 뒤 끝 0, 앞으로 갈수록 큼, 축 = 높이 yA 의 차 중심선, + = 왼쪽(+z)이 올라감 */
  const tw = (v, th) => { const a = th*frac(v.x), c = Math.cos(a), s = Math.sin(a), y = v.y - yA, z = v.z; v.y = yA + c*y + s*z; v.z = -s*y + c*z; return v; };
  const twM = a => new T.Matrix4().makeTranslation(0, yA, 0).multiply(new T.Matrix4().makeRotationX(-a)).multiply(new T.Matrix4().makeTranslation(0, -yA, 0));
  /* 차체 강체 운동: 피치 pc(앞 올라감 +, 뒤 차축 x = 0 둘레) · 롤 ro(왼쪽 올라감 +) */
  const PX = opt.pivotX || 0;   /* 12-11 「하중 이동」 시안: 피치 중심 x (기본 0 = 뒤 차축) */
  const bodyM = (pc, ro) => new T.Matrix4().makeTranslation(PX, yA, 0).multiply(new T.Matrix4().makeRotationZ(pc)).multiply(new T.Matrix4().makeRotationX(-ro)).multiply(new T.Matrix4().makeTranslation(-PX, -yA, 0));
  const orange = kit.toon(0xf2a65a);
  /* 고스트 (REF4 메시): 모서리를 면 번호로 셈 → 단순화 메시의 잔선 없음 */
  const gLine = new T.LineBasicMaterial({color:kit.INK, transparent:true, opacity:0.26});   /* 짧은 모서리가 많은 부품은 점선이 점 가루처럼 보여 얇은 실선 */
  const ghostF = (geo, th) => { const g = new T.Group(); g.add(new T.Mesh(geo, kit.ghostFill));
    if(th) g.add(new T.LineSegments(geo.userData.inkPI && kit.featEdges ? kit.featEdges(geo, th) : new T.EdgesGeometry(geo, th), gLine)); return g; };
  /* 흐린 타이어 점선을 바퀴 둘레 각도 기준으로 (12-08): 선 거리 = k·θ(시작점) + 선 길이, k·π = 점선 주기의 정수배 → 반 바퀴 돌려도 점선 자리가 같음 (반복 이음새 없음) */
  const symDash = L => { const P = L.geometry.attributes.position, d = new Float32Array(P.count), pr = L.material.dashSize + L.material.gapSize, k = Math.round(Math.PI*SUSP_W.R0/pr)*pr/Math.PI;
    for(let i = 0; i + 1 < P.count; i += 2){ const ax = P.getX(i), ay = P.getY(i), th = (Math.atan2(ay, ax) + 2*Math.PI) % (2*Math.PI); d[i] = k*th; d[i + 1] = d[i] + Math.hypot(P.getX(i + 1) - ax, P.getY(i + 1) - ay, P.getZ(i + 1) - P.getZ(i)); }
    L.geometry.setAttribute('lineDistance', new T.BufferAttribute(d, 1)); };
  /* 스프링 코일 (REF4, ch_enc2.py 에서 잰 값): 축 · 기준 방향 · 몸통 쪽 끝 s0 · 로드 쪽 끝 s1 · 나선 피치 p · 위상 a */
  const coilPar = (c, ax, b1, s0, s1, p, a) => { const o = { c:V(...c), ax:V(...ax).normalize(), b1:V(...b1), s0, s1, p, a }; o.b2 = o.ax.clone().cross(o.b1); return o; };
  const CO_F = coilPar([1.5994, 0.61715, 0.16878], [0.00512, 0.01999, 0.99979], [0, 0.9998, -0.01999], -0.0645, 0.0567, -0.0197, -0.00002);
  const CO_R = coilPar([0.02917, 0.41999, 0.11914], [0.00268, 0.21596, 0.9764], [0, 0.9764, -0.21596], -0.06149, 0.05955, -0.02005, 0.0037);   /* ch_enc3.py */
  /* 흐려지게 할 수 있는 재질 (연석이 사라질 때) */
  const fadeable = obj => { const ms = []; obj.traverse(x => { if(!x.material) return; let m;
      if(x.material.isShaderMaterial){ const u0 = x.material.uniforms; m = new T.ShaderMaterial({ uniforms:{ uColor:u0.uColor, uPx:u0.uPx, uOrtho:u0.uOrtho, uOp:{value:1} }, vertexShader:x.material.vertexShader,
          fragmentShader:'uniform vec3 uColor; uniform float uOp; void main(){ gl_FragColor = vec4(uColor, uOp); }', side:T.BackSide, transparent:true }); m.userData.sh = 1; }
      else { m = x.material.clone(); m.transparent = true; m.userData.o0 = x.material.opacity; }
      x.material = m; ms.push(m); });
    return op => ms.forEach(m => { if(m.userData.sh) m.uniforms.uOp.value = Math.pow(cl((op - 0.96)/0.04, 0, 1), 2); else m.opacity = m.userData.o0*op; m.depthWrite = op > 0.99; }); };   /* 윤곽선(짙은 뒷면)은 늦게 진해짐: 같이 흐려지면 반투명 면 뒤로 비쳐 연석이 검게 보임 (12-04) */
  /* 프레임 + 서스 브래킷 막대: 비틀림 + 강체 운동을 따라 변형. 프레임 색 = 단계 (① 강성 충분 연한 빨강, ② 강성 부족 연한 파랑) */
  /* ST0 2 · 3 = 「서스펜션이란?」 시안 (12-08): 2 = 서스펜션 없음(바퀴가 차체에 고정, 강체 차가 뒤 차축 · 연석 바퀴로 들림), 3 = 서스펜션 있음(강성 충분과 같고 링크 · 스프링 · 댐퍼 라벨) */
  const RIG = ST0 === 2, SUS = ST0 >= 2, SP = SUS ? CH_T.SS : CH_T.SC;   /* SP = 이 그림의 한 바퀴 시간 */
  const DEF = [], FCOL = [0xf4bdb6, 0xb6cdef, 0xd3d7de, 0xd3d7de], frameMat = kit.toon(FCOL[ST0]);   /* 강성 충분 = 연한 빨강 · 강성 부족 = 연한 파랑 (지윤 지정 12-03) */
  const defPart = (g, mat, o) => { const p = part(g, mat, o || {edges:0}); root.add(p); DEF.push({ g, p, P0:Float32Array.from(g.attributes.position.array) }); return p; };
  defPart(weld('frame_all', tubes, ['M', 'F']).clone(), frameMat);
  const near = (p, a, b) => { const A = L(a), d = L(b).sub(A), t = cl(p.clone().sub(A).dot(d)/d.lengthSq(), 0, 1); return A.addScaledVector(d, t); };
  const PIV = V(1.5997, 0.5525, 0.2526), DIN = V(1.5997, 0.6312, 0.0485);   /* REF4 벨크랭크 축 구멍 · 댐퍼 안쪽 눈 (ref4car.glb 에서 잰 값) */
  /* 뒤 왼쪽 (REF4, ref4car.glb 에서 잰 값): 벨크랭크 축 구멍 · 댐퍼 안 · 바깥 눈 · 푸시로드 아래(로워 암) · 위(벨크랭크) 눈 */
  const RS = { PIV:V(0.0300, 0.3632, 0.2174), DIN:V(0.0297, 0.3968, 0.0237), DO0:V(0.0297, 0.4406, 0.2014), PA0:V(0.0297, 0.1940, 0.4895), PB0:V(0.0300, 0.4025, 0.2602) };
  const BR = [];
  [1, -1].forEach(sg => { const m = p => V(p.x, p.y, sg*p.z);
    [['UIf', 'Ab', 'As'], ['UIr', 'Fb', 'Fs'], ['LIf', 'Ab', 'As'], ['LIr', 'Fb', 'Fs']].forEach(([k, a, b]) => { const p = V(...H[k]), q = near(p, a, b); BR.push(cylBetweenG(T, m(p), m(q), 0.006, 10)); });
    if(!opt.armsOnly) BR.push(cylBetweenG(T, m(PIV), m(V(PIV.x, L('Ut').y, L('Ut').z)), 0.007, 10), cylBetweenG(T, m(DIN), m(V(DIN.x, L('Ut').y, DIN.z)), 0.006, 10)); });   /* opt.armsOnly (12-15 「순간 중심」 · 「A암」): A암만 남기고 타이로드 · 랙 · 푸시로드 · 벨크랭크 · 댐퍼와 그 브래킷을 뺌 */
  /* 뒤 서스 브래킷 막대: REF4 뒤 부착점 → 가장 가까운 프레임 관 */
  const nearAny = p => { let best = null, bd = 1e9; tubes.forEach(([A, B]) => { const d = B.clone().sub(A), t = cl(p.clone().sub(A).dot(d)/d.lengthSq(), 0, 1), q = A.clone().addScaledVector(d, t), e = q.distanceTo(p); if(e < bd){ bd = e; best = q; } }); return best; };
  [1, -1].forEach(sg => { const m = p => V(p.x, p.y, sg*p.z);
    ['UIf', 'UIr', 'LIf', 'LIr'].concat(opt.armsOnly ? [] : ['TRI']).map(k => V(...SUSP_HP_R[k])).concat(opt.armsOnly ? [] : [RS.PIV, RS.DIN]).forEach(p => { const q = nearAny(m(p)); if(q.distanceTo(m(p)) > 0.004) BR.push(cylBetweenG(T, m(p), q, 0.006, 10)); }); });
  if(opt.flOnly) BR.splice(0, BR.length, ...BR.filter(g => { g.computeBoundingBox(); const c = g.boundingBox.getCenter(V()); return c.x > 1.2 && c.z > 0; }));   /* 앞 왼쪽 코너만 보이는 그림: 다른 코너의 브래킷은 뺌 */
  if(!RIG) defPart(mergeGeo(T, BR), M.dark);   /* 서스펜션 없음: A암 · 벨크랭크 · 댐퍼 브래킷 막대도 없음 (12-08) */
  /* 땅 (고스트) + 흐르는 점선 3줄 */
  const gnd = ghost(new T.PlaneGeometry(3.95, 1.9).rotateX(-Math.PI/2).translate(1.225, 0, 0), 20); root.add(gnd);
  const gx0 = -0.75, gx1 = 3.20, dSp = SP*CH_T.V/Math.round(SP*CH_T.V/0.25),   /* 점선 간격: 한 바퀴에 달린 거리의 정수분의 1 → 끝 · 시작이 이어짐 */ dM = new T.MeshBasicMaterial({color:0x8a93a3}), dG = new T.PlaneGeometry(0.12, 0.012).rotateX(-Math.PI/2), dash = [];
  const dN = Math.floor((gx1 - gx0 - 0.12)/dSp), dSpan = dN*dSp;
  [-0.92, 0, 0.92].forEach(z => { for(let i = 0; i < dN; i++){ const m = new T.Mesh(dG, dM); m.position.set(0, 0.001, z); root.add(m); dash.push({ m, x0:i*dSp }); } });
  /* 연석: 사다리꼴 (경사 0.15 m + 윗면 + 경사 0.15 m), 왼쪽 바퀴 줄에만. 윗면 = 서스펜션이란? 0.30 m, 차체란? 0.60 m (12-08 늘림. 0.80 m 까지는 앞바퀴가 내려온 뒤 뒷바퀴에 닿기 전 0.3 m 동안 사라질 수 있음) */
  const cB = SUS ? 0.15 : 0.30, cA = cB + 0.15, cF = SUS ? 0.75 + cA : SUSP_W.F[0] - cA - 0.09, cH = CH_T.H, prof = x => { const a = Math.abs(x); return a >= cA ? 0 : a <= cB ? cH : cH*(cA - a)/(cA - cB); };
  const cs = new T.Shape(); cs.moveTo(-cA, 0); cs.lineTo(-cB, cH); cs.lineTo(cB, cH); cs.lineTo(cA, 0); cs.lineTo(-cA, 0);
  const curb = part(new T.ExtrudeGeometry(cs, { depth:0.34, bevelEnabled:false }).translate(0, 0, -0.17), M.dark, {edges:30}); curb.position.set(3, 0, 0.60); root.add(curb);
  const curbOp = fadeable(curb);
  /* 바퀴가 연석을 굴러 넘을 때 접지 높이 (바퀴 중심이 윤곽에서 반지름만큼 떨어진 높이 - 반지름) */
  const R0 = SUSP_W.R0, lift = dx => { let m = 0; for(let i = -40; i <= 40; i++){ const u = R0*i/40, p = prof(dx + u); if(p > 0) m = Math.max(m, p + Math.sqrt(R0*R0 - u*u) - R0); } return m; };
  const Y = V(0, 1, 0);
  /* 코너 (REF4): 왼쪽 좌표로 만들고, 오른쪽은 z 를 뒤집은 묶음. 코너 묶음 행렬 = 강체 운동 × 비틀림(코너 위치의 각) × 뒤집기
     앞 = 푸시로드가 어퍼 암에, 뒤 = 로워 암에 붙음. 쇽업소버만 주황 */
  const CAM = V(...SUSP_CAM).normalize();
  const CF = { H, W:SUSP_W.F, knu:() => [suspGeo(T, 'F_knu'), suspGeo(T, 'F_knb')], hubLocal:true, aU:'armU', aL:'armL', tie:'tie', rp:'rp', push:'pushF', bc:'bcF', shU:'shUF', shL:'shLF', coil:'coilF', CO:CO_F, pushOn:'U',
    PIV, DIN, PA0:V(1.5997, 0.3606, 0.4638), PB0:V(1.5997, 0.5680, 0.3141), DO0:V(1.6000, 0.6237, 0.2515) };
  const CR = { H:SUSP_HP_R, W:SUSP_W.R, knu:() => [r4Geo(T, 'knuR')], hubLocal:false, aU:'armUR', aL:'armLR', tie:'toeR', rp:null, push:'pushR', bc:'bcR', shU:'shUR', shL:'shLR', coil:'coilR', CO:CO_R, pushOn:'L',
    PIV:RS.PIV, DIN:RS.DIN, PA0:RS.PA0, PB0:RS.PB0, DO0:RS.DO0 };
  function corner(sg, path, C){ const H = C.H, CO = C.CO, PIV = C.PIV, DIN = C.DIN, [cx, cy, cz] = C.W, K = suspKin(T, H), G = new T.Group(); G.matrixAutoUpdate = false; root.add(G);
    const mat = orange;   /* 노랑(주황) = 쇽업소버(스프링 · 댐퍼)만, 네 코너 모두 */
    const kn = new T.Group(); kn.matrixAutoUpdate = false; G.add(kn);
    C.knu().forEach(g => kn.add(part(g, M.dark, {edges:35})));
    const cg = new T.Group(); cg.position.set(cx, cy, cz); cg.quaternion.setFromUnitVectors(V(0, 0, 1), CAM); kn.add(cg);
    const spin = new T.Group(); cg.add(spin); if(SUS) spin.add(part(r4Geo(T, 'rim'), kit.toon(0xeef1f5, {side:T.DoubleSide}), {edges:75}), part(tireGeo(T, 48), kit.toon(0x3b4049), {edges:0}));   /* 「서스펜션이란?」 두 그림: 바퀴 불투명 (뜨는 게 잘 보이게, 12-08) */
    else { const tG = ghost(tireGeo(T, 48), 40); symDash(tG.children[1]); spin.add(ghostF(r4Geo(T, 'rim'), 75), tG); }
    if(C.hubLocal) spin.add(SUS ? part(r4Geo(T, 'hub'), M.steel, {edges:70}) : ghostF(r4Geo(T, 'hub'), 0)); else kn.add(SUS ? part(r4Geo(T, 'hubR'), M.steel, {edges:70}) : ghostF(r4Geo(T, 'hubR'), 0));
    const r0 = K.solve(0, 0), armQ0 = { U:r0.UBJ.clone(), L:r0.LBJ.clone() }, arm = {};
    ['U', 'L'].forEach(k => { const g = part(opt.armsOnly && C.aU === 'armU' && k === 'U' ? armPlainGeo(T) : r4Geo(T, C['a' + k]), M.steel, {edges:30}); g.matrixAutoUpdate = false; G.add(g); arm[k] = g; });
    const hingeM = (k, q) => { const A = V(...H[k + 'If']), a = V(...H[k + 'Ir']).sub(A).normalize(), v0 = armQ0[k].clone().sub(A), v1 = q.clone().sub(A);
      v0.addScaledVector(a, -v0.dot(a)); v1.addScaledVector(a, -v1.dot(a)); const th = Math.atan2(a.dot(v0.clone().cross(v1)), v0.dot(v1));
      return new T.Matrix4().makeTranslation(A.x, A.y, A.z).multiply(new T.Matrix4().makeRotationAxis(a, th)).multiply(new T.Matrix4().makeTranslation(-A.x, -A.y, -A.z)); };
    const tie = ghostF(r4Geo(T, C.tie), 40); tie.matrixAutoUpdate = false; G.add(tie); const rpG = C.rp ? ghostF(r4Geo(T, C.rp), 40) : null; if(rpG) G.add(rpG);
    /* 푸시로드 (어퍼 암 탭 → 벨크랭크) · 벨크랭크 (x 축 둘레) · 댐퍼 (몸통 = 안쪽 끝 중심으로 돎, 로드 쪽 = 벨크랭크 끝을 따라감) */
    const PA0 = C.PA0, PB0 = C.PB0, DO0 = C.DO0, Lp = PA0.distanceTo(PB0);
    const push = part(r4Geo(T, C.push), M.steel, {edges:30}), bc = part(r4Geo(T, C.bc), M.steel, {edges:30}), shU = part(r4Geo(T, C.shU), mat, {edges:30}), shL = part(r4Geo(T, C.shL), mat, {edges:30});
    [push, bc, shU, shL].forEach(g => { g.matrixAutoUpdate = false; G.add(g); });
    /* 코일: 몸통 쪽 끝은 몸통과 함께, 로드 쪽 끝은 댐퍼가 줄어든 만큼 내려옴. 감긴 선의 중심(나선)만 늘이고 줄여 선 굵기는 그대로 */
    const coilG = r4Geo(T, C.coil).clone(), coil = part(coilG, mat, {edges:0}); coil.matrixAutoUpdate = false; G.add(coil);
    const cP0 = Float32Array.from(coilG.attributes.position.array), nV = cP0.length/3, cS = new Float32Array(nV), cD = new Float32Array(nV), cv = V(0, 0, 0);
    for(let i = 0; i < nV; i++){ cv.set(cP0[3*i], cP0[3*i + 1], cP0[3*i + 2]).sub(CO.c); const s = cv.dot(CO.ax), th = Math.atan2(cv.dot(CO.b2), cv.dot(CO.b1)), x = s - CO.a - CO.p*th/(2*Math.PI);
      cD[i] = x - CO.p*Math.round(x/CO.p); cS[i] = s; }   /* cD = 선 중심(나선)에서 축 방향으로 벗어난 양 */
    const coilSet = tr => { const k = (CO.s1 - CO.s0 - tr)/(CO.s1 - CO.s0), A = coilG.attributes.position.array;
      for(let i = 0; i < nV; i++){ const sc = cS[i] - cD[i], d = CO.s0 + k*(sc - CO.s0) + cD[i] - cS[i]; A[3*i] = cP0[3*i] + d*CO.ax.x; A[3*i + 1] = cP0[3*i + 1] + d*CO.ax.y; A[3*i + 2] = cP0[3*i + 2] + d*CO.ax.z; }
      coilG.attributes.position.needsUpdate = true; coilG.computeBoundingSphere(); };
    const rotYZ = (p, c, f) => { const y = p.y - c.y, z = p.z - c.z, C = Math.cos(f), S = Math.sin(f); return V(p.x, c.y + C*y - S*z, c.z + S*y + C*z); };
    let phi = 0; const link = (A, B, A0, B0) => new T.Matrix4().makeTranslation(A.x, A.y, A.z).multiply(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(B0.clone().sub(A0).normalize(), B.clone().sub(A).normalize()))).multiply(new T.Matrix4().makeTranslation(-A0.x, -A0.y, -A0.z));
    const up = V(0, -1, 0);
    function contact(M4){ const c = V(cx, cy, cz).applyMatrix4(M4), n = CAM.clone().transformDirection(M4), d = up.clone().addScaledVector(n, -up.dot(n)).normalize(); return { c, n, p:c.clone().addScaledVector(d, R0) }; }
    let thL = 0; const h0 = contact(r0.M).p.y;
    if(opt.armsOnly) [push, bc, shU, shL, coil, tie, rpG].forEach(g => { if(g) g.visible = false; });
    /* aC = 코너 위치의 프레임 비틀림 각, pc · ro = 차체 강체 피치 · 롤 (세계 기준), hT = 이 바퀴 밑 땅 높이, ang = 바퀴 회전각 */
    if(RIG){ [push, bc, shU, shL, coil, arm.U, arm.L, tie, rpG].forEach(g => { if(g) g.visible = false; });   /* 서스펜션 없음 (12-08 A안): A암 · 스프링 · 댐퍼 · 타이로드 없이 */
      /* 너클을 프레임에 용접된 짧은 관 3개(위 · 아래 볼조인트 → 가장 가까운 프레임 관, 대각 1개)로 고정 → 바퀴가 프레임의 일부로 보임 */
      const UB = r0.UBJ, LB = r0.LBJ, fU = nearAny(UB), fL = nearAny(LB), SG = [[UB, fU], [LB, fL], [UB, fL]].map(([a, b]) => kit.cylBetween(a, b, 0.011, 16));
      [UB, LB, fU, fL].forEach(q => SG.push(new T.SphereGeometry(0.014, 16, 12).translate(q.x, q.y, q.z)));
      G.add(part(mergeGeo(T, SG), frameMat, {edges:0})); }
    function set(aC, pc, ro, hT, ang, st, cb){   /* cb (12-14 「바퀴 각도」 그림): 캠버 표시용, 너클을 로워 볼조인트를 지나는 앞뒤 축 둘레로 돌림 (실제 조절 = 심 두께) */   /* st: 조향 (킹핀 축 = 아래 → 위 볼조인트 둘레 회전, 이 코너의 왼쪽 좌표 기준) */ const BM = bodyM(pc, sg*ro).multiply(twM(sg*aC)), f = th => contact(BM.clone().multiply(K.solve(th, 0).M)).p.y - (h0 + hT);
      if(!RIG) for(let i = 0; i < 12; i++){ const e = 1e-4, d = (f(thL + e) - f(thL - e))/(2*e), s = f(thL)/d; thL -= s; if(Math.abs(s) < 1e-7) break; }
      const r = K.solve(thL, 0), RS = st ? new T.Matrix4().makeTranslation(r.LBJ.x, r.LBJ.y, r.LBJ.z).multiply(new T.Matrix4().makeRotationAxis(r.UBJ.clone().sub(r.LBJ).normalize(), st)).multiply(new T.Matrix4().makeTranslation(-r.LBJ.x, -r.LBJ.y, -r.LBJ.z)) : null;
      const RC = cb ? new T.Matrix4().makeTranslation(r.LBJ.x, r.LBJ.y, r.LBJ.z).multiply(new T.Matrix4().makeRotationX(cb)).multiply(new T.Matrix4().makeTranslation(-r.LBJ.x, -r.LBJ.y, -r.LBJ.z)) : null, RQ = RC && RS ? RC.clone().multiply(RS) : (RC || RS);
      kn.matrix.copy(RQ ? RQ.clone().multiply(r.M) : r.M); kn.matrixWorldNeedsUpdate = true; spin.rotation.z = ang;
      const mU = hingeM('U', RC ? r.UBJ.clone().applyMatrix4(RC) : r.UBJ), mL = hingeM('L', r.LBJ); arm.U.matrix.copy(mU); arm.L.matrix.copy(mL); arm.U.matrixWorldNeedsUpdate = arm.L.matrixWorldNeedsUpdate = true;
      tie.matrix.copy(link(r.TRI, RQ ? r.TRO.clone().applyMatrix4(RQ) : r.TRO, r0.TRI, r0.TRO)); tie.matrixWorldNeedsUpdate = true;
      const PA = PA0.clone().applyMatrix4(C.pushOn === 'U' ? mU : mL), g2 = f2 => rotYZ(PB0, PIV, f2).distanceTo(PA) - Lp;
      for(let i = 0; i < 20; i++){ const e = 1e-5, d = (g2(phi + e) - g2(phi - e))/(2*e), s = g2(phi)/d; phi -= s; if(Math.abs(s) < 1e-9) break; }
      const PB = rotYZ(PB0, PIV, phi), DO = rotYZ(DO0, PIV, phi);
      push.matrix.copy(link(PA, PB, PA0, PB0)); bc.matrix.copy(new T.Matrix4().makeTranslation(0, PIV.y, PIV.z).multiply(new T.Matrix4().makeRotationX(phi)).multiply(new T.Matrix4().makeTranslation(0, -PIV.y, -PIV.z)));
      shU.matrix.copy(link(DIN, DO, DIN, DO0)); const q = new T.Quaternion().setFromUnitVectors(DO0.clone().sub(DIN).normalize(), DO.clone().sub(DIN).normalize());
      shL.matrix.copy(new T.Matrix4().makeTranslation(DO.x, DO.y, DO.z).multiply(new T.Matrix4().makeRotationFromQuaternion(q)).multiply(new T.Matrix4().makeTranslation(-DO0.x, -DO0.y, -DO0.z)));
      const tr = DO0.distanceTo(DIN) - DO.distanceTo(DIN); coilSet(tr); coil.matrix.copy(shU.matrix);
      [push, bc, shU, shL, coil].forEach(g => g.matrixWorldNeedsUpdate = true);
      G.matrix.copy(bodyM(pc, ro).multiply(twM(aC))); if(sg < 0) G.matrix.multiply(new T.Matrix4().makeScale(1, 1, -1)); G.matrixWorldNeedsUpdate = true;
      const ct = contact(BM.clone().multiply(r.M));
      /* travel = 댐퍼 눌림(+) · 늘어남(-), cam = 바퀴의 땅 기준 캠버 각(rad, 왼쪽 좌표: + = 위가 바깥) */
      return { p:V(ct.p.x, ct.p.y, sg*ct.p.z), cam:Math.asin(cl(ct.n.y, -1, 1)), travel:tr }; }
    const c00 = set(0, 0, 0, 0, 0);
    return { set, push, bc, shU, shL, coil, arm, tie, cam0:c00.cam, h0, G, kn, cg, spin, DIN, DO0 }; }   /* DIN · DO0 = 댐퍼 두 눈 (코너 묶음 좌표) */
  const FL = corner(1, true, CF), FR = corner(-1, false, CF), RL = corner(1, false, CR), RR = corner(-1, false, CR);
  /* 접지면 (그림용 폭) · 연석 반력 화살표 */
  const pM = new T.MeshBasicMaterial({color:0x2f6fd0, transparent:true, opacity:0.85, depthWrite:false, side:T.DoubleSide});
  const patch = () => { const m = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI/2), pM.clone()); m.renderOrder = 3; root.add(m); return m; };
  const pL = patch(), pR = patch(), pRL = patch(), pRR = patch(), PL = 0.11, PW = 0.17, KP = 7, cFull = new T.Color(0x2f6fd0), cLow = new T.Color(0xd8432b);   /* KP: 기운 각 1 rad 당 폭 감소 비율 (그림용) */
  /* 접지면: 바퀴가 땅에 대해 기운 만큼 폭을 줄이고, 줄어든 정도에 따라 파랑(그대로) → 빨강(많이 줄어듦) */
  const placePatch = (m, c, c0) => { const r = cl(1 - KP*Math.abs(c.cam - c0), 0.25, 1); m.position.set(c.p.x, c.p.y + 0.002, c.p.z); m.scale.set(PL, 1, PW*r); m.material.color.copy(cFull).lerp(cLow, (1 - r)/0.75); return r; };
  /* 접지면 % (폭 비율, 그림용 값): 접지면 옆에 같은 색 숫자 */
  const PG = [[pL, 12, 0, false], [pR, -12, 0, true], [pRL, 12, 0, false], [pRR, -10, -16, true]].map(([m, dx, dy, end]) => ({ obj:m, text:'100%', color:'#2f6fd0', anchor:[0, 0, 0], dx, dy, end }));   /* 선 · 라벨과 안 겹치게 자리 따로 */
  /* 바퀴 그림자 (「서스펜션이란?」, 12-08): 바로 위 빛의 흐린 타원. 땅(연석 바퀴는 연석 위)에 붙고, 바퀴가 뜨면 그대로 남고 옅어져 틈이 보임 */
  const shT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(0.55, 'rgba(0,0,0,0.75)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  const SH = SUS ? [0, 1, 2, 3].map(() => { const m = new T.Mesh(new T.PlaneGeometry(0.62, 0.34).rotateX(-Math.PI/2), new T.MeshBasicMaterial({map:shT, color:0x1f2530, transparent:true, opacity:0.4, depthWrite:false})); m.renderOrder = 2; root.add(m); return m; }) : [];
  const aM = new T.MeshBasicMaterial({color:0xc0392b}), ar = new T.Group(); ar.add(new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.20, 12).translate(0, 0.10, 0), aM), new T.Mesh(new T.ConeGeometry(0.035, 0.08, 16).translate(0, 0.24, 0), aM)); root.add(ar);
  const tagC = new T.Object3D(); root.add(tagC);
  /* 기울기 표시: 앞 끝(x 2.32) · 뒤 끝(x -0.26) 가운데에 수직 점선(땅 기준)과 프레임을 따라 도는 실선, 옆에 각도 숫자 */
  const TL = [2.32, -0.26].map(x => { const ref = new T.Line(new T.BufferGeometry().setFromPoints([V(x, 0.04, 0), V(x, 0.66, 0)]), new T.LineDashedMaterial({color:0x7c3aed, transparent:true, opacity:0.6, dashSize:0.02, gapSize:0.014}));
      ref.computeLineDistances(); root.add(ref); const ax = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 1, 8), new T.MeshBasicMaterial({color:0x7c3aed})); root.add(ax);
      const tag = new T.Object3D(); tag.position.set(x, 0.66, 0); root.add(tag); return { x, ax, tag, ref }; });
  const bb = 0.60, xFw = SUSP_W.F[0], xRw = SUSP_W.R[0];   /* 반 윤거 · 앞 차축 위치 */
  const LG = TL.map((o, i) => ({ obj:o.tag, text:(i ? '뒤 ' : '앞 ') + '0.0°', color:'#7c3aed', anchor:[0, 0, 0], dx:-14, dy:-10, end:true }));
  /* 튀는 움직임 (「서스펜션이란?」, 12-08): 차체가 연석 높이를 바로 따라가지 않고 출렁임. 한 바퀴(0 → SP)를 미리 계산해 두고 시각으로 꺼내 씀.
     서스펜션 없음 = 앞이 들린 높이 y 가 중력 + 타이어(땅에 닿을 때만 미는 스프링 · 작은 감쇠)로 움직임 → 연석을 오르면 튀어 오르고, 내려오면 떨어져 통통 튐.
     서스펜션 있음 = 차체 높이가 스프링 · 댐퍼(감쇠비 0.35)로 연석 높이를 따라가 한두 번 출렁이고 멈춤. 중력 · 진동수는 보이게 늦춘 그림용 값 */
  const DYN = SUS ? (() => { const dt = 0.0005, n = Math.ceil(SP/dt), Y = new Float32Array(n + 1), hf = t => lift(CH_T.X0 - CH_T.V*t - xFw);
    const G = 0.9, wT = 2*Math.PI*9, zT = 0.15, wS = 2*Math.PI*1.4, zS = 0.35; let y = RIG ? -G/(wT*wT) : 0, v = 0, hp = hf(0); Y[0] = y;
    for(let i = 1; i <= n; i++){ const hh = hf(i*dt), dh = (hh - hp)/dt; hp = hh;
      const acc = RIG ? (y < hh ? Math.max(0, wT*wT*(hh - y) + 2*zT*wT*(dh - v)) : 0) - G : wS*wS*(hh - y) + 2*zS*wS*(dh - v);
      v += acc*dt; y += v*dt; Y[i] = y; }
    return t => { const f = cl(t/dt, 0, n), i = Math.floor(f), j = Math.min(n, i + 1); return Y[i] + (Y[j] - Y[i])*(f - i); }; })() : null;
  const CD = SUS ? 0 : (SP - (CH_T.X0 - cF + 0.3)/CH_T.V)/2;   /* 차체란? 연석이 나오는 시점 (s): 연석이 나와서 다 사라지기까지를 한 바퀴 가운데에 둠 → 앞뒤 빈 길 시간이 같음 */
  const dbg = {};
  let last = null;
  function pose(u){ const t = u*SP, st = ST0, tau = t - CD, s = CH_T.V*t;   /* s = 달린 거리 */
    const xc = CH_T.X0 - CH_T.V*tau, h = lift(xc - xFw), hB = DYN ? DYN(t) : h, fr = SUS ? (RIG ? 1 : 0) : CH_T.F[st], w = RIG ? 0 : (1 - fr)*hB/4;   /* hB = 차체가 따라가는 높이 (튐 포함) */
    const ro = w/bb, aC = RIG ? 0 : (hB - 2*w)/(2*bb) - ro, a = aC/frac(xFw);
    let pc = Math.atan2(hB/2, xFw);   /* 서스펜션 없음: 강체 차가 뒤 두 바퀴 + 연석 바퀴로 섬 → 뒤 차축 둘레로 앞이 h 만큼 들림 (피치만, 롤 0) */
    if(RIG){ pc = Math.atan2(hB, xFw); for(let i = 0; i < 3; i++){ const c = FL.set(0, pc, 0, h, 0); pc += (FL.h0 + hB - c.p.y)/xFw; } }
    const BM = bodyM(pc, ro), key = hB.toFixed(6) + st;
    if(key !== last){ last = key; DEF.forEach(o => { const arr = o.g.attributes.position.array, v = V(0, 0, 0); for(let i = 0; i < arr.length; i += 3){ v.set(o.P0[i], o.P0[i + 1], o.P0[i + 2]); tw(v, a).applyMatrix4(BM); arr[i] = v.x; arr[i + 1] = v.y; arr[i + 2] = v.z; }
      o.g.attributes.position.needsUpdate = true; o.g.computeVertexNormals(); o.g.computeBoundingSphere(); }); }
    frameMat.color.setHex(FCOL[st]);
    if(SUS) TL.forEach(o => { o.ax.visible = o.ref.visible = false; });
    else TL.forEach((o, i) => { const A = tw(V(o.x, yA - 0.26, 0), a).applyMatrix4(BM), B = tw(V(o.x, yA + 0.36, 0), a).applyMatrix4(BM), d = B.clone().sub(A);
      o.ax.position.copy(A).add(B).multiplyScalar(0.5); o.ax.scale.set(1, d.length(), 1); o.ax.quaternion.setFromUnitVectors(Y, d.normalize());
      const deg = (ro + a*frac(o.x))*180/Math.PI; if(LG[i].el) LG[i].el.textContent = (i ? '뒤 ' : '앞 ') + deg.toFixed(1) + '°'; });
    const ang = -s/R0, cL = FL.set(aC, pc, ro, h, ang), cR = FR.set(aC, pc, ro, 0, ang), aR = a*frac(xRw), cRL = RL.set(aR, pc, ro, 0, ang), cRR = RR.set(aR, pc, ro, 0, ang);
    curb.position.x = xc; const op = cl(tau/0.25, 0, 1)*cl((xc - cF + 0.3)/0.3, 0, 1); curbOp(op);   /* cF = 앞바퀴가 연석 끝 경사를 다 내려온 위치 → 그 뒤 0.3 m 동안 사라짐 (뒷바퀴 닿기 전) */ curb.visible = op > 0.01;
    dash.forEach(o => { o.m.position.x = gx0 + 0.06 + ((o.x0 - s) % dSpan + dSpan) % dSpan; });
    [[pL, cL, FL], [pR, cR, FR], [pRL, cRL, RL], [pRR, cRR, RR]].forEach(([m, c, K], i) => { const up = c.p.y - K.h0 - (i ? 0 : h) > 0.004, r = up ? 0 : placePatch(m, c, K.cam0), e = PG[i].el;   /* 「서스펜션이란?」(SUS): % 대신 닿음 · 뜸만 */
      if(SUS){ if(!up){ m.scale.set(PL, 1, PW); m.material.color.copy(cFull); } m.material.opacity = 0; if(e){ e.textContent = up ? '뜸' : ''; e.style.color = '#d8432b'; } return; }   /* 뜬 바퀴 = 접지면 0 % */
      if(up){ m.position.set(c.p.x, 0.002, c.p.z); m.material.color.copy(cLow); } m.material.opacity = up ? 0 : 0.85;
      if(e){ e.textContent = Math.round(r*100) + '%'; e.style.color = '#' + m.material.color.getHexString(); } });
    SH.forEach((m, i) => { const c = [cL, cR, cRL, cRR][i], gy = i ? 0 : h, gap = Math.max(0, c.p.y - gy); m.position.set(c.p.x, gy + 0.003, c.p.z); m.material.opacity = 0.4*cl(1 - gap/0.12, 0.35, 1); m.scale.setScalar(1 + gap*1.5); });
    const k = h/cH; ar.position.set(cL.p.x, h - 0.30, cL.p.z + 0.25); ar.scale.setScalar(0.3 + 0.7*k); ar.visible = tagC.visible = !SUS && k > 0.03; tagC.position.set(cL.p.x, h - 0.18, cL.p.z + 0.25);
    Object.assign(dbg, { t, h, w, a, aC, ro, pc, trL:cL.travel, trR:cR.travel, trRL:cRL.travel, trRR:cRR.travel, camL:(cL.cam - FL.cam0)*180/Math.PI, camR:(cR.cam - FR.cam0)*180/Math.PI }); }
  pose(0);
  /* 12-11 「하중 이동」 시안: 차체를 피치 pc · 롤 ro 로 강체 회전(프레임은 행렬만), 네 바퀴는 땅(높이 0)에 닿게 서스를 풂. 반환 = 네 코너 접지 정보 [FL, FR, RL, RR] */
  function body(pc, ro, ang){ const BM = bodyM(pc, ro); DEF.forEach(o => { if(!o.fixed){ const arr = o.g.attributes.position.array; arr.set(o.P0); o.g.attributes.position.needsUpdate = true; o.g.computeVertexNormals(); o.g.computeBoundingSphere(); o.fixed = true; }
      o.p.matrixAutoUpdate = false; o.p.matrix.copy(BM); o.p.matrixWorldNeedsUpdate = true; }); last = null;
    return [FL, FR, RL, RR].map(K => K.set(0, pc, ro, 0, ang || 0)); }
  if(opt.bare){ [gnd, curb, ar, tagC, pL, pR, pRL, pRR].forEach(o => { o.visible = false; }); dash.forEach(o => { o.m.visible = false; }); SH.forEach(m => { m.visible = false; }); TL.forEach(o => { o.ax.visible = o.ref.visible = false; }); }
  return { root, pose, body, bodyM, corners:{ FL, FR, RL, RR },
    callouts:ST0 === 3 ? [   /* 「서스펜션이란?」: 핵심 구성 세 가지 (앞 왼쪽 코너) */
      { name:'링크 (A암)', obj:FL.arm.L, at:v => v.set(...H.LIf).lerp(V(...H.LBJ), 0.55) },
      { name:'스프링', obj:FL.coil, at:v => v.copy(CO_F.c) },
      { name:'댐퍼', obj:FL.shU, at:v => v.copy(DIN).lerp(CF.DO0, 0.12) },
    ] : [],   /* 서스 부품은 서스펜션 카드의 주인공이라 라벨 없음 (12-03 지윤) */
    legends:SUS ? [] : LG.concat(PG, [   /* 「서스펜션이란?」: 접지면 · 연석 반력 · 뜸 글자 모두 없음 (그림자 · 튐으로 보임, 12-08) */
      { obj:tagC, text:'연석 반력', color:'#c0392b', anchor:[0, 0, 0], dx:8, dy:0 },
      { obj:pL, text:'접지면', color:'#2f6fd0', anchor:[0, 0, 0], dx:-12, dy:14, end:true },
    ]),
    stages:[CH_T.ST[ST0]], stage:() => 0 };
}
/* 시안 (확정 전): 시범 페이지(pilot/)만 씀. 확정되면 INK_FIGS 로 옮겨야 카드에 들어감 */
/* ============================================================
   타이어 · 휠 카드 그림 시안 (12-09): 휠 · 타이어만 (허브 · 디스크 · 캘리퍼 · 너클 · 볼트 없음)
   - 하중이 실려 아래가 눌린 타이어: 접지면은 평평, 아래쪽 사이드월은 옆으로 불룩 (눌림 D = 그림용 값)
   - 굴러가는 동안 변형은 땅 쪽에 머물고 고무 결 선만 돎
   - 마찰력(접지면에서 앞으로) → 같은 크기의 힘이 휠 중심에서 차를 앞으로 밂
   ============================================================ */
/* 12-10: 타이어 변형(눌림 · 비틀림 · 전단)이 시작하는 반지름 = 휠 림 플랜지 바깥 끝 (r4Geo('rim') 최대 반지름 실측 180.1 mm).
   비드 자리(TIRE_PROF[0][0] = 168.5 mm)부터 플랜지 끝까지는 고무가 림에 물려 림과 같이 움직임 → 림 끝에서 고무 결 간격이 모두 같음 */
const TIRE_RF = 0.1801;
const TIRE_LD = { KAP:2*Math.PI*0.2632/1.1 - 1,   /* 12-11 지윤: 더 변형 → 노면 한 바퀴 1.3 → 1.1 m (κ 0.50, 최대 비틀림 28.5°) */
  D:0.02, S:0.001, W:0.6, KB:1.6, PER:15, S0:0.008, SP:0.035 };   /* D 눌림 · S 접지면 끝 부드럽게 · W 불룩 범위(rad) · KB 불룩 배율 · S0 사이드월 비틀림 · SP 접지면 전단 (그림용 값) */
function TIRE_LOAD_BUILD(kit, opt){ opt = opt || {};   /* opt.bare (12-09 「접지와 그립」 그림 1): 타이어 · 휠만 (땅 · 격자 · 접지면 점선 · 힘 화살표 · 라벨 없음) */
  const { T, part } = kit, root = new T.Group(); kit.scene.add(root);
  const [cx, , cz] = SUSP_W.F, RT = SUSP_W.R0, rbd = TIRE_PROF[0][0], h = RT - TIRE_LD.D, cl = v => Math.min(1, Math.max(0, v));
  const sp = x => TIRE_LD.S*Math.log1p(Math.exp(x/TIRE_LD.S));   /* 부드러운 max(x, 0): 접지면 앞 · 뒤 끝에서 트레드가 꺾이지 않고 땅으로 이어짐 */
  /* 바퀴 중심에서 본 각 th(바로 아래 = 0): 트레드는 땅(y = 0)까지 반지름 방향으로 들어가고, 사이드월은 비드(0) → 트레드(1) 비율 f 만큼 따라 들어가며 가운데가 옆으로 불룩 */
  const press = (src, dst) => { for(let i = 0; i < src.length; i += 3){ const x = src[i] - cx, y = src[i + 1] - h, z = src[i + 2] - cz, r = Math.hypot(x, y);
      if(r < 1e-6){ dst[i] = src[i]; dst[i + 1] = src[i + 1]; dst[i + 2] = src[i + 2]; continue; }
      const th = Math.atan2(x, -y), c = Math.cos(th), dR = c > 0.2 ? sp(RT - h/c) : 0, f = cl((r - TIRE_RF)/(RT - TIRE_RF)), rn = r - dR*f,
        B = TIRE_LD.D*TIRE_LD.KB*Math.exp(-(th*th)/(TIRE_LD.W*TIRE_LD.W))*Math.sin(Math.PI*f);
      dst[i] = cx + x/r*rn; dst[i + 1] = Math.max(0, h + y/r*rn); dst[i + 2] = cz + z + Math.sign(z)*B; } };
  /* 구동 토크에 의한 휨 (고무 결 선만): 접지면 고무는 노면에 붙은 채 앞으로 끌리고(브러시 모델: 앞끝 0 → 뒤끝 최대), 사이드월은 휠 쪽이 앞서 비틀림.
     바깥쪽(f 큼)일수록 앞(−x, 바닥에서 접선 반대)으로 밀림. thP = 접지면 반각 */
  const thP = Math.acos(h/RT), aL = RT*Math.sin(thP);
  const TWS = TIRE_TWIST(RT, TIRE_LD.D, opt.kap != null ? opt.kap : TIRE_LD.KAP, 'tan');   /* opt.kap: 그림마다 슬립률 (접지 그림 1 은 더 크게) */
    /* 12-10: 슬립률 그림 1 과 같은 운동학 비틀림 (구동 κ = KAP, 노면 = 한 바퀴에 1.1 m) */
  const shear = a => { for(let i = 0; i < a.length; i += 3){ const x = a[i] - cx, y = a[i + 1] - h, r = Math.hypot(x, y); if(r < 1e-6) continue;
      const th = Math.atan2(x, -y), f = cl((r - TIRE_RF)/(RT - TIRE_RF)), b = th - TWS.tw(th, f);   /* th: 아래 = 0, 뒤(+x) = + = φm. 트레드가 림보다 앞(−x)으로 */
      a[i] = cx + r*Math.sin(b); a[i + 1] = h - r*Math.cos(b); } };
  /* 타이어 (변형은 땅 쪽에 고정 → 한 번만 계산) */
  const tg = tireGeo(T, 240).translate(cx, h, cz); press(tg.attributes.position.array.slice(), tg.attributes.position.array); tg.computeVertexNormals();
  root.add(part(tg, kit.toon(0x3b4049), {edges:0}));
  /* 고무 결 선 36줄 (12-10, 슬립률 그림 1 과 같은 수): 바퀴와 같이 돌고, 돈 뒤에 같은 변형 */
  const mer = []; { const pr = TIRE_PROF.map(([r, w]) => [r*1.004, w*1.01]);
    for(let j = 0; j < 36; j++){ const th = j/36*Math.PI*2; for(let i = 0; i < pr.length - 1; i++) [pr[i], pr[i + 1]].forEach(([r, w]) => mer.push(cx + r*Math.cos(th), h + r*Math.sin(th), cz + w)); } }
  const M0 = new Float32Array(mer), Mr = new Float32Array(mer.length), mg = new T.BufferGeometry(); mg.setAttribute('position', new T.BufferAttribute(new Float32Array(mer), 3));
  root.add(new T.LineSegments(mg, new T.LineBasicMaterial({color:0x8a94a6})));
  /* 휠 (림 · 살만) */
  const spin = new T.Group(); spin.position.set(cx, h, cz); root.add(spin);
  spin.add(part(r4Geo(T, 'rim'), kit.toon(0xeef1f5, {side:T.DoubleSide}), {edges:75}));
  /* 땅 + 10 cm 격자: 가로줄(굴러가는 방향에 수직)은 바퀴가 굴러간 만큼 뒤(+x)로 흐름.
     유효 구름 반지름 RE = 한 바퀴에 1.6 m (= 10 cm 의 정수배 → 처음과 끝이 이어짐). 눌린 반지름과 자유 반지름 사이 값. 양 끝은 땅 색으로 흐려져 나타나고 사라짐 */
  let ground = () => {};
  if(!opt.bare){
  const RE = 1.1/(2*Math.PI), GX0 = -0.55, GX1 = 0.75, NG = 13, gC = new T.Color(0xb7c0cf), bgC = new T.Color(0xf1f3f6);
  root.add(new T.Mesh(new T.PlaneGeometry(1.3, 0.9).rotateX(-Math.PI/2).translate(cx + 0.1, -0.002, cz - 0.05), new T.MeshBasicMaterial({color:0xdfe3ea, transparent:true, opacity:0.45, depthWrite:false, side:T.DoubleSide})));
  { const g = []; for(let j = -5; j <= 4; j++){ g.push(new T.Vector3(cx + GX0, -0.0025, cz + j*0.1), new T.Vector3(cx + GX1, -0.0025, cz + j*0.1)); }
    root.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(g), new T.LineBasicMaterial({color:0xb7c0cf, transparent:true, opacity:0.7}))); }
  const gx = new T.BufferGeometry(); gx.setAttribute('position', new T.BufferAttribute(new Float32Array(NG*6), 3)); gx.setAttribute('color', new T.BufferAttribute(new Float32Array(NG*6), 3));
  root.add(new T.LineSegments(gx, new T.LineBasicMaterial({vertexColors:true, transparent:true, opacity:0.7})));
  ground = u => { const off = (2*Math.PI*RE*u) % 0.1, P = gx.attributes.position.array, Cc = gx.attributes.color.array, c = new T.Color();
    for(let k = 0; k < NG; k++){ const xr = GX0 + off + k*0.1, e = Math.min(1, Math.max(0, Math.min(xr - GX0, GX1 - xr)/0.12)); c.copy(bgC).lerp(gC, e);
      P.set([cx + xr, -0.0025, cz - 0.50, cx + xr, -0.0025, cz + 0.40], k*6); Cc.set([c.r, c.g, c.b, c.r, c.g, c.b], k*6); }
    gx.attributes.position.needsUpdate = gx.attributes.color.needsUpdate = true; };
  }
  /* 접지면: 위 press 로 눌린 트레드가 실제로 땅에 닿은 곳(높이 < 0.5 mm)의 경계. 타이어 밑에 가려지므로 숨은 선(파란 점선, 깊이 무시)으로 테두리만
     (채우면 사이드월 아래 휜 고무 결을 가림). 단면 윤곽(TIRE_PROF)을 잘게 나눈 폭 위치마다 앞 · 뒤 끝 각을 이분법으로 찾음 (press 는 앞뒤 대칭) */
  if(!opt.bare){ const EPS = 0.0005, q = new Float32Array(3), o = new Float32Array(3), F = [], B2 = [];
    const at = (r, w, th) => { q[0] = cx + r*Math.sin(th); q[1] = h - r*Math.cos(th); q[2] = cz + w; press(q, o); return o; };
    for(let k = 0; k < TIRE_PROF.length - 1; k++) for(let m = 0; m < 8; m++){ const t = m/8, r = TIRE_PROF[k][0]*(1 - t) + TIRE_PROF[k + 1][0]*t, w = TIRE_PROF[k][1]*(1 - t) + TIRE_PROF[k + 1][1]*t;
      if(r < h*0.9 || at(r, w, 0)[1] >= EPS) continue;
      let lo = 0, hi = 0.8; for(let it = 0; it < 40; it++){ const md = (lo + hi)/2; if(at(r, w, md)[1] < EPS) lo = md; else hi = md; }
      at(r, w, lo); F.push(new T.Vector3(o[0], 0.001, o[2])); B2.push(new T.Vector3(2*cx - o[0], 0.001, o[2])); }
    const P = F.concat(B2.reverse(), [F[0]]);
    const pl = new T.Line(new T.BufferGeometry().setFromPoints(P), new T.LineDashedMaterial({color:0x2f6fd0, dashSize:0.012, gapSize:0.008, depthTest:false, transparent:true})); pl.computeLineDistances(); pl.renderOrder = 6; root.add(pl); }
  /* 힘 화살표 (−x = 앞: 바깥에서 볼 때 앞이 화면 오른쪽, 세로 면에 그림). 세 힘 모두 같은 크기
     - 접지면 중심에 두 머리가 맞닿음: 마찰력(노면 → 타이어, 앞으로) · 타이어가 노면을 미는 힘(뒤로, 작용 · 반작용)
     - 휠 중심: 차를 앞으로 미는 힘 */
  const arrowXY = (L, w) => { const sh = new T.Shape(); sh.moveTo(0, -w/2); sh.lineTo(L - 0.045, -w/2); sh.lineTo(L - 0.045, -w*2.2); sh.lineTo(L, 0); sh.lineTo(L - 0.045, w*2.2); sh.lineTo(L - 0.045, w/2); sh.lineTo(0, w/2); sh.lineTo(0, -w/2); return new T.ShapeGeometry(sh); };
  const LF = 0.30, LC = 0.38, zA = cz + 0.135, zG = cz, yG = 0.002, mB = c => new T.MeshBasicMaterial({color:c, side:T.DoubleSide, depthTest:false, transparent:true});   /* 타이어 바깥 면 앞에 있으므로 땅 · 접지면(비쳐 보임) 위에 그림 (투명 목록에서 마지막 순서) */
  /* 접지면 쪽 두 화살표는 땅에 눕혀 접지면 가운데(zG)에 둠 (비쳐 보이게): 세워 그리면 사이드월 아래(휜 고무 결)를 가림 */
  const frA = new T.Mesh(arrowXY(LF, 0.016).rotateX(-Math.PI/2), mB(0x2f6fd0)); frA.position.set(cx + LF, yG, zG); frA.rotation.y = Math.PI;   /* 뒤에서 시작해 머리가 접지면 중심 높이 */
  const tpA = new T.Mesh(arrowXY(LF, 0.016).rotateX(-Math.PI/2), mB(0x237a3d)); tpA.position.set(cx - LF, yG, zG);   /* 앞에서 시작해 머리가 맞닿음 (+x = 뒤로) */
  const puA = new T.Mesh(arrowXY(LC, 0.012), mB(0x237a3d)); puA.position.set(cx, h, zA); puA.rotation.z = Math.PI;
  const frTag = new T.Object3D(), tpTag = new T.Object3D(), puTag = new T.Object3D(); frTag.position.set(cx + LF, yG, zG); tpTag.position.set(cx - LF, yG, zG); puTag.position.set(cx - LC, h, zA);
  [frA, tpA, puA].forEach(m => m.renderOrder = 7); if(!opt.bare) root.add(frA, tpA, puA, frTag, tpTag, puTag);
  function pose(u){ const phi = 2*Math.PI*u, cp = Math.cos(phi), sp2 = Math.sin(phi); spin.rotation.z = phi;   /* 앞(−x)으로 구름 = 위가 앞으로 */
    ground(u);
    for(let i = 0; i < M0.length; i += 3){ const x = M0[i] - cx, y = M0[i + 1] - h; Mr[i] = cx + x*cp - y*sp2; Mr[i + 1] = h + x*sp2 + y*cp; Mr[i + 2] = M0[i + 2]; }
    shear(Mr); press(Mr, mg.attributes.position.array); mg.attributes.position.needsUpdate = true; }
  pose(0);
  if(opt.bare) return { root, pose };
  return { root, pose,
    callouts:[
      { name:'슬릭 트레드 (홈 없음)', at:v => v.set(cx + 0.10, h + 0.243, cz + 0.03), side:'T' },
      { name:'사이드월', at:v => v.set(cx + 0.17, h + 0.10, cz + 0.0976), side:'L' },
      { name:'휠', at:v => v.set(cx + 0.110, h - 0.135, cz + 0.105), side:'L' },
      { name:'접지면', at:v => v.set(cx - 0.05, 0.001, cz + 0.04), side:'B' },
    ],
    legends:[
      { obj:frTag, text:'마찰력', color:'#2f6fd0', anchor:[0, 0, 0], dx:-8, dy:0, end:true },
      { obj:tpTag, text:'타이어가 노면을 미는 힘', color:'#237a3d', anchor:[0, 0, 0], dx:8, dy:0 },
      { obj:puTag, text:'차를 앞으로 미는 힘', color:'#237a3d', anchor:[0, 0, 0], dx:8, dy:0 },
    ] };
}
/* ============================================================
   「접지와 그립」 그림 2 · 3 (12-09 시안 2판): 조향된 바깥 앞바퀴, 같은 조향에서 횡G 가 커질 때
   - 그림 2: 타이어 · 휠 카드의 3D 타이어(TIRE_LOAD_BUILD 와 같은 눌림 식)를 비스듬히 위에서 봄. 휠 · 타이어는 반투명(접지면이 보이게).
     휠 평면은 고정(앞 = −x, 바깥 = +z), 진행 방향이 슬립각 α 만큼 바깥으로 기울고 노면 격자가 진행 반대 방향으로 흐름
   - 횡G e: 0 → 1 → 0. 바깥 바퀴 하중 n = 1 + e (F_z → 2F_z, 하중 이동), 필요한 횡력 F = e × (2F_z 최대 횡력의 FR 배).
     α = 지금 하중의 F_y–α 곡선(브러시 모델)에서 F 를 내는 값 → 하중 민감도 때문에 횡G 가 커질수록 α 가 더 빨리 커짐
   - 하중 n: 눌림 D = D0·n, 미끄러지는 한계 = n(1 − 0.25(n − 1))배, 코너링 강성 = 1 + 0.4(n − 1)배 (n = 2 → 1.5배 · 1.4배, 12-10 세 카드 1.5배로 통일)
   - 접지면: 트레드가 앞끝에서 노면에 붙어 들어와 진행 방향을 따라가며 안쪽(−z, 코너 안)으로 비틀림. 붙은 곳 파랑 · 미끄러지는 곳 빨강.
     카커스(사이드월)도 횡력만큼 안쪽으로 휨. 그리는 각 tan α_d = KV·t, 비틀림도 같은 배율 → 붙은 트레드가 진행 방향 선 위에 놓임 (그림용 과장 값)
   - 그림 3: F_y–α 그래프. F_z · 2F_z 곡선, 지금 하중의 곡선(회색), 작동점이 지나온 길. 그림 2 와 같은 주기 → 페이지 공통 시계로 맞물림
   ============================================================ */
const GRIP_C = { HOLD:8, Z:0.5*8/1.5, PER:2*(0.5*8/1.5) + 4.25 + 8 + 3.25, KV:0.32,   /* 12-11 지윤 A안: 최대 머무름 8 s, 횡력 0 머무름 1.0 s × 8/1.5 = 5.33 s (앞뒤 Z씩), 주기 20.83 s */
    /* 12-11 B1: KV 0.50 → 0.32 → 최대 슬립각 10.4°, 회전 반경 5.47 → 13.66 m (2.5배, 실측) */
    /* 12-11 시험: 최대 머무름 HOLD = 10 s (PER = 0 머무름 0.5 + 올라감 4.25 + HOLD + 내려감 3.25 + 0 머무름 0.5) */
  D0:0.02, CC:0.012, FR:0.92, Y0:0.5, TG:1.3,
  e(u){ const s = u*GRIP_C.PER, Z = GRIP_C.Z, t1 = Z + 4.25 + GRIP_C.HOLD, sm = q => { q = Math.min(1, Math.max(0, q)); return q*q*(3 - 2*q); }; return s < t1 ? sm((s - Z)/4.25) : 1 - sm((s - t1)/3.25); },   /* 12-11: 최대 머무름 1.0 → 1.5 s (올라감 4.25 · 내려감 3.25 s), 슬립각 최대 근처 머무름을 0 근처와 맞춤 */
  lim: n => n*(1 - 0.25*(n - 1)), cs: n => 1 + 0.4*(n - 1),
  defl(x, t, n){ return Math.min((1 - x)*GRIP_C.cs(n)*t, GRIP_C.lim(n)*GRIP_C.Y0*(1 - x*x)); },
  Fy(t, n){ let q = 0; const m = 120; for(let i = 0; i < m; i++){ const x = -1 + (i + 0.5)*2/m; q += GRIP_C.defl(x, t, n)*2/m; } return q; },
  at(e){ const n = 1, F = e*GRIP_C.FR*GRIP_C.lim(1)*GRIP_C.Y0*4/3;   /* 12-11 지윤: 횡력만 다룸 → 하중 F_z 고정(슬립률 카드와 같은 조건), 필요한 횡력 = e × (F_z 최대 횡력의 FR 배) */
    let lo = 0, hi = GRIP_C.TG; for(let i = 0; i < 36; i++){ const m = (lo + hi)/2; if(GRIP_C.Fy(m, n) < F) lo = m; else hi = m; } return {e, n, F, t:(lo + hi)/2}; } };
function GRIP_TIRE_BUILD(kit, opt){
  opt = opt || {};
  const { T } = kit, root = new T.Group(); kit.scene.add(root);
  const [cx, , cz] = SUSP_W.F, RT = SUSP_W.R0, rbd = TIRE_PROF[0][0], cl = v => Math.min(1, Math.max(0, v)), KV = GRIP_C.KV, YG = 0.0015;
  const sp = x => TIRE_LD.S*Math.log1p(Math.exp(x/TIRE_LD.S));
  let carPose = null, carPhi = null; const FN0 = GRIP_C.lim(1)*GRIP_C.Y0*4/3;   /* 12-11: 하중 F_z 고정 → 횡력 크기는 F_z 한계 기준 */
  const NS = 48, HW = 0.085, cB = new T.Color(0x2f6fd0), cR = new T.Color(0xe5482f);
  /* 12-11 (지윤 (나)): 상세 타이어 하나 = mkTire(grp). 네 바퀴가 같은 모델(눌림 · 카커스 휨 · 트레드 비틀림 · 접지면 색)을 씀. h · aL · S · Fn 은 타이어마다 따로 */
  function mkTire(grp){
  let h = RT - GRIP_C.D0, aL = 0.1, S = GRIP_C.at(0), Fn = 0;
  const dzT = X => { const xs = (cx - X)/aL; return xs > 1 || xs < -1 ? 0 : -GRIP_C.defl(xs, S.t, S.n)/GRIP_C.cs(S.n)*KV*aL; };   /* 트레드 비틀림 (안쪽 −z). 붙은 곳 = (앞끝 거리) × tan α_d → 진행 방향 선과 평행. 하중에 따른 강성 증가는 접지면이 길어지는 것으로 보임 */
  const car = th => -GRIP_C.CC*Fn*Math.exp(-(th*th)/0.5);   /* 카커스 휨 (아래쪽이 안쪽으로) */
  const deform = (src, dst) => { for(let i = 0; i < src.length; i += 3){ const x = src[i] - cx, y = src[i + 1] - h, z = src[i + 2] - cz, r = Math.hypot(x, y);
      if(r < 1e-6){ dst[i] = src[i]; dst[i + 1] = src[i + 1]; dst[i + 2] = src[i + 2]; continue; }
      const th = Math.atan2(x, -y), c = Math.cos(th), D = RT - h, dR = c > 0.2 ? sp(RT - h/c) : 0, f = cl((r - TIRE_RF)/(RT - TIRE_RF)), rn = r - dR*f,
        B = D*TIRE_LD.KB*Math.exp(-(th*th)/(TIRE_LD.W*TIRE_LD.W))*Math.sin(Math.PI*f), X = cx + x/r*rn, Yv = Math.max(0, h + y/r*rn);
      dst[i] = X; dst[i + 1] = Yv; dst[i + 2] = cz + z + Math.sign(z)*B + car(th)*f + cl((f - 0.85)/0.15)*cl(1 - Yv/0.015)*dzT(X); } };
  /* 타이어 (반투명, 매 순간 하중 · 횡력에 따라 다시 변형) */
  const tg = tireGeo(T, 200).translate(cx, RT, cz), T0 = tg.attributes.position.array.slice();
  const tireM = new T.Mesh(tg, kit.toon(0x3b4049, {transparent:true, opacity:0.5, depthWrite:false})); tireM.renderOrder = 2; grp.add(tireM);
  /* 고무 결 선 24줄: 바퀴와 같이 돌고, 돈 뒤에 같은 변형 */
  const mer = []; { const pr = TIRE_PROF.map(([r, w]) => [r*1.004, w*1.01]);
    for(let j = 0; j < 24; j++){ const th = j/24*Math.PI*2; for(let i = 0; i < pr.length - 1; i++) [pr[i], pr[i + 1]].forEach(([r, w]) => mer.push(cx + r*Math.cos(th), RT + r*Math.sin(th), cz + w)); } }
  const M0 = new Float32Array(mer), Mr = new Float32Array(mer.length), mg = new T.BufferGeometry(); mg.setAttribute('position', new T.BufferAttribute(new Float32Array(mer), 3));
  const merL = new T.LineSegments(mg, new T.LineBasicMaterial({color:0x5b6270, transparent:true, opacity:0.55, depthWrite:false})); merL.renderOrder = 3; grp.add(merL);
  /* 원주 방향 선 3줄 (트레드 가운데 · 양 어깨): 접지면에서 옆으로 비틀리는 모양이 보이게. 아래쪽만 */
  const CW = [-0.08, 0, 0.08], NC = 180, C0 = new Float32Array(CW.length*NC*6); { let q = 0; CW.forEach(w => { for(let j = 0; j < NC; j++) [j, j + 1].forEach(m => { const a = m/NC*2*Math.PI; C0.set([cx + RT*1.003*Math.sin(a), RT - RT*1.003*Math.cos(a), cz + w], q); q += 3; }); }); }
  const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.BufferAttribute(new Float32Array(C0.length), 3));
  const cirL = new T.LineSegments(cg, new T.LineBasicMaterial({color:0x1d2433, transparent:true, opacity:0.8, depthWrite:false})); cirL.renderOrder = 4; grp.add(cirL);
  /* 휠 (반투명, 돎) */
  const spin = new T.Group(); grp.add(spin);
  const rim = new T.Mesh(r4Geo(T, 'rim'), kit.toon(0xeef1f5, {transparent:true, opacity:0.45, depthWrite:false, side:T.DoubleSide})); rim.renderOrder = 2; spin.add(rim);
  /* 접지면 (땅 위에 칠함, 늘 보이게): 앞끝 → 뒤끝 띠, 붙은 곳 파랑 · 미끄러지는 곳 빨강. 가운데 선 */
  const pG = new T.BufferGeometry(); pG.setAttribute('position', new T.BufferAttribute(new Float32Array(NS*6*3), 3)); pG.setAttribute('color', new T.BufferAttribute(new Float32Array(NS*6*3), 3));
  const pM = new T.Mesh(pG, new T.MeshBasicMaterial({vertexColors:true, transparent:true, opacity:0.55, depthTest:false, depthWrite:false, side:T.DoubleSide})); pM.renderOrder = 8; grp.add(pM);
  const cLn = new T.Line(new T.BufferGeometry(), new T.LineBasicMaterial({color:0x1d2433, depthTest:false})); cLn.renderOrder = 9; grp.add(cLn);
  const oLn = new T.Line(new T.BufferGeometry(), new T.LineBasicMaterial({color:0x1d2433, depthTest:false, transparent:true, opacity:0.6})); oLn.renderOrder = 9; grp.add(oLn);
  function upd(S1, phi){ S = S1; Fn = S.F/FN0; h = RT - GRIP_C.D0*S.n; aL = RT*Math.sin(Math.acos(h/RT));
    /* 바퀴가 굴러감: 한 주기에 한 바퀴 (유효 반지름 RE), 땅은 같은 거리만큼 −d 로 */
    spin.position.set(cx, h, cz); spin.rotation.z = phi;
    const tp = tg.attributes.position.array; for(let i = 0; i < T0.length; i += 3){ tp[i] = T0[i]; tp[i + 1] = T0[i + 1] - RT + h; tp[i + 2] = T0[i + 2]; }
    deform(tp.slice(), tp); tg.attributes.position.needsUpdate = true; tg.computeVertexNormals();
    const cp = Math.cos(phi), sp2 = Math.sin(phi);
    for(let i = 0; i < M0.length; i += 3){ const x = M0[i] - cx, y = M0[i + 1] - RT; Mr[i] = cx + x*cp - y*sp2; Mr[i + 1] = h + x*sp2 + y*cp; Mr[i + 2] = M0[i + 2]; }
    const mp = mg.attributes.position.array; deform(Mr, mp);
    for(let i = 0; i < mp.length; i += 6) if(mp[i + 1] > 0.45*h || mp[i + 4] > 0.45*h){ mp[i + 3] = mp[i]; mp[i + 4] = mp[i + 1]; mp[i + 5] = mp[i + 2]; }   /* 아래쪽(접지면 근처) 결 선만: 위에서 볼 때 위쪽 결과 겹치지 않게 */
    mg.attributes.position.needsUpdate = true;
    { const cp2 = cg.attributes.position.array, Cs = C0.slice(); for(let i = 1; i < Cs.length; i += 3) Cs[i] += h - RT; deform(Cs, cp2);
      for(let i = 0; i < cp2.length; i += 6) if(cp2[i + 1] > 0.35*h || cp2[i + 4] > 0.35*h){ cp2[i + 3] = cp2[i]; cp2[i + 4] = cp2[i + 1]; cp2[i + 5] = cp2[i + 2]; }
      cg.attributes.position.needsUpdate = true; }
    /* 접지면 띠 */
    const P = pG.attributes.position.array, Cc = pG.attributes.color.array, base = car(0), cen = [], outl = [[], []];
    for(let j = 0; j < NS; j++){ const xa = 1 - 2*j/NS, xb = 1 - 2*(j + 1)/NS, Xa = cx - xa*aL, Xb = cx - xb*aL, za = cz + base + dzT(Xa), zb = cz + base + dzT(Xb), xm = (xa + xb)/2,
        sl = GRIP_C.defl(xm, S.t, S.n) < (1 - xm)*GRIP_C.cs(S.n)*S.t - 1e-6, c = sl ? cR : cB;
      P.set([Xa, YG, za - HW, Xa, YG, za + HW, Xb, YG, zb + HW, Xa, YG, za - HW, Xb, YG, zb + HW, Xb, YG, zb - HW], j*18); for(let m = 0; m < 6; m++) Cc.set([c.r, c.g, c.b], j*18 + m*3);
      cen.push(new T.Vector3(Xa, YG, za)); outl[0].push(new T.Vector3(Xa, YG, za - HW)); outl[1].push(new T.Vector3(Xa, YG, za + HW)); }
    const zE = cz + base; cen.push(new T.Vector3(cx + aL, YG, zE)); outl[0].push(new T.Vector3(cx + aL, YG, zE - HW)); outl[1].push(new T.Vector3(cx + aL, YG, zE + HW));
    pG.attributes.position.needsUpdate = pG.attributes.color.needsUpdate = true;
    cLn.geometry.dispose(); cLn.geometry = new T.BufferGeometry().setFromPoints(cen);
    oLn.geometry.dispose(); oLn.geometry = new T.BufferGeometry().setFromPoints(outl[0].concat(outl[1].slice().reverse(), [outl[0][0]]));
    return { base, dzT, h, aL, Fn }; }
  return { upd, grp, spin }; }
  const TM = mkTire(root);
  /* 땅 + 진행 방향에 맞춘 10 cm 격자 (진행 반대 방향으로 흐름, 가장자리는 흐려짐) */
  if(opt.car) root.add(new T.Mesh(new T.CircleGeometry(10.0, 256).rotateX(-Math.PI/2).translate(cx, -0.002, cz), new T.MeshBasicMaterial({color:0xdfe3ea, transparent:true, opacity:0.45, depthWrite:false, side:T.DoubleSide})));   /* 차 전체가 들어가는 둥근 땅 */
  else root.add(new T.Mesh(new T.PlaneGeometry(1.5, 1.2).rotateX(-Math.PI/2).translate(cx - 0.05, -0.002, cz - 0.05), new T.MeshBasicMaterial({color:0xdfe3ea, transparent:true, opacity:0.45, depthWrite:false, side:T.DoubleSide})));
  const NL = opt.car ? 24 : 6, NGL = 2*(2*NL + 1), gG = new T.BufferGeometry(); gG.setAttribute('position', new T.BufferAttribute(new Float32Array(NGL*2*20*3), 3)); gG.setAttribute('color', new T.BufferAttribute(new Float32Array(NGL*2*20*3), 3));
  if(!opt.car) root.add(new T.LineSegments(gG, new T.LineBasicMaterial({vertexColors:true, transparent:true, opacity:0.75})));   /* 차 그림은 아래 동심원 땅 */
  const gC = new T.Color(0xb7c0cf), bgC = new T.Color(opt.car ? 0xffffff : 0xf1f3f6), RG = opt.car ? 2.45 : 0.62;   /* 차 그림: 흐려진 끝이 흰 바탕에 안 보이게 흰색으로 */
  const grid = (d, off) => { const P = gG.attributes.position.array, Cc = gG.attributes.color.array, nx = -d[1], nz = d[0], c = new T.Color(); let k = 0;
    const seg = (s0, q0, s1, q1) => { const n = 20; for(let m = 0; m < n; m++){ [[m/n], [(m + 1)/n]].forEach(([w]) => { const s = s0 + (s1 - s0)*w, q = q0 + (q1 - q0)*w, rr = Math.hypot(s, q), a = cl((RG - rr)/(opt.car ? 0.5 : 0.18));
        c.copy(bgC).lerp(gC, a); P.set([cx + d[0]*s + nx*q, -0.0025, cz + d[1]*s + nz*q], k*3); Cc.set([c.r, c.g, c.b], k*3); k++; }); } };
    for(let j = -NL; j <= NL; j++) seg(-RG, j*0.1, RG, j*0.1);   /* 진행 방향 줄 (자기 방향으로 흐르므로 움직임이 안 보임) */
    for(let j = 0; j < NGL - (2*NL + 1); j++){ const s = -RG + ((j*0.1 - off) % (2*RG) + 2*RG) % (2*RG); seg(s, -RG, s, RG); }   /* 가로줄: 진행 반대(−d)로 흐름 */
    gG.attributes.position.needsUpdate = gG.attributes.color.needsUpdate = true; };
  /* 땅에 눕힌 화살표 · 세운 화살표 */
  const flat = (col, ro) => { const m = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({color:col, depthTest:false, side:T.DoubleSide, transparent:true, opacity:1})); m.renderOrder = ro || 10; root.add(m); return m; };   /* 12-14: transparent = 반투명 띠(회전 반경 원)보다 나중에 그려져 위에 보임 */
  const setArrow = (m, p0, p1, w, hl, up) => { const dx = p1[0] - p0[0], dz = p1[1] - p0[1], L = Math.hypot(dx, dz) || 1e-6, ux = dx/L, uz = dz/L, b = [p1[0] - ux*hl, p1[1] - uz*hl], hw = Math.max(w*1.6, hl*0.55), px = -uz, pz = ux;
    const V = (a, q) => up ? new T.Vector3(a, q, cz + 0.13) : new T.Vector3(a, YG, q);
    const pts = [V(p0[0] + px*w/2, p0[1] + pz*w/2), V(p0[0] - px*w/2, p0[1] - pz*w/2), V(b[0] + px*w/2, b[1] + pz*w/2), V(p0[0] - px*w/2, p0[1] - pz*w/2), V(b[0] - px*w/2, b[1] - pz*w/2), V(b[0] + px*w/2, b[1] + pz*w/2),
      V(b[0] + px*hw, b[1] + pz*hw), V(b[0] - px*hw, b[1] - pz*hw), V(p1[0], p1[1])];
    m.geometry.dispose(); m.geometry = new T.BufferGeometry().setFromPoints(pts); };
  const CAR = !!opt.car, AW = CAR ? 2.2 : 1;   /* 12-14 지윤: 차 그림은 멀리서 봐서 화살표가 연함 → 굵고 진하게 */
  const hdA = flat(CAR ? 0x2b3340 : 0x5b6270), trA = flat(CAR ? 0x1d5bc4 : 0x2f6fd0), fyA = flat(CAR ? 0x1d5bc4 : 0x2f6fd0), fzA = flat(0x6a3fb5);
  const arcL = new T.Line(new T.BufferGeometry(), new T.LineBasicMaterial({color:0x3a4550, depthTest:false})); arcL.renderOrder = 10; root.add(arcL);
  const tHd = new T.Object3D(), tTr = new T.Object3D(), tAl = new T.Object3D(), tFy = new T.Object3D(), tFz = new T.Object3D(), tSt = new T.Object3D(), tSl = new T.Object3D(); root.add(tHd, tTr, tAl, tFy, tFz, tSt, tSl);
  const O = CAR ? [cx, cz] : [cx - RT - 0.04, cz + 0.02], S0 = CAR ? RT + 0.03 : 0, LA = 0.40, RA = S0 + 0.24;   /* 12-14 지윤: 차 그림은 두 화살표가 타이어 중심에서 뻗은 선 위(타이어 앞 끝 바로 밖에서 시작) */
  function pose(u){ const S = GRIP_C.at(GRIP_C.e(u));
    const al = Math.atan(KV*S.t), d = [-Math.cos(al), Math.sin(al)];   /* 진행 방향 (x, z): 앞(−x)에서 바깥(+z)으로 α */
    if(carPose) carPose(u, S);
    const phi = carPhi ? carPhi(u) : 2*Math.PI*u, q = TM.upd(S, phi), base = q.base, dzT = q.dzT, h = q.h, aL = q.aL, Fn = q.Fn;
    if(!opt.car) grid(d, (2*Math.PI*RE*u) % 0.1 + 0.0);
    /* 미끄러지기 시작하는 곳: 붙은 곳 끝 */
    let xsl = -1; for(let j = 0; j <= 96; j++){ const x = 1 - 2*j/96; if(GRIP_C.defl(x, S.t, S.n) < (1 - x)*GRIP_C.cs(S.n)*S.t - 1e-6){ xsl = x; break; } }
    tSt.position.set(cx - 0.55*aL, YG, cz + base + dzT(cx - 0.55*aL) + HW);
    tSl.visible = xsl > -0.75; const Xq = cx - ((xsl - 1)/2)*aL; tSl.position.set(Xq, YG, cz + base + dzT(Xq) + HW);
    /* 휠 방향 · 진행 방향 · α (타이어 앞, 땅 위) */
    const E = S0 + LA; setArrow(hdA, [O[0] - S0, O[1]], [O[0] - E, O[1]], 0.007*AW, 0.035*AW); tHd.position.set(O[0] - E, YG, O[1]);
    setArrow(trA, [O[0] + d[0]*S0, O[1] + d[1]*S0], [O[0] + d[0]*E, O[1] + d[1]*E], 0.010*AW, 0.04*AW); tTr.position.set(O[0] + d[0]*E, YG, O[1] + d[1]*E);
    const arc = []; for(let j = 0; j <= 20; j++){ const q = al*j/20; arc.push(new T.Vector3(O[0] - RA*Math.cos(q), YG, O[1] + RA*Math.sin(q))); } arcL.geometry.dispose(); arcL.geometry = new T.BufferGeometry().setFromPoints(al > 0.02 ? arc : []);
    tAl.visible = al > 0.07; tAl.position.set(O[0] - (RA + 0.03)*Math.cos(al/2), YG, O[1] + (RA + 0.03)*Math.sin(al/2));
    /* 횡력: 접지면 안쪽 끝에서 코너 안(−z)으로, 길이 ∝ F · 하중: 타이어 위에서 아래로, 길이 ∝ n */
    const LF = 0.28*Fn; fyA.visible = tFy.visible = LF > 0.03; setArrow(fyA, [cx, cz + base - HW - 0.02], [cx, cz + base - HW - 0.02 - LF], 0.012*AW, 0.04*AW); tFy.position.set(cx, YG, cz + base - HW - 0.02 - LF);
    fzA.visible = false; tFz.position.set(cx + RT - 0.02, YG, cz + 0.19);   /* 하중: 위에서 보면 세로 화살표가 안 보이므로 글로 (접지면 크기로도 보임) */
    if(opt.car){ const zin = !kit.view || kit.view.r <= 4.1;   /* 12-11 지윤: 바퀴 라벨은 r 4.04 정도로 확대했을 때부터. 횡력 · 회전 반경 라벨은 늘 */
      [tHd, tTr, tFz, tSt].forEach(o2 => { o2.visible = zin; }); tAl.visible = tAl.visible && zin; tSl.visible = tSl.visible && zin; }
    }
  const LG = [
      { obj:tHd, text:'휠 방향', color:'#5b6270', anchor:[0, 0, 0], dx:-4, dy:-14, end:true },
      { obj:tTr, text:'진행 방향', color:'#2f6fd0', anchor:[0, 0, 0], dx:-4, dy:14, end:true },
      { obj:tAl, text:'α', color:'#3a4550', anchor:[0, 0, 0], dx:-4, dy:2, end:true },
      { obj:tFy, text:'횡력 F_y', color:'#2f6fd0', anchor:[0, 0, 0], dx:opt.car ? -8 : 6, dy:opt.car ? 2 : -6, end:!!opt.car },
      { obj:tFz, text:'하중 F_z', color:'#6a3fb5', anchor:[0, 0, 0], dx:0, dy:0 },
      { obj:tSt, text:'점착 영역', color:'#2f6fd0', anchor:[0, 0, 0], dx:-4, dy:16 },
      { obj:tSl, text:'미끄럼 영역', color:'#c0392b', anchor:[0, 0, 0], dx:4, dy:16, end:true },
  ];
  if(opt.car){ /* 12-10 4판: 위에서 차 앞 = 화면 위, 바깥 = 오른쪽 → 라벨 자리 */
    Object.assign(LG[0], { dx:-6, dy:-2, end:true }); Object.assign(LG[1], { dx:6, dy:-2, end:false }); Object.assign(LG[2], { dx:3, dy:6, end:false });
    Object.assign(LG[3], { dx:-10, dy:20, end:true }); Object.assign(LG[4], { dx:12, dy:22 }); Object.assign(LG[5], { dx:12, dy:-8, end:false }); Object.assign(LG[6], { dx:12, dy:6, end:false }); }
  if(opt.car){   /* 12-10 (3판): REF4 차(프레임 · 네 코너 서스 · 바퀴), 이 바퀴 = 오른쪽 앞바퀴. 차체는 화면에 고정(앞 = −x, 선회 안쪽 = −z).
       조향 고정 DLT(그림용, 앞바퀴 둘 다 킹핀 축으로 왼쪽). 횡력이 커지면 앞 슬립각 α_f, 뒤 슬립각 α_r = KR·α_f (12-10 지윤: 뒤 슬립각은 고려하지 않음 → KR 0, 선회 중심이 늘 뒤 차축 연장선 위).
       빨간 원 = 지금의 회전 반경(12-11 8판, 지나온 길 대신).
       선회 중심 = 앞바퀴 진행 방향의 수직선 ∩ 뒤 차축 진행 방향의 수직선 (정상 선회 자전거 모델 δ = L/R + α_f − α_r 와 같은 기하).
       바닥 무늬(12-11 지윤): 처음 선회 중심에 화면 고정 · 일정 속도로 돎, 차가 바깥 원으로 나가는 만큼 원들이 중심 쪽으로 오그라듦(7판, 아래).
       차 속도 일정(그림용, 횡력만 키움), 한 주기에 이 바퀴가 정확히 NREV 바퀴 돌게 맞춤. 주기 사이는 끊김 없이 이어 감(아래 4판) */
    const CH = CHASSIS_BUILD(kit, 3, { bare:true }), C4 = CH.corners, V = (...a) => new T.Vector3(...a), DLT = 0.30, KR = 0, NREV = Math.round(2*GRIP_C.PER/10), NT = 1200, RE0 = 1.6/(2*Math.PI);
    C4.FR.spin.visible = false;   /* 오른쪽 앞 = 이 그림의 상세 타이어 */
    CH.root.matrixAutoUpdate = false;
    const upd = () => CH.root.updateMatrixWorld(true), loc = () => { upd(); return new T.Matrix4().copy(CH.root.matrixWorld).invert(); }, sl = o => kit.scene.worldToLocal(o.getWorldPosition(V()));
    const yaw = c => { const iw = loc(), ax = V(0, 0, 1).transformDirection(c.cg.matrixWorld).transformDirection(iw), hd = V(0, 1, 0).cross(ax).setY(0).normalize(); if(hd.x < 0) hd.negate(); return Math.atan2(hd.z, hd.x); };   /* 차 좌표 바퀴 방향 (+ = 왼쪽) */
    const sgn = c => { c.set(0, 0, 0, 0, 0, 0.1); const y = yaw(c); c.set(0, 0, 0, 0, 0, 0); return y > 0 ? 1 : -1; };   /* 왼쪽 · 오른쪽 코너는 거울 → 둘 다 왼쪽이 되게 부호를 따로 */
    const ST = { FL:sgn(C4.FL)*DLT, FR:sgn(C4.FR)*DLT, RL:0, RR:0 }; C4.FL.set(0, 0, 0, 0, 0, ST.FL); C4.FR.set(0, 0, 0, 0, 0, ST.FR);
    const yF = yaw(C4.FR), c0 = C4.FR.cg.getWorldPosition(V()).applyMatrix4(loc());
    CH.root.matrix.copy(new T.Matrix4().makeTranslation(cx, 0, cz).multiply(new T.Matrix4().makeRotationY(Math.PI)).multiply(new T.Matrix4().makeTranslation(-c0.x, 0, -c0.z))); upd();
    root.matrixAutoUpdate = false; root.matrix.copy(new T.Matrix4().makeTranslation(cx, 0, cz).multiply(new T.Matrix4().makeRotationY(-yF)).multiply(new T.Matrix4().makeTranslation(-cx, 0, -cz))); root.matrixWorldNeedsUpdate = true;   /* 상세 타이어를 조향각만큼 */
    const WK = ['FL', 'RL', 'RR'], PW = {}; WK.forEach(q => { const p = sl(C4[q].cg); PW[q] = [p.x, p.z]; });
    const Pf = [cx, cz], Pr = [(PW.RL[0] + PW.RR[0])/2, (PW.RL[1] + PW.RR[1])/2];
    const SS = {}; WK.forEach(q => { const c = C4[q], ctr = sl(c.cg), lp = c.spin.worldToLocal(kit.scene.localToWorld(ctr.clone().add(V(0, -0.2, 0))));   /* 앞으로 구를 때 바닥 점이 뒤(+x)로 가는 회전 부호 */
      c.set(0, 0, 0, 0, 0.05, ST[q]); upd(); const p = kit.scene.worldToLocal(c.spin.localToWorld(lp.clone())); c.set(0, 0, 0, 0, 0, ST[q]); upd(); SS[q] = p.x > ctr.x ? 1 : -1; });
    const cen = af => { const gf = yF - af, gr = -KR*af, tf = [-Math.cos(gf), -Math.sin(gf)], tr = [-Math.cos(gr), -Math.sin(gr)], nf = [-tf[1], tf[0]], nr = [-tr[1], tr[0]],
        dx = Pr[0] - Pf[0], dz = Pr[1] - Pf[1], det = -nf[0]*nr[1] + nr[0]*nf[1], a = (-dx*nr[1] + nr[0]*dz)/det; return { C:[Pf[0] + a*nf[0], Pf[1] + a*nf[1]], tf }; };
    const AF = [], EE = []; for(let i = 0; i <= NT; i++){ const q = GRIP_C.at(GRIP_C.e(i/NT)); AF.push(Math.atan(KV*q.t)); EE.push(q.e); }
    const RD = i => { const C = cen(AF[i]).C; return Math.hypot(Pf[0] - C[0], Pf[1] - C[1]); }, R0 = RD(0), du = 1/NT;
    const vr = AF.map(() => 1); let Sr = 0;   /* 12-10: 속도 일정 (지윤 결정: 언더를 직관적으로 보이려 횡력만 키움, 물리적으로는 횡력 = 속도²/반경과 안 맞음) */ for(let i = 0; i < NT; i++) Sr += (vr[i] + vr[i + 1])/2*du;
    const KV2 = NREV*1.6/Sr, TB = { x:[], z:[], ph:[], phi:[], FL:[], RL:[], RR:[], R:[], gx:[], gz:[], cx:[], cz:[], sr:[] };   /* cx, cz: 지금 선회 중심(화면 좌표), sr: 뒤 차축 중심이 간 거리(부호 = 회전 방향) */   /* gx, gz: 앞바퀴 중심이 지난 땅 위 자리 (처음 땅 좌표) */
    TB.ss = [];   /* 12-14 지윤: 회색 원이 오그라드는 양 = 앞바퀴 진행 방향의 바깥(처음 선회 중심 → 앞바퀴) 성분만 쌓음 → 횡력 0(슬립각 0)이면 멈춤 */
    { let ox = cen(AF[0]).C[0], oz = cen(AF[0]).C[1], ph = 0, phi = 0, sr = 0, ss = 0; const an = { FL:0, RL:0, RR:0 }, rq = Math.hypot(Pf[0] - ox, Pf[1] - oz), rad0 = [(Pf[0] - ox)/rq, (Pf[1] - oz)/rq];
      for(let i = 0; i <= NT; i++){ const { C, tf } = cen(AF[i]), v = KV2*vr[i], r = [Pf[0] - C[0], Pf[1] - C[1]], rl = Math.hypot(r[0], r[1]), w = Math.sign(-r[1]*tf[0] + r[0]*tf[1])*v/rl;   /* 땅 속도 (w r_z, −w r_x) = −v t_f */
        TB.ss.push(ss); ss += v*(tf[0]*rad0[0] + tf[1]*rad0[1])*du;
        TB.x.push(ox); TB.z.push(oz); TB.ph.push(ph); TB.phi.push(phi); TB.R.push(rl); TB.cx.push(C[0]); TB.cz.push(C[1]); TB.sr.push(sr); WK.forEach(q => TB[q].push(an[q]));
        { const dx = Pf[0] - ox, dz = Pf[1] - oz, c = Math.cos(ph), s2 = Math.sin(ph); TB.gx.push(TB.x[0] + dx*c - dz*s2); TB.gz.push(TB.z[0] + dx*s2 + dz*c); }
        const nx = ox + du*w*(oz - C[1]), nz = oz - du*w*(ox - C[0]); ox = nx; oz = nz; ph += w*du; phi += v/RE0*du; sr += w*Math.hypot(Pr[0] - C[0], Pr[1] - C[1])*du;
        WK.forEach(q => { an[q] += SS[q]*Math.abs(w)*Math.hypot(PW[q][0] - C[0], PW[q][1] - C[1])/RE0*du; }); } }
    TB.dd = TB.gx.map((x, i) => Math.hypot(x - TB.x[0], TB.gz[i] - TB.z[0]) - R0);   /* 12-11 (7판): 앞바퀴가 처음 선회 원 밖으로 나간 거리 (한 주기 끝 약 0.81 m) */
    const at = (A, u) => { const f = Math.min(NT, Math.max(0, u*NT)), i = Math.min(NT - 1, Math.floor(f)), t = f - i; return A[i]*(1 - t) + A[i + 1]*t; };
    carPhi = u => at(TB.phi, u);
    /* 12-10 (4판): 끊김 없이 이어 감. 한 주기 끝 = 횡력 0 → 다음 주기는 같은 움직임을 그 자리에서 다시 함.
       땅 → 화면 변환 T_u(g) = o(u) + R(ph(u))(g − o0) (R(a): (x, z) → (x cos a + z sin a, −x sin a + z cos a)). k 번째 주기 = T_u ∘ T_1^k.
       주기 수 k 는 u 가 1 → 0 으로 넘어갈 때 셈. 땅 무늬(처음 선회 중심 둘레 동심원 · 반지름 선)는 땅에 고정, 0.5 m 마다 진한 선.
       지나온 길 = 최근 한 주기 (지난 주기 점은 T_u ∘ T_1 로), 오래될수록 옅고 가늘게 */
    const Rr = (a, x, z) => [x*Math.cos(a) + z*Math.sin(a), -x*Math.sin(a) + z*Math.cos(a)];
    const X0 = TB.x[0], Z0 = TB.z[0], Tu = u => { const ph = at(TB.ph, u), r = Rr(ph, X0, Z0); return { a:ph, t:[at(TB.x, u) - r[0], at(TB.z, u) - r[1]] }; };
    const cmp = (A, B) => { const r = Rr(A.a, B.t[0], B.t[1]); return { a:A.a + B.a, t:[r[0] + A.t[0], r[1] + A.t[1]] }; }, app = (A, x, z) => { const r = Rr(A.a, x, z); return [r[0] + A.t[0], r[1] + A.t[1]]; };
    const T1 = Tu(1), T1i = (() => { const r = Rr(-T1.a, T1.t[0], T1.t[1]); return { a:-T1.a, t:[-r[0], -r[1]] }; })(), AE = {}; WK.forEach(q => AE[q] = TB[q][NT]);
    const TI = TB.x.map((_, i) => { const A = Tu(i/NT), r = Rr(-A.a, A.t[0], A.t[1]); return { a:-A.a, t:[-r[0], -r[1]] }; });   /* T_ui⁻¹ (지나온 길용) */
    let K = { a:0, t:[0, 0] }, kN = 0, lastU = null;
    const NV = 160000, gP = new Float32Array(NV*3), gCc = new Float32Array(NV*3), pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(gP, 3)); pg.setAttribute('color', new T.BufferAttribute(gCc, 3));
    { const gm = new T.LineSegments(pg, new T.LineBasicMaterial({vertexColors:true, transparent:true, opacity:0.6})); gm.renderOrder = 0; kit.scene.add(gm); }   /* 12-14 C안: 그리드 = 트랙 위 보조선 */
    const gc = new T.Color(), cBold = new T.Color(0xffffff), gL = new T.Color(0x8d929a);   /* 12-14: 10 cm 선은 아스팔트에 가깝게(트랙이 묻히지 않게), 0.5 m 선만 흰색 */
    const GRID = false;   /* 12-14 지윤: 트랙만으로 충분 → 그리드 안 그림 (코드는 남김) */
    const UD = (() => { const a = TB.cx[0] - Pr[0], b = TB.cz[0] - Pr[1], n = Math.hypot(a, b); return [a/n, b/n]; })();   /* 뒤 차축 중심 → 처음 선회 중심 (연장선 방향) */
    /* 12-14 지윤 C안: 진짜 트랙(아스팔트 · 흰 경계선 · 빨강/흰 연석 · 잔디)을 땅에 고정. 차는 이 위를 실제 움직임대로 달림.
       트랙 중심 · 폭: 여러 주기 동안 네 바퀴가 지나는 땅 위 자리를 모두 담는 가장 좁은 고리(주기마다 선회 중심이 돌아가며 옮겨 가므로 고리 안에 머묾) + 여유 0.8 m */
    const TRK = (() => { const inv = A => { const r = Rr(-A.a, A.t[0], A.t[1]); return { a:-A.a, t:[-r[0], -r[1]] }; }, W = [[cx, cz]].concat(WK.map(q => PW[q])), pts = []; let Kq = { a:0, t:[0, 0] };
      for(let k = 0; k < 16; k++){ for(let i = 0; i <= 24; i++){ const A = inv(cmp(Tu(i/24), Kq)); W.forEach(w => pts.push(app(A, w[0], w[1]))); } Kq = cmp(T1, Kq); }
      const span = (x, z) => { let mn = 1e9, mx = 0; for(const q of pts){ const r = Math.hypot(q[0] - x, q[1] - z); if(r < mn) mn = r; if(r > mx) mx = r; } return [mn, mx]; };
      let b = null; const srch = (x0, z0, h, st) => { for(let x = x0 - h; x <= x0 + h + 1e-9; x += st) for(let z = z0 - h; z <= z0 + h + 1e-9; z += st){ const q = span(x, z); if(!b || q[1] - q[0] < b.w) b = { x, z, s:q, w:q[1] - q[0] }; } };
      srch(X0, Z0, 8, 0.5); srch(b.x, b.z, 0.5, 0.05); return b; })();
    const tkM = (() => { const KW = 0.55, LW = 0.08, ai = TRK.s[0] - 0.3, ao = TRK.s[1] + 0.3,   /* 12-14 지윤: 여유 0.8 → 0.3 m (연석에 가까워졌다 멀어졌다가 보이게) */ NA = 720, ST = 0.9;
      const cA = new T.Color(0x6f737a), cL = new T.Color(0xf4f4f4), cR = new T.Color(0xd1261c), cW = new T.Color(0xf2f2f2), cG = new T.Color(0x9dbb86);
      const B = [[0.3, ai - KW, 'g'], [ai - KW, ai, 'k'], [ai, ai + LW, 'l'], [ai + LW, ao - LW, 'a'], [ao - LW, ao, 'l'], [ao, ao + KW, 'k'], [ao + KW, ao + 7, 'g']];
      const pos = [], base = []; for(const [r0, r1, t] of B) for(let m = 0; m < NA; m++){ const a0 = 2*Math.PI*m/NA, a1 = 2*Math.PI*(m + 1)/NA, rm = (r0 + r1)/2, c = t === 'a' ? cA : t === 'l' ? cL : t === 'g' ? cG : (Math.floor((a0 + a1)/2*rm/ST) % 2 ? cW : cR);
        const P = (r, a) => [TRK.x + r*Math.cos(a), TRK.z + r*Math.sin(a)], q = [P(r0, a0), P(r1, a0), P(r1, a1), P(r0, a1)];
        [0, 1, 2, 0, 2, 3].forEach(n => { pos.push(q[n][0], -0.004, q[n][1]); base.push(c.r, c.g, c.b); }); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(base.slice(), 3));
      const m = new T.Mesh(g, new T.MeshBasicMaterial({vertexColors:true, depthWrite:false, side:T.DoubleSide})); m.renderOrder = -1; m.matrixAutoUpdate = false; kit.scene.add(m); m.userData.base = base; return m; })();
    /* 빨간 선 띠 (땅 위), 점마다 투명도: 8판부터 회전 반경 원 */
    const trM = new T.MeshBasicMaterial({vertexColors:true, transparent:true, depthWrite:false, side:T.DoubleSide}), trG = new T.BufferGeometry(), NTR = 2*NT + 4, trP = new Float32Array(NTR*6*3), trC = new Float32Array(NTR*6*4);
    trG.setAttribute('position', new T.BufferAttribute(trP, 3)); trG.setAttribute('color', new T.BufferAttribute(trC, 4));
    const trL = new T.Mesh(trG, trM); trL.renderOrder = 1; kit.scene.add(trL);
    const t2G = new T.BufferGeometry(); t2G.setAttribute('position', new T.BufferAttribute(new Float32Array(4*NTR*6*3), 3)); t2G.setAttribute('color', new T.BufferAttribute(new Float32Array(4*NTR*6*4), 4)); const t2L = new T.Mesh(t2G, trM); t2L.renderOrder = 1; kit.scene.add(t2L);   /* 지나온 길 띠 */
    const tTrail = new T.Object3D(); kit.scene.add(tTrail);
    LG.push({ obj:tTrail, text:'회전 반경', color:'#c7701e', anchor:[0, 0, 0], dx:8, dy:0 });
    const G0 = [TB.gx, TB.gz], RGc = 9.0;   /* 12-11: 바닥 보이는 반경 3.4 → 9 m (지윤: 많이 넓게) */
    carPose = (u, SC) => {
      if(lastU !== null){ if(u < lastU - 0.5){ K = cmp(T1, K); kN++; } else if(u > lastU + 0.5){ K = cmp(T1i, K); kN--; } } lastU = u;
      WK.forEach(q => C4[q].set(0, 0, 0, 0, at(TB[q], u) + kN*AE[q], ST[q]));
      /* 12-11 (7판, 지윤 그림): 회색 원 무늬 = 처음(횡력 0) 선회 중심(뒤 차축 연장선 위)에 화면 고정, 처음 각속도(차 속도 / R0)로 일정하게 돎.
         슬립각으로 선회 반경이 커져 차가 바깥 원으로 나가는 만큼(TB.dd, 쌓임), 차를 옮기는 대신 원들이 중심 쪽으로 오그라듦(동심원 반지름 − S, S = TB.ss: 12-14부터 바깥 성분 적분 — 땅 기준 거리 TB.dd 는 횡력 0 에서도 새 원을 도는 동안 계속 변해 오그라듦이 이어졌음).
         (7판의 지나온 길은 8판에서 회전 반경 원으로 바뀜) */
      /* 12-14 지윤 C안: 원은 오그라들지 않고(모양 · 간격 그대로) 중심이 뒤 차축 연장선을 따라 차에서 S 만큼 멀어짐 → 차 자리의 반지름 선 간격이 넓어짐. 그리드는 트랙 위 보조선, 실제 땅은 아래 트랙 */
      const W0 = Math.sign(TB.ph[NT])*KV2/R0, ph = W0*(u + kN), D1 = TB.ss[NT], Sg = at(TB.ss, u), S = Sg + kN*D1;
      const ox = TB.cx[0] + UD[0]*S, oz = TB.cz[0] + UD[1]*S, D = Math.hypot(cx - ox, cz - oz), tq = Math.atan2(cz - oz, cx - ox); let k = 0;
      const put = (x0, z0, x1, z1, hc) => { const r0 = Math.hypot(x0 - cx, z0 - cz), r1 = Math.hypot(x1 - cx, z1 - cz); if((r0 > RGc && r1 > RGc) || k + 2 > NV) return;
        [[x0, z0, r0], [x1, z1, r1]].forEach(([x, z, r]) => { gc.copy(bgC).lerp(hc || gL, cl((RGc - r)/1.5)); gP.set([x, -0.0025, z], k*3); gCc.set([gc.r, gc.g, gc.b], k*3); k++; }); };
      if(GRID) for(let j = Math.ceil((D - RGc - R0)/0.1); j <= Math.floor((D + RGc - R0)/0.1); j++){ const rho = R0 + j*0.1; if(rho < 0.05) continue;   /* 동심원 10 cm, 0.5 m 마다 진하게 */
        const cs = (rho*rho + D*D - RGc*RGc)/(2*rho*D), hs = cs <= -1 ? Math.PI : Math.acos(Math.min(1, cs)), n = 80, hc = ((j % 5) + 5) % 5 === 0 ? cBold : null;
        for(let m = 0; m < n; m++){ const a0 = tq - hs + 2*hs*m/n, a1 = tq - hs + 2*hs*(m + 1)/n; put(ox + rho*Math.cos(a0), oz + rho*Math.sin(a0), ox + rho*Math.cos(a1), oz + rho*Math.sin(a1), hc); } }
      const dT = 0.1/R0, hM = D > RGc ? Math.asin(RGc/D) : Math.PI, r1 = Math.max(0.02, D - RGc), r2 = D + RGc;   /* 반지름 선 (처음 원에서 10 cm 간격, 5 개마다 진하게) */
      if(GRID) for(let j = Math.ceil((tq - hM + ph)/dT); j <= Math.floor((tq + hM + ph)/dT); j++){ const wa = j*dT - ph, c = Math.cos(wa), s2 = Math.sin(wa), n = 40, hc = ((j % 5) + 5) % 5 === 0 ? cBold : null;
        for(let m = 0; m < n; m++){ const ra = r1 + (r2 - r1)*m/n, rb = r1 + (r2 - r1)*(m + 1)/n; put(ox + ra*c, oz + ra*s2, ox + rb*c, oz + rb*s2, hc); } }
      pg.setDrawRange(0, k); pg.attributes.position.needsUpdate = pg.attributes.color.needsUpdate = true;
      /* 12-14 지윤 C안: 트랙 = 땅 → 화면 변환 T_u ∘ T_1^k (바퀴 지나온 길과 같은 변환) → 차가 바깥으로 밀려나는 실제 움직임. 가장자리는 바탕색으로 흐려짐 */
      { const A = cmp(Tu(u), K), g = tkM.geometry, P = g.attributes.position.array, Cc = g.attributes.color.array, bs = tkM.userData.base, ca = Math.cos(A.a), sa = Math.sin(A.a);
        tkM.matrix.makeTranslation(A.t[0], 0, A.t[1]).multiply(new T.Matrix4().makeRotationY(A.a)); tkM.matrixWorldNeedsUpdate = true;
        for(let n = 0; n < P.length; n += 3){ const x = P[n]*ca + P[n + 2]*sa + A.t[0], z = -P[n]*sa + P[n + 2]*ca + A.t[1], f = 0.55*cl((RGc - Math.hypot(x - cx, z - cz))/1.5);   /* 12-14 지윤: 트랙 전체를 뿌옇게 (바탕색 쪽으로 45 %) */
          Cc[n] = bgC.r + (bs[n] - bgC.r)*f; Cc[n + 1] = bgC.g + (bs[n + 1] - bgC.g)*f; Cc[n + 2] = bgC.b + (bs[n + 2] - bgC.b)*f; }
        g.attributes.color.needsUpdate = true; }
      /* 12-11 (8판, 지윤): 지나온 길 대신 지금의 회전 반경 원(빨강). 중심 = 지금 선회 중심(뒤 차축 연장선 위), 반지름 = 앞바퀴까지 거리.
         슬립각이 커지면 원이 커지고(최대 약 396 m, 거의 직선), 횡력이 빠지면 다시 작아짐. 바닥 무늬 보이는 범위(RGc) 안만 그림 */
      const qx = at(TB.cx, u), qz = at(TB.cz, u), Rf = Math.hypot(cx - qx, cz - qz), tf0 = Math.atan2(cz - qz, cx - qx);
      const hsC = (() => { const c2 = (Rf*Rf + Rf*Rf - RGc*RGc)/(2*Rf*Rf); return c2 <= -1 ? Math.PI : Math.acos(Math.min(1, c2)); })(), NC = 600, WC = 0.011, YT = 0.001; let m = 0;
      for(let i = 0; i < NC; i++){ const a0 = tf0 - hsC + 2*hsC*i/NC, a1 = tf0 - hsC + 2*hsC*(i + 1)/NC, x0 = qx + Rf*Math.cos(a0), z0 = qz + Rf*Math.sin(a0), x1 = qx + Rf*Math.cos(a1), z1 = qz + Rf*Math.sin(a1);
        const L = Math.hypot(x1 - x0, z1 - z0) || 1, ex = -(z1 - z0)/L*WC, ez = (x1 - x0)/L*WC, g0 = cl((RGc - Math.hypot(x0 - cx, z0 - cz))/1.5), g1 = cl((RGc - Math.hypot(x1 - cx, z1 - cz))/1.5);
        trP.set([x0 + ex, YT, z0 + ez, x0 - ex, YT, z0 - ez, x1 - ex, YT, z1 - ez, x0 + ex, YT, z0 + ez, x1 - ex, YT, z1 - ez, x1 + ex, YT, z1 + ez], m*18);
        const c0 = [0.85, 0.51, 0.17, 0.85*g0], c1 = [0.85, 0.51, 0.17, 0.85*g1]; trC.set(c0.concat(c0, c1, c0, c1, c1), m*24); m++; }   /* 12-11: 회전 반경 원 = 주황 (지나온 길 빨강과 구분) */
      trG.setDrawRange(0, m*6); trG.attributes.position.needsUpdate = trG.attributes.color.needsUpdate = true;
      /* 12-11 지윤: 지나온 길 다시 (없으면 미끄러지는 듯 보임), 라벨은 없음. 7판 규칙: 앞바퀴가 지난 자리 = 무늬 좌표 (반지름 R0 + S_i, 각 θF + ph_i) → 지금 화면 (R0 + S_i − S, θF + ph_i − ph) */
      /* 12-11 지윤: 네 바퀴 지나온 길 = 차의 실제 움직임 (회색 무늬와 무관, 무늬는 시각 요소일 뿐).
         바퀴가 시각 u_i 에 있던 땅 위 점 = T_ui⁻¹(바퀴 화면 자리) → 지금 화면 = T_u ∘ T_ui⁻¹ (지난 주기는 T_u ∘ T_1 ∘ T_ui⁻¹). 끝 방향 = 그 바퀴의 진행 방향 (뒤 = 바퀴 방향, 앞 = 휠 방향 + α) */
      { const n0 = Math.min(NT, Math.floor(u*NT)), Tn = Tu(u), Tp = cmp(Tn, T1); let m2 = 0; const P2 = t2G.attributes.position.array, C2 = t2G.attributes.color.array;
        [[cx, cz]].concat(WK.map(q => PW[q])).forEach(([wx, wz]) => { const pts = [];
        for(let i = n0 + 1; i <= NT; i++) pts.push(app(cmp(Tp, TI[i]), wx, wz).concat([1 + u - i/NT]));
        for(let i = 0; i <= n0; i++) pts.push(app(cmp(Tn, TI[i]), wx, wz).concat([u - i/NT]));
        pts.push([wx, wz, 0]);
        for(let i = 0; i < pts.length - 1; i++){ const [x0, z0, g0] = pts[i], [x1, z1, g1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0); if(L < 1e-6) continue;
          const w0 = 0.011*(0.35 + 0.65*(1 - g0)), w1 = 0.011*(0.35 + 0.65*(1 - g1)), ex = -(z1 - z0)/L, ez = (x1 - x0)/L, A0 = 0.9*Math.pow(1 - g0, 0.8), A1 = 0.9*Math.pow(1 - g1, 0.8);
          P2.set([x0 + ex*w0, 0.0012, z0 + ez*w0, x0 - ex*w0, 0.0012, z0 - ez*w0, x1 - ex*w1, 0.0012, z1 - ez*w1, x0 + ex*w0, 0.0012, z0 + ez*w0, x1 - ex*w1, 0.0012, z1 - ez*w1, x1 + ex*w1, 0.0012, z1 + ez*w1], m2*18);
          const c0 = [0.85, 0.26, 0.17, A0], c1 = [0.85, 0.26, 0.17, A1]; C2.set(c0.concat(c0, c1, c0, c1, c1), m2*24); m2++; } });
        t2G.setDrawRange(0, m2*6); t2G.attributes.position.needsUpdate = t2G.attributes.color.needsUpdate = true; }
      /* 라벨: 원 위, 앞바퀴 뒤 2.5 m */
      { const a = tf0 - Math.sign(TB.ph[NT])*1.7/Rf;   /* 12-13: 확대(r 6.2)에서도 보이게 2.5 → 1.7 m */ tTrail.position.set(qx + Rf*Math.cos(a), 0, qz + Rf*Math.sin(a)); } }; }
  pose(0.45);
  return { root, pose, legends:LG };
}
/* ============================================================
   「접지와 그립」 그림 2 · 3 (12-09 시안 3판, 종방향): 구동하는 바퀴를 옆에서 조금 위에서 봄 + F_x–슬립률 그래프 (같은 시계)
   - 슬립률 κ = (바퀴 둘레 속도 − 차 속도)/차 속도. 0 → KM(0.3) → 0 (10 s 주기). 하중 F_z 고정
   - 브러시 모델 앞뒤 방향: 붙은 곳 변형 = (1 − x)·CX·σ (σ = κ/(1 + κ), x: 앞끝 +1 → 뒤끝 −1),
     미끄러지는 한계 = μ(κ)·n(1 − 0.25(n − 1))·Y0·(1 − x²). 미끄러지는 고무의 마찰 계수는 슬립 속도가 커질수록 조금씩 줄어듦
     μ(κ) = 1 − 0.3(1 − e^(−κ/0.3)) → 최대점 뒤 F_x 가 줄어듦 (그림용 값, 첨부 실측 · Magic Formula 곡선 모양 참고)
   - CX = 7: 하중 F_z 에서 슬립률 약 0.12 에 접지면 전체가 미끄러짐 → F_x 최대. 2F_z 는 한계 1.5배 · 강성 1.4배 (「슬립각과 횡력」 · 「접지와 그립」 카드와 같은 값)
   - 3D: 타이어 · 휠 카드와 같은 모델. 트레드는 붙은 동안 앞으로 끌려 결이 휘고(뒤로 갈수록 커짐), 사이드월은 구동 토크로 휠 쪽이 앞서 비틀림.
     바퀴는 노면보다 (1 + κ)배 빠르게 돎. 접지면은 땅 위에 칠함(붙은 곳 파랑 · 미끄러지는 곳 빨강). 그림 1 처럼 왼쪽으로 가게 x 를 뒤집음. 변형은 보이게 키운 값
   ============================================================ */
const GRIP_X = { PER:10, CX:7, KM:0.30, GX:6, S0:0.020, KT:0.6,
  k(u){ const s = u*10, sm = q => { q = Math.min(1, Math.max(0, q)); return q*q*(3 - 2*q); }; return GRIP_X.KM*(s < 6.5 ? sm((s - 0.5)/5.0) : 1 - sm((s - 6.5)/3.0)); },
  mu: k => 1 - 0.3*(1 - Math.exp(-k/0.3)),
  defl(x, k, n){ return Math.min((1 - x)*GRIP_X.CX*GRIP_C.cs(n)*k/(1 + k), GRIP_X.mu(k)*GRIP_C.lim(n)*GRIP_C.Y0*(1 - x*x)); },
  slid(x, k, n){ return GRIP_X.defl(x, k, n) < (1 - x)*GRIP_X.CX*GRIP_C.cs(n)*k/(1 + k) - 1e-9; },
  Fx(k, n){ let q = 0; const m = 120; for(let i = 0; i < m; i++){ const x = -1 + (i + 0.5)*2/m; q += GRIP_X.defl(x, k, n)*2/m; } return q; },
  peak(n){ let b = 0, kb = 0; for(let i = 1; i <= 300; i++){ const k = i/1000, f = GRIP_X.Fx(k, n); if(f > b){ b = f; kb = k; } } return {k:kb, F:b}; } };
function GRIP_DRIVE_BUILD(kit){
  const { T } = kit, root = new T.Group(); kit.scene.add(root); root.scale.x = -1;   /* 앞(−x) → 화면 왼쪽 */
  const [cx, , cz] = SUSP_W.F, RT = SUSP_W.R0, rbd = TIRE_PROF[0][0], cl = v => Math.min(1, Math.max(0, v)), YG = 0.0015;
  const sp = x => TIRE_LD.S*Math.log1p(Math.exp(x/TIRE_LD.S)), h = RT - GRIP_C.D0, thP = Math.acos(h/RT), aL = RT*Math.sin(thP), PK = GRIP_X.peak(1);
  let k = 0, Fn = 0;
  const dxT = X0 => { const xs = (cx - X0)/aL; return xs > 1 || xs < -1 ? 0 : GRIP_X.defl(xs, k, 1)/GRIP_X.CX*aL*GRIP_X.GX; };   /* 트레드가 앞(−x)으로 끌린 양 */
  const deform = (src, dst) => { for(let i = 0; i < src.length; i += 3){ let x = src[i] - cx, y = src[i + 1] - h; const z = src[i + 2] - cz; let r = Math.hypot(x, y);
      if(r < 1e-6){ dst[i] = src[i]; dst[i + 1] = src[i + 1]; dst[i + 2] = src[i + 2]; continue; }
      let th = Math.atan2(x, -y); const f = cl((r - TIRE_RF)/(RT - TIRE_RF)), sd = f*GRIP_X.S0*Fn + cl((f - 0.85)/0.15)*dxT(cx + r*Math.sin(th));
      th -= sd/r; x = r*Math.sin(th); y = -r*Math.cos(th);   /* 앞으로 비틀림 (바닥에서 −x) */
      const c = Math.cos(th), dR = c > 0.2 ? sp(RT - h/c) : 0, rn = r - dR*f, B = GRIP_C.D0*TIRE_LD.KB*Math.exp(-(th*th)/(TIRE_LD.W*TIRE_LD.W))*Math.sin(Math.PI*f);
      dst[i] = cx + x/r*rn; dst[i + 1] = Math.max(0, h + y/r*rn); dst[i + 2] = cz + z + Math.sign(z)*B; } };
  const tg = tireGeo(T, 200).translate(cx, h, cz), T0 = tg.attributes.position.array.slice();
  root.add(kit.part(tg, kit.toon(0x3b4049), {edges:0}));   /* 옆에서 보므로 타이어 카드처럼 불투명 (접지면 띠는 깊이 무시로 위에 그림) */
  const mer = []; { const pr = TIRE_PROF.map(([r, w]) => [r*1.004, w*1.01]);
    for(let j = 0; j < 24; j++){ const th = j/24*Math.PI*2; for(let i = 0; i < pr.length - 1; i++) [pr[i], pr[i + 1]].forEach(([r, w]) => mer.push(cx + r*Math.cos(th), h + r*Math.sin(th), cz + w)); } }
  const M0 = new Float32Array(mer), Mr = new Float32Array(mer.length), mg = new T.BufferGeometry(); mg.setAttribute('position', new T.BufferAttribute(new Float32Array(mer), 3));
  root.add(new T.LineSegments(mg, new T.LineBasicMaterial({color:0x8a94a6})));
  const spin = new T.Group(); spin.position.set(cx, h, cz); root.add(spin);
  spin.add(kit.part(r4Geo(T, 'rim'), kit.toon(0xeef1f5, {side:T.DoubleSide}), {edges:75}));
  /* 땅 + 10 cm 격자: 가로줄은 차가 간 만큼 뒤(+x)로 흐름 */
  root.add(new T.Mesh(new T.PlaneGeometry(1.4, 0.9).rotateX(-Math.PI/2).translate(cx - 0.05, -0.002, cz - 0.05), new T.MeshBasicMaterial({color:0xdfe3ea, transparent:true, opacity:0.45, depthWrite:false, side:T.DoubleSide})));
  const GX0 = -0.72, GX1 = 0.62, NG = 14, gC = new T.Color(0xb7c0cf), bgC = new T.Color(0xf1f3f6);
  { const g = []; for(let j = -4; j <= 3; j++) g.push(new T.Vector3(cx + GX0, -0.0025, cz + j*0.1), new T.Vector3(cx + GX1, -0.0025, cz + j*0.1));
    root.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(g), new T.LineBasicMaterial({color:0xb7c0cf, transparent:true, opacity:0.7}))); }
  const gx = new T.BufferGeometry(); gx.setAttribute('position', new T.BufferAttribute(new Float32Array(NG*6), 3)); gx.setAttribute('color', new T.BufferAttribute(new Float32Array(NG*6), 3));
  root.add(new T.LineSegments(gx, new T.LineBasicMaterial({vertexColors:true, transparent:true, opacity:0.7})));
  /* 한 주기: 바퀴 정수(NR) 바퀴 · 땅 10 cm 의 정수배 → 처음과 끝이 이어짐. 유효 구름 반지름 RE 는 그에 맞춘 값 */
  const NK = 400, KI = new Float32Array(NK + 1); for(let i = 1; i <= NK; i++) KI[i] = KI[i - 1] + GRIP_X.k((i - 0.5)/NK)/NK;
  const NR = 2, DG = 0.1*Math.round(2*Math.PI*0.255*NR/(1 + KI[NK])/0.1), RE = DG*(1 + KI[NK])/(2*Math.PI*NR);
  /* 접지면 띠 */
  const NS = 48, HW = 0.085, pG = new T.BufferGeometry(); pG.setAttribute('position', new T.BufferAttribute(new Float32Array(NS*6*3), 3)); pG.setAttribute('color', new T.BufferAttribute(new Float32Array(NS*6*3), 3));
  const pM = new T.Mesh(pG, new T.MeshBasicMaterial({vertexColors:true, transparent:true, opacity:0.5, depthTest:false, depthWrite:false, side:T.DoubleSide})); pM.renderOrder = 8; root.add(pM);
  const cB = new T.Color(0x2f6fd0), cR = new T.Color(0xe5482f);
  const flat = col => { const m = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({color:col, depthTest:false, side:T.DoubleSide})); m.renderOrder = 10; root.add(m); return m; };
  const setArrow = (m, p0, p1, w, hl) => { const dx = p1[0] - p0[0], dz = p1[1] - p0[1], L = Math.hypot(dx, dz) || 1e-6, ux = dx/L, uz = dz/L, b = [p1[0] - ux*hl, p1[1] - uz*hl], hw = Math.max(w*1.6, hl*0.55), px = -uz, pz = ux, V = (a, q) => new T.Vector3(a, YG, q);
    m.geometry.dispose(); m.geometry = new T.BufferGeometry().setFromPoints([V(p0[0] + px*w/2, p0[1] + pz*w/2), V(p0[0] - px*w/2, p0[1] - pz*w/2), V(b[0] + px*w/2, b[1] + pz*w/2), V(p0[0] - px*w/2, p0[1] - pz*w/2), V(b[0] - px*w/2, b[1] - pz*w/2), V(b[0] + px*w/2, b[1] + pz*w/2), V(b[0] + px*hw, b[1] + pz*hw), V(b[0] - px*hw, b[1] - pz*hw), V(p1[0], p1[1])]); };
  const trA = flat(0x5b6270), fxA = flat(0x2f6fd0);
  const tTr = new T.Object3D(), tFx = new T.Object3D(), tSt = new T.Object3D(), tSl = new T.Object3D(), tK = new T.Object3D(); root.add(tTr, tFx, tSt, tSl, tK);
  tK.position.set(cx + RT + 0.04, 0.40, cz + 0.12);
  setArrow(trA, [cx - RT - 0.04, cz + 0.02], [cx - RT - 0.26, cz + 0.02], 0.008, 0.035); tTr.position.set(cx - RT - 0.26, YG, cz + 0.02);
  function pose(u){ k = GRIP_X.k(u); Fn = GRIP_X.Fx(k, 1)/PK.F;
    const Ki = KI[Math.min(NK, Math.round(u*NK))], phi = DG/RE*(u + Ki); spin.rotation.z = phi;
    const tp = tg.attributes.position.array; deform(T0, tp); tg.attributes.position.needsUpdate = true; tg.computeVertexNormals();
    const cp = Math.cos(phi), sp2 = Math.sin(phi);
    for(let i = 0; i < M0.length; i += 3){ const x = M0[i] - cx, y = M0[i + 1] - h; Mr[i] = cx + x*cp - y*sp2; Mr[i + 1] = h + x*sp2 + y*cp; Mr[i + 2] = M0[i + 2]; }
    deform(Mr, mg.attributes.position.array); mg.attributes.position.needsUpdate = true;
    { const off = (DG*u) % 0.1, P = gx.attributes.position.array, Cc = gx.attributes.color.array, c = new T.Color();
      for(let q = 0; q < NG; q++){ const xr = GX0 + off + q*0.1, e = cl(Math.min(xr - GX0, GX1 - xr)/0.12); c.copy(bgC).lerp(gC, e); P.set([cx + xr, -0.0025, cz - 0.40, cx + xr, -0.0025, cz + 0.30], q*6); Cc.set([c.r, c.g, c.b, c.r, c.g, c.b], q*6); }
      gx.attributes.position.needsUpdate = gx.attributes.color.needsUpdate = true; }
    const P = pG.attributes.position.array, Cc = pG.attributes.color.array;
    for(let j = 0; j < NS; j++){ const xa = 1 - 2*j/NS, xb = 1 - 2*(j + 1)/NS, X0a = cx - xa*aL, X0b = cx - xb*aL, Xa = X0a - dxT(X0a), Xb = X0b - dxT(X0b), xm = (xa + xb)/2, c = GRIP_X.slid(xm, k, 1) ? cR : cB;
      P.set([Xa, YG, cz - HW, Xa, YG, cz + HW, Xb, YG, cz + HW, Xa, YG, cz - HW, Xb, YG, cz + HW, Xb, YG, cz - HW], j*18); for(let m = 0; m < 6; m++) Cc.set([c.r, c.g, c.b], j*18 + m*3); }
    pG.attributes.position.needsUpdate = pG.attributes.color.needsUpdate = true;
    let xsl = -1; for(let j = 0; j <= 96; j++){ const x = 1 - 2*j/96; if(GRIP_X.slid(x, k, 1)){ xsl = x; break; } }
    tSt.visible = xsl > -0.9 || k > 0.005; tSt.position.set(cx - 0.6*aL, YG, cz + HW);
    tSl.visible = xsl > -0.75 && k > 0.005; tSl.position.set(cx - ((xsl - 1)/2)*aL, YG, cz + HW);
    const LF = 0.30*Fn; fxA.visible = tFx.visible = LF > 0.03;   /* 머리 = 접지 중앙. 옆에서 보이게 접지면 앞쪽 가장자리에 세움 */
    { const w = 0.014, hl = 0.045, hw = 0.022, y0 = 0.016, zz = cz + HW + 0.002, b = cx + hl, V = (x, y) => new T.Vector3(x, y, zz);
      fxA.geometry.dispose(); fxA.geometry = new T.BufferGeometry().setFromPoints([V(cx + LF, y0 - w/2), V(b, y0 - w/2), V(b, y0 + w/2), V(cx + LF, y0 - w/2), V(b, y0 + w/2), V(cx + LF, y0 + w/2), V(b, y0 - hw), V(cx, y0), V(b, y0 + hw)]); }
    tFx.position.set(cx + LF, 0.016, cz + HW);
    if(LG[4].el) LG[4].el.textContent = '슬립률 ' + k.toFixed(2); }
  const LG = [
    { obj:tTr, text:'진행 방향', color:'#5b6270', anchor:[0, 0, 0], dx:4, dy:-12 },
    { obj:tFx, text:'구동력 F_x', color:'#2f6fd0', anchor:[0, 0, 0], dx:6, dy:0 },
    { obj:tSt, text:'점착 영역', color:'#2f6fd0', anchor:[0, 0, 0], dx:-4, dy:12, end:true },
    { obj:tSl, text:'미끄럼 영역', color:'#c0392b', anchor:[0, 0, 0], dx:4, dy:12 },
    { obj:tK, text:'슬립률 0.00', color:'#1d2433', anchor:[0, 0, 0], dx:6, dy:0 },
  ];
  pose(0.25);
  return { root, pose, legends:LG };
}
/* 힘–슬립–수직 하중 3D 그래프 공통 틀 (12-10): 가로 = 슬립(률 · 각), 세로 = 힘, 안쪽 = 수직 하중 n (0 → 2.2 F_z).
   하중 0.5 · 1 · 1.5 · 2 F_z 곡선과 그 사이 옅은 면. 첫 시점은 하중 축을 정면으로 봐 2D 그래프와 같고, 끌어 돌리면 하중 축이 보임 */
function GRIP_G3(kit, c){
  const { T, scene } = kit, root = new T.Group(); scene.add(root);
  const G = [0.10, 0.10], GW = 1.30, GH = 0.78, ZL = 0.60,   /* 12-10: 하중 축 2배로 늘림 (지윤: 「F_z 곡선 × 2」 점선 대신 하중 범위로 보이게) */
    W = (x, y, n) => new T.Vector3(-x, y, -ZL*(n || 0));   /* 화면 오른쪽 = +x, 하중 축은 화면 안쪽 */
  const gx = s => G[0] + GW*s/c.XG, gy = f => G[1] + GH*f/c.FG, P = (s, f, n) => W(gx(s), gy(f), n);
  const lm = (col, o) => new T.LineBasicMaterial(Object.assign({color:col}, o || {}));
  const axM = lm(0x3a4550), line = (pts, m) => { const l = new T.Line(new T.BufferGeometry().setFromPoints(pts), m); root.add(l); return l; };
  line([W(G[0], G[1] + GH + 0.08), W(G[0], G[1]), W(G[0] + GW + 0.08, G[1])], axM);
  line([W(G[0], G[1], 0), W(G[0], G[1], 2.3)], axM);   /* 하중 축 */
  const head = (a, b) => { const d = b.clone().sub(a).normalize(), q = new T.Vector3(d.y, -d.x, 0).multiplyScalar(0.013); if(Math.abs(d.z) > 0.9) q.set(0.013, 0, 0); const bb = b.clone().addScaledVector(d, -0.025); line([bb.clone().add(q), b, bb.clone().sub(q)], axM); };
  head(W(G[0] + GW, G[1]), W(G[0] + GW + 0.08, G[1])); head(W(G[0], G[1] + GH), W(G[0], G[1] + GH + 0.08)); head(W(G[0], G[1], 2.2), W(G[0], G[1], 2.3));
  const NS = 90, NL = c.loads || [0.5, 1, 1.5, 2], curve = (n, k) => { const out = []; for(let j = 0; j <= NS; j++){ const s = c.XG*j/NS; out.push(P(s, (k || 1)*c.F(s, n), n)); } return out; };
  NL.forEach(n => line(curve(n), lm(n === 1 ? 0x2f6fd0 : n === 2 ? 0x6a3fb5 : 0xa7b0be)));
  /* 면: 하중 0.25 간격 띠 */
  { const v = [], NN = 14; for(let i = 0; i < NN; i++){ const n0 = 0.25 + i*0.125, n1 = n0 + 0.125; for(let j = 0; j < NS; j++){ const s0 = c.XG*j/NS, s1 = c.XG*(j + 1)/NS, a = P(s0, c.F(s0, n0), n0), b = P(s1, c.F(s1, n0), n0), d = P(s0, c.F(s0, n1), n1), e = P(s1, c.F(s1, n1), n1); v.push(a, b, e, a, e, d); } }
    const m = new T.Mesh(new T.BufferGeometry().setFromPoints(v), new T.MeshBasicMaterial({color:0x6a8fd0, transparent:true, opacity:0.10, depthWrite:false, side:T.DoubleSide})); root.add(m); }
  const tag = p => { const o = new T.Object3D(); o.position.copy(p); root.add(o); return o; };
  const axX = tag(W(G[0] + GW + 0.08, G[1])), axY = tag(W(G[0], G[1] + GH + 0.08)), axZ = tag(W(G[0], G[1], 2.3));
  const legends = [
    { obj:axX, text:c.xLabel, color:'#3a4550', anchor:[0, 0, 0], dx:0, dy:16, end:true },
    { obj:axY, text:c.yLabel, color:'#3a4550', anchor:[0, 0, 0], dx:-8, dy:0, rot:true },
    { obj:axZ, text:'수직 하중', color:'#3a4550', anchor:[0, 0, 0], dx:-6, dy:14, end:true },
  ];
  return { T, root, W, P, gx, gy, line, lm, tag, curve, legends, ZL, box:[W(G[0] + GW + 0.08, G[1], 2.3), W(G[0], G[1] + GH + 0.08, 0)] };   /* 축 상자 (최소 · 최대 모서리): 돌리는 중심 · 화면 맞춤 */
}
function GRIP_GRAPH_BUILD(kit){   /* 「슬립각과 횡력」 그림 2: F_y–α–F_z. 작동점이 하중 F_z → 2F_z 를 따라 면 위를 비스듬히 건너감 */
  const g = GRIP_G3(kit, { XG:1.2, FG:2*GRIP_C.Fy(1.0, 1), F:(t, n) => GRIP_C.Fy(t, n), xLabel:'슬립각 α', yLabel:'횡력 F_y' }), { T, root, P, tag, line, lm } = g;
  const now = line([], lm(0x7c8696)), path = line([], lm(0x1d2433));
  const dot = new T.Mesh(new T.SphereGeometry(0.016, 16, 10), new T.MeshBasicMaterial({color:0x1d2433})); root.add(dot);
  const PATH = []; for(let j = 0; j <= 100; j++){ const s = GRIP_C.at(j/100); PATH.push(P(s.t, s.F, s.n)); }
  const t1 = tag(P(1.05, GRIP_C.Fy(1.05, 1), 1)), t2 = tag(P(1.12, GRIP_C.Fy(1.12, 2), 2)), tP = tag((s => P(s.t, s.F, s.n))(GRIP_C.at(0.55)));
  function pose(u){ const e = GRIP_C.e(u), S = GRIP_C.at(e), k = Math.round(e*100);
    now.geometry.dispose(); now.geometry = new T.BufferGeometry().setFromPoints(e > 0.01 && e < 0.99 ? g.curve(S.n) : []);
    path.geometry.dispose(); path.geometry = new T.BufferGeometry().setFromPoints(PATH.slice(0, k + 1).concat([P(S.t, S.F, S.n)]));
    dot.position.copy(P(S.t, S.F, S.n)); }
  pose(0.45);
  return { root, pose, box:g.box, legends:g.legends.concat([
      { obj:t1, text:'하중 F_z', color:'#2f6fd0', anchor:[0, 0, 0], dx:0, dy:14, end:true },
      { obj:t2, text:'하중 2F_z', color:'#6a3fb5', anchor:[0, 0, 0], dx:0, dy:-10, end:true },
      { obj:tP, text:'횡력 ↑ (하중 F_z 고정)', color:'#1d2433', anchor:[0, 0, 0], dx:8, dy:4 } ]) };
}
function GRIP_XGRAPH_BUILD(kit){   /* 「슬립률과 종방향 힘」 그림 2: F_x–κ–F_z. 작동점은 하중 F_z 곡선 위 */
  const PK = GRIP_X.peak(1), g = GRIP_G3(kit, { XG:0.6, FG:2*PK.F*1.02, F:(k, n) => GRIP_X.Fx(k, n), xLabel:'슬립률 κ', yLabel:'구동력 F_x' }), { T, root, P, tag, line, lm } = g;
  { const vl = line([P(PK.k, 0, 1), P(PK.k, PK.F, 1)], new T.LineDashedMaterial({color:0x5b6270, dashSize:0.010, gapSize:0.008})); vl.computeLineDistances(); }
  { const pk = []; for(let n = 0.25; n <= 2.25; n += 0.125){ const q = GRIP_X.peak(n); pk.push(P(q.k, q.F, n)); } line(pk, lm(0xe5482f, {transparent:true, opacity:0.7})); }   /* 하중마다 최대점을 이은 선 */
  const tr = line([], lm(0x1d2433)), dot = new T.Mesh(new T.SphereGeometry(0.016, 16, 10), new T.MeshBasicMaterial({color:0x2f6fd0})); root.add(dot);
  const t1 = tag(P(0.52, GRIP_X.Fx(0.52, 1), 1)), t2 = tag(P(0.52, GRIP_X.Fx(0.52, 2), 2)), tP = tag(P(PK.k, 0, 1)),
    tL = tag(P(PK.k*0.45, GRIP_X.Fx(PK.k*0.45, 1), 1)), tS = tag(P(0.40, GRIP_X.Fx(0.40, 1), 1));
  function pose(u){ const k = GRIP_X.k(u), pts = []; for(let j = 0; j <= 60; j++){ const q = k*j/60; pts.push(P(q, GRIP_X.Fx(q, 1), 1)); }
    tr.geometry.dispose(); tr.geometry = new T.BufferGeometry().setFromPoints(k > 0.002 ? pts : []);
    dot.position.copy(P(k, GRIP_X.Fx(k, 1), 1)); dot.material.color.set(k > PK.k ? 0xe5482f : 0x2f6fd0); }
  pose(0.25);
  return { root, pose, box:g.box, legends:g.legends.concat([
      { obj:t1, text:'하중 F_z', color:'#2f6fd0', anchor:[0, 0, 0], dx:0, dy:-10, end:true },
      { obj:t2, text:'하중 2F_z', color:'#6a3fb5', anchor:[0, 0, 0], dx:0, dy:-10 },
      { obj:tP, text:'최대 (슬립률 ' + PK.k.toFixed(2) + ')', color:'#5b6270', anchor:[0, 0, 0], dx:4, dy:14 },
      { obj:tL, text:'붙어서 늘어남: 비례', color:'#2f6fd0', anchor:[0, 0, 0], dx:8, dy:6 },
      { obj:tS, text:'전체가 미끄러짐: 줄어듦', color:'#c0392b', anchor:[0, 0, 0], dx:-20, dy:18 } ]) };
}
/* ============================================================
   「접지와 그립」 그림 2 (12-10 시안): 타이어 하중 민감도 → 하중 이동이 두 바퀴 합 그립을 줄임
   - 왼쪽: 코너를 도는 FS 차를 앞에서 봄(코너 안쪽 = 왼쪽). 하중 이동 Δ 만큼 안쪽 바퀴 하중 1 − Δ, 바깥 1 + Δ (F_z 배수), 차체는 바깥으로 기욺.
     보라 = 노면이 바퀴를 받치는 힘(하중), 파랑 = 그 바퀴가 낼 수 있는 최대 마찰력(코너 안쪽으로)
   - 오른쪽: 최대 마찰력–하중 곡선 f(n) = n·(1 − 0.25(n − 1)) (하중 2배 → 1.5배, 12-10 잃은 그립이 보이게 0.15 → 0.25, 세 카드 같은 값). 점선 = 마찰 계수가 일정할 때.
     두 바퀴 점을 잇는 선의 가운데(두 바퀴 평균)가 곡선(하중 이동 없을 때)보다 아래 → 그 차이만큼 합 그립 감소: 합 = 2 − 0.5·Δ²
   - Δ: 0 → 0.8 → 0 (8 s 주기)
   ============================================================ */
const GRIP_L = { PER:8, DM:0.8, f: n => n*(1 - 0.25*(n - 1)),
  d(u){ const s = u*8, sm = q => { q = Math.min(1, Math.max(0, q)); return q*q*(3 - 2*q); }; return GRIP_L.DM*(s < 4.5 ? sm((s - 0.5)/3.0) : 1 - sm((s - 5.0)/2.5)); } };
function GRIP_LOAD_BUILD(kit, opt){ opt = opt || {}; const REAL = !!opt.real;   /* real (12-12 시안): 왼쪽 차를 REF4 실제 모델(CHASSIS_BUILD, 앞에서 봄)로 */
  const { T, scene } = kit, root = new T.Group(); scene.add(root);
  const W = (x, y) => new T.Vector3(-x, y, 0);   /* 화면 오른쪽 = +x */
  const mat = c => new T.MeshBasicMaterial({color:c, side:T.DoubleSide, depthTest:false, depthWrite:false});
  const add = (o, r) => { o.renderOrder = r; root.add(o); return o; };
  const lineObj = (pts, c, r) => add(new T.Line(new T.BufferGeometry().setFromPoints(pts.map(p => W(p[0], p[1]))), new T.LineBasicMaterial({color:c, depthTest:false})), r || 3);
  const setL = (l, pts) => { l.geometry.dispose(); l.geometry = new T.BufferGeometry().setFromPoints(pts.map(p => W(p[0], p[1]))); };
  const ribbon = (pts, w) => { const v = []; for(let i = 0; i < pts.length - 1; i++){ const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0)/L*w/2, ny = (x1 - x0)/L*w/2;
    v.push([x0 + nx, y0 + ny], [x0 - nx, y0 - ny], [x1 + nx, y1 + ny], [x0 - nx, y0 - ny], [x1 - nx, y1 - ny], [x1 + nx, y1 + ny]); } return v; };
  const arrowTris = (p0, p1, w, hl) => { const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1e-6, ux = dx/L, uy = dy/L, b = [p1[0] - ux*hl, p1[1] - uy*hl], hw = Math.max(w*1.6, hl*0.55);
    return ribbon([p0, b], w).concat([[b[0] - uy*hw, b[1] + ux*hw], [b[0] + uy*hw, b[1] - ux*hw], p1]); };
  const mesh = (c, r) => add(new T.Mesh(new T.BufferGeometry(), mat(c)), r);
  const setM = (m, tris) => { m.geometry.dispose(); m.geometry = new T.BufferGeometry().setFromPoints(tris.map(p => W(p[0], p[1]))); };
  const tag = () => { const o = new T.Object3D(); root.add(o); return o; };
  const circ = (cx, cy, r, n) => Array.from({length:n + 1}, (_, j) => [cx + r*Math.cos(j/n*2*Math.PI), cy + r*Math.sin(j/n*2*Math.PI)]);
  /* ---- 왼쪽: 앞에서 본 FS 차 ---- */
  const GY = 0.16, XC = 0.42, TW = 0.31, RW = 0.115, TWd = 0.10, RC = [XC, GY + 0.05];
  lineObj([[0.04, GY], [0.82, GY]], 0x3a4550, 2);
  const wheel = x => { const r = [[x - TWd/2, GY], [x + TWd/2, GY], [x + TWd/2, GY + 2*RW], [x - TWd/2, GY], [x + TWd/2, GY + 2*RW], [x - TWd/2, GY + 2*RW]]; setM(mesh(0x3b4049, 4), r); lineObj([[x - TWd/2, GY], [x + TWd/2, GY], [x + TWd/2, GY + 2*RW], [x - TWd/2, GY + 2*RW], [x - TWd/2, GY]], 0x161b26, 5); };
  if(!REAL){ wheel(XC - TW); wheel(XC + TW); }
  /* 차체(회전): 모노코크 단면 · 헤드레스트 쪽 롤후프 · 헬멧 · 위시본 차체 쪽 점 */
  const body = { hull:[[-0.13, 0.05], [0.13, 0.05], [0.10, 0.19], [-0.10, 0.19]], hoop:[[-0.09, 0.19], [-0.075, 0.34], [0.075, 0.34], [0.09, 0.19]], helmet:[0, 0.27], arms:[[-0.12, 0.08], [-0.105, 0.16], [0.12, 0.08], [0.105, 0.16]] };
  const hullM = mesh(0xd6dbe3, 3), hullL = lineObj([], 0x3a4550, 6), hoopL = lineObj([], 0x3a4550, 6), helmM = mesh(0x5b6270, 7), helmL = lineObj([], 0x161b26, 8), arms = [0, 1, 2, 3].map(() => lineObj([], 0x5b6270, 5));
  /* REF4 차 (앞에서 봄): 2D 그림 좌표 1 = 실제 SC m. 차 좌표 z(옆) → 그림 x, 앞바퀴가 카메라 쪽. 롤은 CHASSIS_BUILD.body 가 차체를 돌리고 네 바퀴를 땅에 붙게 서스를 풂 */
  const SC = 0.52, RO = 0.07/GRIP_L.DM,   /* 최대 롤 약 4° (보이게 키움, 실제 FS 1.5 g 롤은 약 1 ~ 2°) */ OPT_ROS = opt.ros || 1, CH = REAL ? CHASSIS_BUILD(kit, 3, { bare:true }) : null, hold = new T.Group();
  if(REAL){ scene.remove(CH.root); hold.add(CH.root); root.add(hold); hold.scale.setScalar(SC); hold.rotation.y = Math.PI/2; hold.position.set(-XC, GY, 0);
    [hullM, hullL, hoopL, helmM, helmL].concat(arms).forEach(o => { o.visible = false; }); }
  const toD = v => { const w = v.clone().applyMatrix4(CH.root.matrixWorld); return [-w.x, w.y]; };
  const upr = [[XC - TW + TWd/2, GY + 0.07], [XC - TW + TWd/2, GY + 0.16], [XC + TW - TWd/2, GY + 0.07], [XC + TW - TWd/2, GY + 0.16]];
  const Fz = [mesh(0x6a3fb5, 9), mesh(0x6a3fb5, 9)], Fy = [mesh(0x2f6fd0, 9), mesh(0x2f6fd0, 9)], tFz = [tag(), tag()], tFy = [tag(), tag()], tLat = tag(), tWi = tag(), tWo = tag();
  const latA = mesh(0x5b6270, 9), cgS = new T.Group(); cgS.renderOrder = 10; root.add(cgS);
  if(REAL) latA.material.color.setHex(0x2b3340);   /* REF4 차: 프레임 관 위에서도 보이게 진하게 */
  { const cr = 0.022, q = (a0) => { const v = [[0, 0]]; for(let j = 0; j <= 8; j++){ const a = a0 + j/8*Math.PI/2; v.push([cr*Math.cos(a), cr*Math.sin(a)]); } const t = []; for(let j = 1; j < v.length - 1; j++) t.push(v[0], v[j], v[j + 1]); return t; };
    [[0, 0xffffff], [Math.PI/2, 0x161b26], [Math.PI, 0xffffff], [1.5*Math.PI, 0x161b26]].forEach(([a, c]) => { const m = new T.Mesh(new T.BufferGeometry().setFromPoints(q(a).map(p => new T.Vector3(-p[0], p[1], 0))), mat(c)); m.renderOrder = 10; cgS.add(m); });
    const o = new T.Line(new T.BufferGeometry().setFromPoints(circ(0, 0, cr, 24).map(p => new T.Vector3(-p[0], p[1], 0))), new T.LineBasicMaterial({color:0x161b26, depthTest:false})); o.renderOrder = 11; cgS.add(o); }
  tWi.position.copy(W(XC - TW, GY + 2*RW + 0.01)); tWo.position.copy(W(XC + TW, GY + 2*RW + 0.01));
  /* ---- 오른쪽: 최대 마찰력–하중 ---- */
  const G = [1.06, 0.14], GW = 0.72, GH = 0.66, NX = 2.1, FY = GRIP_L.f(NX)*1.02, gx = n => G[0] + GW*n/NX, gy = f => G[1] + GH*f/FY;
  lineObj([[G[0], G[1] + GH + 0.06], [G[0], G[1]], [G[0] + GW + 0.06, G[1]]], 0x3a4550, 2);
  lineObj([[G[0] + GW + 0.06, G[1]], [G[0] + GW + 0.035, G[1] + 0.012]], 0x3a4550, 2); lineObj([[G[0] + GW + 0.06, G[1]], [G[0] + GW + 0.035, G[1] - 0.012]], 0x3a4550, 2);
  lineObj([[G[0], G[1] + GH + 0.06], [G[0] + 0.012, G[1] + GH + 0.035]], 0x3a4550, 2); lineObj([[G[0], G[1] + GH + 0.06], [G[0] - 0.012, G[1] + GH + 0.035]], 0x3a4550, 2);
  const axX = tag(), axY = tag(); axX.position.copy(W(G[0] + GW + 0.06, G[1])); axY.position.copy(W(G[0], G[1] + GH + 0.06));
  { const P = [], L = []; for(let j = 0; j <= 80; j++){ const n = NX*j/80; P.push([gx(n), gy(GRIP_L.f(n))]); L.push([gx(n), gy(n)]); } lineObj(P, 0x2f6fd0, 3);
    const dl = new T.Line(new T.BufferGeometry().setFromPoints(L.filter((p, i) => i <= 80*FY/NX).map(p => W(p[0], p[1]))), new T.LineDashedMaterial({color:0x8a94a6, dashSize:0.012, gapSize:0.009, depthTest:false})); dl.computeLineDistances(); add(dl, 2); }
  const tCur = tag(), tLin = tag(); tCur.position.copy(W(gx(0.62), gy(GRIP_L.f(0.62))))   /* 12-14: 끝(2.05)에 두면 '바깥 바퀴'와 겹쳐 곡선 왼쪽 위로 */; tLin.position.copy(W(gx(1.35), gy(1.35)));
  const chord = lineObj([], 0x5b6270, 4), lost = mesh(0xe5482f, 6), dots = [0, 1, 2, 3].map(i => add(new T.Mesh(new T.CircleGeometry(i === 3 ? 0.011 : 0.014, 20), mat([0x2f6fd0, 0x2f6fd0, 0x1d2433, 0xffffff][i])), 8 + (i === 3 ? 1 : 0)));
  const ring = lineObj(circ(0, 0, 0.012, 24), 0x1d2433, 10);
  const tIn = tag(), tOut = tag(), tAvg = tag(), tLost = tag(), tSum = tag(), tNo = tag();
  tSum.position.copy(W(G[0] + 0.03, G[1] + GH + 0.17));   /* 12-13: 범례(합 글 · 막대)를 그래프 위 빈 곳으로 올림 */
  const BX = [G[0] + 0.05, G[0] + 0.45], BY = G[1] + GH + 0.115, BH = 0.022, bar = (x0, x1) => [[x0, BY - BH/2], [x1, BY - BH/2], [x1, BY + BH/2], [x0, BY - BH/2], [x1, BY + BH/2], [x0, BY + BH/2]];
  const barT = mesh(0xe5e8ee, 3), barF = mesh(0x2f6fd0, 4), barL = mesh(0xe5482f, 4); setM(barT, bar(BX[0], BX[1]));
  function pose(u){ const d = GRIP_L.d(u), n = [1 - d, 1 + d], f = n.map(GRIP_L.f), phi = -0.10*d;   /* 차체 바깥(오른쪽)으로 기욺 */
    let WX = [XC - TW, XC + TW], CGd = null;
    if(REAL){ const ro = OPT_ROS*RO*d, C = CH.body(0, ro, 0); hold.updateMatrixWorld(true);
      WX = [toD(C[0].p)[0], toD(C[1].p)[0]].sort((a, b) => a - b);
      CGd = toD(new T.Vector3((SUSP_W.F[0] + SUSP_W.R[0])/2, 0.29, 0).applyMatrix4(CH.bodyM(0, ro)));
      tWi.position.copy(W(WX[0], GY + 0.29)); tWo.position.copy(W(WX[1], GY + 0.29)); }
    const R = ([x, y]) => [RC[0] + x*Math.cos(phi) - (y - 0.05 + GY + 0.05 - RC[1] - 0.0)*0 - (y + GY - RC[1])*Math.sin(phi), RC[1] + x*Math.sin(phi) + (y + GY - RC[1])*Math.cos(phi)];
    const hull = body.hull.map(R); setM(hullM, [hull[0], hull[1], hull[2], hull[0], hull[2], hull[3]]); setL(hullL, hull.concat([hull[0]])); setL(hoopL, body.hoop.map(R));
    const hc = R(body.helmet); setM(helmM, circ(hc[0], hc[1], 0.045, 24).flatMap((p, i, a) => i ? [hc, a[i - 1], p] : [])); setL(helmL, circ(hc[0], hc[1], 0.045, 24));
    if(!REAL) body.arms.forEach((a, i) => setL(arms[i], [R(a), upr[i]]));
    WX.forEach((x, i) => { const L = 0.09*n[i], Lf = 0.10*f[i];
      setM(Fz[i], arrowTris([x, GY - 0.03 - L], [x, GY - 0.03], 0.011, 0.03)); Fz[i].visible = L > 0.02; tFz[i].position.copy(W(x + 0.012, GY - 0.03 - L*0.5));
      setM(Fy[i], arrowTris([x + Lf, GY + 0.012], [x, GY + 0.012], 0.010, 0.03)); Fy[i].visible = Lf > 0.02; tFy[i].position.copy(W(x - 0.01, GY)); });   /* 머리 = 접지 중앙 */
    const cg = CGd || R([0, 0.12]), LA = REAL ? 0.17 : 0.11; setM(latA, arrowTris(cg, [cg[0] + LA, cg[1]], REAL ? 0.014 : 0.009, REAL ? 0.042 : 0.03)); tLat.position.copy(W(cg[0] + LA, cg[1]));   /* REF4 차: 화살촉이 프레임 밖으로 나오게 길게 */ cgS.position.copy(W(...cg));
    const pi = [gx(n[0]), gy(f[0])], po = [gx(n[1]), gy(f[1])], pa = [gx(1), gy((f[0] + f[1])/2)], p1 = [gx(1), gy(1)];
    setL(chord, d > 0.01 ? [pi, po] : []); dots[0].position.copy(W(...pi)); dots[1].position.copy(W(...po)); dots[2].position.copy(W(...pa)); dots[3].position.copy(W(...p1)); ring.position.copy(W(...p1)).add(W(0, 0)).setX(-p1[0]); ring.position.y = p1[1];
    setM(lost, d > 0.05 ? ribbon([pa, p1], 0.008) : []); tIn.position.copy(W(...pi)); tOut.position.copy(W(...po)); tAvg.position.copy(W(...pa)); tLost.position.copy(W(p1[0], (pa[1] + p1[1])/2)); tNo.position.copy(W(...p1));
    tIn.visible = tOut.visible = d > 0.08; tAvg.visible = tLost.visible = d > 0.35;
    { const xm = BX[0] + (BX[1] - BX[0])*(f[0] + f[1])/2; setM(barF, bar(BX[0], xm)); setM(barL, d > 0.02 ? bar(xm, BX[1]) : []); }
    if(LG[0].el) LG[0].el.textContent = '두 바퀴 합 ' + (f[0] + f[1]).toFixed(2) + ' (하중 이동 없을 때 2.00)'; }
  const LG = [
    { obj:tSum, text:'두 바퀴 합 2.00', color:'#1d2433', anchor:[0, 0, 0], dx:6, dy:0 },
    { obj:axX, text:'수직 하중 (F_z 배수)', color:'#3a4550', anchor:[0, 0, 0], dx:0, dy:16, end:true },
    { obj:axY, text:'최대 마찰력', color:'#3a4550', anchor:[0, 0, 0], dx:-8, dy:0, rot:true },
    { obj:tCur, text:'타이어', color:'#2f6fd0', anchor:[0, 0, 0], dx:-8, dy:-6, end:true },
    { obj:tLin, text:'마찰 계수 일정', color:'#5b6270', anchor:[0, 0, 0], dx:-10, dy:-4, end:true },
    { obj:tIn, text:'안쪽 바퀴', color:'#2f6fd0', anchor:[0, 0, 0], dx:6, dy:10 },
    { obj:tOut, text:'바깥 바퀴', color:'#2f6fd0', anchor:[0, 0, 0], dx:6, dy:14 },
    { obj:tAvg, text:'두 바퀴 평균', color:'#1d2433', anchor:[0, 0, 0], dx:8, dy:12 },
    { obj:tLost, text:'잃은 그립', color:'#c0392b', anchor:[0, 0, 0], dx:-8, dy:0, end:true },
    { obj:tWi, text:'안쪽 바퀴', color:'#3a4550', anchor:[0, 0, 0], dx:-24, dy:-8 },
    { obj:tWo, text:'바깥 바퀴', color:'#3a4550', anchor:[0, 0, 0], dx:-24, dy:-8 },
    { obj:tFz[1], text:'하중', color:'#6a3fb5', anchor:[0, 0, 0], dx:4, dy:0 },
    { obj:tFy[1], text:'마찰력', color:'#2f6fd0', anchor:[0, 0, 0], dx:-4, dy:16, end:true },
    { obj:tLat, text:'관성력', color:'#5b6270', anchor:[0, 0, 0], dx:-8, dy:-26 },
  ];
  pose(0.5);
  return { root, pose, legends:LG };
}
/* ============================================================
   「슬립률과 종방향 힘」 그림 1 (12-10 시안): 같은 한 바퀴, 다른 거리 (지윤이 좋아하는 슬립률 설명 영상 장면을 REF4 타이어로)
   - 옆에서 본 두 차선. 위 = 비틀린 바퀴(구동 → 제동 번갈아), 아래 = 비틀리지 않은 바퀴. 같은 출발선에서 둘 다 정확히 한 바퀴 돎(주황 점)
   - 아래 바퀴가 간 거리 = rω·t (2πr), 위 바퀴 = v·t = rω·t/(1 + κ). 구동 κ = +0.50 → v = 0.67 rω (덜 감), 제동 κ = −0.33 → v = 1.5 rω (더 감). 그림용 값 (12-18: 홈 간격 변화가 보이게 0.25 · −0.20 에서 키움)
   - 토크가 걸리면 휠(림)과 트레드 사이 고무가 비틀림(구동: 림이 앞섬, 제동: 림이 뒤짐). 비틀림 크기는 보이게 키운 값
   - 한 주기 17 s (12-18 14 → 17 s, 장면 시간은 14 s 기준을 그대로 늘림): 구동 7 s (비틀림 0.6 s → 굴러감 5 s → 결과 0.8 s → 풀림 0.6 s), 이어서 제동 7 s
   ============================================================ */
/* 타이어 비틀림 공용 (12-10 2판, 운동학): 접지면 안 트레드는 노면에 붙어 노면과 같은 속도로 감 (지윤 지적: 노면이 더 빨랐음).
   φm = 바퀴와 같이 도는 고무 자리 각(바로 아래 = 0, 뒤 = +), φd = 휜 뒤 실제 각, δ = φm − φd (+ = 림보다 앞으로 뒤처짐 = 구동).
   바퀴 중심에서 본 노면 속도 v = rω/(1 + κ) → 접지면 안에서 트레드 x 는 φm 에 대해 기울기 q·RT (q = 1/(1 + κ)) 로 곧게 늘어남.
   - 접지면 앞(φm < 들어가는 자리): 길이 W 동안 δ 가 0 → A 로 2차식으로 커짐 = 들어가기 전에 점차 압축(구동) · 늘어남(제동). 들어가는 자리에서 기울기 연속
   - 접지면 안: x(φd) = x(−φc) + q·RT·(φm − φL), x(φd) = h·tan φd (반지름으로 눌림, mode 'tan') 또는 RT·sin φd (아래만 평평히 자름, 'sin')
   - 접지면 뒤: 나온 자리의 δ 가 LR 로 풀림 (빠르게 튀어나감)
   사이드월: δ·f^1.4 + TU·f (TU = 0.25(1 − q): 토크로 사이드월 전체가 조금 비틀림), f = 림 플랜지 끝 0 → 트레드 1 */
function TIRE_TWIST(RT, D, kap, mode, rel){ const key = [RT, D, kap, mode, rel].join('_');   /* rel (12-18, 슬립률 그림 1만): 접지면 뒤 풀림을 rel 라디안에 걸쳐 부드럽게(smoothstep). 없으면 예전 지수 풀림 (LR) */ TIRE_TWIST.c = TIRE_TWIST.c || {}; if(TIRE_TWIST.c[key]) return TIRE_TWIST.c[key];
  const h = RT - D, pc = Math.acos(h/RT), q = 1/(1 + kap), W = 0.25, tn = mode === 'tan';
  const X = p => tn ? h*Math.tan(p) : RT*Math.sin(p), Xi = x => tn ? Math.atan(x/h) : Math.asin(Math.max(-1, Math.min(1, x/RT))), dX0 = tn ? RT*RT/h : h;
  const TU = 0.25*(1 - q), sE = 1 - q*RT/dX0, A = W*sE/2, pL = -pc + TU + A, pT = pL + (X(pc) - X(-pc))/(q*RT), dT = pT - pc;   /* 트레드(f 1) 전체 δ 에 TU 포함 → 접지면 안이 정확히 선형 */
  const sm3 = u => { u = Math.min(1, Math.max(0, u)); return u*u*(3 - 2*u); }, relV = pm => TU + (dT - TU)*(1 - sm3((pm - pT)/rel));
  const d = pm => { if(pm < pL - W) return rel && pm + 2*Math.PI < pT + rel ? relV(pm + 2*Math.PI) : TU; if(pm < pL){ const e = pm - pL + W; return TU + sE/(2*W)*e*e; }
    if(pm <= pT) return pm - Xi(X(-pc) + q*RT*(pm - pL)); return rel ? relV(pm) : TU + (dT - TU)*Math.exp(-(pm - pT)/GRIP_R.LR); };
  const NG = 2880, G = new Float32Array(NG + 1); for(let i = 0; i <= NG; i++) G[i] = d(-Math.PI + 2*Math.PI*i/NG);
  const dd = pm => { const q2 = ((pm + Math.PI) % (2*Math.PI) + 2*Math.PI) % (2*Math.PI)/(2*Math.PI)*NG, i = Math.min(NG - 1, Math.floor(q2)), t = q2 - i; return G[i]*(1 - t) + G[i + 1]*t; };
  const tw = (pm, f) => (dd(pm) - TU)*Math.pow(f, 1.4) + TU*f;
  return (TIRE_TWIST.c[key] = { d:dd, tw, pc, q, A, dT, pL, pT }); }
const GRIP_R = { PER:17, KD:0.50, KB:-1/3, TW:0.30, TB:0.05, LR:0.32, SG:0.10, R:0.17, X0:0.80, GY:[0.16, -0.42], NB:16, NS:20, NK:14, TG:0.022, RL:2.4, WS:1.0, RB:0.3 };   /* WS: 제자리 비틀림이 접지면 양옆으로 이어지는 폭 [rad], RB: 굴러가는 모양으로 넘어가는 구간 (한 바퀴 비율) */   /* RL (12-18): 접지면 뒤 풀림 구간 [rad]. 지수 풀림(LR 0.32)은 나온 직후 블록이 구동 2.1배로 늘고 제동 0.02배로 짓눌림 → 2.4 rad smoothstep: 최대 구동 1.23배 · 제동 0.80배 */   /* 12-18 트레드 블록: 참고 영상(슬립률 설명 3:02~3:42, 둘레 약 20칸 · 블록 58 %)에서 지윤 요청으로 16칸, 블록 70 % · 홈 30 %. 홈 깊이 TG 는 영상(반지름의 약 5 %)보다 조금 깊게 8 %: 접지면 눌림 D 보다 깊어야 홈이 노면 위 틈으로 남음 */   /* TW 접지면 쪽 비틀림 최대 · TB 둘레 전체 비틀림 (rad, 그림용) · LR 접지면 나온 뒤 풀리는 각 · SG 이웃으로 번지는 폭 */
function GRIP_ROLL_BUILD(kit){
  const { T } = kit, root = new T.Group(); kit.scene.add(root);
  const S = (X, Y, z) => new T.Vector3(-X, Y, z || 0), RT = SUSP_W.R0, rbd = TIRE_PROF[0][0], sc = GRIP_R.R/RT, cl = v => Math.min(1, Math.max(0, v)), sm = q => { q = cl(q); return q*q*(3 - 2*q); }, D = 0.016;   /* 12-18: R 0.20 → 0.17: 제동 κ −1/3 에서 1.5 바퀴 거리가 땅 안에 들어오게. 눌림 D 는 처음 값 (영상처럼 블록이 노면에 얹힌 모습) */
  /* 비틀림 분포 G(ψ): ψ = 바퀴 바로 아래에서 앞쪽(+x)으로 잰 각. 고무는 앞끝(+ψc)에서 노면에 붙어 들어와 뒤끝(−ψc)까지 점점 더 휘고(브러시 모델: 붙은 뒤 지난 거리에 비례),
     접지면을 나오면 풀림(LR). 이웃 고무가 같이 끌려 앞뒤로 조금 번짐(SG 가우스). 바퀴 좌표가 아니라 공간에 고정 → 고무 한 조각은 돌면서 휘었다 풀림 */
  const TWD = TIRE_TWIST(RT, D, GRIP_R.KD, 'sin', GRIP_R.RL), TWB = TIRE_TWIST(RT, D, GRIP_R.KB, 'sin', GRIP_R.RL);   /* 공용 운동학 비틀림: 접지면 트레드 속도 = rω/(1 + κ) = 노면 */
  /* 12-18 두 단계 (지윤 지적: 구동에서 제자리 비틀림이 '접지면 쪽으로 끌어당겨 줄이는' 모양이었음)
     ① 제자리 비틀림: 접지면 고무는 노면에 붙어 그대로, 휠만 돎 → 접지면 안은 같은 각 c 만큼 균일하게 뒤처지고(블록 너비 그대로),
        접지면 양옆으로 WS 에 걸쳐 휠과 함께 도는 쪽(TU)으로 부드럽게 이어짐 (구동: 앞쪽은 눌리고 뒤쪽은 늘어남, 제동은 반대)
     ② 굴러가기 시작하면 RB.b 0 → 1 로 굴러가는 모양(TIRE_TWIST: 접지면 안 1/(1 + κ) 배)으로 넘어감
     c = 굴러갈 때 바로 아래(휜 뒤 각 0) 고무의 비틀림 → 두 모양이 바로 아래에서 같은 값 */
  const RB = { b:0 }, sm3 = u => { u = cl(u); return u*u*(3 - 2*u); };
  const prof = W => { if(W.st) return W.st; let lo = -1.5, hi = 1.5; for(let i = 0; i < 60; i++){ const m = (lo + hi)/2; if(m - W.d(m) < 0) lo = m; else hi = m; }
    const c = W.d((lo + hi)/2), TU = 0.25*(1 - W.q), pc = W.pc;
    const S = pm => { const e = Math.abs((((pm - c + Math.PI) % (2*Math.PI)) + 2*Math.PI) % (2*Math.PI) - Math.PI) - pc; return e <= 0 ? c : TU + (c - TU)*(1 - sm3(e/GRIP_R.WS)); };
    return (W.st = { S, TU, c }); };
  const twv = (W, pm, f) => { const P = prof(W), b = RB.b, dd = b >= 1 ? W.d(pm) : b <= 0 ? P.S(pm) : (1 - b)*P.S(pm) + b*W.d(pm); return (dd - P.TU)*Math.pow(f, 1.4) + P.TU*f; };
  const dA = (a, f, s) => s >= 0 ? s*twv(TWD, -(a + Math.PI/2), f) : -s*twv(TWB, -(a + Math.PI/2), f);
  const add = (o, r) => { if(r != null) o.renderOrder = r; root.add(o); return o; };
  const lineM = (c, o) => new T.LineBasicMaterial(Object.assign({color:c}, o || {}));
  const tag = () => { const o = new T.Object3D(); root.add(o); return o; };
  /* 바퀴 하나: 타이어(매 순간 비틀림 · 눌림) + 고무 결(옆면 반지름 선) + 휠(돎) + 주황 점 */
  /* 트레드 블록 타이어 (12-18): 홈 자리 조각만 바깥 반지름을 RT − TG 로 깎음. 비틀림은 점마다 각도로 옮기므로 블록 · 홈 길이가 접지면에서 1/(1 + κ) 배로 같이 줄거나 늘고, 뿌리보다 윗면이 더 움직여 블록이 기움 */
  const treadGeo = () => { const N = GRIP_R.NB*GRIP_R.NS, g = tireGeo(T, N), p = g.attributes.position.array, rg = RT - GRIP_R.TG;
    for(let i = 0; i < p.length; i += 3){ const x = p[i], y = p[i + 1], r = Math.hypot(x, y); if(r <= rg) continue; const j = ((Math.round(Math.atan2(y, x)/(2*Math.PI)*N) % GRIP_R.NS) + GRIP_R.NS) % GRIP_R.NS; if(j >= GRIP_R.NK){ p[i] = x*rg/r; p[i + 1] = y*rg/r; } }
    return g; };
  const T0 = treadGeo().attributes.position.array.slice();
  const merl = []; [0.104, -0.104].forEach(z => { for(let j = 0; j < 36; j++){ const a = j/36*2*Math.PI; for(let i = 0; i < 12; i++) [i, i + 1].forEach(k => { const r = rbd + (RT - GRIP_R.TG - 0.004 - rbd)*k/12; merl.push(r*Math.cos(a), r*Math.sin(a), z); }); } });   /* 옆면 양쪽 반지름 선 (비틀리면 나선), 홈 바닥 안쪽까지만. 12-18: 흰 홈 선은 트레드 블록으로 바꿈 */
  const M0 = new Float32Array(merl);
  const wheel = gy => { const g = new T.Group(); root.add(g); g.scale.setScalar(sc);
    const tg = treadGeo(); g.add(kit.part(tg, kit.toon(0x3b4049), {edges:0}));
    const mg = new T.BufferGeometry(); mg.setAttribute('position', new T.BufferAttribute(new Float32Array(M0.length), 3)); const ml = new T.LineSegments(mg, lineM(0xe39a86)); ml.renderOrder = 3; g.add(ml);
    const spin = new T.Group(); g.add(spin); spin.add(kit.part(r4Geo(T, 'rim'), kit.toon(0xeef1f5, {side:T.DoubleSide}), {edges:75}));
    const dots = [0.112, -0.112].map(z => { const d = new T.Mesh(new T.SphereGeometry(0.026, 18, 12), new T.MeshBasicMaterial({color:0xf2734f})); d.renderOrder = 6; d.userData.z = z; g.add(d); return d; });
    const def = (src, dst, ang, tw) => { for(let i = 0; i < src.length; i += 3){ const x = src[i], y = src[i + 1], r = Math.hypot(x, y), f = cl((r - TIRE_RF)/(RT - GRIP_R.TG - TIRE_RF)), a0 = Math.atan2(y, x) + ang, a = a0 + dA(a0, f, tw); dst[i] = r*Math.cos(a); dst[i + 1] = Math.max(-(RT - D), r*Math.sin(a)); dst[i + 2] = src[i + 2]; } };   /* 12-18: 비틀림은 사이드월(림 ~ 홈 바닥)에서만 0 → 1, 홈 바닥 위 블록은 f = 1 그대로 → 블록은 휘지 않고(벽이 반지름 방향 유지) 각도별 이동 차이로 너비만 변함 */
    return { set(X, ang, tw, dm, ds){ g.position.copy(S(X, gy + (RT - D)*sc)); spin.rotation.z = ang;   /* dm = 주황 점의 고무 위 자리(바퀴 좌표 각), ds = 점 크기 (0 = 안 보임) */
        def(T0, tg.attributes.position.array, ang, tw); tg.attributes.position.needsUpdate = true; tg.computeVertexNormals();
        def(M0, mg.attributes.position.array, ang, tw); mg.attributes.position.needsUpdate = true;
        const a0 = dm + ang, a = a0 + dA(a0, FD, tw); dots.forEach(d => { d.visible = ds > 0.01; d.scale.setScalar(Math.max(0.01, ds)); d.position.set(RT*0.93*Math.cos(a), Math.max(-(RT - D) + 0.03, RT*0.93*Math.sin(a)), d.userData.z); }); } }; };
  const FD = cl((RT*0.93 - TIRE_RF)/(RT - GRIP_R.TG - TIRE_RF)), WT = wheel(GRIP_R.GY[0]), WB = wheel(GRIP_R.GY[1]);
  /* 땅 · 출발선 · 거리 막대 */
  GRIP_R.GY.forEach(gy => { add(new T.Line(new T.BufferGeometry().setFromPoints([S(-1.06, gy), S(1.06, gy)]), lineM(0x3a4550)), 2);
    add(new T.Line(new T.BufferGeometry().setFromPoints([S(GRIP_R.X0, gy - 0.07), S(GRIP_R.X0, gy + 0.02)]), lineM(0xc0392b)), 4); });
  const barM = new T.MeshBasicMaterial({color:0xd8432b, depthTest:false}), bars = GRIP_R.GY.map(() => add(new T.Mesh(new T.BufferGeometry(), barM), 5));
  const setBar = (m, gy, X1) => { const y = gy - 0.045, h = 0.007, a = S(GRIP_R.X0, y - h), b = S(X1, y - h), c = S(X1, y + h), d = S(GRIP_R.X0, y + h); m.geometry.dispose(); m.geometry = new T.BufferGeometry().setFromPoints([a, b, c, a, c, d]); };
  const tBT = tag(), tBB = tag(), tF = tag(), tLT = tag(), tLB = tag();
  tBT.position.copy(S(GRIP_R.X0 + 0.02, GRIP_R.GY[0] - 0.045)); tBB.position.copy(S(GRIP_R.X0 + 0.02, GRIP_R.GY[1] - 0.045));   /* 막대 이름 = 출발선 오른쪽 */
  tF.position.copy(S(-1.04, -0.60)); tLT.position.copy(S(-1.04, 0.62)); tLB.position.copy(S(-1.04, GRIP_R.GY[1] + 2*GRIP_R.R + 0.04));   /* 차선 이름 = 왼쪽 위, 식 = 아래 */
  const TXT = { d:['구동 토크: 같은 한 바퀴에 차는 덜 감 (v < rω) → κ = (rω − v)/v = +0.50', '비틀린 바퀴 (구동 토크)'], b:['제동 토크: 같은 한 바퀴에 차는 더 감 (v > rω) → κ = (rω − v)/v = −0.33', '비틀린 바퀴 (제동 토크)'] };
  let lastC = '';
  /* 한 장면 7 s: 0.5 s 둘 다 멀쩡히 섬 → 1.2 s 위 바퀴만 그 자리에서 비틀림 (접지면 고무는 땅에 붙은 채 휠이 돎) → 0.4 s 두 바퀴 꼭대기에 주황 점
     → 4.3 s 함께 정확히 한 바퀴 → 0.6 s 도착한 채 (비틀림 그대로). 다음 장면은 출발선에서 다시 (구동 → 제동) */
  function pose(u){ const c = u < 0.5 ? 'd' : 'b', t = (u % 0.5)*14, k = c === 'd' ? GRIP_R.KD : GRIP_R.KB, sg = c === 'd' ? 1 : -1;
    RB.b = 0; const tw = sg*sm((t - 0.5)/1.2), a0 = -dA(-Math.PI/2, 1, tw), ds = sm((t - 1.7)/0.25), q = cl((t - 2.1)/4.3), ph = 2*Math.PI*q;   /* a0: 접지면 가운데 고무가 그 자리에 있게 휠을 돌린 각 */
    const dB = GRIP_R.R*ph, dT = dB/(1 + k), XT = GRIP_R.X0 - dT, XB = GRIP_R.X0 - dB, mT = Math.PI/2 - a0 - dA(Math.PI/2, FD, sg);   /* mT: 점을 찍을 때 꼭대기에 있는 고무 */
    RB.b = sm3(q/GRIP_R.RB);   /* 12-18: 굴러간 거리 RB(한 바퀴 비율)에 걸쳐 제자리 모양 → 굴러가는 모양 */
    WT.set(XT, a0 - ph, tw, mT, ds); WB.set(XB, -ph, 0, Math.PI/2, ds);   /* 장면 +x(화면 왼쪽)로 구름: ω_z = −v/r. 구동은 림이 앞서 트레드가 +tw 만큼 뒤짐 */
    setBar(bars[0], GRIP_R.GY[0], XT); setBar(bars[1], GRIP_R.GY[1], XB); bars.forEach(m => { m.visible = q > 0.01; });
    tBT.visible = tBB.visible = q > 0.05;
    if(c !== lastC){ lastC = c; if(LG[0].el) LG[0].el.textContent = TXT[c][0]; if(LG[1].el) LG[1].el.textContent = TXT[c][1]; } }
  const LG = [
    { obj:tF, text:TXT.d[0], color:'#1d2433', anchor:[0, 0, 0], dx:0, dy:0 },
    { obj:tLT, text:TXT.d[1], color:'#3a4550', anchor:[0, 0, 0], dx:0, dy:0 },
    { obj:tLB, text:'비틀리지 않은 바퀴', color:'#3a4550', anchor:[0, 0, 0], dx:0, dy:0 },
    { obj:tBT, text:'v · t', color:'#c0392b', anchor:[0, 0, 0], dx:4, dy:0 },
    { obj:tBB, text:'rω · t', color:'#c0392b', anchor:[0, 0, 0], dx:4, dy:0 },
  ];
  pose(0.3);
  return { root, pose, legends:LG };
}
/* ============================================================
   「하중 이동」 카드 시안 (12-11 · 12-12 개정): REF4 차, 그림 1 = 선회(정후방), 그림 2 = 제동(정좌측)
   - 가속도 a 가 0 → 1.5 g → 0. 차체 변위 없음(식에 스프링 · 롤이 없으므로), 바퀴만 굴러감
   - 모멘트 중심 O = 무게중심 바로 아래 노면 점. 넘기는 모멘트 m·a·h (회색: 팔 h + 관성력) = 받치는 모멘트 ΔF·t · ΔF·L (보라: 팔 t · L + 수직력)
   - 수직력 = 한쪽 두 바퀴 합(선회: 바깥 · 안쪽, 제동: 앞 · 뒤), 접지면 중앙에서 위로. 앞뒤 배분 가정 없음
   - 숫자 = 카드 글의 예시 값 (330 kg, h 0.29 m, t 1.2 m, L 1.55 m). 힘 화살표는 모두 같은 축척
   ============================================================ */
const LOADTR = { PER:13, M:330, G:9.807, H:0.29, T:1.2, L:1.55, A:1.5,
  /* 한 주기 13 s, 두 그림 같은 시간 배분 (12-12): 처음 0.5 s → 첫 구간 0.5–5.5 s (5 s) → 사이 5.5–7 s (1.5 s) → 둘째 구간 7–12 s (5 s) → 끝 12–13 s (1 s).
     각 구간 = 오르기 1 s · 유지 3 s · 내리기 1 s. pl = 오르기 r · 유지 h · 내리기 r (smoothstep, 넓이 = r + h) */
  pl(s, s0, r, h){ const sm = q => { q = Math.min(1, Math.max(0, q)); return q*q*(3 - 2*q); }; return s < s0 + r ? sm((s - s0)/r) : s < s0 + r + h ? 1 : 1 - sm((s - s0 - r - h)/r); },
  /* 종방향: 정지 → 가속 (최대 1.0 g) → 정속 → 제동 (최대 1.5 g) → 정지. 부호 + = 감속(하중 앞으로), − = 가속(하중 뒤로).
     가속 · 제동 화면 시간이 같아도 끝 속도 0 · 최고 100 km/h 가 되게 느린 화면 배수를 구간별로: 가속 · 정속 KA (약 1.4 배 느림), 제동 KB (약 2.2 배 느림, 제동 오르기 1 s 동안 이어 바꿈). KB 는 ANG 에서 넓이 같게 풀어 구함 */
  KA:(17/6)/4,
  ax(u){ const s = u*this.PER; return -1.0*this.pl(s, 0.5, 1, 3) + 1.5*this.pl(s, 7, 1, 3); },
  phase(u){ const s = u*this.PER; return s < 0.5 ? '정지' : s < 5.5 ? '가속' : s < 7 ? '정속' : s < 12 ? '제동' : '정지'; },
  /* 횡방향: 직진 → 좌회전 → 직진 → 우회전 → 직진. 부호 + = 좌회전 (하중 오른쪽으로), 최대 1.0 (× A = 1.5 g) */
  lat(u){ const s = u*this.PER; return this.pl(s, 0.5, 1, 3) - this.pl(s, 7, 1, 3); },
  latPhase(u){ const s = u*this.PER; return s < 0.5 ? '직진' : s < 5.5 ? '좌회전' : s < 7 ? '직진' : s < 12 ? '우회전' : '직진'; } };
function LOADTR_BUILD(kit, opt){ opt = opt || {}; const LAT = opt.mode !== 'brake', { T } = kit, V = (...a) => new T.Vector3(...a), Y = V(0, 1, 0);
  const xF = SUSP_W.F[0], xR = SUSP_W.R[0], xm = (xF + xR)/2, CH = CHASSIS_BUILD(kit, 3, { bare:true, pivotX:xm }), root = CH.root;
  /* 스프링 · 댐퍼 → 같은 두 눈 사이 5 mm 강판 링크(끝 둥근 판 + 구멍 · 볼트): 서스펜션이 움직이지 않는 강체 차임을 보임. 재질 · 윤곽선은 차 부품과 같게(kit.part) */
  { const PT = 0.005, PW = 0.028, HR = 0.0055;
    Object.values(CH.corners).forEach(c => { [c.shU, c.shL, c.coil].forEach(g => { g.visible = false; });
      const A = c.DIN, B = c.DO0, d = B.clone().sub(A), L = d.length(); d.normalize();
      const sh = new T.Shape(); sh.moveTo(PW/2, 0); sh.lineTo(PW/2, L); sh.absarc(0, L, PW/2, 0, Math.PI, false); sh.lineTo(-PW/2, 0); sh.absarc(0, 0, PW/2, Math.PI, 2*Math.PI, false);
      [0, L].forEach(y => { const h = new T.Path(); h.absarc(0, y, HR, 0, 2*Math.PI, true); sh.holes.push(h); });
      const pg = new T.ExtrudeGeometry(sh, { depth:PT, bevelEnabled:false, curveSegments:24 }).translate(0, 0, -PT/2);
      const bolts = [0, L].map(y => new T.CylinderGeometry(HR*0.92, HR*0.92, PT*4.4, 20).rotateX(Math.PI/2).translate(0, y, 0));
      const zA = Math.abs(d.x) < 0.9 ? V(1, 0, 0) : V(0, 1, 0); zA.addScaledVector(d, -zA.dot(d)).normalize();   /* 판 두께 방향 = 차 앞뒤(x) → 뒤 · 옆에서 판 면이 보임 */
      const xA = d.clone().cross(zA), g = new T.Group(); g.matrixAutoUpdate = false;
      g.matrix.makeBasis(xA, d, zA).setPosition(A);
      g.add(kit.part(pg, kit.M.steel, {edges:30})); bolts.forEach(b => g.add(kit.part(b, kit.M.dark || kit.M.steel, {edges:30}))); c.G.add(g); }); }
  /* 타이어 홈 무늬 (회전이 보이게): 트레드 둘레 NG 개 가로 홈, 바퀴와 함께 돎 */
  const NG = 24;
  { const gM = kit.toon(0x8b93a1), hM = kit.toon(0xd8432b), gG = [], hG = [], HI = LAT ? 6 : 0;   /* 선회 그림: 6 칸마다 빨간 홈 (빠르기 차이가 보이게) */
    for(let k = 0; k < NG; k++){ const f = 2*Math.PI*k/NG, g = new T.BoxGeometry(0.009, 0.004, 0.15).translate(0, SUSP_W.R0 + 0.0008, 0).rotateZ(f); (HI && k % HI === 0 ? hG : gG).push(g); }
    const gg = mergeGeo(T, gG), hg = hG.length ? mergeGeo(T, hG) : null;
    if(false) Object.values(CH.corners).forEach(c => { c.spin.add(new T.Mesh(gg, gM)); if(hg) c.spin.add(new T.Mesh(hg, hM)); }); }   /* 12-12: 두 그림 모두 타이어 무늬 없음 (종방향은 휠 살로 회전이 보임) */
  const mat = col => new T.MeshBasicMaterial({color:col, depthTest:false, depthWrite:false});
  /* 힘 화살표: 짧아지면 화살촉도 같이 줄어듦(사라지지 않음) */
  const arrow = (col, r) => { const m = mat(col), g = new T.Group(), hl = r*7,
      sh = new T.Mesh(new T.CylinderGeometry(r, r, 1, 12).translate(0, 0.5, 0), m), hd = new T.Mesh(new T.ConeGeometry(r*2.6, hl, 16).translate(0, -hl/2, 0), m);
    sh.renderOrder = hd.renderOrder = 30; g.add(sh, hd); root.add(g);
    return { g, set(a, b){ const d = b.clone().sub(a), L = d.length(); g.visible = L > 0.004; if(!g.visible) return; const k = Math.min(1, L/(hl*1.2));
      g.position.copy(a); g.quaternion.setFromUnitVectors(Y, d.multiplyScalar(1/L)); hd.scale.setScalar(k); sh.scale.set(1, Math.max(0.001, L - hl*0.9*k), 1); hd.position.set(0, L, 0); } }; };
  /* 모멘트 팔: 굵은 막대 */
  const bar = (col, r) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, 1, 12).translate(0, 0.5, 0), mat(col)); m.renderOrder = 28; root.add(m);
    return { set(a, b){ const d = b.clone().sub(a), L = d.length(); m.position.copy(a); m.quaternion.setFromUnitVectors(Y, d.multiplyScalar(1/L)); m.scale.set(1, L, 1); } }; };
  const line = col => { const l = new T.Line(new T.BufferGeometry().setFromPoints([V(), V()]), new T.LineBasicMaterial({color:col, depthTest:false}));
    l.renderOrder = 27; root.add(l); return { set(pts){ l.geometry.setFromPoints(pts); } }; };
  const tag = () => { const o = new T.Object3D(); root.add(o); return o; };
  /* 모멘트 기호: O 중심 작은 원호(관) + 끝 화살촉. 평면 = U(선회 z · 제동 x) – y */
  const U = LAT ? V(0, 0, 1) : V(1, 0, 0), P = (O, R, th) => O.clone().addScaledVector(U, R*Math.cos(th)).addScaledVector(Y, R*Math.sin(th));
  const arc = (col, R, r) => { const m = mat(col), tb = new T.Mesh(new T.BufferGeometry(), m), hl = r*7,
      hd = new T.Mesh(new T.ConeGeometry(r*2.8, hl, 16).translate(0, -hl/2, 0), m); tb.renderOrder = hd.renderOrder = 33; root.add(tb, hd);
    return { set(O, a0, a1){ const Ls = Math.abs(a1 - a0)*R, on = Ls > 0.006; tb.visible = hd.visible = on; if(!on) return; const kh = Math.min(1, Ls/(hl*1.6)), sg = Math.sign(a1 - a0), b1 = a1 - sg*hl*kh/R, N = 48, pts = []; hd.scale.setScalar(kh);   /* 짧은 원호는 화살촉도 같이 줄임 (사라지지 않음) */
      for(let k = 0; k <= N; k++) pts.push(P(O, R, a0 + (b1 - a0)*k/N));
      tb.geometry.dispose(); tb.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), N, r, 8, false);
      const e1 = P(O, R, a1), tg = e1.clone().sub(P(O, R, b1)).normalize(); hd.position.copy(e1); hd.quaternion.setFromUnitVectors(Y, tg); } }; };
  /* 무게중심 기호 (원 + 십자, 2 · 4 사분면 검정), 늘 화면을 봄 */
  const CG = V(xm, LOADTR.H, 0), O = V(xm, 0, 0), cgS = new T.Group(); cgS.position.copy(CG); root.add(cgS);
  { const cr = 0.045, mm = c => new T.MeshBasicMaterial({color:c, depthTest:false, depthWrite:false, side:T.DoubleSide});
    [[0, 0xffffff], [Math.PI/2, 0x161b26], [Math.PI, 0xffffff], [1.5*Math.PI, 0x161b26]].forEach(([a0, c]) => { const m = new T.Mesh(new T.CircleGeometry(cr, 12, a0, Math.PI/2), mm(c)); m.renderOrder = 31; cgS.add(m);
      m.onBeforeRender = (r, s, cam) => { cgS.quaternion.copy(cam.quaternion); cgS.updateMatrixWorld(true); }; });
    const ring = new T.Mesh(new T.RingGeometry(cr*0.9, cr*1.08, 32), mm(0x161b26)); ring.renderOrder = 32; cgS.add(ring); }
  { const d = new T.Mesh(new T.SphereGeometry(0.014, 16, 12), mat(0x161b26)); d.renderOrder = 34; d.position.copy(O); root.add(d); }   /* O 점 */
  const GRY = 0x5b6270, PUR = 0x6a3fb5, BLU = 0x2f7fd0;   /* 회색 = 관성력 몫, 보라 = 오른쪽(앞) 바퀴 몫, 파랑 = 왼쪽(뒤) 바퀴 몫 */
  const OZ = -1;   /* 바깥 = -z 쪽(차 오른쪽 바퀴 FR · RR) */
  /* 보이는 바퀴 = 겹친 앞뒤(선회) · 좌우(제동) 중 카메라 쪽 하나. 그 바퀴에 한쪽 두 바퀴 합을 표시 */
  const VIS = q => LAT ? q[0] === 'R' : q[1] === 'L', SIDE = q => LAT ? ((q[1] === 'L' ? 1 : -1)*OZ) : (q[0] === 'F' ? 1 : -1);   /* +1 = 늘어나는 쪽(바깥 · 앞) */
  const WC = q => SIDE(q) > 0 ? PUR : BLU, hex = c => '#' + c.toString(16).padStart(6, '0');
  const WK = ['FL', 'FR', 'RL', 'RR'], fz = WK.map(q => arrow(WC(q), 0.012)), inA = arrow(GRY, 0.013);
  /* 모멘트 원호 (O 중심): 각도 ∝ 모멘트 크기, KA = 0.09°/N·m (두 그림 공통). 보라(바깥)는 늘 위 가운데 정렬 (0 g 에서도 대칭).
     보라(바깥) → 이어서 파랑(안쪽)이 되돌아와, 보라 시작 ~ 파랑 끝 = 회색과 같은 각도 · 반대 방향 (바깥 − 안쪽 = m·a·h). 반지름 선 = 세 원호의 시작 · 끝 */
  const SC = LAT ? 1 : 1.3, R1 = 0.12*SC, R2 = 0.155*SC, R3 = 0.19*SC, KA = 0.09*Math.PI/180;
  const mO = arc(PUR, R3, 0.008*SC), mI = arc(BLU, R2, 0.008*SC), mA2 = arc(GRY, R2, 0.008*SC), mA3 = arc(GRY, R3, 0.008*SC), rad = [0, 1, 2].map(() => bar(0x3a4550, 0.0028));   /* rad = 반지름 방향 기준선 (각도 치수 보조선처럼) */
  const armH = bar(GRY, 0.012), armO = bar(PUR, 0.012), armI = bar(BLU, 0.012), gL = line(0x9aa3ae);
  const tH = tag(), tCG = tag(), tIn = tag(), tFz = WK.map(tag), tO = tag(), tAO = tag(), tAI = tag(), tS = [0, 1, 2, 3, 4].map(tag);
  const W2 = LOADTR.M*LOADTR.G/2, KF = 0.18/W2;   /* 힘 화살표 축척: 정적 한쪽(두 바퀴) 하중 = 0.18 m. 관성력도 같은 축척 */
  const R0 = SUSP_W.R0;
  /* 바퀴 회전각: 제동 = 감속도를 적분해 회전이 느려짐(최대 90 % 감소), 0.95 이후 가속도 0 구간에서 처음 속도로 되돌아감(반복용). 한 주기 회전 = 정수 바퀴 → 이음매 없음 */
  /* 종방향 바퀴: 차 속도 v = 가속도 적분 (정지에서 시작 · 정지로 끝), 회전각 ∝ 간 거리. 화면 회전 = 실제의 약 1/15 (정수 바퀴로 맞춰 이음매 없음) */
  const ANG = (() => { const N = 6000, ds = LOADTR.PER/N, Vv = new Float64Array(N + 1), D = new Float64Array(N + 1), sm = q => { q = Math.min(1, Math.max(0, q)); return q*q*(3 - 2*q); };
    let Pb = 0, Q = 0; for(let k = 0; k < N; k++){ const s = k*ds, p = LOADTR.pl(s, 7, 1, 3); Pb += p*ds; Q += p*sm(s - 7)*ds; }
    const KA = LOADTR.KA, KB = ((17/6)/1.5 - KA*(Pb - Q))/Q, kf = s => KA + (KB - KA)*sm(s - 7);   /* 제동 넓이 1.5 × ∫ pl · k = 17/6 g·s 가 되게 KB 풀기 */
    for(let k = 1; k <= N; k++){ const dt = 0.5*(kf((k - 1)*ds) + kf(k*ds))*ds; Vv[k] = Math.max(0, Vv[k - 1] - LOADTR.G*0.5*(LOADTR.ax((k - 1)/N) + LOADTR.ax(k/N))*dt); D[k] = D[k - 1] + 0.5*(Vv[k - 1] + Vv[k])*dt; }
    const n = Math.max(1, Math.round(D[N]/(2*Math.PI*R0)/12)), c = 2*Math.PI*n/D[N], at = (A, u) => { u = ((u % 1) + 1) % 1; const x = u*N, k = Math.min(N - 1, Math.floor(x)); return A[k] + (A[k + 1] - A[k])*(x - k); };
    return { ang:u => LAT ? -2*Math.PI*u*7 : -c*at(D, u), v:u => at(Vv, u) }; })();
  /* 선회 반경 RS = 스키드패드 주행선 9.125 m (사이트 도구 2 코스 값). 바퀴 회전 속도 비 = (RS + t/2)/(RS − t/2) = 1.1408 → 홈 칸 수 48 : 42 (= 1.143, 빨간 홈 주기 6 칸의 배수라 이음매 없음), 초당 홈 4.2 ~ 4.8 칸으로 느리게 */
  const RSK = 9.125, KW = (LOADTR.T/2)/RSK, NB = 114;   /* 16 s 에 홈 114 칸 = 초당 약 7.1 칸 */   /* 바깥 · 안쪽 바퀴 속도 = 1 ± KW × (횡가속도 비율), 최대 비 (1 + KW)/(1 − KW) = 1.14. NB = 한 주기 기본 홈 칸 수 (빨간 홈 주기 6 의 배수) */
  const LC = (() => { const N = 2000, I = new Float64Array(N + 1); for(let k = 1; k <= N; k++) I[k] = I[k - 1] + 0.5*(LOADTR.lat((k - 1)/N) + LOADTR.lat(k/N))/N;
    return u => { u = ((u % 1) + 1) % 1; const x = u*N, k = Math.min(N - 1, Math.floor(x)); return I[k] + (I[k + 1] - I[k])*(x - k); }; })();   /* ∫ 횡가속도 비율 du (좌우 대칭이라 한 주기 끝 = 0 → 이음매 없음) */
  const nm = v => Math.round(v).toLocaleString('ko-KR');
  function pose(u){ const a = LAT ? LOADTR.A*LOADTR.lat(u) : LOADTR.ax(u), ang = ANG.ang(u);   /* a: 선회 = 부호 있는 횡가속도 (+ 좌회전), 종방향 = 부호 있는 감속도 (+ 제동 · − 가속) */
    const C = CH.body(0, 0, ang);   /* 차체 변위 없음, 바퀴만 굴러감 */
    if(LAT) WK.forEach(q => { CH.corners[q].spin.rotation.z = -2*Math.PI*NB/NG*(u + SIDE(q)*KW*LC(u)); });   /* 선회: 바깥 바퀴가 더 빨리 돎 (좌회전 = 오른쪽 바퀴) */
    const B = LAT ? LOADTR.T : LOADTR.L, Ma = LOADTR.M*a*LOADTR.G*LOADTR.H, dF = Ma/B;   /* 관성력 몫 m·a·h = ΔF·t(L) */
    let cO, cI, FO = 0, FI = 0;
    WK.forEach((q, i) => { const vis = VIS(q), s = SIDE(q), Fs = W2 + s*dF; fz[i].g.visible = tFz[i].visible = vis; if(!vis) return;   /* 글 표시는 ink3d 가 obj.visible 로 정함 */
      const p = C[i].p, c = V(p.x, 0, p.z), o = c.clone().add(V(0, -KF*Fs, 0)); if(s > 0){ cO = c; FO = Fs; } else { cI = c; FI = Fs; }   /* 수직력: 노면 아래에서 접지면 중앙으로, 화살촉 = 접지면 중앙 */
      fz[i].set(o, c); tFz[i].position.copy(o);
      if(LG[4 + i].el) LG[4 + i].el.textContent = (LAT ? (s > 0 ? '오른쪽 ' : '왼쪽 ') : (s > 0 ? '앞 ' : '뒤 ')) + nm(Fs) + ' N'; });
    armO.set(O, cO); armI.set(O, cI); tAO.position.copy(O).lerp(cO, 0.62); tAI.position.copy(O).lerp(cI, 0.62);   /* 팔 t/2 · L/2 = O → 각 접지점 */
    armH.set(O, CG); tH.position.set(CG.x, CG.y*0.72, CG.z);   /* 팔 h = O → 무게중심 */
    const fin = (LAT ? V(0, 0, OZ) : V(1, 0, 0)).multiplyScalar(KF*LOADTR.M*LOADTR.G*a);   /* 관성력 m·a, 무게중심에서 */
    inA.set(CG, CG.clone().add(fin)); tIn.position.copy(CG).addScaledVector(fin, 0.5);   /* 글 = 화살표 가운데 위 */
    /* 세 모멘트 (O 기준). dv = 넘기는 회전의 θ 증가 방향 (θ: U 축에서 y 축 쪽). 바깥 몫 = 받침(−dv), 안쪽 몫 · 관성력 몫 = 넘김(+dv) */
    /* 하중이 늘어난 쪽(가속 땐 뒤) 원호를 가운데 정렬, 그 끝에서 반대쪽 원호가 되돌아옴. 회색 = 그 사이, 넘기는 방향. sg = 넘기는 방향 부호 (가속 땐 반대) */
    const dv = LAT ? (OZ < 0 ? 1 : -1) : -1, sg = Ma < 0 ? -1 : 1, d = dv*sg, MOw = FO*B/2, MIw = FI*B/2, ML = sg > 0 ? MOw : MIw, MU = sg > 0 ? MIw : MOw, mL = sg > 0 ? mO : mI, mU = sg > 0 ? mI : mO;
    const ta = Math.PI/2 + d*KA*ML/2, tb = ta - d*KA*ML, tc = tb + d*KA*MU;   /* tc = ta − d·KA·|Ma| */
    mL.set(O, ta, tb); mU.set(O, tb, tc);   /* 같은 방향(넘기는 쪽) 모멘트 = 같은 원: 하중이 준 쪽 원호 끝에 회색이 이어 붙음 → 그 원의 두 원호 합 = 하중이 는 쪽 원호 */
    const onR3 = mU === mO; (onR3 ? mA3 : mA2).set(O, tc, ta); (onR3 ? mA2 : mA3).set(O, ta, ta);
    [ta, tb, tc].forEach((th, k) => rad[k].set(O, P(O, R3 + 0.035*SC, th)));
    tO.position.copy(O); tIn.visible = Math.abs(a) > 0.07;
    if(LAT) gL.set([V(xm, 0, -1.3), V(xm, 0, 1.3)]); else gL.set([V(xR - 0.9, 0, 0.6), V(xF + 0.9, 0, 0.6)]);
    tCG.position.copy(CG);
    const hb = LAT ? 't/2' : 'L/2', tx = [LAT ? LOADTR.latPhase(u) + ' ' + Math.abs(a).toFixed(2) + ' g · ΔF ' + nm(Math.abs(dF)) + ' N' : LOADTR.phase(u) + ' ' + Math.abs(a).toFixed(2) + ' g · ' + nm(ANG.v(u)*3.6) + ' km/h · ΔF ' + nm(Math.abs(dF)) + ' N',
      (LAT ? '오른쪽' : '앞') + ' 바퀴 N·' + hb + ' = ' + nm(MOw) + ' N·m', (LAT ? '왼쪽' : '뒤') + ' 바퀴 N·' + hb + ' = ' + nm(MIw) + ' N·m', '관성력 m·a·h = ' + nm(Math.abs(Ma)) + ' N·m',
      ''];   /* 12-12: 회전 속도 비 줄 뺌 */
    const top = LAT ? V(xm, 1.12, 1.33) : V(xF + 0.55, 1.33, 0), dy = LAT ? 0.1 : 0.12;
    tS.forEach((o, k) => { o.position.copy(top).add(V(0, -dy*k, 0)); o.visible = !!tx[k]; if(LG[10 + k].el) LG[10 + k].el.textContent = tx[k]; }); }   /* 화면 왼쪽 위 숫자 줄 (색 = 원호 색) */
  const LG = [
    { obj:tO, text:'O', color:'#1d2433', anchor:[0, 0, 0], dx:-4, dy:14 },
    { obj:tCG, text:'무게중심', color:'#1d2433', anchor:[0, 0, 0], dx:LAT ? -10 : 10, dy:12, end:LAT },   /* 종방향: 관성력이 앞뒤로 번갈아 나가므로 아래쪽 */
    { obj:tIn, text:'관성력 m·a', color:hex(GRY), anchor:[0, 0, 0], dx:-34, dy:-19 },
    { obj:tH, text:'h', color:hex(GRY), anchor:[0, 0, 0], dx:LAT ? 8 : -8, dy:0, end:!LAT },
  ].concat(WK.map(q => { const L = LAT ? SIDE(q) < 0 : SIDE(q) > 0; return { obj:null, text:'', color:hex(WC(q)), anchor:[0, 0, 0], dx:L ? -6 : 6, dy:-2, end:L }; }), [
    { obj:tAO, text:LAT ? 't/2' : 'L/2', color:hex(PUR), anchor:[0, 0, 0], dx:-8, dy:15 },
    { obj:tAI, text:LAT ? 't/2' : 'L/2', color:hex(BLU), anchor:[0, 0, 0], dx:-8, dy:15 },
    { obj:tS[0], text:'', color:'#1d2433', anchor:[0, 0, 0], dx:0, dy:0 },
    { obj:tS[1], text:'', color:hex(PUR), anchor:[0, 0, 0], dx:0, dy:0 },
    { obj:tS[2], text:'', color:hex(BLU), anchor:[0, 0, 0], dx:0, dy:0 },
    { obj:tS[3], text:'', color:hex(GRY), anchor:[0, 0, 0], dx:0, dy:0 },
    { obj:tS[4], text:'', color:'#3a4550', anchor:[0, 0, 0], dx:0, dy:0 },
  ]);
  WK.forEach((q, i) => { LG[4 + i].obj = tFz[i]; });
  pose(0.45);
  return { root, pose, legends:LG };
}
const INK_PILOT = {
  load: () => [   /* 「하중 이동」 시안 12-12: 그림 1 선회(정후방), 그림 2 제동(정좌측), 같은 시계 */
    { build:kit => LOADTR_BUILD(kit, { mode:'lat' }), view:{ target:new THREE.Vector3(0.8, 0.33, 0.0), th:-Math.PI, ph:1.5707, r:3.0, ortho:true }, anim:{ period:LOADTR.PER }, margin:10, px:0.75, controls:false, fixed:true, aria:'좌우로 번갈아 선회하는 차를 바로 뒤에서 봄: 직진 → 좌회전 → 직진 → 우회전. 선회 때 바깥 두 바퀴 하중이 늘고 바깥 바퀴가 더 빨리 돎. 무게중심 아래 노면 점 O 에 대해 관성력 모멘트 m·a·h 가 좌우 바퀴 하중 모멘트의 차와 같은 크기 · 반대 방향. 숫자는 카드 글의 예시 값' },
    { build:kit => LOADTR_BUILD(kit, { mode:'brake' }), view:{ target:new THREE.Vector3(0.8, 0.38, 0.0), th:1.5708, ph:1.5707, r:3.5, ortho:true }, anim:{ period:LOADTR.PER }, margin:10, px:0.75, controls:false, fixed:true, aria:'가속하고 제동하는 차를 바로 왼쪽에서 봄: 정지 → 가속 → 정속 → 제동 → 정지. 가속 땐 뒤 두 바퀴, 제동 땐 앞 두 바퀴 하중이 늘고, 무게중심 아래 노면 점 O 에 대해 관성력 모멘트 m·a·h 가 앞뒤 바퀴 하중 모멘트의 차와 같은 크기 · 반대 방향. 바퀴 회전은 차 속도에 비례. 숫자는 카드 글의 예시 값' },
  ],
  grip: (o) => [   /* o.real (12-12 시안): 그림 2 왼쪽 차를 REF4 모델로. 「접지와 그립」 시안 12-10: 그림 1 고무 마찰, 그림 2 하중 민감도 */
    { build:GRIP_RUB_BUILD, view:{ target:new THREE.Vector3(-0.86, 0.60, 0), half:0.60, mode:'side' }, anim:{ period:8 }, margin:10, controls:false, fixed:true, aria:'옆에서 본 바퀴와 접지면 확대: 고무가 노면 요철 위로 미끄러질 때 닿은 곳은 붙잡고(접착), 요철 오르막 면을 더 세게 눌러(히스테리시스) 둘 다 고무를 앞으로 붙잡는 마찰력이 됨' },
    { build:kit => GRIP_LOAD_BUILD(kit, o), view:{ target:new THREE.Vector3(-0.96, 0.43, 0), half:0.62, mode:'side' }, anim:{ period:GRIP_L.PER }, margin:10, controls:false, fixed:true, aria:'코너를 도는 FS 차를 앞에서 본 그림과 최대 마찰력–하중 곡선: 하중이 바깥 바퀴로 옮겨 가면 바깥 바퀴 마찰력은 조금 늘고 안쪽은 많이 줄어, 두 바퀴 합 그립이 줄어듦. 곡선은 그림용 값' },
  ],
  long: () => [   /* 「슬립률과 종방향 힘」 시안 12-10: 그림 1 같은 한 바퀴 · 다른 거리(구동 · 제동), 그림 2 F_x–κ–F_z 3D (시계 따로) */
    { build:GRIP_ROLL_BUILD, view:{ target:new THREE.Vector3(-0.01, 0.0, 0), half:0.66, mode:'side' }, anim:{ period:GRIP_R.PER }, margin:10, controls:false, fixed:true, aria:'옆에서 본 두 바퀴: 위는 구동 · 제동 토크로 고무가 비틀린 바퀴, 아래는 비틀리지 않은 바퀴. 위 바퀴만 먼저 비틀린 뒤 둘 다 꼭대기에 점을 찍고 함께 정확히 한 바퀴 돎. 구동일 때 위 바퀴는 덜 가고(v < rω), 제동일 때는 더 감(v > rω). 접지면 트레드 홈 간격이 구동은 좁아지고 제동은 넓어짐. 값은 그림용' },
    { build:GRIP_XGRAPH_BUILD, view:{ target:new THREE.Vector3(-0.78, 0.52, -0.33), th:1.5708, ph:1.5708, r:1.95 }, anim:{ period:GRIP_X.PER }, margin:10, px:0.75, controls:false, aria:'구동력 F_x – 슬립률 – 수직 하중 3D 그래프 (끌면 회전, 첫 시점은 하중 축 정면): 슬립률이 작을 때는 비례해 커지고 약 0.1 에서 최대, 그 뒤 접지면 전체가 미끄러지며 줄어듦. 하중 2배 곡선은 2배에 못 미침' },
  ],
  slip: () => [   /* 「슬립각과 횡력」 시안 12-09: 그림 1 조향된 바깥 앞바퀴(위에서), 그림 2 F_y–α (같은 시계) */
    { build:kit => GRIP_TIRE_BUILD(kit, { car:true }), view:{ target:new THREE.Vector3(2.15, 0.03, 0.065), th:0, ph:0.01, r:5.2 },   /* 12-13: 9.0 → 7.5 → 6.2 확대, 12-14 지윤 4.55 → 조금 축소 5.2 */ anim:{ period:GRIP_C.PER }, margin:10, px:0.75, controls:false, aria:'조향된 바깥 앞바퀴를 비스듬히 위에서 봄: 횡G 가 커지면 하중이 늘어 타이어가 더 눌리고, 진행 방향이 휠 방향에서 점점 더 기울어(슬립각) 접지면 고무가 안쪽으로 비틀리며 뒤쪽부터 미끄러짐. 변형 · 각도는 그림용 과장 값 (끌면 회전)' },
    { build:GRIP_GRAPH_BUILD, view:{ target:new THREE.Vector3(-0.78, 0.52, -0.33), th:1.5708, ph:1.5708, r:1.95 }, anim:{ period:GRIP_C.PER }, margin:10, px:0.75, controls:false, aria:'횡력 F_y – 슬립각 – 수직 하중 3D 그래프 (끌면 회전, 첫 시점은 하중 축 정면): 횡G 가 커지면 작동점이 하중 F_z 곡선에서 2F_z 곡선 쪽으로 옮겨 가며, 같은 횡G 증가에 α 가 점점 더 크게 늘어남' },
  ],
  tire: () => [   /* 타이어 · 휠 시안 12-09: 휠 · 타이어만, 하중으로 눌린 타이어 + 마찰력 · 차를 미는 힘 */
    { build:TIRE_LOAD_BUILD, view:{ target:new THREE.Vector3(1.5, 0.2, 0.62), th:1.85, ph:1.25, r:1.3 }, anim:{ period:TIRE_LD.PER }, margin:10, px:0.75, controls:false, aria:'하중이 실려 아래가 눌린 슬릭 타이어와 휠: 접지면은 평평하고 아래쪽 사이드월이 옆으로 불룩. 접지면의 마찰력이 앞으로 향하고, 같은 힘이 휠 중심에서 차를 앞으로 밂 (끌면 회전)' },
  ],
  chassis: () => [
    { build:kit => CHASSIS_BUILD(kit, 1), view:{ target:new THREE.Vector3(1.15, 0.45, 0.05), th:0.55, ph:1.12, r:3.9, ortho:true }, anim:{ period:CH_T.SC }, syncView:'chassis', margin:10, px:0.75, controls:false, aria:'강성 부족: 차가 달리며 앞 왼쪽 바퀴가 연석을 넘을 때 프레임이 비틀려 앞만 크게 기울고, 스프링 · 댐퍼는 덜 움직이며 앞 접지면이 줄어듦. 변형과 접지면 %는 그림용 과장 값 (끌면 회전)' },
    { build:kit => CHASSIS_BUILD(kit, 0), view:{ target:new THREE.Vector3(1.15, 0.45, 0.05), th:0.55, ph:1.12, r:3.9, ortho:true }, anim:{ period:CH_T.SC }, syncView:'chassis', margin:10, px:0.75, controls:false, aria:'강성 충분: 같은 연석에서 차체가 한 덩어리로 기울고, 연석 쪽 앞 · 반대쪽 뒤 스프링은 눌리고 나머지는 늘어남. 접지면 %는 그림용 값 (끌면 회전)' },
  ],
  suspension: () => [   /* 「서스펜션이란?」 시안 12-08: 같은 연석 · 같은 시계, 서스펜션 없음 / 있음 */
    { build:kit => CHASSIS_BUILD(kit, 2), view:{ target:new THREE.Vector3(1.15, 0.45, 0.05), th:-0.986, ph:1.328, r:2.889, ortho:true }, anim:{ period:CH_T.SS }, syncView:'susp', margin:10, px:0.75, controls:false, aria:'서스펜션 없음: 바퀴가 차체에 고정된 차가 연석을 오르면 차 앞이 통째로 튀어 올라 반대쪽 앞바퀴가 뜨고, 내려오면 떨어져 앞바퀴 둘이 몇 번 튐. 충격이 그대로 차체로 와 승차감이 나쁨. 튀는 높이 · 속도는 보이게 늦춘 그림용 값 (끌면 회전)' },
    { build:kit => CHASSIS_BUILD(kit, 3), view:{ target:new THREE.Vector3(1.15, 0.45, 0.05), th:-0.986, ph:1.328, r:2.889, ortho:true }, anim:{ period:CH_T.SS }, syncView:'susp', margin:10, px:0.75, controls:false, aria:'서스펜션 있음: 같은 연석에서 연석에 오른 바퀴만 오르내리고 링크 · 스프링 · 댐퍼가 움직여 네 바퀴가 거의 항상 노면에 닿아 있음. 차체는 한두 번 살짝 출렁이고 멈춰 승차감이 좋음 (끌면 회전)' },
  ],
  alignment: () => [   /* 「얼라이먼트 (바퀴 각도)」 감 잡기 시안 12-13: 그림 1 = 바퀴 각도(캠버 · 토), 그림 2 = 조향축(킹핀 경사 · 캐스터 · 스크럽 · 트레일) */
    { build:kit => ALIGN_CAR_BUILD(kit, 1), view:{ target:new THREE.Vector3(0, 0.55, 0), half:0.66, mode:'side' }, anim:{ period:6 }, margin:10, controls:false, fixed:false, panZoom:true, aria:'차를 앞에서 본 두 앞바퀴: 캠버가 네거티브 ↔ 포지티브로 바뀜' },
    { build:kit => ALIGN_CAR_BUILD(kit, 2), view:{ target:new THREE.Vector3(-0.12, 0, 0), half:0.95, mode:'side' }, anim:{ period:6 }, margin:10, controls:false, fixed:false, panZoom:true, aria:'차 전체를 위에서 본 두 앞바퀴의 토 인 · 토 아웃' },
  ],
  setup: (hero) => [   /* 12-14 C안 시안: 부품 카드 세팅 그림 (앞 왼쪽 코너 확대, 범프 ↔ 리바운드, 모션비) */
    { build:kit => SETUP_BUILD(kit, hero), view:{ target:new THREE.Vector3(-0.62, 0.30, 0), half:0.40, mode:'side' }, anim:{ period:6 }, margin:10, controls:false, fixed:false, panZoom:true, aria:'앞 왼쪽 코너를 앞에서 확대: 바퀴가 범프 · 리바운드할 때 푸시로드가 벨크랭크를 돌려 댐퍼를 누름, 바퀴 변위 · 댐퍼 변위 · 모션비' },
  ],
  /* 12-15 A안: 기하 카드 4장 (캠버 게인 · 범프 스티어 · 롤 센터 · 안티), 카드마다 그림 2장. 그 앞에 「서스 형식과 순간 중심」 */
  instcenter: () => [
    { build:SUSPTYPE_BUILD, view:{ target:new THREE.Vector3(0, 0.68, 0), half:1.36, mode:'side' }, anim:{ period:6 }, margin:10, controls:false, fixed:true, aria:'서스펜션 형식 네 가지를 앞에서 봄: 같은 범프 · 차체 롤에서 강체 차축 · 스윙 액슬 · 맥퍼슨 스트럿 · 더블 위시본의 양쪽 바퀴 캠버' },
    { build:kit => GEO_BUILD(kit, 9), view:{ target:new THREE.Vector3(0.35, 0.46, 0), half:0.80, mode:'side' }, anim:{ period:6 }, margin:10, controls:false, fixed:true, aria:'차를 앞에서 봄: 차체와 노면은 고정, 앞 왼쪽 바퀴가 범프 · 리바운드할 때 두 A암 연장선이 만나는 순간 중심과 그 자취, 정면 스윙암 길이' },
  ],
  arm: () => [
    { build:ARM_BUILD, view:{ target:new THREE.Vector3(1.60, 0.25, 0.525), th:-2.75, ph:1.26, r:1.12, ortho:true }, anim:{ period:8 }, margin:10, px:0.75, controls:false, aria:'앞 왼쪽 코너 3D: 차체 · 어퍼 암 · 로워 암 · 너클 · 허브 · 디스크 · 캘리퍼 · 휠 · 타이어. 접지점에 횡력 · 제동력이 작용할 때 A암 네 다리가 인장으로 늘어나고 압축으로 줄어드는 모습 (변형은 과장)' },
  ],
  camgain: () => [
    { build:kit => GEO_BUILD(kit, 1), view:{ target:new THREE.Vector3(0, 0.46, 0), half:0.70, mode:'side' }, anim:{ period:6 }, margin:10, controls:false, fixed:false, panZoom:true, aria:'앞 차축을 앞에서 봄: 차체가 롤할 때 두 A암 연장선이 만나는 순간 중심, 정면 스윙암 길이, A암이 롤로 잃은 캠버를 되찾는 정도' },
    { build:kit => GEO_BUILD(kit, 5), view:{ target:new THREE.Vector3(-0.08, 0.42, 0), half:0.56, mode:'side' }, anim:{ period:6 }, margin:10, controls:false, fixed:false, panZoom:true, aria:'앞 왼쪽 코너를 앞에서 봄: 바퀴가 범프 · 리바운드할 때 캠버가 변하는 곡선과 지금 위치' },
  ],
  bumpsteer: () => [
    { build:kit => GEO_BUILD(kit, 2), view:{ target:new THREE.Vector3(0, 0.46, 0), half:0.70, mode:'side' }, anim:{ period:6 }, margin:10, controls:false, fixed:false, panZoom:true, aria:'앞 차축을 앞에서 봄: 두 바퀴가 같이 범프 · 리바운드할 때 타이로드 연장선과 순간 중심, 토 변화' },
    { build:kit => GEO_BUILD(kit, 6), view:{ target:new THREE.Vector3(-0.08, 0.42, 0), half:0.56, mode:'side' }, anim:{ period:6 }, margin:10, controls:false, fixed:false, panZoom:true, aria:'앞 왼쪽 코너를 앞에서 봄: 바퀴가 범프 · 리바운드할 때 토가 변하는 곡선과 지금 위치' },
  ],
  rollcenter: () => [
    { build:kit => GEO_BUILD(kit, 3), view:{ target:new THREE.Vector3(0, 0.46, 0), half:0.70, mode:'side' }, anim:{ period:6 }, margin:10, controls:false, fixed:false, panZoom:true, aria:'앞 차축을 앞에서 봄: 차체가 롤할 때 접지 중심과 순간 중심을 잇는 두 선이 만나는 롤 센터, 무게중심, 롤 모멘트 팔' },
    { build:kit => GEO_BUILD(kit, 7), view:{ target:new THREE.Vector3(0, 0.46, 0), half:0.70, mode:'side' }, anim:{ period:6 }, margin:10, controls:false, fixed:false, panZoom:true, aria:'앞 차축을 앞에서 봄: 두 바퀴가 같이 범프 · 리바운드할 때 롤 센터 높이가 움직임' },
  ],
  anti: () => [
    { build:kit => GEO_BUILD(kit, 4), view:{ target:new THREE.Vector3(-0.1, 0.48, 0), half:1.25, mode:'side' }, anim:{ period:6 }, margin:10, controls:false, fixed:false, panZoom:true, aria:'차를 옆에서 봄: 제동 때 앞이 내려감, 앞 A암 피벗 축이 평행이라 측면 순간 중심이 없고 접지 중심에서 그은 선이 수평이라 안티 다이브 0 %' },
    { build:kit => GEO_BUILD(kit, 8), view:{ target:new THREE.Vector3(-0.1, 0.48, 0), half:1.25, mode:'side' }, anim:{ period:6 }, margin:10, controls:false, fixed:false, panZoom:true, aria:'차를 옆에서 봄: 가속 때 뒤가 내려감, 뒤 A암 피벗 축이 평행이라 측면 순간 중심이 없고 바퀴 중심에서 그은 선이 수평이라 안티 스쿼트 0 %' },
  ],
  steeraxis: () => [   /* 12-14: 바퀴 각도 시안의 그림 3 을 조향축 카드로 분리 */
    { build:kit => ALIGN_REAL_BUILD(kit, 3), view:{ target:new THREE.Vector3(0.10, 0.245, 0), half:0.289, mode:'side' }, anim:{ period:6 }, margin:10, controls:false, fixed:false, rMin:0.12, aria:'앞 왼쪽 코너를 앞에서 본 킹핀 경사각과 스크럽 반경' },
    { build:kit => ALIGN_REAL_BUILD(kit, 4), view:{ target:new THREE.Vector3(0, 0.245, 0), half:0.289, mode:'side' }, anim:{ period:6 }, margin:10, controls:false, fixed:false, rMin:0.12, aria:'앞 왼쪽 코너를 바퀴 옆에서 본 캐스터 각과 트레일 (캐스터는 그림용으로 키운 8°)' },
  ],
  align: () => [   /* 얼라이먼트(토) 시안 12-08: 위에서 본 앞 왼쪽 코너 */
    { build:kit => UPRIGHT_BUILD(kit, { toe:true }), view:{ target:new THREE.Vector3(1.65, 0.30, 0.40), th:Math.PI, ph:0.02, r:1.25, ortho:true }, anim:{ period:6 }, margin:10, px:0.75, controls:false, aria:'토: 위에서 본 앞 왼쪽 바퀴. 랙은 그대로 두고 타이로드 길이만 늘고 줄면 바퀴가 볼조인트 축을 중심으로 돌아 토인 · 토아웃이 바뀜. 각도는 그림용 과장 (끌면 회전)' },
  ],
  upright: () => [
    { build:UPRIGHT_BUILD, view:{ target:new THREE.Vector3(1.58, 0.26, 0.50), th:-2.75, ph:1.2, r:0.85, ortho:true }, anim:{ period:12 }, margin:10, px:0.75, controls:false, aria:'앞 왼쪽 너클과 허브 · 휠 · 캘리퍼 · A암 끝 · 타이로드. 바퀴가 돌고, 오르내리고, 킹핀축 둘레로 조향됨 (끌면 회전)' },
    { build:UPRIGHT_ASM_BUILD, view:{ target:new THREE.Vector3(1.60, 0.27, 0.66), th:-2.75, ph:1.2, r:1.35, ortho:true }, anim:{ period:ASM_T.P }, player:{ ticks:ASM_T.ST.slice(1, 8).map(x => x[0]/ASM_T.P).concat([ASM_T.RC[0]/ASM_T.P]) }, margin:10, px:0.75, controls:false, aria:'너클 조립: 분해도에서 너클 브래킷 · 너클 · 휠 베어링 · 디스크 · 허브 · 캘리퍼 · 휠이 차례로 들어가고, 부품마다 볼트 · 너트가 체결됨 (끌면 회전, 아래 막대로 재생 위치 · 속도 조절)' },
  ],
};
