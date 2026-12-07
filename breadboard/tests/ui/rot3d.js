// 3D 화면 비틀어 돌리기(브레드보드 3D·PCB 3D): 다이얼·[ ] 키·Shift+휠, 돌린 뒤에도 누른 자리의 부품을 정확히 고름, 2D와 같은 방향(시계 방향)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);$('ex').value='ls90';$('ex').onchange();});await p.waitForTimeout(500);
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
await p.click('#v3B');await p.waitForFunction(()=>V3.on&&$('v3Msg').hidden,null,{timeout:60000}).catch(()=>{});await p.waitForTimeout(500);
// 칩 하나의 가운데를 화면에 투영 → 그 자리를 누르면 그 칩이 골라지는지(각도마다)
const probe=(O,CV)=>p.evaluate(([O,CV])=>{const S=eval(O),cv=$(CV),r=cv.getBoundingClientRect();let obj=null;S.root.traverse(o=>{if(!obj&&o.userData&&o.userData.id!=null&&compById(o.userData.id)&&compById(o.userData.id).t==='ic')obj=o;});
  const bx=new THREE.Box3().setFromObject(obj),c=bx.getCenter(new THREE.Vector3()),q=c.clone().project(S.cam),x=r.left+(q.x+1)/2*r.width,y=r.top+(1-q.y)/2*r.height;
  const ang=Math.atan2(y-(r.top+r.height/2),x-(r.left+r.width/2))*180/Math.PI;return{id:obj.userData.id,x,y,ang,rl:S.rl};},[O,CV]);
const a0=await probe('V3','v3Cv');
await p.evaluate(()=>r3Set(V3,37,v3Cam,'v3Rot'));await p.waitForTimeout(200);const a1=await probe('V3','v3Cv');
const pk=await p.evaluate(([x,y])=>{const c=v3Pick({clientX:x,clientY:y});return c?c.id:null;},[a1.x,a1.y]);
T('3D 37° 비틀기: 누른 자리의 칩이 골라짐',a1.rl===37&&pk===a1.id,JSON.stringify({a1,pk}));
T('3D: 그림이 시계 방향으로 37° 돎(2D 회전과 같은 방향)',Math.abs(((a1.ang-a0.ang+540)%360)-180-37)<1,(a1.ang-a0.ang).toFixed(2));
// 비튼 화면에서 오른쪽으로 끌면 그림도 화면 오른쪽 방향 돌리기(=비틀기 전 오른쪽 끌기와 같은 th 변화)
const dr=await p.evaluate(()=>{const th0=V3.th,ph0=V3.ph;r3Set(V3,90,v3Cam,'v3Rot');const [qx,qy]=r3Drag(V3,0,-50);V3.th=th0;V3.ph=ph0;return[qx,qy];});
T('3D 90°: 화면 위로 끌기 = 돌리기 전 오른쪽 끌기',Math.abs(dr[0]+50)<1e-6||Math.abs(dr[0]-50)<1e-6,JSON.stringify(dr));
await p.evaluate(()=>r3Set(V3,0,v3Cam,'v3Rot'));await p.keyboard.press(']');const k1=await p.evaluate(()=>V3.rl);
const bb=await p.evaluate(()=>view.r);T('3D: ] 키는 3D만 돌림(아래 보드 화면은 그대로)',k1===15&&bb===0,k1+' '+bb);
await p.evaluate(()=>{const cv=$('v3Cv'),r=cv.getBoundingClientRect();cv.dispatchEvent(new WheelEvent('wheel',{deltaY:100,shiftKey:true,clientX:r.left+200,clientY:r.top+200,bubbles:true,cancelable:true}));});
const k2=await p.evaluate(()=>V3.rl);T('3D: Shift+휠로 돌림',k2===20,k2);
const db=await p.evaluate(()=>{const r=$('v3rot').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,lab:$('v3rot').textContent};});
await p.mouse.move(db.x+10,db.y);await p.mouse.down();await p.mouse.move(db.x+7,db.y+7,{steps:4});await p.mouse.move(db.x,db.y+10,{steps:4});await p.mouse.up();const k3=await p.evaluate(()=>V3.rl);
await p.click('#v3rot');const k4=await p.evaluate(()=>V3.rl);T('3D 다이얼: 끌면 약 +90°, 누르면 0°, 각도 표시',Math.abs(k3-110)<6&&k4===0&&db.lab==='20°',JSON.stringify([k3,k4,db.lab]));
await p.keyboard.press('Escape');await p.waitForTimeout(300);
// PCB 3D
await p.evaluate(()=>setVM('pcb'));await p.waitForTimeout(800);await p.click('#p3B');await p.waitForFunction(()=>PB3.on&&$('p3Msg').hidden,null,{timeout:60000}).catch(()=>{});await p.waitForTimeout(500);
const b0=await p.evaluate(()=>{const cv=$('p3Cv'),r=cv.getBoundingClientRect(),q=new THREE.Vector3(PB3.tg.x+5,PB3.tg.y,PB3.tg.z).project(PB3.cam);return Math.atan2((1-q.y)/2*r.height-r.height/2,(q.x+1)/2*r.width-r.width/2)*180/Math.PI;});
await p.keyboard.press(']');await p.keyboard.press(']');
const b1=await p.evaluate(()=>{const cv=$('p3Cv'),r=cv.getBoundingClientRect(),q=new THREE.Vector3(PB3.tg.x+5,PB3.tg.y,PB3.tg.z).project(PB3.cam);return{a:Math.atan2((1-q.y)/2*r.height-r.height/2,(q.x+1)/2*r.width-r.width/2)*180/Math.PI,rl:PB3.rl,pv:pv.r||0,lab:$('p3rot').textContent};});
T('PCB 3D: ] 키 두 번 = 30°, 그림도 시계 방향 30°, 2D PCB 화면은 그대로',b1.rl===30&&Math.abs(((b1.a-b0+540)%360)-180-30)<1&&b1.pv===0&&b1.lab==='30°',JSON.stringify({b0,b1}));
await p.click('#p3rot');T('PCB 3D 다이얼 누르면 0°',(await p.evaluate(()=>PB3.rl))===0);
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'rot3d PASS':'rot3d FAIL');await b.close();})();
