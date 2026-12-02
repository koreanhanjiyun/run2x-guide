"""한 부품 합치기 2단계: bake_parts.json 의 조각을 불리언 합집합(− 빼기)으로 합쳐 js/figures/ink-baked.js (INK_BAKED) 로 씀.
사용: python tools/cad/bake_union.py   (먼저 node tools/cad/bake_dump.js)
필요: pip install trimesh manifold3d numpy
- 조각마다 같은 위치 꼭짓점을 붙여 닫힌 입체로 만든 뒤 manifold 로 합침 (닫히지 않은 조각은 알려 줌)
- 저장: 원점(경계 상자 가운데) 기준 Int16 0.01 mm 꼭짓점 + Uint16 면(꼭짓점 65,535 넘으면 Uint32). 법선은 사이트에서 모서리 각으로 나눠 계산(creasedGeo)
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
        if m.is_volume: return m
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
    # 교선 근처 0.1 mm 보다 작은 삼각형 정리: 사이트의 모서리 선 계산(EdgesGeometry)이 점을 0.1 mm 단위로 반올림하므로, 그보다 작은 삼각형은 선이 깨져 보임
    r.merge_vertices(digits_vertex=4); r.update_faces(r.nondegenerate_faces()); r.remove_unreferenced_vertices()
    V = np.asarray(r.vertices); F = np.asarray(r.faces); o = (V.min(0) + V.max(0))/2; Q = np.round((V - o)/1e-5)
    assert np.abs(Q).max() < 32767, key
    buf = struct.pack('<II', len(V), len(F)) + Q.astype('<i2').tobytes()
    if len(buf) % 4: buf += b'\0'*(4 - len(buf) % 4)
    buf += F.astype('<u4' if len(V) > 65535 else '<u2').tobytes()   # 꼭짓점 65,535 이하면 2 바이트
    out.append(f"  '{key}':{{o:[{o[0]:.6f}, {o[1]:.6f}, {o[2]:.6f}], d:'{base64.b64encode(buf).decode()}'}},")
    report.append(f'{key}: 조각 {len(add)}+{len(sub)} → 꼭짓점 {len(V)} · 면 {len(F)} · 닫힘 {r.is_volume}' + (f' (안 닫힌 조각 {bad})' if bad else ''))
js = ("/* 한 부품 합치기: 실제로 한 부품인데 조각으로 그린 것을 불리언 합집합으로 구운 메시 (ink-figs.js 의 bakeGeo 가 씀).\n"
      "   만든 도구: tools/cad/bake_dump.js → tools/cad/bake_union.py. 그림 코드의 조각 · 치수를 바꾸면 다시 구울 것 */\n"
      "const INK_BAKED = {\n" + "\n".join(out) + "\n};\n")
open(os.path.join(ROOT, 'js', 'figures', 'ink-baked.js'), 'w', encoding='utf-8', newline='\n').write(js)
print('\n'.join(report)); print('크기', len(js))
