// 회로도 신호 흐름: 클럭이 바뀌면 선 위로 빛이 흐르고, 칩 출력 줄은 입력 줄 다음에 출발, 출력이 바뀐 칩은 주황 테두리, 끄면 사라짐
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(800);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);});
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
await p.evaluate(()=>{const ex=EXAMPLES.counter();S.power=true;loadComps(Array.isArray(ex)?ex:ex.comps,false,Array.isArray(ex)?null:ex.boards);orthoWires();commit(true);setVM('sch');});
await p.waitForTimeout(300);
T('버튼 켜짐(기본)',await p.evaluate(()=>$('sFlow').getAttribute('aria-pressed')==='true'&&schFlowOn));
// 흐름을 모아 본다: 2초 동안 SFL.fl에 생긴 것들
const r=await p.evaluate(async()=>{const seen={w:0,chip:0,later:0,inSvg:0};const t0=performance.now();
  while(performance.now()-t0<2500){await new Promise(r=>setTimeout(r,40));
    for(const f of SFL.fl){if(f.chip)seen.chip++;else seen.w++;}
    const ws=SFL.fl.filter(f=>!f.chip);if(ws.length){const mn=Math.min(...ws.map(f=>f.t0)),mx=Math.max(...ws.map(f=>f.t0));if(mx-mn>100)seen.later++;}
    if(SFL.g&&SFL.g.isConnected&&SFL.g.ownerSVGElement===schSvg()&&SFL.g.childNodes.length)seen.inSvg++;}
  return seen;});
T('선 위로 빛이 흐름',r.w>0,JSON.stringify(r));T('출력이 바뀐 칩 테두리',r.chip>0);T('칩 너머 줄은 늦게 출발',r.later>0);T('회로도 그림 안에 그려짐',r.inSvg>0);
// 점이 실제로 선을 따라 움직이는지
const mv=await p.evaluate(async()=>{toggleSlow();let moved=false;const t0=performance.now();while(!moved&&performance.now()-t0<12000){const f=SFL.fl.find(f=>!f.chip&&performance.now()>f.t0&&performance.now()<f.t0+f.dur*.5);if(f){const a=[f.dot.getAttribute('cx'),f.dot.getAttribute('cy')]+'';await new Promise(r=>setTimeout(r,f.dur*.35));moved=a!==[f.dot.getAttribute('cx'),f.dot.getAttribute('cy')]+'';}else await new Promise(r=>setTimeout(r,30));}toggleSlow();return moved;});
T('빛 점이 움직임',mv);
const mar=await p.evaluate(()=>{const m=[...schSvg().querySelectorAll('.sfm')];return{n:m.length,anim:m.length&&getComputedStyle(m[0]).animationName,del:m.length&&m[0].style.animationDelay};});
T('흐름 점(늘 흐름)',mar.n>0&&mar.anim==='sfm'&&/^-/.test(mar.del),JSON.stringify(mar));
T('전원·접지 선엔 흐름 점 없음',await p.evaluate(()=>{const D=SFL.dirs;return SCH.wires.every(w=>{const x=D.wd.get(w.id);return !x||!D.pw.has(x.n)||!schMarch(w,'M0 0');});}));
// 슬로우(O)면 더 느리게
const slow=await p.evaluate(async()=>{const d0=SFL.fl.find(f=>!f.chip);toggleSlow();const t0=performance.now();let d1=null;while(!d1&&performance.now()-t0<9000){await new Promise(r=>setTimeout(r,50));d1=SFL.fl.find(f=>!f.chip&&f.born>t0);}const res=[d0&&d0.dur,d1&&d1.dur];toggleSlow();return res;});
T('슬로우면 느리게',slow[1]>=300,JSON.stringify(slow));
await p.click('#sFlow');await p.waitForTimeout(300);
T('끄면 사라짐',await p.evaluate(()=>!schFlowOn&&SFL.fl.length===0&&store.get('schFlow',true)===false));
await p.waitForTimeout(800);T('꺼진 동안 새로 안 생김',await p.evaluate(()=>SFL.fl.length===0));
await p.click('#sFlow');
// 스위치 하나로 만든 간단한 회로도: 스위치를 켜면 VCC 쪽에서 LED 쪽으로 흐름
await p.evaluate(()=>{SCH.parts=[];SCH.wires=[];SRT.clear();
  SCH.parts.push({id:1,t:'vcc',x:0,y:0},{id:2,t:'sw',x:100,y:40,on:false},{id:3,t:'res',x:220,y:40},{id:4,t:'led',x:320,y:40},{id:5,t:'gnd',x:420,y:120});
  SCH.wires.push({id:1,a:{p:1,k:0},b:{p:2,k:0}},{id:2,a:{p:2,k:1},b:{p:3,k:0}},{id:3,a:{p:3,k:1},b:{p:4,k:0}},{id:4,a:{p:4,k:1},b:{p:5,k:0}});SCH.nextId=10;renderSch();});
await p.waitForTimeout(200);
const sw=await p.evaluate(async()=>{const s=SCH.parts.find(x=>x.t==='sw');s.on=true;renderSch();await new Promise(r=>setTimeout(r,30));
  const f=SFL.fl.filter(x=>!x.chip).map(x=>({w:x.wid,rev:x.rev}));return f;});
T('스위치 켜면 VCC→스위치 다음 선에 흐름',sw.some(x=>x.w===2),JSON.stringify(sw));
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'sch-flow PASS':'sch-flow FAIL');await b.close();})();
