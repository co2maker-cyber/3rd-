#!/usr/bin/env node
/* pcb-gerber.js — 내보낸 거버·드릴 글자를 따로 만든 해석기로 다시 그려, 구리 연결이 브레드보드 배선과 똑같은지 확인한다(끊김·단락·간격).
 * 2층·동박 채우기·4층 판·1층, 두 전원(5V + 9V), DRC 고장 주입, 회전·둥근 모서리·장착 구멍, 발자국 치수. 종료 코드: 0 통과, 1 불일치.
 *   node breadboard/tests/ui/pcb-gerber.js [-v] */
const {chromium}=require('playwright');const path=require('path');const V=process.argv.includes('-v');
const LIB=String.raw`opt.tol=false;const out=[],T=(k,ok,m)=>out.push((ok?'ok  ':'BAD ')+k+'  '+(m==null?'':m)),near=(a,b,t)=>a!=null&&isFinite(a)&&Math.abs(a-b)<=t;
const B=[{id:1,type:'full',x:0,y:0}];
const w=(a,b)=>({t:'wire',pins:[a,b]}),R=(a,b,o,pw)=>({t:'res',pins:[a,b],ohms:o,pw:pw||5}),C=(a,b,f,dk,vr)=>({t:'cap',pins:[a,b],farad:f,dk:dk||'film',vr:vr||400}),X=(kind,pins,e)=>Object.assign({t:'px',kind,pins},e||{});
const IC=(chip,col)=>({t:'ic',chip,col,b:1});
const PSU=V=>[{t:'psu',k:1,x:20,y:440,v:V,on:true},w('@1:0','tp1'),w('@1:1','tn1'),w('tp2','bp2'),w('tn2','bn2')];
const FG=(q)=>[Object.assign({t:'fg',k:2,x:300,y:440,wave:'sin',hz:10,vpp:5,off:0,duty:50,ph:0,on:true},q),w('@2:1','tn62')];
let CLK=0;
// 시간을 우리가 직접 움직인다: 일시정지한 채 tHold를 올린다
const go=(cs,noset)=>{setPaused(false);S.power=true;loadComps(JSON.parse(JSON.stringify(cs)),true,B);const pins=S.comps.length;if(pins!==cs.length)out.push('BAD 놓지 못한 부품 '+(cs.length-pins));RT.clear();setPaused(true);tHold=1000;SIM.lastA=1000;settle();settle();};
const adv=(dt,n,f)=>{for(let i=0;i<n;i++){tHold+=dt;settle();if(f)f(tHold);}};
const net=id=>SIM.netOf[HOLES.get(id).i],v=id=>SIM.vOf(net(id));
const lv=id=>{const l=SIM.lvl.get(net(id));return l===Hh?1:l===L?0:'X';};
const rnd=(s=>()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;})(7);
const by=k=>S.comps.filter(c=>c.t==='px'&&c.kind===k);
// 독립 거버 해석기: 내보낸 글자만 보고 구리를 그린다
const gbr=(txt,W,H,s)=>{const cv=document.createElement('canvas');cv.width=Math.ceil(W*s)+2;cv.height=Math.ceil(H*s)+2;const g=cv.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.fillRect(0,0,cv.width,cv.height);
 const ap={};let cur=null,x=0,y=0,reg=null,col='#fff',bad=[];const P=(a,b)=>[a*s+1,(H-b)*s+1];
 for(const m of txt.matchAll(/%([^%]*)%|([^*%]+)\*/g)){if(m[1]!=null){for(const c of m[1].split('*').filter(Boolean)){let q;if(q=/^ADD(\d+)([CR]),([\d.]+)(?:X([\d.]+))?$/.exec(c))ap[q[1]]=[q[2],+q[3],+(q[4]||q[3])];else if(c==='LPD')col='#fff';else if(c==='LPC')col='#000';else if(!/^(TF\.|FSLAX46Y46|MOMM)/.test(c))bad.push(c);}continue;}
  const c=m[2].trim();let q;if(/^G04/.test(c)||c==='G01'||c==='M02')continue;if(c==='G36'){reg=[];continue;}if(c==='G37'){g.fillStyle=col;g.beginPath();reg.forEach(([a,b],i)=>i?g.lineTo(...P(a,b)):g.moveTo(...P(a,b)));g.closePath();g.fill();reg=null;continue;}
  if(q=/^D(\d+)$/.exec(c)){if(+q[1]>=10){cur=ap[q[1]];if(!cur)bad.push('없는 조리개 '+c);continue;}}
  if(q=/^X(-?\d+)Y(-?\d+)D0([123])$/.exec(c)){const a=q[1]/1e6,b=q[2]/1e6;if(reg){reg.push([a,b]);}else if(q[3]==='1'){g.strokeStyle=col;g.lineWidth=cur[1]*s;g.lineCap='round';g.beginPath();g.moveTo(...P(x,y));g.lineTo(...P(a,b));g.stroke();}
    else if(q[3]==='3'){g.fillStyle=col;const [px,py]=P(a,b);if(cur[0]==='C'){g.beginPath();g.arc(px,py,cur[1]/2*s,0,7);g.fill();}else g.fillRect(px-cur[1]/2*s,py-cur[2]/2*s,cur[1]*s,cur[2]*s);}x=a;y=b;continue;}bad.push(c);}
 const d=g.getImageData(0,0,cv.width,cv.height).data,w=cv.width,h=cv.height,b=new Uint8Array(w*h);for(let i=0;i<b.length;i++)b[i]=d[i*4]>127?1:0;return{b,w,h,s,bad,at:(a,c)=>Math.round((H-c)*s+1)*w+Math.round(a*s+1)};};
const label=R=>{const {b,w,h}=R,L=new Int32Array(w*h),st=[];let n=0;for(let i0=0;i0<b.length;i0++){if(!b[i0]||L[i0])continue;L[i0]=++n;st.push(i0);while(st.length){const i=st.pop(),x=i%w;if(x>0&&b[i-1]&&!L[i-1]){L[i-1]=n;st.push(i-1);}if(x<w-1&&b[i+1]&&!L[i+1]){L[i+1]=n;st.push(i+1);}if(i>=w&&b[i-w]&&!L[i-w]){L[i-w]=n;st.push(i-w);}if(i+w<b.length&&b[i+w]&&!L[i+w]){L[i+w]=n;st.push(i+w);}}}R.L=L;R.n=n;return R;};
const drillOf=t=>{const T_={},o=[];let c=0;for(const l of t.split('\n')){let m;if(m=/^T(\d+)C([\d.]+)$/.exec(l))T_[m[1]]=+m[2];else if(m=/^T(\d+)$/.exec(l))c=T_[m[1]]||0;else if(m=/^X([\d.-]+)Y([\d.-]+)$/.exec(l))o.push([+m[1],+m[2],c]);}return o;};
// 브레드보드 배선에서 바로 읽은 정답: 부품 핀 → 줄
const truth=()=>{syncTerms();const uf=makeUF(HL.length);for(let i=0;i<HL.length;i++)uf.u(i,baseRep[i]);for(const c of S.comps)if(c.t==='wire'){const [a,b]=pinHoles(c).map(id=>HOLES.get(id));if(a&&b)uf.u(a.i,b.i);}
 const PS=S.comps.filter(c=>c.t==='psu'||c.t==='bat').flatMap(c=>psuChs(c).filter(q=>q.on).map(q=>[c,q]));if(!PS.length){let p=null,n=null;for(const R_ of RAILS){if(R_.lv){if(p!=null)uf.u(p,R_.i);p=R_.i;}else{if(n!=null)uf.u(n,R_.i);n=R_.i;}}}else{let g=null;for(const [c,q] of PS){const i=HOLES.get(pinHoles(c)[q.m]).i;if(g!=null)uf.u(g,i);g=i;}for(const c of S.comps.filter(c=>c.t==='fg'))for(const x of fgOn(c))uf.u(g,HOLES.get(pinHoles(c)[x.g]).i);
   const F=PS.filter(([,q])=>PS.length===1||Math.abs(q.v-5)<.6).map(([c,q])=>HOLES.get(pinHoles(c)[q.p]).i);for(let i=1;i<F.length;i++)uf.u(F[0],F[i]);}
 return(bid,k)=>{const c=S.comps.find(c=>c.id===bid);return uf.f(HOLES.get(pinHoles(c)[k]).i);};};
const toPcb=()=>{SCH.parts=[];SCH.wires=[];PCB.fps=[];PCB.tr=[];PCB.vias=[];PCB.w=PCB.h=0;pcache=null;boardToSch(true);setVM('pcb');pcbSync();pcache=null;};
const verify=(nm,opt_={})=>{pcache=null;const C=pcalc(),G=pcbGerbers(),E=pcbDRC(),bad=E.filter(e=>e.k==='bad'),W=PCB.w,H=PCB.h,s=Math.min(20,Math.sqrt(9e6/(W*H))),Ls=G.layers.map(l=>label(gbr(l.data,W,H,s))),errs=[];
 for(const [i,R] of Ls.entries())if(R.bad.length)errs.push('해석 못 한 거버 '+R.bad.slice(0,3));
 const id=(l,k)=>l*1e6+k,par=new Map(),f=x=>{while(par.has(x)&&par.get(x)!==x)x=par.get(x);return x;},u=(a,b)=>{a=f(a);b=f(b);if(a!==b)par.set(a,b);};
 const holes=drillOf(G.drl);for(const [x,y] of holes){let p=null;Ls.forEach((R,l)=>{const k=R.L[R.at(x,y)];if(!k){if(G.layers[l].plane)return;errs.push(\`구멍(\${x},\${y})에 L\${l+1} 구리 없음\`);return;}if(p!=null)u(p,id(l,k));p=id(l,k);});}
 if(holes.length!==C.pads.filter(q=>!q.np).length+PCB.vias.length)errs.push('구멍 수 '+holes.length);
 const tr=truth(),n2g=new Map(),g2n=new Map();let np=0;const pr=new Map();C.pads.forEach((q,i)=>{if(q.np)return;const p=q.P.p,g=f(id(0,Ls[0].L[Ls[0].at(q.x,H-q.y)]));const pk=q.fp.key+'|'+q.k;let t=null;if(p&&p.bid&&typeof q.k==='number'){t=tr(p.bid,p.t==='seg7'&&q.k===7?2:q.k);np++;}q._g=g;q._t=t;});
 // 부품 안에서 이어진 두 다리(택트 등)는 구리 없이도 한 줄
 const pg=new Map();for(const q of C.pads){if(q.np)continue;const k=q.fp.key+'|'+q.k;if(pg.has(k))u(pg.get(k),q._g);else pg.set(k,q._g);}for(const q of C.pads)if(!q.np)q._g=f(q._g);
 const name=q=>q.P.ref+'.'+(typeof q.k==='number'?q.k+1:q.k);
 for(const q of C.pads){if(q.np||q._t==null)continue;const o=g2n.get(q._g);if(o==null)g2n.set(q._g,q);else if(o._t!==q._t)errs.push(\`단락: \${name(o)} – \${name(q)}\`);const r=n2g.get(q._t);if(r==null)n2g.set(q._t,q);else if(r._g!==q._g&&!C.rats.length)errs.push(\`끊김: \${name(r)} – \${name(q)}\`);}
 // 간격: 다른 구리까지 최소 거리(픽셀) 표본 — 층마다 덩어리 경계에서
 let near_=0;const need=Math.floor((PCB.clr-.08)*s);if(need>=1)Ls.forEach((R,l)=>{const {L,w}=R;for(let i=0;i<L.length;i++){if(!L[i])continue;for(const d of [need,need*w]){for(let e=1;e<=need;e++){const j=i+e*(d===need?1:w);if(j<L.length&&L[j]&&L[j]!==L[i]&&f(id(l,L[j]))!==f(id(l,L[i]))){near_++;break;}}}}});if(near_)errs.push('간격 모자란 화소 '+near_);
 T(\`\${nm} [\${PCB.nl}층\${Object.keys(PCB.pour).length?' 동박':''}] 패드 \${np} · 선 \${PCB.tr.length} · 비아 \${PCB.vias.length} · 안이은 \${C.rats.length} · \${PCB.w}×\${PCB.h}mm\`,!errs.length&&!bad.length&&(opt_.rats||!C.rats.length),[...new Set(errs)].slice(0,8).join(' / ')+' DRC:'+bad.slice(0,3).map(e=>e.t));return{C,G,errs};};
const load=k=>{const e=EXAMPLES[k](),A=Array.isArray(e);setVM('bb');S.power=true;loadComps(JSON.parse(JSON.stringify(A?e:e.comps)),false,A?null:e.boards);RT.clear();settle();toPcb();};
const cfg=(nl,pour,th)=>{PCB.nl=nl;PCB.inner=pDefInner(nl);PCB.pour=pour||{};PCB.tr=[];PCB.vias=[];pcache=null;};
`;
const P={};
P['기본 회로']=async()=>{
for(const k of ['gates','counter','pasa','pastr'])  {load(k);pcbAutoRoute();verify(k);}
};
P['층·동박']=async()=>{
for(const k of ['counter','t555']){load(k);cfg(2,{F:'GND',B:'GND'});pcbAutoRoute();verify(k);load(k);cfg(4);pcbAutoRoute();verify(k);load(k);cfg(1);PCB.autoL=false;pcbAutoRoute();verify(k,{rats:1});}
};
P['두 전원']=async()=>{
// 전원 두 개: 5V로 74HC04, 9V로 NE555
const cs=[{t:'psu',k:1,x:20,y:440,v:5,on:true,ch:[{v:9,on:true},{v:3.3,on:false}]},w('@1:0','tp1'),w('@1:1','tn1'),w('tn2','bn2'),w('@1:2','bp3'),IC('74HC04',4),w('a4','tp4'),w('j10','bn10'),IC('NE555',20),w('a20','bp20'),w('j20','bn20'),w('j23','bp23'),R('a30','tp31',1000)];
setVM('bb');go(cs);const ws=()=>S.comps.filter(c=>c.t==='wire').map(c=>c.pins.join('-')).sort().join();const w0=ws();toPcb();T('화면을 바꿔도 9V 전선이 그대로',ws()===w0);
const CC=pcalc(),nm=(r,k)=>{const q=CC.pads.find(q=>q.P.ref===r&&q.k===k);return q&&q.name;};T('5V 칩과 9V 칩의 전원이 따로',nm('U1',13)==='VCC'&&nm('U2',7)==='+9V',nm('U1',13)+' '+nm('U2',7));T('9V 커넥터 J2',nm('J2','s')==='+9V'&&nm('J2','g')==='GND');pcbAutoRoute();verify('두 전원');
};
P['고장 주입·편집']=async()=>{
// DRC 고장 주입: 거버 검사기(정답)와 DRC가 같은 결론인지
const base=()=>{load('counter');pcbAutoRoute();return JSON.stringify({tr:PCB.tr,vias:PCB.vias,fps:PCB.fps,w:PCB.w,h:PCB.h});};const b0=base();const rst=()=>{const o=JSON.parse(b0);Object.assign(PCB,o);pcache=null;};
const drc=()=>{pcache=null;const C=pcalc(),E=pcbDRC();return{bad:E.filter(e=>e.k==='bad').length,rats:C.rats.length,t:E.filter(e=>e.k==='bad').slice(0,1).map(e=>e.t)};};
let miss=0,n=0,fals=0;const quiet=(f)=>{const k=out.length;const r=f();out.length=k;return r;};
for(let q=0;q<30;q++){rst();const kind=q%5;let what='';if(kind===0){const i=Math.floor(rnd()*PCB.tr.length);PCB.tr.splice(i,1);what='선 하나 지움';}
 else if(kind===1){const x=rnd()*PCB.w*.7+5,y=rnd()*PCB.h*.8+4;PCB.tr.push({id:9999,l:rnd()<.5?'F':'B',w:.4,a:{x,y},b:{x:x+8,y:y+rnd()*4}});what='아무 데나 선';}
 else if(kind===2){PCB.vias.push({id:9999,x:rnd()*PCB.w*.9+3,y:rnd()*PCB.h*.9+3});what='아무 데나 비아';}
 else if(kind===3){const f=PCB.fps[Math.floor(rnd()*PCB.fps.length)];f.x=r3(f.x+1.27*(1+Math.floor(rnd()*3)));what='부품 밀기 '+f.key;}
 else{const t=PCB.tr[Math.floor(rnd()*PCB.tr.length)];t.w=2.5;what='선 굵게';}
 const d=drc(),g=quiet(()=>verify('x',{rats:1}));const real=g.errs.filter(e=>/단락|간격/.test(e));n++;if(real.length&&!d.bad){miss++;out.push('놓침 '+what+' '+real.slice(0,2)+' ');}
 // 끊김: 거버로 끊긴 연결이 있는데 rats가 0
 if(!d.rats&&g.errs.some(e=>/끊김/.test(e))){miss++;out.push('끊김 놓침 '+what+' '+g.errs);}}
T('DRC 고장 주입 '+n+'번: 거버에 있는 단락·간격·끊김을 모두 잡음',!miss,'놓침 '+miss);
// 배치 최적화 뒤 겹침 없음 + 배선
rst();PCB.tr=[];PCB.vias=[];pcache=null;const o=pcbOptimizePlace(1500);pcache=null;pcbFitBoard();pcache=null;T('배치 최적화: 겹침 없음·짧아짐',o.after<o.before&&!pcbDRC().some(e=>/겹쳐/.test(e.t)),o.before.toFixed(0)+'→'+o.after.toFixed(0));pcbAutoRoute();verify('최적화 뒤 counter');
// 둥근 모서리 + 장착 구멍 + 동박 + 회전
load('nand');PCB.rc=5;for(const [x,y] of [[8,8],[PCB.w+10,8]]){}PCB.w+=16;PCB.h+=16;for(const f of PCB.fps){f.x+=8;f.y+=8;}for(const [x,y] of [[5,5],[PCB.w-5,5],[5,PCB.h-5],[PCB.w-5,PCB.h-5]])PCB.fps.push({key:pNewMh('mh3'),x,y,rot:0});cfg(2,{B:'GND',F:'VCC'});pcbAutoRoute();const v5=verify('모서리·구멍·동박(GND/VCC)');T('NPTH 드릴 4개 3.2mm',(v5.G.npth.match(/^X/gm)||[]).length===4&&/C3\.20/.test(v5.G.npth),'');
for(const rot of [0,90,180,270]){load('nand');for(const f of PCB.fps)if(/^b/.test(f.key)){f.rot=rot;}pcache=null;PCB.w=140;PCB.h=140;let i=0;for(const f of PCB.fps){f.x=25.4+(i%3)*38.1;f.y=25.4+Math.floor(i/3)*38.1;i++;}pcache=null;pcbAutoRoute();verify('회전 '+rot);}
// 저장·불러오기
{const a=JSON.stringify(pcbData());pcbLoad(JSON.parse(a));const b=JSON.stringify(pcbData());T('저장 → 불러오기 같음',JSON.stringify({...JSON.parse(a),nextId:0,tr:JSON.parse(a).tr.map(t=>({...t,id:0})),vias:0})===JSON.stringify({...JSON.parse(b),nextId:0,tr:JSON.parse(b).tr.map(t=>({...t,id:0})),vias:0}),'');}
T('부품표 수량 합 = 부품 수',pcbBOMRows(pcalc()).reduce((s,r)=>s+r[1],0)===pcalc().fps.length);
};
// 배치를 무작위로 바꿔 가며 자동 배선: 격자에서 벗어난 패드(택트·인코더·릴레이) 옆에서도 간격 오류가 없어야 한다
P['무작위 배치 배선']=async()=>{
let bad=[],n=0;for(const k of ['pasrly','passw','sx6'])for(let i=0;i<5;i++){load(k);PCB.tr=[];PCB.vias=[];pcache=null;pcbOptimizePlace(400);pcache=null;pcbFitBoard();pcache=null;routeOnce(null,performance.now()+8000);pcache=null;n++;const E=pcbDRC().filter(e=>e.k==='bad');if(E.length)bad.push(k+' '+E[0].t);}
T('무작위 배치 '+n+'번 자동 배선: 점검 오류 0',!bad.length,bad.join(' / '));
{const left=[];for(const k of ['ledbar','passw']){load(k);pcbAutoRoute();const m=pcalc().rats.length;if(m)left.push(k+' '+m);}T('큰 회로(부품 100개)도 자동 배선으로 모두 이음',!left.length,left.join());}
};
// 큰 전류: 12V에서 1.2A씩 먹는 모터 3개 = 전원 커넥터에 3.6A. 커넥터를 가는 선(0.4mm)으로 이으면 알리고, 굵게 하면 사라진다
P['선 전류']=async()=>{
setVM('bb');go([...PSU(12),...[10,20,31].flatMap(c=>[X('adcm',['a'+c,'a'+(c+3)]),w('b'+c,'tp'+c),w('b'+(c+3),'tn'+(c+3))])]);toPcb();const hot=()=>{pcache=null;return pcbDRC().filter(e=>/허용|까지예요/.test(e.t)).length;};pcbAutoRoute();T('3.6A에 0.4mm 선 → 알림',hot()>=1,hot());for(const t of PCB.tr)t.w=2.5;T('2.5mm로 바꾸면 없음',hot()===0,hot());
load('counter');pcbAutoRoute();T('작은 회로에는 알림 없음',hot()===0,hot());
};
P['발자국']=async()=>{
// 발자국: 부품 안 패드 간격·고리 두께, 다이오드 K, 금속 캔 방향
let worst=[];for(const [k,d] of [...Object.entries(PX).map(([k])=>['px',k]),...Object.keys(CHIPS).map(k=>['ic',k]),...['res','led','cap','sw','btn','clk','led3','seg7'].map(k=>[k,k]),...Object.keys(GATES).map(k=>['gate',k])]){const p={t:k,id:1,kind:d,chip:d};if(k==='px'&&PX[d].sub==='blk')continue;const D=fpDef(p);
 for(let i=0;i<D.pads.length;i++){const a=D.pads[i];if(!a.np&&(a.d-a.dr)/2<.24)worst.push(d+' 고리 '+((a.d-a.dr)/2).toFixed(2));for(let j=i+1;j<D.pads.length;j++){const b=D.pads[j];if(a.k===b.k)continue;const g=dPadPad({...a,r:a.d/2},{...b,r:b.d/2});if(g<.3)worst.push(`${d} ${a.k}-${b.k} 간격 ${g.toFixed(2)}`);}}
 if(k!=='clk'&&new Set(D.pads.filter(q=>typeof q.k==='number').map(q=>q.k)).size!==(k==='px'?PX[d].pins.length-(d==='enc'?1:0):k==='ic'?CHIPS[d].pins.length:new Set(D.pads.map(q=>q.k)).size))worst.push(d+' 핀 수');}
T('발자국 간격·고리·핀 수',!worst.length,worst.join(' / '));

// 치수(표준 외형): 금속 캔은 위에서 보아 탭 옆부터 시계 반대 방향, TO-3은 다리 줄과 구멍 줄이 직각, 다이오드 사각 패드 = K, 릴레이·퓨즈·헤더 구멍
const at=(k,i)=>{const q=fpDef({t:'px',kind:k,id:1}).pads.filter(q=>q.k===i)[0];return q;};
for(const k of ['q2222m','qp39']){const [a,b,c]=[0,1,2].map(i=>at(k,i)),cr=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);T(k+' 위에서 보아 E→B→C 시계 반대 방향',cr<0,cr);}
{const a=at('q3055',0),b=at('q3055',1),h=fpDef({t:'px',kind:'q3055',id:1}).pads.filter(q=>q.k===2);T('TO-3: 다리 10.92mm, 구멍 30.2mm, 서로 직각, 1.8mm 치우침',near(Math.abs(a.y-b.y),10.92,.02)&&near(a.x,b.x,.01)&&near(h[1].x-h[0].x,30.2,.1)&&near(h[0].y,h[1].y,.01)&&near((h[0].x+h[1].x)/2-a.x,1.8,.1));}
T('다이오드 사각 패드 = 캐소드',['d4148','d4007','dz51','dzref'].every(k=>at(k,1).sq&&!at(k,0).sq));
T('구멍: 핀 헤더 1.0 · TO-220 1.1 · DO-41 1.1mm 이상',at('sjoy',0).dr>=1&&at('qtip',0).dr>=1.1&&at('d4007',0).dr>=1.1&&fpDef({t:'gate',kind:'AND',id:1}).pads[0].dr>=1);
{const D=fpDef({t:'px',kind:'rlyd',id:1}).pads;T('DIP 릴레이 = 16핀 자리 1·4·6·8',[0,1,2,3].map(i=>Math.round((D[i].x-D[0].x)/2.54)).join()==='0,3,5,7');}
};
P['화면 바꾸기']=async()=>{
setPaused(false);const ws=()=>S.comps.filter(c=>c.t==='wire').map(c=>c.pins.join('-')).sort();const bad=[];
for(const k of Object.keys(EXAMPLES)){if(k==='zall')continue;const e=EXAMPLES[k](),A=Array.isArray(e);setVM('bb');S.power=true;SCH.parts=[];SCH.wires=[];SCH.link=true;SCH.sig='';loadComps(JSON.parse(JSON.stringify(A?e:e.comps)),false,A?null:e.boards);commit(true);const a=ws();setVM('sch');const b=ws(),del=a.filter(x=>!b.includes(x)),add=b.filter(x=>!a.includes(x));if(del.length||add.length)bad.push(k+' 빠짐 '+del.slice(0,5)+' 생김 '+add.slice(0,5)+' ('+del.length+'/'+add.length+')');}
T('회로도를 보기만 해도 배선이 그대로',!bad.length,'\n  '+bad.join('\n  '));
};
(async()=>{const b=await chromium.launch();let n=0,bad=0;
  const run=async([name,f])=>{const p=await b.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));await p.goto('file://'+path.join(__dirname,'../../index.html'));await p.waitForTimeout(900);
    let r;try{r=await p.evaluate('(async()=>{'+LIB.replace(/\\([`$])/g,'$1')+'\nawait ('+f+')();return out;})()');}catch(e){r=['BAD 실행 오류  '+e.message.slice(0,300)];}await p.close();
    if(er.length)r.push('BAD 페이지 오류  '+er);for(const x of r){n++;const q=x.startsWith('BAD');if(q)bad++;if(V||q)console.log(`[${name}] ${x}`);}};
  const L=Object.entries(P);await Promise.all([0,1].map(async k=>{for(let i=k;i<L.length;i+=2)await run(L[i]);}));await b.close();
  console.log(`PCB ${n}개 확인: 통과 ${n-bad}, 불일치 ${bad} ${bad?'FAIL':'PASS'}`);process.exit(bad?1:0);})();
