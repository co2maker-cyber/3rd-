// 화면 회전(90°씩 + 자유 각도: 다이얼·Shift+휠·[ ] 키)·끝없는 축소: 회전해도 마우스가 가리키는 구멍이 맞고, 끌어 이동이 화면 방향 그대로, 축소 한도 없음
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
// 자유 각도: 37°, 123.5° 에서도 좌표가 맞음
for(const deg of [37,123.5,301]){const r=await p.evaluate(deg=>{setRot(deg);const h=HOLES.get('c20'),s=toScr(h.x,h.y),q=svgPt({clientX:s.x,clientY:s.y});const m=$('gR').getScreenCTM(),pt=svg.createSVGPoint();pt.x=h.x;pt.y=h.y;const sp=pt.matrixTransform(m);
  const vx=view.x,vy=view.y;panFrom(vx,vy,30,-20);applyView();const s2=toScr(h.x,h.y);view.x=vx;view.y=vy;applyView();return{r:view.r,err:Math.hypot(q.x-h.x,q.y-h.y),draw:Math.hypot(sp.x-s.x,sp.y-s.y),pan:[s2.x-s.x,s2.y-s.y],sx:s.x,sy:s.y};},deg);
  T(deg+'°: 좌표·그림·끌기 맞음',r.r===deg&&r.err<1e-6&&r.draw<0.5&&Math.abs(r.pan[0]-30)<.01&&Math.abs(r.pan[1]+20)<.01,JSON.stringify(r));
  await p.mouse.move(r.sx,r.sy);await p.waitForTimeout(120);const st=await p.evaluate(()=>$('sCoord').textContent);T(deg+'°: 마우스 아래 구멍 = c20',/열 20/.test(st)&&/행 c/.test(st),st);}
await p.evaluate(()=>setRot(0));
// Shift+휠: 커서 아래 점은 그대로 두고 돌아감
const sw=await p.evaluate(()=>{const r=svg.getBoundingClientRect(),cx=r.left+400,cy=r.top+250,a=svgPt({clientX:cx,clientY:cy});svg.dispatchEvent(new WheelEvent('wheel',{deltaY:100,shiftKey:true,clientX:cx,clientY:cy,bubbles:true,cancelable:true}));const b2=svgPt({clientX:cx,clientY:cy});return{r:view.r,d:Math.hypot(a.x-b2.x,a.y-b2.y)};});
T('Shift+휠로 돌리기(커서 아래 점 고정)',sw.r>0&&sw.d<0.05,JSON.stringify(sw));
await p.evaluate(()=>setRot(0));await p.keyboard.press(']');await p.keyboard.press(']');const kr=await p.evaluate(()=>view.r);await p.keyboard.press('[');const kr2=await p.evaluate(()=>view.r);
T('] 키 +15°, [ 키 −15°',kr===30&&kr2===15,kr+' '+kr2);
// 다이얼: 끌면 돌고, 그냥 누르면 0°
const db=await p.evaluate(()=>{const r=$('hrot').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2};});
await p.mouse.move(db.x+10,db.y);await p.mouse.down();await p.mouse.move(db.x+7,db.y+7,{steps:4});await p.mouse.move(db.x,db.y+10,{steps:4});await p.mouse.up();
const dr=await p.evaluate(()=>({r:view.r,lab:$('hrot').textContent}));T('다이얼을 끌면 약 90° 돌아감, 각도 표시',Math.abs(dr.r-(15+90))<6&&dr.lab.includes('°'),JSON.stringify(dr));
await p.click('#hrot');const d0=await p.evaluate(()=>view.r);T('다이얼을 누르면 0°',d0===0,d0);
const fv=await p.evaluate(()=>{setRot(45);fitView();const b=allBox(),V=vis();const C=vCtr();const corners=[[b.x0,b.y0],[b.x1,b.y0],[b.x0,b.y1],[b.x1,b.y1]].map(([x,y])=>toScr(x,y)),r=svg.getBoundingClientRect();setRot(0);fitView();return corners.every(c=>c.x>=r.left-1&&c.x<=r.right+1&&c.y>=r.top-1&&c.y<=r.bottom+1);});
T('45°로 돌린 채 맞춤: 회로가 화면 안에 다 들어옴',fv);
// 휠 축소: 커서 아래 점이 그대로
const z=await p.evaluate(()=>{const r=svg.getBoundingClientRect(),cx=r.left+300,cy=r.top+200;view.r=90;applyView();const a=svgPt({clientX:cx,clientY:cy});zoomAt(0.5,cx,cy);const b2=svgPt({clientX:cx,clientY:cy});view.r=0;applyView();return Math.hypot(a.x-b2.x,a.y-b2.y);});
T('돌린 채 확대·축소해도 커서 아래 점 고정',z<1e-6,z);
const s0=await p.evaluate(()=>{for(let i=0;i<120;i++)zoomAt(1/1.2);render();return view.s;});
T('보드 화면: 끝없이 축소(120번 → 1/1000 아래)',s0<1e-3,s0);
await p.evaluate(()=>fitView());
const ss=await p.evaluate(()=>{setVM('sch');for(let i=0;i<80;i++)schZoom(1/1.2);const a=sv.s;setVM('pcb');for(let i=0;i<80;i++)pcbZoom(1/1.2);const b2=pv.s;setVM('bb');return[a,b2];});
T('회로도·PCB도 축소 한도 없음',ss[0]<0.01&&ss[1]<0.01,JSON.stringify(ss));
// 회로도·PCB 화면 회전: 도면 ↔ 화면 좌표, 그린 위치, 끌기 방향, 다이얼·키
for(const [vm,V,SZ,EL,PT,ROT,DIAL] of [['sch','sv','schSize','schSvg','schPt','schRot','srot'],['pcb','pv','pcbSize','pcbSvg','pcbPt','pcbRot','prot']]){
  await p.evaluate(vm=>{setVM(vm);vm==='sch'?schFit():pcbFit();},vm);await p.waitForTimeout(400);
  for(const deg of [37,90,211.5]){const r=await p.evaluate(([V,SZ,EL,PT,ROT,deg])=>{const v=eval(V);eval(ROT)(deg);const {w,h}=eval(SZ)(),el=eval(EL)(),R=el.getBoundingClientRect();
      const P=rvPt(v,w,h,w*.3,h*.4),sc=rvScr(v,w,h,P.x,P.y),q=eval(PT)({clientX:R.left+sc.x,clientY:R.top+sc.y});
      const G=el.firstElementChild,m=G.getScreenCTM(),pt=el.createSVGPoint();pt.x=P.x;pt.y=P.y;const sp=pt.matrixTransform(m);
      const vx=v.x,vy=v.y;rvPan(v,vx,vy,30,-20);const s2=rvScr(v,w,h,P.x,P.y);v.x=vx;v.y=vy;
      return{r:v.r,rt:Math.hypot(sc.x-w*.3,sc.y-h*.4)+Math.hypot(q.x-P.x,q.y-P.y),draw:Math.hypot(sp.x-(R.left+sc.x),sp.y-(R.top+sc.y)),pan:[s2.x-sc.x,s2.y-sc.y],wrap:G.getAttribute('transform')||''};},[V,SZ,EL,PT,ROT,deg]);
    T(vm+' '+deg+'°: 좌표·그림·끌기 맞음',r.r===deg&&r.rt<1e-6&&r.draw<0.5&&Math.abs(r.pan[0]-30)<.01&&Math.abs(r.pan[1]+20)<.01&&r.wrap.startsWith('rotate('),JSON.stringify(r));}
  // 돌린 채 확대: 커서 아래 점 고정
  const zz=await p.evaluate(([V,SZ,vm])=>{const v=eval(V),{w,h}=eval(SZ)(),a=rvPt(v,w,h,120,90);vm==='sch'?schZoom(1.5,120,90):pcbZoom(1.5,120,90);const b2=rvPt(v,w,h,120,90);return Math.hypot(a.x-b2.x,a.y-b2.y);},[V,SZ,vm]);
  T(vm+': 돌린 채 확대해도 커서 아래 점 고정',zz<1e-6,zz);
  await p.evaluate(ROT=>eval(ROT)(0),ROT);await p.keyboard.press(']');const k1=await p.evaluate(V=>eval(V).r,V);
  const db=await p.evaluate(id=>{const r=$(id).getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2};},DIAL);
  await p.mouse.move(db.x+10,db.y);await p.mouse.down();await p.mouse.move(db.x+7,db.y+7,{steps:4});await p.mouse.move(db.x,db.y+10,{steps:4});await p.mouse.up();const k2=await p.evaluate(V=>eval(V).r,V);
  const lab=await p.evaluate(id=>$(id).textContent,DIAL);await p.click('#'+DIAL);const k3=await p.evaluate(V=>eval(V).r,V);
  T(vm+': ] 키 15°, 다이얼 끌기 약 +90°, 누르면 0°',k1===15&&Math.abs(k2-105)<6&&lab.includes('°')&&k3===0,JSON.stringify([k1,k2,lab,k3]));
  await p.evaluate(ROT=>eval(ROT)(0),ROT);}
await p.evaluate(()=>setVM('bb'));
const keep=await p.evaluate(()=>localStorage.getItem('bbRot'));T('회전은 기억(다시 열어도 그대로)',keep==='0',keep);
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'view-rot PASS':'view-rot FAIL');await b.close();})();
