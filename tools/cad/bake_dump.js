/* 한 부품 합치기 1단계: 그림 코드가 만든 조각을 모음 → tools/cad/bake_parts.json
   사용: (사이트를 http://localhost:8799 로 띄운 뒤) node tools/cad/bake_dump.js  → python tools/cad/bake_union.py
   - window.__BAKE 를 켠 채 모든 잉크 그림(INK_FIGS · INK_PILOT)을 한 번씩 만들면 bakeGeo() 가 조각(add · sub)을 기록함
   - 필요: npm i -g playwright (전역), 결과 json 은 저장소에 넣지 않음 */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.addInitScript(() => { window.__BAKE = {}; });
  await p.goto('http://localhost:8799/pilot/upright.html'); await p.waitForTimeout(2500);
  const out = await p.evaluate(() => {
    const all = [];
    [typeof INK_FIGS !== 'undefined' ? INK_FIGS : {}, typeof INK_PILOT !== 'undefined' ? INK_PILOT : {}].forEach(S => Object.values(S).forEach(fn => { try { all.push(...fn()); } catch(e){} }));
    all.forEach(f => { const d = document.createElement('div'); d.style.cssText = 'width:400px;height:300px'; document.body.appendChild(d); try { INK3D.mount(d, f); } catch(e){ console.error(String(e)); } });
    return window.__BAKE; });
  const f = path.join(__dirname, 'bake_parts.json'); fs.writeFileSync(f, JSON.stringify(out));
  console.log('keys', Object.keys(out).join(', '), 'errs', errs.length ? errs : 'none');
  await b.close(); })();
