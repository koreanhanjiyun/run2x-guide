"""한 부품 합치기 2단계: bake_parts.json 의 조각을 불리언 합집합(− 빼기)으로 합쳐 js/figures/ink-baked.js (INK_BAKED) 로 씀.
사용: python tools/cad/bake_union.py   (먼저 node tools/cad/bake_dump.js)
필요: pip install trimesh manifold3d numpy
- 조각마다 같은 위치 꼭짓점을 붙여 닫힌 입체로 만든 뒤 manifold 로 합침 (닫히지 않은 조각은 알려 줌)
- 저장: 원점(경계 상자 가운데) 기준 Int16 꼭짓점(칸 s: 보통 0.01 mm, 큰 부품은 크기/64,000) + Uint16 면(꼭짓점 65,535 넘으면 Uint32). 법선은 사이트에서 모서리 각으로 나눠 계산(creasedGeo)
"""
import json, os, base64, struct, sys
import numpy as np, trimesh
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
data = json.load(open(os.path.join(HERE, 'bake_parts.json'), encoding='utf-8'))

def mesh(arr):
    """조각 → 닫힌 입체. 같은 점이 계산 오차로 조금 어긋난 경우가 있어 붙이는 자릿수를 7 → 6 → 5 로 줄여 가며 닫히는 것을 씀"""
    V0 = np.asarray(arr, dtype=float).reshape(-1, 3); F0 = np.arange(len(V0)).reshape(-1, 3); m = None
    for dg in (7, 6, 5):
        m = trimesh.Trimesh(V0, F0, process=False); m.merge_vertices(digits_vertex=dg); m.update_faces(m.nondegenerate_faces()); m.remove_unreferenced_vertices()
        if m.is_volume: break
    if m.is_watertight and m.volume < 0: m.invert()   # 왼손 좌표 기저(makeBasis)로 놓은 조각은 면이 뒤집혀 들어옴 → 바로잡음
    return m

out, report = [], []
for key, d in sorted(data.items()):
    add = [mesh(a) for a in d['add']]; sub = [mesh(a) for a in d.get('sub', [])]
    bad = [i for i, m in enumerate(add + sub) if not m.is_volume]
    try:
        r = trimesh.boolean.union(add, engine='manifold') if len(add) > 1 else add[0]
        if sub: r = trimesh.boolean.difference([r] + sub, engine='manifold')
    except Exception as e:
        print('실패', key, e); continue
    # 같은 자리(1 µm) 꼭짓점만 붙임. 모서리 선은 사이트에서 면 이웃(위상)으로 셈(ink3d.js featEdges) → 0.1 mm 로 붙이면 가는 삼각형이 꺾여 가짜 선이 생김
    r0 = r.copy(); r.merge_vertices(digits_vertex=6); r.update_faces(r.nondegenerate_faces()); r.remove_unreferenced_vertices()
    if r0.is_volume and not r.is_volume: r = r0   # 붙이다가 가는 조각 면이 사라져 열리면 합집합 결과 그대로 씀 (12-08 랩 벨트 탭)
    V = np.asarray(r.vertices); F = np.asarray(r.faces); o = (V.min(0) + V.max(0))/2
    st = max(1e-5, np.ceil((V.max(0) - V.min(0)).max()/2/32000*1e6)/1e6)   # 큰 부품(프레임 2 m 등)은 칸을 키움: Int16 범위 ±32,767 칸
    Q = np.round((V - o)/st); assert np.abs(Q).max() < 32767, key
    buf = struct.pack('<II', len(V), len(F)) + Q.astype('<i2').tobytes()
    if len(buf) % 4: buf += b'\0'*(4 - len(buf) % 4)
    buf += F.astype('<u4' if len(V) > 65535 else '<u2').tobytes()   # 꼭짓점 65,535 이하면 2 바이트
    out.append(f"  '{key}':{{o:[{o[0]:.6f}, {o[1]:.6f}, {o[2]:.6f}], s:{st:.6g}, d:'{base64.b64encode(buf).decode()}'}},")
    report.append(f'{key}: 조각 {len(add)}+{len(sub)} → 꼭짓점 {len(V)} · 면 {len(F)} · 닫힘 {r.is_volume}' + (f' (안 닫힌 조각 {bad})' if bad else ''))
js = ("/* 한 부품 합치기: 실제로 한 부품인데 조각으로 그린 것을 불리언 합집합으로 구운 메시 (ink-figs.js 의 bakeGeo 가 씀).\n"
      "   만든 도구: tools/cad/bake_dump.js → tools/cad/bake_union.py. 그림 코드의 조각 · 치수를 바꾸면 다시 구울 것 */\n"
      "const INK_BAKED = {\n" + "\n".join(out) + "\n};\n")
open(os.path.join(ROOT, 'js', 'figures', 'ink-baked.js'), 'w', encoding='utf-8', newline='\n').write(js)
print('\n'.join(report)); print('크기', len(js))
