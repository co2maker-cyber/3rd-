// 계측기 3D 모델: 파워 서플라이·건전지·함수 발생기·오실로스코프·스펙트럼 분석기·멀티미터가 3D 보기에서 상자 대신 실제 모양(케이스·화면·노브·키·단자)으로,
// 앞판 그림 텍스처가 그려지고 값이 바뀌면 다시 그려짐, 전선 끝이 단자 위로, 멀티미터 돌림 스위치가 모드 따라 돎
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);const o=[...$('ex').options].find(o=>o.textContent.startsWith('③'));$('ex').value=o.value;$('ex').onchange();});await p.waitForTimeout(500);
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
// 보드 아래에 계측기 6종 + 전선(전원 CH1 + → 레일, 오실로스코프 CH1 → 레일)
const ids=await p.evaluate(()=>{const bb=boardsBox();let x=bb.x0;const y=bb.y1+60,ids={};
  for(const t of ['psu','bat','fg','osc','spa','dmm']){const c={t,k:newKey(),...IDEF[t](),x,y};c.pins=termIds(c);addComp(c);ids[t]=c.id;x+=ISZ[t][0]+40;}
  const ps=compById(ids.psu),os=compById(ids.osc);addComp({t:'wire',pins:[ps.pins[0],'tp13'],color:'#D93A3A'});addComp({t:'wire',pins:[os.pins[0],'tp17'],color:'#E8B820'});return ids;});
await p.click('#v3B');await p.waitForFunction(()=>V3.on&&$('v3Msg').hidden,null,{timeout:40000}).catch(()=>{});await p.waitForTimeout(1500);
const r=await p.evaluate(ids=>{const res={};for(const [t,id] of Object.entries(ids)){let g=null;V3.root.children.forEach(o=>{if(o.userData.id===id)g=o;});
    if(!g){res[t]=null;continue;}let meshes=0,screens=0,cyl=0,ext=0;g.traverse(o=>{if(!o.isMesh)return;meshes++;if(o.userData.screen)screens++;if(o.geometry.type==='CylinderGeometry')cyl++;if(o.geometry.type==='ExtrudeGeometry')ext++;});
    const im=g.userData.tex&&g.userData.tex.image,cx=im&&im.getContext('2d'),d=cx?cx.getImageData(0,0,im.width,im.height).data:[];let opaque=0;for(let i=3;i<d.length;i+=40)if(d[i]>200)opaque++;
    const bx=new THREE.Box3().setFromObject(g);res[t]={inst:g.userData.inst,meshes,screens,cyl,ext,opaque,ymin:+bx.min.y.toFixed(1),ymax:+bx.max.y.toFixed(1)};}
  // 전선 끝 높이 = 단자 윗면
  const c=compById(ids.psu),J=v3InstJack(c);res.term=[V3.termY.get(c.pins[0]),J[0]];return res;},ids);
const want={psu:[3,3],fg:[3,6],osc:[2,4],spa:[1,1],dmm:[1,3],bat:[0,2]};
for(const [t,[sc,cy]] of Object.entries(want)){const q=r[t];T(`${t}: 실제 모양 모델(케이스·화면 ${sc}·원통 부품 ${cy}개 이상)`,q&&q.inst===t&&q.screens===sc&&q.cyl>=cy&&q.ext>=1&&q.meshes>=6,JSON.stringify(q));}
T('계측기 앞판 그림이 텍스처로 그려짐',['psu','fg','osc','spa','dmm','bat'].every(t=>r[t]&&r[t].opaque>50),JSON.stringify(Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v&&v.opaque]))));
T('보드와 안 겹친 계측기는 바닥(탁자) 위에',['psu','osc','dmm'].every(t=>r[t]&&r[t].ymin>-62&&r[t].ymin<-50),JSON.stringify(['psu','osc','dmm'].map(t=>r[t]&&r[t].ymin)));
T('벤치형은 보드보다 높게 섬(오실로스코프 > 파워 서플라이 > 0)',r.osc.ymax>r.psu.ymax-10&&r.psu.ymax>40);
T('전선 끝이 단자 윗면 높이',r.term[0]===r.term[1]&&r.term[0]>60,JSON.stringify(r.term));
// 전선 튜브 시작점이 단자 위
const wt=await p.evaluate(id=>{const c=compById(id),w=S.comps.find(x=>x.t==='wire'&&x.pins.includes(c.pins[0]));let m=null;V3.root.traverse(o=>{if(o.isMesh&&o.userData.id===w.id)m=o;});const q=m.geometry.parameters.path.getPoint(0);return{y:+q.y.toFixed(1),want:v3InstJack(c)[0]};},ids.psu);
T('전원 단자에서 나온 전선이 단자 꼭대기에서 시작',Math.abs(wt.y-wt.want)<.5,JSON.stringify(wt));
// 멀티미터 모드 → 돌림 스위치 각도
const dial=await p.evaluate(async id=>{const c=compById(id);let dg=null;V3.root.children.forEach(o=>{if(o.userData.id===id)o.children.forEach(ch=>{if(ch.isGroup)dg=ch;});});const a=[];
  for(const m of ['v','a','o']){c.mode=m;v3Live(simNow());a.push(+dg.rotation.y.toFixed(3));}c.mode='v';return a;},ids.dmm);
T('멀티미터 돌림 스위치가 모드 따라 돎',new Set(dial).size===3,JSON.stringify(dial));
// 값이 바뀌면 앞판 그림 다시 그림
const re=await p.evaluate(async id=>{const c=compById(id);let g=null;V3.root.children.forEach(o=>{if(o.userData.id===id)g=o;});const tex=g.userData.tex,v0=tex.version;c.v=12.5;await new Promise(r=>setTimeout(r,900));const v1=tex.version;c.v=5;return[v0,v1];},ids.psu);
T('전압을 바꾸면 3D 앞판(화면 숫자)도 다시 그림',re[1]>re[0],JSON.stringify(re));
// 누르면 그 계측기를 고름
T('계측기 모델을 누르면 그 계측기가 골라짐',await p.evaluate(id=>{let g=null;V3.root.children.forEach(o=>{if(o.userData.id===id)g=o;});let m=null;g.traverse(o=>{if(!m&&o.isMesh)m=o;});let q=m;while(q&&q.userData.id==null)q=q.parent;return q&&q.userData.id===id;},ids.osc));
// 3D에서 계측기를 누르면 그 자리의 값 바꾸는 창(2D 앞판 창과 같은 것)
const clk=async(id,dx,dy)=>{const pt=await p.evaluate(([id,dx,dy])=>{const c=compById(id),o=V3.toW(c.x+dx,c.y+dy),top=v3InstBase(c)+V3I[c.t].H+.5;V3.th=0;V3.ph=.05;V3.tg={x:o.x,y:top,z:o.z};V3.dist=600;v3Cam();V3.R.render(V3.scene,V3.cam);const v=new THREE.Vector3(o.x,top,o.z).project(V3.cam),r=$('v3Cv').getBoundingClientRect();
  return{x:r.left+(v.x+1)/2*r.width,y:r.top+(1-v.y)/2*r.height};},[id,dx,dy]);await p.mouse.click(pt.x,pt.y);await p.waitForTimeout(300);
  return p.evaluate(()=>({open:!!$('valPop'),key:typeof IPST!=='undefined'&&IPST?IPST.key:null,title:$('valPop')?$('valPop').querySelector('.iph').textContent:''}));};
await p.evaluate(()=>{v3View('top');V3.dist*=.8;v3Cam();});await p.waitForTimeout(300);
const k1=await clk(ids.psu,82,34+38+17);T('3D: 파워 서플라이 CH2 화면을 누르면 CH2 값 창',k1.open&&k1.key==='psu:1',JSON.stringify(k1));
await p.keyboard.press('Escape');await p.waitForTimeout(200);T('Esc는 값 창만 닫고 3D는 그대로',await p.evaluate(()=>!$('valPop')&&V3.on));
const k2=await clk(ids.osc,100,110);T('3D: 오실로스코프 화면을 누르면 시간/칸 창',k2.open&&k2.key==='osc:t',JSON.stringify(k2));
await p.mouse.click(5,300);await p.waitForTimeout(200);
const k3=await clk(ids.fg,200,20);T('3D: 화면 밖(케이스)을 눌러도 가장 가까운 값 창',k3.open,JSON.stringify(k3));
await p.evaluate(()=>closeValPop());
const k4=await p.evaluate(id=>v3InstKey(compById(id),null),ids.psu);T('3D: 누른 자리 없으면 창 안 엶',k4===null);
// 화면 사진
await p.evaluate(()=>{V3.th=-.35;V3.ph=.75;V3.tg={x:0,y:0,z:200};V3.dist*=.62;v3Cam();});await p.waitForTimeout(600);
await p.locator('#v3Cv').screenshot({path:require('path').join(process.env.SHOT_DIR||'/tmp','inst3d.png')});
await p.keyboard.press('Escape');
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'inst3d PASS':'inst3d FAIL');await b.close();})();
