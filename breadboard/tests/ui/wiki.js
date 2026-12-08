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
// 폰 화면: 목록 → 누르면 문서, ‹ 목록으로 돌아가기
await p.setViewportSize({width:390,height:800});await p.evaluate(()=>openWiki());await p.waitForTimeout(200);
const vis=()=>p.evaluate(()=>({l:getComputedStyle($('wikiList')).display!=='none',d:getComputedStyle($('wikiDoc')).display!=='none',sw:Math.max($('wikiDlg').querySelector('.mbox').getBoundingClientRect().right,$('wikiDoc').scrollWidth)}));
let v1=await vis();await p.click('[data-wt="ic:74LS47"]');await p.waitForTimeout(150);let v2=await vis();
await p.click('#wikiDoc [data-wback]');await p.waitForTimeout(100);let v3=await vis();
T('폰: 목록 → 문서 → ‹ 목록',v1.l&&!v1.d&&!v2.l&&v2.d&&v3.l&&!v3.d&&v2.sw<=390,JSON.stringify([v1,v2,v3]));
await p.click('[data-wt="ic:74LS47"]');await p.waitForTimeout(150);await p.screenshot({path:require('path').join(process.env.SHOT_DIR||'/tmp','wiki-phone.png')});
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'wiki PASS':'wiki FAIL');await b.close();})();
