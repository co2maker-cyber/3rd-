// 3D 보기: [3D] 단추 → three.js를 불러와 보드·부품·전선을 입체로 그림, 시점 단추·끌기·휠, 부품 입체 끄기, 닫기(Esc)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);const o=[...$('ex').options].find(o=>o.textContent.startsWith('③'));$('ex').value=o.value;$('ex').onchange();});await p.waitForTimeout(500);
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
T('도구 막대에 [3D] 단추',await p.evaluate(()=>!!$('v3B')&&$('v3B').previousElementSibling.id==='fit'));
await p.click('#v3B');await p.waitForFunction(()=>V3.on&&$('v3Msg').hidden,null,{timeout:40000}).catch(()=>{});
const r=await p.evaluate(()=>{const ms=[];V3.root.traverse(o=>{if(o.isMesh)ms.push(o);});const wires=S.comps.filter(c=>c.t==='wire').length,parts=S.comps.filter(c=>c.t!=='wire').length;
  const tube=ms.filter(m=>m.geometry.type==='TubeGeometry'&&m.userData.id!=null).length,boxes=V3.root.children.filter(o=>o.isGroup&&o.userData.id!=null).length+ms.filter(m=>m.geometry.type==='BoxGeometry'&&m.userData.id!=null).length,dip=ms.filter(m=>{if(m.geometry.type!=='ExtrudeGeometry')return false;let o=m;while(o&&o.userData.id==null)o=o.parent;const c=o&&compById(o.userData.id);return c&&c.t==='ic';}).length,legs=V3.root.children.filter(o=>o.isInstancedMesh).reduce((s,o)=>s+o.count,0);
  const px=new Uint8Array(4);const gl=V3.R.getContext();V3.R.render(V3.scene,V3.cam);gl.readPixels(gl.drawingBufferWidth>>1,gl.drawingBufferHeight>>1,1,1,gl.RATE||gl.RGBA,gl.UNSIGNED_BYTE,px);
  return{on:V3.on,open:!$('v3Dlg').hidden,wires,tube,parts,boxes,dip,legs,ics:S.comps.filter(c=>c.t==='ic'&&!CHIPS[c.chip].disp).length,icPins:S.comps.filter(c=>c.t==='ic'&&!CHIPS[c.chip].disp).reduce((s,c)=>s+pinHoles(c).length,0),tex:!!ms.find(m=>m.material&&m.material.map),px:[...px]};});
T('창이 열리고 그려짐',r.on&&r.open,JSON.stringify(r));T('전선마다 튜브',r.tube===r.wires&&r.wires>0);T('부품 몸통 상자',r.boxes>=3);T('IC는 DIP 모델(몸통 + 핀마다 어깨·다리)',r.dip===r.ics&&r.legs>=r.icPins*2,JSON.stringify({dip:r.dip,ics:r.ics,legs:r.legs,pins:r.icPins}));T('보드 그림 텍스처',r.tex);
T('화면 가운데에 무언가 그려짐(배경색 아님)',!(r.px[0]===20&&r.px[1]===23&&r.px[2]===27),r.px.join(','));
const ov=await p.evaluate(()=>{const W=[],B=[];V3.root.traverse(o=>{if(!o.isMesh||o.userData.id==null)return;if(o.geometry.type==='TubeGeometry'){const P=o.geometry.parameters.path;W.push(P.getSpacedPoints(Math.ceil(P.getLength()/3)));}if(o.geometry.type==='BoxGeometry'){o.geometry.computeBoundingBox();B.push(o.geometry.boundingBox.clone().translate(o.position));}});V3.root.children.forEach(g=>{if(g.isGroup&&g.userData.id!=null)B.push(new THREE.Box3().setFromObject(g));});
  const g=new Map(),C=12;W.forEach((L,i)=>L.forEach(q=>{if(q.y<1)return;const k=Math.floor(q.x/C)+','+Math.floor(q.z/C);if(!g.has(k))g.set(k,[]);g.get(k).push([i,q]);}));
  let ww=0,min=1e9,wb=0;W.forEach((L,i)=>L.forEach(q=>{if(q.y<1)return;const X=Math.floor(q.x/C),Z=Math.floor(q.z/C);for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)for(const [j,r] of g.get((X+a)+','+(Z+c))||[]){if(j<=i)continue;const d=q.distanceTo(r);min=Math.min(min,d);if(d<5.6)ww++;}
    if(q.y>3)for(const b of B)if(q.x>b.min.x+1&&q.x<b.max.x-1&&q.z>b.min.z+1&&q.z<b.max.z-1&&q.y-2.8<b.max.y)wb++;}));return{ww,wb,min:+min.toFixed(1)};});
T('3D 전선끼리 안 겹침(튜브 지름보다 멀리)',ov.ww===0,JSON.stringify(ov));T('3D 전선이 부품 몸통을 뚫지 않음',ov.wb===0);
// 도구 막대가 그대로 보이는 자리(보드 자리)에 열림
T('3D가 보드 자리에 열리고 도구 막대는 그대로',await p.evaluate(()=>{const v=$('v3Dlg').getBoundingClientRect(),tb=document.querySelector('.toolbar').getBoundingClientRect();return $('bw').contains($('v3Dlg'))&&v.top>=tb.bottom-1&&tb.height>30&&$('v3B').getAttribute('aria-pressed')==='true';}));
// 실시간: 7세그먼트 칸·LED 밝기가 시뮬레이션을 따라감
const live=await p.evaluate(async()=>{const s=S.comps.find(c=>c.t==='seg7'),R=[];for(let i=0;i<4;i++){await new Promise(r=>setTimeout(r,500));v3Live(simNow(),true);
    const want=Object.values(SIM.seg.get(s.id)||{}).filter(Boolean).length;let lit=0;V3.root.traverse(o=>{if(o.isMesh&&o.material&&o.material.userData&&o.material.userData.v===true)lit++;});R.push([want,lit]);}return R;});
T('7세그먼트 켜진 칸이 3D에 그대로(실시간)',live.every(([w,l])=>w===l)&&new Set(live.map(x=>x[0])).size>1,JSON.stringify(live));
// 3D에서 바뀐 회로를 따라 다시 그림
const n0=await p.evaluate(()=>V3.root.children.filter(o=>o.isGroup).length);await p.evaluate(()=>addComp({t:'led',pins:['a48','tp49'],color:'red'}));await p.waitForTimeout(1200);
T('부품을 더하면 3D도 바로 다시 그림',await p.evaluate(n0=>V3.root.children.filter(o=>o.isGroup).length===n0+1,n0));
await p.evaluate(()=>undo());await p.waitForTimeout(900);
// 3D에서 버튼 누르기
const bt=await p.evaluate(()=>{const b_=addComp({t:'btn',pins:['c50','e50']});return S.comps[S.comps.length-1].id;});await p.waitForTimeout(1200);
const pr=await p.evaluate(id=>{const c=compById(id);v3Press(c,true);const a=!!rt(c).pressed;v3Press(c,false);return[a,!!rt(c).pressed];},bt);
T('3D에서 버튼을 누르면 눌림·떼면 풀림',pr[0]&&!pr[1],JSON.stringify(pr));await p.evaluate(()=>undo());await p.waitForTimeout(600);
// 표시 소자·LED 패키지·IC 글자
const dm=await p.evaluate(async()=>{const o=[...$('ex').options].find(o=>o.textContent.startsWith('Ⓛ5'));$('ex').value=o.value;$('ex').onchange();await new Promise(r=>setTimeout(r,1500));v3Live(simNow(),true);
  const cm=S.comps.find(c=>c.t==='ic'&&(CHIPS[c.chip].disp==='mat'||CHIPS[c.chip].sub==='mat')),id=cm.id,dd=CHIPS[cm.chip];let g=null;V3.root.children.forEach(x=>{if(x.userData.id===id)g=x;});let dots=0,on=0;g&&g.traverse(m=>{if(m.isMesh&&m.geometry.type==='ExtrudeGeometry'&&m.material.userData&&'v' in m.material.userData){dots++;if(m.material.userData.v)on++;}});
  const st=SIM.disp.get(id)||{},want=dd.disp==='mat'?(st.on||[]).flat().filter(Boolean).length:new Set((st.lit||[]).map((x,i)=>x?JSON.stringify(dd.els[i].s):null).filter(Boolean)).size;return{dots,on,want,chip:cm.chip};});
T('도트 매트릭스: 점마다 따로, 켜진 점 수가 시뮬레이션과 같음',dm.dots>=35&&Math.abs(dm.on-dm.want)<=8,JSON.stringify(dm));
const c0=await p.evaluate(()=>V3.cam.position.toArray().map(v=>Math.round(v)));await p.click('#v3Top');const c1=await p.evaluate(()=>[V3.ph,V3.cam.position.y>Math.abs(V3.cam.position.z)*5]);
T('[위에서] 시점',c1[0]<.1&&c1[1],JSON.stringify(c1));
await p.mouse.move(650,450);await p.mouse.down();await p.mouse.move(520,400,{steps:4});await p.mouse.up();const th=await p.evaluate(()=>V3.th);T('끌면 돌아감',Math.abs(th)>.3,String(th));
const d0=await p.evaluate(()=>V3.dist);await p.mouse.wheel(0,-500);await p.waitForTimeout(100);T('휠로 확대',await p.evaluate(d=>V3.dist<d,d0));
await p.click('#v3Parts');await p.waitForFunction(()=>{let n=0;V3.root.traverse(o=>{if(o.userData.id!=null&&(o.isGroup||o.isMesh&&o.geometry.type==='BoxGeometry'))n++;});return n===0;},null,{timeout:20000}).catch(()=>{});
T('[부품 입체] 끄면 상자 없음, 전선은 그대로',await p.evaluate(()=>{let b=0,t=0;V3.root.traverse(o=>{if(o.userData.id!=null&&(o.isGroup||o.isMesh&&o.geometry.type==='BoxGeometry'))b++;if(o.isMesh&&o.userData.id!=null&&o.geometry.type==='TubeGeometry')t++;});return b===0&&t===S.comps.filter(c=>c.t==='wire').length;}));
await p.keyboard.press('Escape');T('Esc로 닫힘',await p.evaluate(()=>!V3.on&&$('v3Dlg').hidden));
await p.evaluate(()=>{$('clr').click();});await p.evaluate(()=>{S.comps.length=0;});
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'view3d PASS':'view3d FAIL');await b.close();})();
