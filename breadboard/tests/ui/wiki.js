// 부품 백과: 부품 고르기 목록의 모든 부품 문서 · 검색 · 쓰이는 예제 불러오기 · 보드에 놓기 · 폰 화면
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);});
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
await p.click('#wikiOpen');await p.waitForTimeout(300);
const all=await p.evaluate(()=>{const W=wikiBuild(),bad=[];let n=0;for(const g of W.groups)for(const it of g.items){n++;try{const h=wikiDoc(it.t[0]);if(h.length<150||!h.includes('data-wput'))bad.push(it.t[0]);}catch(e){bad.push(it.t[0]+': '+e.message);}}
  return{n,bad,open:!$('wikiDlg').hidden,list:$('wikiList').querySelectorAll('[data-wt]').length,doc:!!$('wikiDoc').querySelector('h2')};});
T('창이 열리고 첫 부품 문서가 보임',all.open&&all.doc&&all.list===all.n,JSON.stringify({n:all.n,list:all.list}));
T('모든 부품(400개 이상) 문서가 오류 없이 만들어짐',all.n>400&&!all.bad.length,all.n+' '+JSON.stringify(all.bad.slice(0,10)));
// 분류별: 위쪽 분류 단추(전체 + 큰 분류), 누르면 그 분류만 · 하위 분류는 접혀 있다가 펼침
let c=await p.evaluate(()=>({cats:[...$('wikiCats').querySelectorAll('[data-wc]')].map(b=>b.dataset.wc+':'+b.querySelector('em').textContent),pressed:$('wikiCats').querySelector('[aria-pressed="true"]').dataset.wc}));
T('분류 단추: 전체 + 큰 분류 9개, 처음은 전체',c.cats.length>=10&&c.pressed==='all'&&c.cats[0]==='all:'+all.n,JSON.stringify(c));
await p.click('[data-wc="ic"]');await p.waitForTimeout(150);
c=await p.evaluate(()=>({n:$('wikiN').textContent,ds:$('wikiList').querySelectorAll('details').length,open:$('wikiList').querySelectorAll('details[open]').length,ics:[...$('wikiList').querySelectorAll('[data-wt]')].every(b=>b.dataset.wt.startsWith('ic:')),subs:[...$('wikiList').querySelectorAll('summary span')].slice(0,4).map(x=>x.textContent)}));
T('IC 분류: IC만, 하위 분류(게이트·카운터 …)별로 접혀 있음',c.ics&&c.ds>3&&c.open<=1,JSON.stringify(c));
await p.click('details[data-wg="IC › 카운터"] summary');await p.waitForTimeout(100);
c=await p.evaluate(()=>{const d=$('wikiList').querySelector('details[data-wg="IC › 카운터"]');return{open:d.open,vis:[...d.querySelectorAll('[data-wt]')].filter(b=>b.offsetHeight>0).length};});
T('하위 분류 눌러 펼치기(카운터)',c.open&&c.vis>5,JSON.stringify(c));
await p.click('[data-wc="sio"]');await p.waitForTimeout(150);
T('분류를 바꾸면 오른쪽 문서도 그 분류의 첫 부품',await p.evaluate(()=>$('wikiDoc').dataset.t.startsWith('px:')&&$('wikiList').querySelector('[data-wt]').dataset.wt===$('wikiDoc').dataset.t));
c=await p.evaluate(()=>[...$('wikiList').querySelectorAll('[data-wt]')].every(b=>b.dataset.wt.startsWith('px:'))&&$('wikiCats').querySelector('[aria-pressed="true"]').dataset.wc==='sio');T('센서·출력 장치 분류',c);
await p.evaluate(()=>closeWiki());await p.evaluate(()=>openWiki('ic:74LS90'));await p.waitForTimeout(150);
c=await p.evaluate(()=>({cat:$('wikiCats').querySelector('[aria-pressed="true"]').dataset.wc,cur:$('wikiList').querySelector('[aria-current="true"]').closest('details').open}));
T('부품을 바로 열면 그 부품의 분류로 바뀌고 하위 분류가 펼쳐짐',c.cat==='ic'&&c.cur,JSON.stringify(c));
await p.click('[data-wc="all"]');await p.waitForTimeout(100);
await p.fill('#wikiQ','74LS193');await p.waitForTimeout(150);
let r=await p.evaluate(()=>[...$('wikiList').querySelectorAll('[data-wt]')].map(b=>b.dataset.wt));T('검색 74LS193 → 74HC·LS·HCT193',r.includes('ic:74LS193')&&r.length<=4,JSON.stringify(r));
await p.click('[data-wt="ic:74LS193"]');await p.waitForTimeout(150);
r=await p.evaluate(()=>({h:$('wikiDoc').querySelector('h2').textContent,svg:!!$('wikiDoc').querySelector('svg[aria-label*="핀 배치도"]'),rows:$('wikiDoc').querySelectorAll('tbody tr').length,ex:[...$('wikiDoc').querySelectorAll('[data-wex]')].map(b=>b.dataset.wex)}));
T('74LS193 문서: 제목·핀 배치도·핀 16줄·쓰이는 예제(ⓢ6 포함)',/74LS193/.test(r.h)&&r.svg&&r.rows>=16&&r.ex.includes('sx6'),JSON.stringify(r));
await p.click('[data-wex="sx6"]');await p.waitForTimeout(1200);
r=await p.evaluate(()=>({hid:$('wikiDlg').hidden,chips:S.comps.filter(c=>c.t==='ic').map(c=>c.chip)}));T('예제 단추 → 창 닫히고 ⓢ6 불러옴',r.hid&&r.chips.includes('74LS193'),JSON.stringify(r));
await p.evaluate(()=>openWiki('px:q3904'));await p.waitForTimeout(150);
r=await p.evaluate(()=>({h:$('wikiDoc').querySelector('h2').textContent,cur:$('wikiList').querySelector('[aria-current="true"]')?.dataset.wt}));T('트랜지스터(px) 문서 바로 열기',r.cur==='px:q3904'&&r.h.length>2,JSON.stringify(r));
await p.evaluate(()=>openWiki('auno3'));await p.waitForTimeout(150);
r=await p.evaluate(()=>$('wikiDoc').textContent);T('UNO 폼팩터 보드 문서: 디지털·아날로그 단자',/D13/.test(r)&&/A5/.test(r),r.slice(0,80));
await p.evaluate(()=>openWiki('seg7'));await p.waitForTimeout(150);
r=await p.evaluate(()=>$('wikiDoc').textContent);T('7세그 문서: 공통 애노드·캐소드 설명',/공통 애노드/.test(r)&&/74LS47/.test(r),'');
// '실물 주의' 칸: 기본 부품과 많이 쓰는 IC에 실물 실수 안내가 있음
r=await p.evaluate(()=>{const o={},txt=t=>{openWiki(t);const u=$('wikiDoc').querySelector('ul.wreal'),h=[...$('wikiDoc').querySelectorAll('h3')].map(x=>x.textContent);return u&&h.includes('실물 주의')?[...u.querySelectorAll('li')].map(x=>x.textContent).join('\n'):'';};
  for(const t of ['res','led','btn','sw','cap','seg7','ic:74LS47','ic:74LS90','ic:74LS192','ic:74LS193','ic:NE555','ic:CD4511','ic:74HC595','ic:74HC74','px:q3904','px:rlyc','auno3'])o[t]=txt(t);
  o.gate=txt('gate:AND');return o;});
T("실물 주의 칸: 기본 부품 6종 + 74LS47·90·192·193·NE555·CD4511 등",Object.entries(r).every(([k,v])=>k==='gate'?/74HC08/.test(v):v.length>40),JSON.stringify(Object.entries(r).filter(([k,v])=>v.length<=40).map(x=>x[0])));
T("실물 주의 내용: 74LS90 전원 핀 5·10번·QA–CKB, 74LS193 CLR, NE555 RESET, CD4511 공통 캐소드, 74LS는 풀다운 1kΩ·74HC는 빈 입력",/VCC 5번, GND 10번/.test(r['ic:74LS90'])&&/CKB/.test(r['ic:74LS90'])&&/CLR/.test(r['ic:74LS193'])&&/RESET/.test(r['ic:NE555'])&&/공통 캐소드/.test(r['ic:CD4511'])&&/1kΩ 이하/.test(r['ic:74LS47'])&&/공통 애노드/.test(r['ic:74LS47'])&&/비워 두면/.test(r['ic:74HC74'])&&!/1kΩ 이하/.test(r['ic:74HC74']),'');
await p.evaluate(()=>openWiki('seg7'));await p.waitForTimeout(100);
await p.click('[data-wput="seg7"]');await p.waitForTimeout(150);
r=await p.evaluate(()=>({hid:$('wikiDlg').hidden,tool}));T('보드에 놓기 → 창 닫히고 7세그 도구',r.hid&&r.tool==='seg7',JSON.stringify(r));
await p.evaluate(()=>openWiki());await p.keyboard.press('Escape');await p.waitForTimeout(400);T('Esc로 닫힘',await p.evaluate(()=>$('wikiDlg').hidden));
// 도구 막대 바로 아래로 펼쳐지고(위치·애니메이션), 같은 단추를 다시 누르면 접힘
await p.click('#wikiOpen');await p.waitForTimeout(80);
r=await p.evaluate(()=>{const tb=$('wikiOpen').closest('.toolbar').getBoundingClientRect(),bx=$('wikiDlg').querySelector('.wbox').getBoundingClientRect();return{open:!$('wikiDlg').hidden,ex:$('wikiOpen').getAttribute('aria-expanded'),anim:getComputedStyle($('wikiDlg').querySelector('.wbox')).animationName,top:Math.round(parseFloat(getComputedStyle($('wikiDlg')).top)),tb:Math.round(tb.bottom),w:Math.round(bx.width),vw:innerWidth};});
T('[부품 백과] → 도구 막대 아래로 슬라이드 펼침',r.open&&r.ex==='true'&&r.anim==='wdown'&&r.top===r.tb&&r.w===r.vw,JSON.stringify(r));
await p.waitForTimeout(400);r=await p.evaluate(()=>{const b=$('wikiOpen').getBoundingClientRect(),e=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return!!e&&$('wikiOpen').contains(e);});T('펼친 동안에도 도구 막대가 보이고 눌림',r);
await p.click('#wikiOpen');await p.waitForTimeout(60);r=await p.evaluate(()=>$('wikiDlg').classList.contains('closing'));await p.waitForTimeout(400);
T('다시 누르면 위로 접힘',r&&await p.evaluate(()=>$('wikiDlg').hidden&&$('wikiOpen').getAttribute('aria-expanded')==='false'));
r=await p.evaluate(()=>[wikiDoc('ic:NE555'),wikiDoc('ic:74LS00')]);T('NE555 입력 문턱은 TTL이 아니라 전원의 1/3·2/3',/1\/3\(TRIG\)/.test(r[0])&&!r[0].includes('TTL(74LS): 0.8V')&&r[1].includes('TTL(74LS): 0.8V'));
// 폰 화면: 목록 → 누르면 문서, ‹ 목록으로 돌아가기
await p.setViewportSize({width:390,height:800});await p.evaluate(()=>openWiki());await p.waitForTimeout(200);
const vis=()=>p.evaluate(()=>({l:getComputedStyle($('wikiList')).display!=='none',d:getComputedStyle($('wikiDoc')).display!=='none',sw:Math.max($('wikiDlg').querySelector('.mbox').getBoundingClientRect().right,$('wikiDoc').scrollWidth)}));
await p.fill('#wikiQ','74LS47');await p.waitForTimeout(150);let v1=await vis();await p.click('[data-wt="ic:74LS47"]');await p.waitForTimeout(150);let v2=await vis();
await p.click('#wikiDoc [data-wback]');await p.waitForTimeout(100);let v3=await vis();
T('폰: 목록 → 문서 → ‹ 목록',v1.l&&!v1.d&&!v2.l&&v2.d&&v3.l&&!v3.d&&v2.sw<=390,JSON.stringify([v1,v2,v3]));
await p.click('[data-wt="ic:74LS47"]');await p.waitForTimeout(150);await p.screenshot({path:require('path').join(process.env.SHOT_DIR||'/tmp','wiki-phone.png')});
// 실물 주의 칸: 기본 부품·많이 쓰는 칩·센서 등에 있음
r=await p.evaluate(()=>{const ts=wikiBuild().groups.flatMap(g=>g.items.map(i=>i.t[0])),need=ts.filter(t=>/^ic:(74|NE555|CD4511)/.test(t)||(!/^(ic|px|gate):/.test(t)&&WIKIBASIC[wikiKey(t)]&&!/^spa/.test(t)));
  const no=need.filter(t=>!wikiDoc(t).includes('class="wreal"')),px=['q3904','qbc547','m7000','rlyc','pot9','trim6','reg317','d4148','asrv','slm35','enc'].filter(k=>!wikiReal('px:'+k,k).length);
  const untr=Object.values(WIKIBASIC).flatMap(v=>v.slice(1)).filter(x=>!I18N.get(x.replace(/\s+/g,' ').trim()));
  const h=k=>wikiReal('ic:'+k,k).join(' ');return{n:need.length,no,px,untr,odd:[/모서리/.test(h('74LS90')),/모서리/.test(h('74LS192'))],fam:[/1kΩ 이하/.test(h('74LS00')),/1kΩ 이하/.test(h('74HC00'))]};});
T('실물 주의: 기본 부품·74 계열·NE555·CD4511·트랜지스터·센서 등에 모두 있음',r.n>100&&!r.no.length&&!r.px.length&&r.odd[0]&&!r.odd[1]&&r.fam[0]&&!r.fam[1],JSON.stringify(r));
T('기본 부품 설명 문장마다 번역',!r.untr.length,JSON.stringify(r.untr.slice(0,3)));
await p.setViewportSize({width:1300,height:850});await p.evaluate(()=>openWiki('ic:74LS90'));await p.waitForTimeout(400);await p.screenshot({path:require('path').join(process.env.SHOT_DIR||'/tmp','wiki-real.png')});
await p.selectOption('#langSel','en');await p.evaluate(()=>openWiki('led'));await p.waitForTimeout(300);
r=await p.evaluate(()=>({t:[...$('wikiDoc').querySelectorAll('h3')].map(e=>e.textContent).join(),p:$('wikiDoc').querySelector('p').textContent}));T('영어로 바꾸면 기본 설명·실물 주의 제목도 영어',/Real-build/.test(r.t)&&/^A diode/.test(r.p),r.t+' '+r.p.slice(0,60));
await p.selectOption('#langSel','ko');
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'wiki PASS':'wiki FAIL');await b.close();})();
