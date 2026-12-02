/* ============================================================
   0.10 시안: 학습 경로 · 보기 전환 · 모드 · 목차 · 목표 경로 · 용어 미리보기
              확인 질문 · 계산기 · 앞뒤 연결 그림 · 단계 일정 · 우리 팀 값
   ============================================================ */
const PREF = (k,d)=>{ try{ const v=localStorage.getItem('run2x.'+k); return v===null?d:v; }catch(e){ return d; } };
const SETP = (k,v)=>{ try{ localStorage.setItem('run2x.'+k,v); }catch(e){} };
let VMODE = PREF('view','full');      // flow | full
let SEASON = PREF('season', String(new Date().getFullYear()));
const D2R = Math.PI/180;
const esc = s => String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- 목표 경로 ---------- */
const GOAL_OF = {};
GOALS.forEach((m,mi)=>m.subs.forEach((d,di)=>(d.go||[]).forEach(id=>{ (GOAL_OF[id]=GOAL_OF[id]||[]).push([mi,di]); })));
function goalPath(id){
  if(GOAL_OF[id]) return {via:null, g:GOAL_OF[id]};
  const seen=new Set([id]), q=[[id,[]]];
  while(q.length){ const [x,path]=q.shift();
    for(const ei of (OUT[x]||[])){ const y=EDGES[ei][1]; if(seen.has(y)) continue;
      if(SIDX[IT[y].s] < SIDX[IT[x].s]) continue;             // 되돌림 선은 따라가지 않음
      seen.add(y); const p2=[...path,y]; if(GOAL_OF[y]) return {via:p2, g:GOAL_OF[y]}; q.push([y,p2]); } }
  return null; }
function goalHTML(id){ const r=goalPath(id); if(!r) return '';
  const gl = r.g.slice(0,2).map(([mi,di])=>`<button class="gpath-g" data-goal="${mi}.${di}">${GOALS[mi].t} › ${GOALS[mi].subs[di].t}</button>`).join('');
  const via = r.via ? `<span class="gpath-via">이 항목 → ${r.via.map(v=>`<button class="lnk" data-goto="${v}">${IT[v].n}</button>`).join(' → ')} →</span>` : '';
  return `<div class="gpath"><span class="gpath-l">왜 하나</span>${via}${gl}</div>`; }
function tagGoals(){
  document.querySelectorAll('#goal-tree > .stack > details').forEach((m,mi)=>{ m.id='g-'+mi;
    m.querySelectorAll(':scope > .dbody > .stack > details.item').forEach((d,di)=>{ d.id='g-'+mi+'-'+di; }); }); }
function openGoal(mi,di){ if(typeof openGoalPage==='function'){ openGoalPage(mi,di); return; } pushHist(); showTab('start', true);
  const m=$('#g-'+mi), d=$('#g-'+mi+'-'+di); if(!m||!d) return; m.open=true; d.open=true;
  const tabh=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tabh'))||50;
  requestAnimationFrame(()=>smoothScrollTo(()=>d.getBoundingClientRect().top+window.scrollY-tabh-70, ()=>markHere(d))); }

/* ---------- 앞뒤 연결 그림 ---------- */

/* ---------- 계산기 (카드 공식과 동일) ---------- */
const f1 = (x,d) => (Math.round(x*Math.pow(10,d||1))/Math.pow(10,d||1)).toLocaleString('ko-KR');
const CALC = {
  scrub:{t:'스크럽 반경', ins:[['dl','d_l','아래 볼조인트 ~ 휠 중심면 가로 거리 (안쪽 +)','mm',40],['zl','z_l','아래 볼조인트 높이','mm',120],['sg','σ','KPI','°',9.5]],
    f:v=>{ const rs=v.dl-v.zl*Math.tan(v.sg*D2R), s0=Math.atan(v.dl/v.zl)/D2R;
      return [['r_s = d_l − z_l·tanσ', `${v.dl} − ${v.zl}·tan ${v.sg}° = <b>${f1(rs)} mm</b>`],
              ['스크럽 0으로 만들려면', `σ = arctan(d_l / z_l) = <b>${f1(s0)}°</b> 필요 (같은 d_l, z_l일 때)`]]; }},
  trail:{t:'기계적 트레일', ins:[['R','R','타이어 반경 (예: 10인치 림 Hoosier 16.0×7.5-10)','mm',206],['nu','ν','캐스터','°',4.9],['e','e','캐스터 오프셋 (휠 중심이 축보다 앞 +)','mm',0],['Fy','F_y','앞바퀴 한쪽 횡력','N',1213]],
    f:v=>{ const t=v.R*Math.tan(v.nu*D2R)-v.e;
      return [['t_mech = R·tanν − e', `${v.R}·tan ${v.nu}° − ${v.e} = <b>${f1(t)} mm</b>`],
              ['기계적 트레일에 의한 복원 모멘트', `M_z = F_y·t_mech = ${v.Fy}·${f1(t/1000,4)} = <b>${f1(v.Fy*t/1000)} N·m</b> (뉴매틱 트레일 제외)`]]; }},
  maxsteer:{t:'최대 조향각 · 최소 회전 반경', ins:[['s','s_max','랙 최대 이송 (한쪽)','mm',30],['la','l_arm','스티어링 암 길이','mm',75],['L','L','휠베이스','mm',1550]],
    f:v=>{ const r=v.s/v.la; if(r>=1) return [['δ_max','랙 이송이 스티어링 암보다 깁니다. 값을 확인하십시오.']];
      const d=Math.asin(r), R=v.L/Math.tan(d)/1000;
      return [['δ_max ≈ arcsin(s_max / l_arm)', `arcsin(${v.s}/${v.la}) = <b>${f1(d/D2R)}°</b>`],
              ['R_min ≈ L / tan δ_max', `${v.L/1000} / tan ${f1(d/D2R)}° = <b>${f1(R,2)} m</b>`]]; }},
  ack:{t:'애커먼 기하 항', ins:[['L','L','휠베이스','mm',1550],['t','t','앞 트레드','mm',1200],['R','R','회전 반경 (뒤축 중앙 기준)','m',3.57]],
    f:v=>{ const d=(v.L/1000)*(v.t/1000)/(v.R*v.R);
      return [['δ_in − δ_out ≈ L·t / R² (기하 항)', `${v.L/1000}·${v.t/1000} / ${v.R}² = ${f1(d,4)} rad = <b>${f1(d/D2R)}°</b>`],
              ['참고', '슬립 항(α_in − α_out)은 반대 부호로 이 값을 줄입니다. 카드의 질문을 함께 보십시오.']]; }},
  rollgrad:{t:'롤 구배 (스프링 + 안티롤바)', ins:[['m','m','차량 질량 (드라이버 포함)','kg',330],['hr','h_r','CG ~ 롤축 높이','m',0.24],['kf','k_f','앞 바퀴당 롤 강성 k_w + 2k_arb (17.3 + 2 × 10.2)','N/mm',37.7],['kr','k_r','뒤 바퀴당 롤 강성 k_w + 2k_arb (17.3 + 2 × 3.9)','N/mm',25.1],['tf','t_f','앞 트레드','m',1.2],['tr','t_r','뒤 트레드','m',1.2]],
    f:v=>{ const Kf=v.kf*1000*v.tf*v.tf/2, Kr=v.kr*1000*v.tr*v.tr/2, K=Kf+Kr, mgh=v.m*9.81*v.hr;
      if(K<=mgh) return [['φ/a_y','롤강성이 m·g·h_r보다 작아 계산할 수 없습니다.']];
      const g=v.m*v.hr/(K-mgh)*9.81/D2R;
      return [['K_φ,축 ≈ k·t²/2', `앞 ${f1(Kf,0)} · 뒤 ${f1(Kr,0)} N·m/rad (앞 비율 <b>${f1(Kf/K*100)}%</b>)`],
              ['φ/a_y = m·h_r / (K_φ − m·g·h_r)', `<b>${(Math.round(g*100)/100).toFixed(2)} °/g</b>`]]; }},
  aero:{t:'다운포스와 최대 횡가속도', ins:[['mu','μ','타이어 마찰계수','',1.5],['m','m','차량 질량','kg',330],['v','v','코너 속도','km/h',54],['cla','C_L·A','양력계수 × 면적','m²',3]],
    f:v=>{ const vs=v.v/3.6, L=0.5*1.2*vs*vs*v.cla, a0=v.mu*9.81, a=v.mu*(v.m*9.81+L)/v.m;
      return [['L = ½ρv²·C_L·A (ρ = 1.2)', `<b>${f1(L,0)} N</b> (${v.v} km/h)`],
              ['a_y,max = μ(mg + L)/m', `${f1(a/9.81,2)} g (다운포스 없으면 ${f1(a0/9.81,2)} g, <b>+${f1((a/a0-1)*100)}%</b>)`]]; }}
};
function calcHTML(key){ const c=CALC[key]; if(!c) return '';
  return `<details class="calc" data-calc="${key}"><summary><b>직접 계산해 보기</b><span class="muted"> · ${c.t} · 예시값은 가정값입니다. 우리 팀 값으로 바꿔 보십시오.</span></summary>
    <div class="calc-b"><div class="calc-in">${c.ins.map(([k,sym,lab,u,d])=>`<label><span class="cs">${sym}</span><span class="cl">${lab}</span><input type="number" step="any" data-ck="${k}" value="${d}" aria-label="${String(lab||sym).replace(/<[^>]+>/g,'').replace(/"/g,'')}${u?` (${String(u).replace(/<[^>]+>/g,'').replace(/"/g,'')})`:''}"><span class="cu">${u}</span></label>`).join('')}</div>
    <div class="calc-out" role="status" aria-live="polite" aria-atomic="true"></div><button class="btn small" data-creset>예시값으로</button></div></details>`; }
function runCalc(box){ const c=CALC[box.dataset.calc]; const v={};
  box.querySelectorAll('[data-ck]').forEach(i=>{ v[i.dataset.ck]=parseFloat(i.value); });
  if(Object.values(v).some(x=>!isFinite(x))){ box.querySelector('.calc-out').innerHTML='<p class="muted">숫자를 모두 입력하십시오.</p>'; return; }
  box.querySelector('.calc-out').innerHTML = c.f(v).map(([a,b])=>`<div class="co-r"><span class="co-a">${a}</span><span class="co-b">${b}</span></div>`).join('');
  const o=box.querySelector('.calc-out'); subify(o); if(box.dataset.ran){ o.classList.remove('co-flash'); void o.offsetWidth; o.classList.add('co-flash'); } box.dataset.ran='1'; }

/* ---------- 확인 질문 ---------- */
function openQ(id,k){ openItem(id);   /* 항목 화면 (item-page.js) 의 k 번째 질문 */
  const q=document.querySelector(`#ipage .ip-main [data-qi="${k}"]`); if(!q) return; if(q.tagName==='DETAILS') q.open=true;
  requestAnimationFrame(()=>smoothScrollTo(()=>q.getBoundingClientRect().top+window.scrollY-stickyOffset()-50, ()=>markHere(q))); }

/* ---------- 용어 미리보기 ---------- */
let TERMS=[], TRE=null;
function buildTerms(){
  const d=[...document.querySelectorAll('#ref-list > details')].find(x=>x.querySelector(':scope>summary .stitle')?.textContent.trim()==='용어집'); if(!d) return;
  { const tb=d.querySelector('tbody'); if(tb){ const hg=t=>/^[가-힣]/.test(t)?0:1; const rows=[...tb.rows]; rows.sort((x,y)=>{ const a1=x.cells[0].textContent.trim(), b1=y.cells[0].textContent.trim(); return (hg(a1)-hg(b1)) || a1.localeCompare(b1,'ko'); }); rows.forEach(r=>tb.appendChild(r)); const tw=tb.closest('.tbl'); if(tw) tw.classList.add('glos-scroll'); } }
  const skip=new Set(['우리 팀 값','팀 결정값','계산값','제약']);
  d.querySelectorAll('tbody tr').forEach(tr=>{ const name=tr.cells[0].textContent.trim(), def=tr.cells[1].innerHTML;
    name.split(/\s*·\s*/).forEach(part=>{ const m=part.match(/^(.*?)\s*\(([^)]+)\)\s*$/); const base=(m?m[1]:part).trim();
      if(base && !skip.has(base)) TERMS.push({k:base, name, def});
      if(m && /^[A-Z]{2,}$/.test(m[2])) TERMS.push({k:m[2], name, def}); }); });
  TERMS.sort((a,b)=>b.k.length-a.k.length);
  TRE = new RegExp(TERMS.map(t=>{ const e=t.k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); return /^[A-Za-z]+$/.test(t.k) ? `(?<![A-Za-z])${e}(?![A-Za-z])` : e; }).join('|'));
}
const NOANN='button,summary,.term,svg,mjx-container,.mi,a,.vchip,.chip,th,.eq,code,kbd,input,label,textarea,.gpath,.iom,.calc,.tval,.planf,h1,h2,h3,h4,.sec-label,.ih,.oh';
function annotate(root){ if(!TRE || !root || root.dataset.ann) return; root.dataset.ann='1';
  const used=new Set(); const tw=document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode:n=>(n.parentElement && !n.parentElement.closest(NOANN) && TRE.test(n.nodeValue))?1:3});
  const nodes=[]; while(tw.nextNode()) nodes.push(tw.currentNode);
  nodes.forEach(n=>{ let txt=n.nodeValue, frag=null, last=0; const re=new RegExp(TRE.source,'g'); let m;
    while((m=re.exec(txt))){ const t=TERMS.find(x=>x.k===m[0]); if(!t || used.has(t.name)) continue; used.add(t.name);
      frag=frag||document.createDocumentFragment(); frag.append(txt.slice(last,m.index));
      const s=document.createElement('span'); s.className='term'; s.dataset.t=TERMS.indexOf(t); s.tabIndex=0; s.setAttribute('role','button'); s.setAttribute('aria-haspopup','dialog'); s.textContent=m[0]; frag.append(s); last=m.index+m[0].length; }
    if(frag){ frag.append(txt.slice(last)); n.replaceWith(frag); } }); }
/* 팀 설계값 풀이: ① ② ③ 을 줄로 나누고, **굵게**·`키` 표기를 화면용으로 */
const dkDefHTML = d => String(d||'').replace(/\*\*\[그림\]\*\*\s*/g,'').split(/\s(?=[②③])/).map(x=>`<p class="tip-l">${x.replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>')}</p>`).join('');
/* 용어 풀이 (C10): 마우스를 올리면 잠깐, 누르거나 키보드로 고르면 고정(다시 누르거나 Esc로 닫음) */
function initTips(){
  const tip=document.createElement('div'); tip.id='tip'; tip.hidden=true; tip.setAttribute('role','tooltip'); document.body.append(tip);
  let pinned=null;
  /* 팀 설계값(data-dk)은 키 목록의 풀이를, 그 밖은 용어집을 보여 줌 */
  const show=(s, pin)=>{ const dk = s.dataset.dk && typeof DK!=='undefined' ? DK[s.dataset.dk] : null;
    const t = dk ? {name: dk.n + (dk.u ? ` <span class="tip-u">[${dk.u}]</span>` : ''), def: dkDefHTML(dk.def), src: `팀 설계값 · ${dk.p} 담당`} : TERMS[+s.dataset.t]; if(!t) return;
    tip.innerHTML=`<b>${t.name}</b><div>${t.def}</div><small>${t.src||'참고 › 용어집'}${pin?' · 닫기: 다시 누르거나 Esc':''}</small>`; subify(tip); tip.hidden=false; tip.classList.toggle('pin', !!pin);
    const r=s.getBoundingClientRect(), w=Math.min(380, window.innerWidth-24); tip.style.width=w+'px';
    let x=Math.min(Math.max(12, r.left), window.innerWidth-w-12), y=r.bottom+8; tip.style.left=x+'px'; tip.style.top=y+'px';
    const h=tip.offsetHeight; if(y+h>window.innerHeight-8){ tip.style.top=(r.top-h-8)+'px'; } s.setAttribute('aria-describedby','tip'); };
  const hide=()=>{ tip.hidden=true; tip.classList.remove('pin'); if(pinned){ pinned.removeAttribute('aria-describedby'); pinned.classList.remove('on'); } pinned=null; };
  document.addEventListener('mouseover',e=>{ if(pinned) return; const s=e.target.closest('.term'); if(s) show(s,false); });
  document.addEventListener('mouseout',e=>{ if(!pinned && e.target.closest('.term')) tip.hidden=true; });
  document.addEventListener('click',e=>{ const s=e.target.closest('.term'); if(s){ e.preventDefault(); e.stopPropagation(); if(pinned===s){ hide(); return; } hide(); pinned=s; s.classList.add('on'); show(s,true); return; }
    if(pinned && !e.target.closest('#tip')) hide(); }, true);
  document.addEventListener('keydown',e=>{ const s=e.target.closest && e.target.closest('.term');
    if(s && (e.key==='Enter'||e.key===' ')){ e.preventDefault(); if(pinned===s){ hide(); return; } hide(); pinned=s; s.classList.add('on'); show(s,true); return; }
    if(e.key==='Escape' && pinned){ const p=pinned; hide(); p.focus(); } });
  document.addEventListener('focusin',e=>{ const s=e.target.closest && e.target.closest('.term'); if(s && !pinned) show(s,false); });
  document.addEventListener('focusout',e=>{ if(!pinned && e.target.closest && e.target.closest('.term')) tip.hidden=true; });
  addEventListener('scroll',()=>{ if(pinned) hide(); },{passive:true});
  document.addEventListener('toggle',e=>{ const d=e.target; if(d.tagName==='DETAILS' && d.open && (d.classList.contains('item')||d.classList.contains('q'))){ annotate(d.querySelector(':scope > .dbody, :scope > .qb')); } }, true);
}

/* ---------- 우리 팀 값 (공유 저장소, 없으면 이 브라우저) ---------- */
let VAL={};
try{ VAL=JSON.parse(localStorage.getItem('run2x.val.v1')||'{}')||{}; }catch(e){}
const stepDone = sid => { const its=ITEMS.filter(i=>i.s===sid && STATUS[i.id]!=='skip'); return its.length>0 && its.every(i=>STATUS[i.id]==='done'); };
const stepSkip = sid => { const its=ITEMS.filter(i=>i.s===sid); return its.length>0 && its.every(i=>STATUS[i.id]==='skip'); };
function onSharedReady(db){
  db.collection('val').onSnapshot(q=>{ const r={}; q.docs.forEach(d=>{ r[d.id]=d.data(); }); VAL=r; refreshVals(); }, ()=>{});
}
const valFilled = d => !!d && Object.values(d).some(o=>o && ((o.v||'').trim() || (o.why||'').trim()));
async function saveVal(id, vals, msgEl){
  const cur = VAL[id] || {s:{}}; const s={...(cur.s||{})}; const had=valFilled(s[SEASON]);
  if(!valFilled(vals)){ if(!had){ msgEl.textContent='입력한 값이 없습니다.'; return; } delete s[SEASON]; } else s[SEASON]=vals;
  const doc={s, by:SH.me||null, at:new Date().toISOString()};
  if(!SH.on){ VAL[id]=doc; try{ localStorage.setItem('run2x.val.v1', JSON.stringify(VAL)); }catch(e){} refreshVals(); msgEl.textContent= had && !valFilled(vals) ? `${SEASON} 시즌 값을 지웠습니다 (이 브라우저)` : '저장했습니다 (이 브라우저)'; return; }
  if(!canEditItem(id)){ msgEl.textContent= pastLock() ? '지난 시즌 기록은 회장만 고칠 수 있습니다.' : '우리 팀 값은 회장이나 담당 팀장·파트장만 저장할 수 있습니다.'; return; }
  doc.part = IT[id].p;
  try{ await SH.db.doc('val/'+id).set(doc); msgEl.textContent= had && !valFilled(vals) ? `${SEASON} 시즌 값을 지웠습니다` : '저장했습니다'; }catch(e){ msgEl.textContent='저장하지 못했습니다.'; }
}
/* 우리 팀 값: 입력칸 읽기 */
function tvRead(box){ const vals={}; box.querySelectorAll('[data-tl]').forEach(i=>{ const l=i.dataset.tl; vals[l]=vals[l]||{}; vals[l][i.dataset.tk]=i.value.trim(); }); return vals; }
function tvHTML(id){ const a=ACT[id], dk = typeof DK_BY_ITEM!=='undefined' && DK_BY_ITEM[id]; if(!dk && (!a || !a[2].length)) return ''; return `<div class="tval" data-tv="${id}"></div>`; }
/* 보기 → [편집] → 입력하면 바로 '저장 전'(아래 막대에 쌓임) → [닫기] → 아래 막대 [모두 저장] · [되돌리기] (2026-11-25: [적용]/[취소] 없앰, 진행 상태와 같은 방식) */
function renderTV(el){ const id=el.dataset.tv, labs=(ACT[id]&&ACT[id][2])||[], rec=VAL[id]; const can=canEditItem(id) && labs.length>0; const man=can && el.dataset.edit==='1';
  if(!labs.length){ el.innerHTML = typeof dvLinkedHTML==='function' ? dvLinkedHTML(id, el.dataset.view||SEASON) : ''; return; }   /* 글로 적는 값이 없는 항목: 팀 설계값만 */
  const staged = (typeof TVSTAGE!=='undefined' && TVSTAGE[id]) || null; const view = man ? SEASON : (el.dataset.view||SEASON);
  const data = (view===SEASON && staged) ? staged : (rec&&rec.s&&valFilled(rec.s[view]) ? rec.s[view] : null);
  const btn = man ? `<button type="button" class="btn small" data-tvok>닫기</button>` : (can && view===SEASON ? `<button type="button" class="btn small tv-edit" data-tvedit>편집</button>` : '');
  let h=`<div class="tv-h"><span class="sec-label">우리 팀 값</span>${man?`<span class="tv-s">${SEASON} 시즌 입력 중</span>`:`<span class="tv-yr"><button type="button" class="tv-yb" title="눌러서 연도 입력">${esc(view)} 시즌</button><input type="number" class="tv-yi" min="2000" max="2100" hidden aria-label="볼 시즌 연도"></span>${view!==SEASON?`<span class="muted tv-o">이번 시즌 ${SEASON}</span>`:''}`}${staged&&view===SEASON?'<span class="pend-tag">저장 전</span>':''}<span class="tv-sp"></span>${btn}</div>`;
  if(man){ const d=staged||(rec&&rec.s&&rec.s[SEASON])||{};
    h+=`<div class="tv-edit">${labs.map(l=>`<label><span class="vchip dec">${l}</span><input type="text" data-tl="${esc(l)}" data-tk="v" placeholder="값 (단위 포함)" aria-label="${esc(l)} 값" value="${esc((d[l]||{}).v||'')}"><input type="text" data-tl="${esc(l)}" data-tk="why" placeholder="비고" aria-label="${esc(l)} 비고" value="${esc((d[l]||{}).why||'')}"></label>`).join('')}
      <div class="tv-foot"><span class="pmsg muted">입력하면 아래 막대에 쌓입니다 → [모두 저장]으로 팀에 반영</span></div></div>`;
  } else if(data && valFilled(data)){ h+=`<table class="kvt tv-t">${labs.map(l=>{ const r=data[l]||{}; return `<tr><th>${l}</th><td>${r.v?`<b>${esc(r.v)}</b>`:'<span class="muted">—</span>'}${r.why?`<span class="tv-why">${esc(r.why)}</span>`:''}</td></tr>`; }).join('')}</table>`;
  } else h+=`<p class="muted tv-empty">${SH.on ? '아직 기록된 팀 값이 없습니다.' + (can ? ' [편집]을 눌러 입력하십시오.' : ' 회장이나 담당 팀장·파트장이 입력하면 여기에 표시됩니다.') : '아직 기록된 팀 값이 없습니다.'}</p>`;
  if(typeof dvLinkedHTML==='function') h = dvLinkedHTML(id, view) + h;   /* 숫자로 정하는 팀 설계값은 위에, 글로 적는 우리 팀 값(이전 기록 포함)은 아래 */
  el.innerHTML=h; el.classList.toggle('tv-dirty', !!staged); }
document.addEventListener('click',e=>{ const ed=e.target.closest('[data-tvedit]'); if(ed){ const box=ed.closest('.tval'); box.dataset.was = TVSTAGE[box.dataset.tv] ? JSON.stringify(TVSTAGE[box.dataset.tv]) : ''; box.dataset.edit='1'; renderTV(box); const i=box.querySelector('input[data-tl]'); if(i) i.focus(); return; }
  const ok=e.target.closest('[data-tvok]'); if(ok){ const box=ok.closest('.tval'); delete box.dataset.edit; renderTV(box); return; }
  const no=e.target.closest('[data-tvno]'); if(no){ const box=no.closest('.tval'), id=box.dataset.tv; if(box.dataset.was) TVSTAGE[id]=JSON.parse(box.dataset.was); else delete TVSTAGE[id]; delete box.dataset.edit; renderTV(box); try{ DRAFT.paint(); }catch(_){} } });
document.addEventListener('click',e=>{ const yb=e.target.closest('.tv-yb'); if(!yb) return; const w=yb.parentElement, i=w.querySelector('.tv-yi'); yb.hidden=true; i.hidden=false; i.value=yb.textContent.replace(/\D/g,''); i.focus(); i.select(); });
{ const fin=(i,ok)=>{ if(i.hidden || !i.isConnected) return; const el=i.closest('.tval'); if(!el) return; const v=i.value.trim(); i.hidden=true; i.previousElementSibling.hidden=false; if(ok && /^\d{4}$/.test(v)){ if(v===SEASON) delete el.dataset.view; else el.dataset.view=v; } renderTV(el); };
  document.addEventListener('keydown',e=>{ const i=e.target.closest&&e.target.closest('.tv-yi'); if(!i) return; if(e.key==='Enter'){ e.preventDefault(); fin(i,true); } else if(e.key==='Escape'){ fin(i,false); } });
  document.addEventListener('focusout',e=>{ const i=e.target.closest&&e.target.closest('.tv-yi'); if(i) setTimeout(()=>fin(i,true),0); }); }
document.addEventListener('toggle',e=>{ const d=e.target; if(d.tagName==='DETAILS' && d.classList.contains('item') && !d.open){ d.querySelectorAll('.tval[data-view]').forEach(el=>{ delete el.dataset.view; renderTV(el); }); } }, true);
function refreshValsExcept(keep){ document.querySelectorAll('.tval').forEach(el=>{ if(el.contains(keep)){ const id=el.dataset.tv; return; } renderTV(el); }); }
function refreshVals(){ document.querySelectorAll('.tval').forEach(el=>{ if(el.dataset.edit==='1') return; renderTV(el); }); }

/* ---------- 보기 · 모드 · 학습 경로 · 목차 ---------- */
function setVM(v){ if(VMODE===v) return; VMODE=v; SETP('view',v); applyModes(); }
function applyModes(){
  document.body.classList.toggle('vm-flow', VMODE==='flow');
  document.querySelectorAll('[data-vm]').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.vm===VMODE)));
  document.querySelectorAll('.stbox[data-id]').forEach(el=>{ if(el.dataset.edit!=='1') renderSB(el); });
  $('#step-list').hidden = VMODE==='flow'; $('#flow-list').hidden = VMODE!=='flow';
  document.querySelectorAll('.vtabs [data-vm]').forEach(b=>b.setAttribute('aria-selected', String(b.dataset.vm===VMODE)));
  refreshVals(); updateToc(); }
function renderOnboard(){ const el=$('#onboard'); if(!el) return;
  if(PREF('onboard','1')==='0'){ el.innerHTML=`<button class="lnk" id="ob-show" style="font-size:var(--fs-s)">처음 왔다면: 읽는 순서 보기</button>`; return; }
  el.innerHTML=`<div class="onb"><div class="onb-h"><b>처음 왔다면 이 순서로 읽으십시오</b><button class="lnk" id="ob-hide" style="font-size:var(--fs-s)">접기</button></div><ol class="onb-steps">
    <li><span class="onb-n">1</span><div><b>왜 만드나</b><p>시작 탭에서 '더 빠른 차'가 어떤 다섯 가지 목표로 나뉘고, 각 목표를 어떤 설계 항목이 맡는지 봅니다.</p><button class="btn" data-ob="goals">목표 열기</button></div></li>
    <li><span class="onb-n">2</span><div><b>전체 흐름 한 바퀴</b><p>설계 탭에서 단계를 펼쳐 단계 ${STEPS.length}개, 항목 ${ITEMS.length}개를 핵심 한 줄씩 읽습니다. 점선 밑줄 용어에 마우스를 올리면 뜻이 나옵니다.</p><button class="btn" data-ob="flow">설계 탭 열기</button></div></li>
    <li><span class="onb-n">3</span><div><b>항목별로 깊게</b><p>P0의 첫 항목부터 눌러 결론 → 설명 → 유도 순으로 읽고, 아래 [다음 항목]으로 넘어갑니다.</p><button class="btn" data-ob="full">P0부터 시작</button></div></li></ol></div>`; }
function renderToc(){ const t=$('#toc');
  t.innerHTML=`<div class="toc-h"><span>목차</span><button class="toc-fold" title="목차 접기/펼치기" aria-label="목차 접기/펼치기"></button></div><div class="toc-in">`+
  PHASES.map(ph=>`<div class="toc-p"><div class="toc-ph">${ph.k} ${ph.n.replace(/\s*\(P\d\)\s*/,' ').replace(/→.*/,'').trim()}</div>${ph.s.map(sid=>{ const s=STEPS[SIDX[sid]];
    return `<button class="toc-s${s.fz?' fz':''}" data-toc="${sid}"><span class="tc">${s.fz?'★':''}${sid}</span><span class="tt">${s.t.replace('★ ','')}</span><span class="tm"></span></button>`; }).join('')}</div>`).join('')+`</div><div class="toc-rs" title="끌어서 너비 조절"></div>`;
  t.classList.remove('coll'); setTocW(+PREF('tocw','210')); }   /* 2026-11-25: 처음에는 늘 펼침 (접힘 저장값은 쓰지 않음) */
function setTocW(w){ w=Math.max(150,Math.min(360,w||210)); document.documentElement.style.setProperty('--tocw', w+'px'); return w; }
function tocFx(){ const t=$('#toc'); document.documentElement.style.setProperty('--tocx', (t.classList.contains('coll')?34:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tocw'))||178)+'px'); }
function updateToc(){
  document.querySelectorAll('#toc .toc-s').forEach(b=>{ const done=stepDone(b.dataset.toc), sk=stepSkip(b.dataset.toc); const m=b.querySelector('.tm'); m.className='tm'+(done?' done':''); m.textContent=done?'✓':''; b.classList.toggle('st-allskip',sk); b.title=sk?'이번 시즌 제외':''; }); }
let TOCRAF=0;
function spyToc(){ if(TOCRAF) return; TOCRAF=requestAnimationFrame(()=>{ TOCRAF=0; if(TAB!=='steps') return; if(typeof IPAGE!=='undefined' && IPAGE) return;   /* 항목 화면에서는 ipToc 가 정함 */
  /* 2026-11-26: 스크롤 위치로 판정하지 않음. 강조 = 펼친 단계 (단계는 하나만 열림). 흐름 보기에서는 목차로 마지막에 간 단계 */
  let cur=null; if(VMODE==='flow') cur=TOCSEL; else if(TOCGO) cur=TOCGO; else { const o=document.querySelector('#step-list details.step[open]:not(.acc-js)'); cur=o?o.dataset.step:null; }
  document.querySelectorAll('#toc .toc-s').forEach(b=>b.classList.toggle('cur', b.dataset.toc===cur));
  if(cur!==TOCPREV){ TOCPREV=cur; if(!TOCHOV) tocKeep(document.querySelector('#toc .toc-s.cur')); } tocMark(); }); }
let TOCPREV=null, TOCSEL=null;
/* 목차 따라가기 (2026-11-26): 스크롤 칸은 .toc-in (#toc 는 overflow:hidden 이라 예전 t.scrollTop 은 안 움직였음).
   강조가 목차 칸 위 · 아래 1/4 밖으로 나가면 가운데로 부드럽게 옮김. 마우스가 목차 위에 있는 동안은 옮기지 않음 */
let TOCHOV=false, TOCANI=0;
function tocKeep(el){ const inn=document.querySelector('#toc .toc-in'); if(!el || !inn || !el.offsetParent) return; const r=el.getBoundingClientRect(), tr=inn.getBoundingClientRect(), q=tr.height/4;
  if(r.top>=tr.top+q && r.bottom<=tr.bottom-q) return;
  const to=Math.max(0, Math.min(inn.scrollHeight-inn.clientHeight, inn.scrollTop + r.top-tr.top-(tr.height-r.height)/2)), from=inn.scrollTop, t0=performance.now(), d=280; if(Math.abs(to-from)<1) return;
  cancelAnimationFrame(TOCANI); const f=now=>{ const k=Math.min(1,(now-t0)/d), e=1-Math.pow(1-k,3); inn.scrollTop=from+(to-from)*e; tocMark(); if(k<1) TOCANI=requestAnimationFrame(f); }; TOCANI=requestAnimationFrame(f); }
/* 목차 위 휠은 페이지로 넘기지 않음: 목차가 짧거나 끝에 닿아도 (끝은 CSS overscroll-behavior 로도 막음) */
document.addEventListener('pointerover', e=>{ TOCHOV=!!(e.target.closest && e.target.closest('#toc')); }, {passive:true});
document.addEventListener('wheel', e=>{ const t=e.target.closest && e.target.closest('#toc'); if(!t || t.classList.contains('coll')) return; const inn=t.querySelector('.toc-in');
  if(!inn || !inn.contains(e.target) || inn.scrollHeight<=inn.clientHeight+1 || (e.deltaY<0 && inn.scrollTop<=0) || (e.deltaY>0 && inn.scrollTop>=inn.scrollHeight-inn.clientHeight-1)) e.preventDefault(); }, {passive:false});
/* 목차 강조 띠 (2026-11-26): 단계 · 항목 강조를 띠 하나로 그려, 바뀔 때 미끄러져 이동 (항목 화면에서는 항목, 목록에서는 단계) */
function tocMark(){ const t=$('#toc'), inn=t && t.querySelector('.toc-in'); if(!inn) return; let m=inn.querySelector(':scope>.toc-mk');
  if(!m){ m=document.createElement('i'); m.className='toc-mk'; m.setAttribute('aria-hidden','true'); inn.prepend(m); }
  const tg=TAB==='steps' ? (inn.querySelector('.toc-its .toc-it.on') || inn.querySelector('.toc-s.cur')) : null;
  if(!tg || !tg.offsetParent){ m.classList.remove('on'); return; }
  const a=tg.getBoundingClientRect(), b=inn.getBoundingClientRect(), first=!m.classList.contains('on');
  if(first) m.style.transition='none';
  m.style.transform=`translate(${a.left-b.left+inn.scrollLeft}px,${a.top-b.top+inn.scrollTop}px)`; m.style.width=a.width+'px'; m.style.height=a.height+'px'; m.classList.add('on');
  if(first){ void m.offsetWidth; m.style.transition=''; } }
function tocMarkFor(ms){ const end=performance.now()+(ms||450); const f=()=>{ tocMark(); if(performance.now()<end) requestAnimationFrame(f); }; requestAnimationFrame(f); }
addEventListener('resize', ()=>tocMark());
function gotoStep(sid){
  /* 목차 이동: 펼치지 않고(이미 펼친 카드는 그대로) 카드 제목줄을 화면 가운데로 */
  const cs=getComputedStyle(document.documentElement), tabh=parseFloat(cs.getPropertyValue('--tabh'))||50;
  const midOff=(el,hd)=>Math.max(tabh+8, (window.innerHeight + tabh - (hd?hd.offsetHeight:0))/2);
  if(VMODE==='flow'){ if(TAB!=='steps') showTab('steps', true); const fs=document.querySelector(`#flow-list .flow-step[data-fs="${sid}"]`); if(!fs) return; const hd=fs.firstElementChild;
    TOCSEL=sid; spyToc(); requestAnimationFrame(()=>smoothScrollTo(()=>fs.getBoundingClientRect().top+window.scrollY-midOff(fs,hd), ()=>markHere(fs))); return; }
  pushHist(); setVM('full'); showTab('steps', true); const st=$('#st-'+sid); if(!st) return; const hd=st.querySelector(':scope>summary');
  /* 2026-11-26: 목차로 가면 그 단계를 펼치고 제목을 상단바 아래(+12 px)로. 목차 강조는 누르는 순간 옮김(TOCGO).
     스크롤 값이 아니라 '제목의 화면 위치'를 매 프레임 목표 곡선에 맞춰 움직임 → 이동 60 % 지점에서 펼치기 시작해 도착과 펼침이 겹치고,
     위쪽 단계가 접히거나 페이지 끝에 막혀도 제목은 같은 곡선을 따라감. 휠 · 터치 · 키를 쓰면 멈추고 바로 펼침 */
  if(GOFIN) GOFIN();   /* 이동 중에 다른 단계를 누르면 앞 이동을 마무리(펼침 높이 고정 해제) — 안 하면 앞 단계가 빈 높이로 남음 */
  TOCGO=sid; spyToc(); cancelAnimationFrame(GORAF); if(SCR){ cancelAnimationFrame(SCR); SCR=null; }
  /* 펼칠 높이 H 를 미리 잼(같은 작업 안에서 열었다 닫음 → 화면에 안 그려지고 toggle 도 '닫힘'으로 합쳐짐). 펼침 시간 = motionMs(H) */
  let H=0; if(!st.open){ st.classList.add('acc-now'); st.open=true; H=st.getBoundingClientRect().height-hd.getBoundingClientRect().height; st.open=false; void st.offsetHeight; requestAnimationFrame(()=>requestAnimationFrame(()=>{ if(!st.classList.contains('acc-js')) st.classList.remove('acc-now'); })); }   /* acc-now 를 바로 떼면 닫힘이 전환으로 그려짐(473→45 깜빡임) */
  const openMs=H?motionMs(H):0, goal=tabh+12, y0=hd.getBoundingClientRect().top, dur=Math.max(openMs+120, Math.min(1300, motionMs(Math.abs(y0-goal)))), tOpen=dur-openMs, t0=performance.now();
  /* 펼침은 도착 openMs 전에 시작 → 다 펼쳐지는 순간 = 도착하는 순간. 높이는 JS 로 늘리고 같은 프레임에 제목 위치를 맞춤 */
  const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2; let stop=false, opened=!H, marked=false; markHere(st);   /* 카드 강조는 누르는 순간 (2026-11-26) */
  const quit=()=>{ stop=true; }; ['wheel','touchstart','keydown'].forEach(k=>addEventListener(k, quit, {passive:true, once:true}));
  const grow=k=>{ if(!H) return; if(!opened){ opened=true; st.classList.add('acc-js'); st.style.setProperty('--accH','0px'); ACCGO=true; st.open=true; setTimeout(()=>{ ACCGO=false; }, 0); }
    st.style.setProperty('--accH', (H*ease(Math.max(0,Math.min(1,k))))+'px'); };
  const done=()=>{ if(H){ st.classList.add('acc-now'); st.classList.remove('acc-js'); st.style.removeProperty('--accH'); requestAnimationFrame(()=>requestAnimationFrame(()=>st.classList.remove('acc-now'))); } };
  GOFIN=()=>{ GOFIN=null; cancelAnimationFrame(GORAF); ['wheel','touchstart','keydown'].forEach(k=>removeEventListener(k, quit)); if(opened) done(); };
  const end=()=>{ GOFIN=null; ['wheel','touchstart','keydown'].forEach(k=>removeEventListener(k, quit)); if(H && !opened) grow(1); grow(1); done(); TOCGO=null; spyToc(); window.__progEnd=performance.now(); };
  const tail=Math.max(0, 300-openMs)+60;   /* 다른 단계 접힘(CSS 0.3 s)이 늦게 끝나면 그동안 제목을 붙잡아 둠 */
  const f=now=>{ if(stop) return end(); const e=now-t0, t=Math.min(1,e/dur), want=y0+(goal-y0)*ease(t);
    if(e>=tOpen) grow((e-tOpen)/openMs);
    const dy=hd.getBoundingClientRect().top-want; if(Math.abs(dy)>0.5) window.scrollTo({top:Math.max(0, window.scrollY+dy), behavior:'instant'});
    if(t>=1 && !marked){ marked=true; done(); TOCGO=null; spyToc(); }
    if(e<dur+tail) GORAF=requestAnimationFrame(f); else end(); };
  GORAF=requestAnimationFrame(f); }
let TOCGO=null, GORAF=0, GOFIN=null;

/* ---------- 이벤트 ---------- */
document.addEventListener('click',e=>{
  const vm=e.target.closest('[data-vm]'); if(vm){ setVM(vm.dataset.vm); return; }
  const ob=e.target.closest('[data-ob]'); if(ob){ const k=ob.dataset.ob;
    if(k==='goals'){ pushHist(); showTab('start'); if(typeof renderStart==='function') renderStart(''); requestAnimationFrame(()=>{ const g=document.querySelector('#v-start .st-goals'); if(g) window.scrollTo({top:g.getBoundingClientRect().top+scrollY-80, behavior:'instant'}); }); } else if(k==='flow'){ pushHist(); setVM('full'); showTab('steps'); } else { setVM('full'); openStep('P0'); } return; }
  if(e.target.closest('#ob-hide')){ SETP('onboard','0'); renderOnboard(); return; }
  if(e.target.closest('#ob-show')){ SETP('onboard','1'); renderOnboard(); return; }
  const tc=e.target.closest('[data-toc]'); if(tc){ gotoStep(tc.dataset.toc); return; }
  const gg=e.target.closest('[data-goal]'); if(gg){ const [mi,di]=gg.dataset.goal.split('.').map(Number); openGoal(mi,di); return; }
  const qg=e.target.closest('[data-qgo]'); if(qg){ const [id,k]=qg.dataset.qgo.split('|'); openQ(id,+k); return; }
  const cr=e.target.closest('[data-creset]'); if(cr){ const box=cr.closest('details.calc'); const c=CALC[box.dataset.calc]; c.ins.forEach(([k,,,,d])=>{ box.querySelector(`[data-ck="${k}"]`).value=d; }); runCalc(box); return; }
});
document.addEventListener('input',e=>{ const c=e.target.closest('details.calc'); if(c && e.target.matches('[data-ck]')) runCalc(c);
  if(e.target.classList.contains('season-in')){ const v=e.target.value.trim(); if(/^\d{4}$/.test(v)){ SEASON=v; SETP('season',v); document.querySelectorAll('.season-in').forEach(x=>{ if(x!==e.target) x.value=v; }); refreshValsExcept(e.target); } } });
window.addEventListener('scroll', spyToc, {passive:true});
document.addEventListener('toggle', e=>{ if(e.target.matches && e.target.matches('#step-list details.step')) spyToc(); }, true);
function afterStatus(){ updateToc(); }
/* 설계 탭: 단계는 하나만 열림 (2026-11-26). 새 단계를 열면 다른 단계는 접히는 애니메이션으로 닫힘.
   사용자가 연 경우: 위쪽 단계가 접히는 동안 매 프레임 스크롤을 맞춰 방금 연 단계 제목을 제자리에 둠 (휠 · 터치 · 키를 쓰면 보정 멈춤).
   목차로 간 경우(ACCGO): 보정하지 않음 — gotoStep 의 스크롤이 목표를 매 프레임 다시 잼 */
let ACCGO=false, ACCRAF=0;
document.addEventListener('toggle', e=>{ const d=e.target; if(!(d && d.matches && d.matches('#step-list details.step')) || !d.open) return;
  const others=[...document.querySelectorAll('#step-list details.step[open]')].filter(x=>x!==d); if(!others.length) return;
  if(ACCGO){ others.forEach(x=>{ x.open=false; }); return; }
  /* 위쪽 단계: CSS 전환은 스크롤 보정이 한 프레임 늦어 제목이 흔들려서(측정 599→450→599), 높이를 JS 로 줄이며 같은 프레임에 보정 */
  const up=others.filter(x=>x.compareDocumentPosition(d) & Node.DOCUMENT_POSITION_FOLLOWING);
  others.filter(x=>!up.includes(x)).forEach(x=>{ x.open=false; });
  if(!up.length) return;
  const sm=d.querySelector(':scope>summary'), y0=sm.getBoundingClientRect().top;
  const hs=up.map(x=>{ const h=x.getBoundingClientRect().height-x.querySelector(':scope>summary').getBoundingClientRect().height; x.style.setProperty('--accH', h+'px'); x.classList.add('acc-js'); return h; });
  const dur=motionMs(Math.max(...hs)), t0=performance.now(), ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2; let stop=false;
  const quit=()=>{ stop=true; }; ['wheel','touchstart','keydown'].forEach(k=>addEventListener(k, quit, {passive:true}));
  const fin=()=>{ ['wheel','touchstart','keydown'].forEach(k=>removeEventListener(k, quit)); up.forEach(x=>{ x.classList.add('acc-now'); x.open=false; x.classList.remove('acc-js'); x.style.removeProperty('--accH'); });
    if(!stop){ const dy=sm.getBoundingClientRect().top-y0; if(Math.abs(dy)>0.5) window.scrollTo({top:window.scrollY+dy, behavior:'instant'}); }
    requestAnimationFrame(()=>requestAnimationFrame(()=>up.forEach(x=>x.classList.remove('acc-now')))); spyToc(); };
  cancelAnimationFrame(ACCRAF); const f=now=>{ const t=Math.min(1,(now-t0)/dur); up.forEach((x,k)=>x.style.setProperty('--accH', (hs[k]*(1-ease(t)))+'px'));
    if(!stop){ const dy=sm.getBoundingClientRect().top-y0; if(Math.abs(dy)>0.5) window.scrollTo({top:window.scrollY+dy, behavior:'instant'}); }
    if(t<1) ACCRAF=requestAnimationFrame(f); else fin(); };
  ACCRAF=requestAnimationFrame(f); }, true);
