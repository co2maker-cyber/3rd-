// 화면 회전(90°씩)·끝없는 축소: 회전해도 마우스가 가리키는 구멍이 맞고, 끌어 이동이 화면 방향 그대로, 축소 한도 없음
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);$('ex').value='ls90';$('ex').onchange();});await p.waitForTimeout(700);
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
for(const deg of [90,180,270,0]){
  await p.click('#rotV');await p.waitForTimeout(250);
  const r=await p.evaluate(deg=>{const h=HOLES.get('c20'),s=toScr(h.x,h.y),q=svgPt({clientX:s.x,clientY:s.y});
    // 진짜 그려진 구멍 위치(화면)와 계산한 위치 비교: gR 안의 점을 getScreenCTM으로
    const m=$('gR').getScreenCTM(),pt=svg.createSVGPoint();pt.x=h.x;pt.y=h.y;const sp=pt.matrixTransform(m);
    // 끌어 이동: 화면에서 (30,-20) 끌면 같은 점이 화면에서 그만큼 움직여야
    const vx=view.x,vy=view.y;panFrom(vx,vy,30,-20);applyView();const s2=toScr(h.x,h.y);view.x=vx;view.y=vy;applyView();
    return{r:view.r,err:Math.hypot(q.x-h.x,q.y-h.y),draw:Math.hypot(sp.x-s.x,sp.y-s.y),pan:[s2.x-s.x,s2.y-s.y],sx:s.x,sy:s.y};},deg);
  T(deg+'°: 화면 ↔ 보드 좌표가 서로 맞음',r.r===deg&&r.err<1e-6&&r.draw<0.5,JSON.stringify(r));
  T(deg+'°: 끈 방향 그대로 움직임',Math.abs(r.pan[0]-30)<0.01&&Math.abs(r.pan[1]+20)<0.01,JSON.stringify(r.pan));
  await p.mouse.move(r.sx,r.sy);await p.waitForTimeout(150);const st=await p.evaluate(()=>$('sCoord').textContent);
  T(deg+'°: 마우스 아래 구멍 = c20',/열 20/.test(st)&&/행 c/.test(st),st);}
// 휠 축소: 커서 아래 점이 그대로
const z=await p.evaluate(()=>{const r=svg.getBoundingClientRect(),cx=r.left+300,cy=r.top+200;view.r=90;applyView();const a=svgPt({clientX:cx,clientY:cy});zoomAt(0.5,cx,cy);const b2=svgPt({clientX:cx,clientY:cy});view.r=0;applyView();return Math.hypot(a.x-b2.x,a.y-b2.y);});
T('돌린 채 확대·축소해도 커서 아래 점 고정',z<1e-6,z);
const s0=await p.evaluate(()=>{for(let i=0;i<120;i++)zoomAt(1/1.2);render();return view.s;});
T('보드 화면: 끝없이 축소(120번 → 1/1000 아래)',s0<1e-3,s0);
await p.evaluate(()=>fitView());
const ss=await p.evaluate(()=>{setVM('sch');for(let i=0;i<80;i++)schZoom(1/1.2);const a=sv.s;setVM('pcb');for(let i=0;i<80;i++)pcbZoom(1/1.2);const b2=pv.s;setVM('bb');return[a,b2];});
T('회로도·PCB도 축소 한도 없음',ss[0]<0.01&&ss[1]<0.01,JSON.stringify(ss));
const keep=await p.evaluate(()=>localStorage.getItem('bbRot'));T('회전은 기억(다시 열어도 그대로)',keep==='0',keep);
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'view-rot PASS':'view-rot FAIL');await b.close();})();
