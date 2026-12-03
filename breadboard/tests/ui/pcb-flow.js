// PCB 신호 흐름: 회로도 계산 값으로 구리 선 위에 흐름 점(늘)·바뀜 빛, 안 이은 연결에도, 방향은 움직이는 패드에서, 끄면 사라짐
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(800);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);});
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
await p.evaluate(()=>{const ex=EXAMPLES.counter();S.power=true;loadComps(Array.isArray(ex)?ex:ex.comps,false,Array.isArray(ex)?null:ex.boards);orthoWires();commit(true);setVM('pcb');});
await p.waitForTimeout(900);
T('PCB 버튼 켜짐',await p.evaluate(()=>$('pFlow').getAttribute('aria-pressed')==='true'));
const watch=()=>p.evaluate(async()=>{const r={w:0,chip:0,rat:0,march:0};const t0=performance.now();
  while(performance.now()-t0<2500){await new Promise(r=>setTimeout(r,50));for(const f of PFL.fl){if(f.chip)r.chip++;else{r.w++;if(/^r/.test(f.wid))r.rat++;}}r.march=Math.max(r.march,PFL.m.childNodes.length);}
  r.inSvg=PFL.g.ownerSVGElement===pcbSvg();return r;});
const r0=await watch();T('배선 전: 안 이은 연결에도 흐름',r0.rat>0&&r0.march>0,JSON.stringify(r0));
await p.evaluate(()=>{pcbAutoRoute();});await p.waitForTimeout(600);
const r1=await watch();T('배선 뒤: 구리 선에 바뀜 빛',r1.w>r1.rat&&r1.inSvg,JSON.stringify(r1));T('출력이 바뀐 칩 테두리',r1.chip>0);T('흐름 점',r1.march>0);
// 방향: 클럭 출력 패드에 닿는 선은 그 패드에서 출발
const dir=await p.evaluate(()=>{const C=pcalc(),D=pcbFlowDirs(C,pcbFlowGraph(C));const ck=C.pads.filter(q=>q.P.p&&q.P.p.t==='clk'&&q.k===0&&q.net>=0);let ok=0,n=0;
  for(const x of D.segs){if(x.rat)continue;for(const q of ck)if(x.net===q.net&&(dPtPad(x.a,q)<=1e-6||dPtPad(x.b,q)<=1e-6)){n++;if(dPtPad(x.a,q)<=1e-6)ok++;}}return{ok,n};});
T('클럭 패드에서 나가는 방향',dir.n>0&&dir.ok===dir.n,JSON.stringify(dir));
const cols=await p.evaluate(()=>[...PFL.m.querySelectorAll('line')].map(l=>l.style.stroke));T('흐름 점 색: 노랑·하늘(구리 색과 다름)',cols.length&&cols.every(c=>/255, 228, 92|111, 240, 255|ffe45c|6ff0ff/i.test(c)),cols.slice(0,3).join());
await p.click('#pFlow');await p.waitForTimeout(400);
T('끄면 사라짐',await p.evaluate(()=>!schFlowOn&&PFL.fl.length===0&&PFL.m.childNodes.length===0));
await p.waitForTimeout(600);T('꺼진 동안 그대로',await p.evaluate(()=>PFL.fl.length===0&&PFL.m.childNodes.length===0));
await p.click('#pFlow');await p.waitForTimeout(700);T('다시 켜면 흐름 점',await p.evaluate(()=>PFL.m.childNodes.length>0));
// 지우개·선택 등 PCB 편집이 그대로 되는지(흐름 그림이 클릭을 막지 않음)
T('흐름 그림은 클릭을 받지 않음',await p.evaluate(()=>PFL.g.getAttribute('pointer-events')==='none'));
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'pcb-flow PASS':'pcb-flow FAIL');await b.close();})();
