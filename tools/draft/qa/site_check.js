// 실제 사이트 파일(빌드 전)을 띄워 콘솔 오류 · 항목 수 · 시작/설계 탭 경계 확인. 사용: python3 -m http.server <포트> (저장소 맨 위에서) → node site_check.js <포트>
// 기대: uniq 125 (항목 수가 바뀌면 그 이유가 있어야 함), 오류 [], bound.fail [] (bound.warn 은 고칠 후보 목록)
// 경계 (docs/DESIGN.md 7절): 시작 탭 부품 카드(COMP) = 무엇 · 왜. 수식 · 계산은 설계 탭으로
//  fail: MathJax 수식 · 계산식(숫자 ÷ = ≈ 숫자, 단위 × 숫자. 치수 표기 150 × 30 mm 는 제외) · 설명 문장 수 > 14(2026-11-30 최대값, 늘리지 않음) · 설계 항목 링크(go) 없음 · 없는 항목을 가리키는 링크
//  warn: 설명(desc)에 단위 붙은 숫자 (규정 수치는 'FS에서는'(fs) 칸에만)
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1920,height:1080}}); const errs=[];
 p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await p.goto('http://127.0.0.1:'+process.argv[2]+'/index.html'); await p.waitForTimeout(3500);
 const r=await p.evaluate(()=>{ const its=[...document.querySelectorAll('details.item')], ids=new Set(its.map(d=>d.id||d.dataset.id));
  const has=id=>ids.has(id)||ids.has('it-'+id)||(typeof ITEMS!=='undefined'&&[].concat(ITEMS).some(x=>x&&x.id===id));
  const B={cards:0,fail:[],warn:[]};
  if(typeof COMP==='undefined') B.fail.push('COMP 없음');
  else for(const arr of Object.values(COMP)) for(const c of arr){ B.cards++;
   const d=[].concat(c.desc||[]).join(' '), all=[d,c.fs||'',c.con||''].join(' ');
   if(/\\\(|\\\[|\$\$/.test(all)) B.fail.push(c.id+': 수식(MathJax)');
   const m=all.match(/[0-9.]\s*[÷=≈]\s*[0-9.]|[A-Za-zΩ%]\s*[×÷]\s*[0-9]/); if(m) B.fail.push(c.id+': 계산식 "'+all.slice(Math.max(0,m.index-12),m.index+16)+'"');
   const ns=d.split(/(?<=다\.)\s+/).filter(Boolean).length; if(ns>14) B.fail.push(c.id+': 설명 '+ns+'문장 (> 14)');
   if(!c.go||!c.go.length) B.fail.push(c.id+': 설계 항목 링크(go) 없음'); else [].concat(c.go).forEach(g=>{ if(!has(g)) B.fail.push(c.id+': 없는 항목 링크 '+g); });
   const u=d.match(/[0-9][0-9.,]*\s*(mm|cm|kg|kN|kW|Nm|bar|Hz|rpm|V|A|W|N|g|m|s|°|%)(?![a-zA-Z가-힣])/g); if(u) B.warn.push(c.id+': '+u.slice(0,4).join(' | ')); }
  return {items:its.length, steps:document.querySelectorAll('details.step').length, uniq:ids.size, bound:B}; });
 const {bound,...cnt}=r; console.log(cnt, errs); console.log('bound', JSON.stringify(bound,null,1)); await b.close(); })();
