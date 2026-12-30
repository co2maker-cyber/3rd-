// 브레드보드·PCB 무작위 편집: 지우기·복제·옮기기·보드 추가/돌리기/바꾸기/지우기·화면 오가기·저장하고 다시 열기, PCB 돌리기·배선·층·지우기
// 할 때마다: 구멍이 겹치지 않고, 취소·다시가 그대로 되돌리고, 화면만 바꿔서는 보드가 안 바뀌고, 다시 연 파일의 연결·PCB가 같다
// (잡았던 것: 1번 보드를 지운 회로를 열면 부품이 모두 사라짐, 빈 핀(NC)에 꽂은 전선이 회로도로 바꾸면 사라짐)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[],all=[];
const job=async(kind,RUN)=>{const p=await b.newPage({viewport:{width:1300,height:850}});p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
all.push(...await p.evaluate(async([kind,RUN])=>{const out=[];
const load=k=>{const e=EXAMPLES[k](),A=Array.isArray(e);setVM('bb');S.power=true;loadComps(JSON.parse(JSON.stringify(A?e:e.comps)),false,A?null:e.boards);RT.clear();settle();toPcb();};
const toPcb=()=>{SCH.parts=[];SCH.wires=[];PCB.fps=[];PCB.tr=[];PCB.vias=[];PCB.w=PCB.h=0;pcache=null;boardToSch(true);setVM('pcb');pcbSync();pcache=null;};
if(kind==='bb'){
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const netS=()=>{settle();const m=new Map();for(const c of S.comps){if(c.t==='wire')continue;pinHoles(c).forEach((h,i)=>{const H=HOLES.get(h);if(!H)return;const n=SIM.netOf[H.i];if(!m.has(n))m.set(n,[]);m.get(n).push((c.chip||c.kind||c.t)+'@'+h+'#'+i);});}return[...m.values()].map(a=>a.sort().join()).sort().join('|');};
const cs=()=>JSON.stringify(S.comps),pd=()=>{const d=JSON.parse(JSON.stringify(pcbData()));delete d.nextId;d.fps=d.fps.map(f=>[f.key.replace(/^b\d+/,'b'),f.x,f.y,f.rot].join()).sort();d.tr=d.tr.map(t=>[t.l,t.w,t.a.x,t.a.y,t.b.x,t.b.y].join()).sort();d.vias=d.vias.map(v=>v.x+','+v.y).sort();return JSON.stringify(d);};
const inv=()=>{const o=new Map();for(const c of S.comps)for(const h of pinHoles(c)){if(isTerm(h))continue;if(!HOLES.has(h))return'없는 구멍 '+c.t+' '+h;if(o.has(h))return'구멍 겹침 '+h+' '+c.t+'/'+o.get(h);o.set(h,c.t);}for(const c of S.comps)for(const q of c.pts||[])if(!Number.isFinite(q.x)||!Number.isFinite(q.y))return'NaN 전선';return'';};
for(const [st,ex] of RUN){const r=(s=>()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;})(st*977+5),pick=a=>a[Math.floor(r()*a.length)];load(ex);hist.length=0;fut.length=0;const log=[];
 for(let i=0;i<40&&!log.length;i++){const x=r();let op='';if(S.comps.filter(c=>c.t!=='wire').length<3)break;const b4=snap(),n0=hist.length;const sels=n=>{SEL.clear();const L=S.comps;for(let k=0;k<n;k++)SEL.add(pick(L).id);sel={type:'comp',id:[...SEL][0]};};
  try{if(x<.15){op='삭제';sels(1+Math.floor(r()*3));delSel();}else if(x<.35){op='복제';sels(1+Math.floor(r()*3));dupSel();}else if(x<.6){op='옮기기';sels(1+Math.floor(r()*4));nudge(pick([0,0,1,-1]),pick([1,-1,2,-3,5]));}
   else if(x<.66){op='보드 추가';if(S.boards.length<4)addBoard(pick(['full','half','mini'].filter(k=>BTYPES[k])),pick(['right','below']));}else if(x<.72){op='보드 회전';rotateBoard(pick(S.boards).id,pick([90,-90,180]));}
   else if(x<.77){op='보드 종류';changeBoardType(pick(S.boards).id,pick(Object.keys(BTYPES)));}else if(x<.8){op='보드 삭제';if(S.boards.length>1)deleteBoard(pick(S.boards).id);}
   else if(x<.9){op='회로도·PCB 오가기';const a=cs();setVM('sch');setVM('pcb');if(r()<.5&&!pcalc().rats.length===false&&S.comps.length<90)pcbAutoRoute();setVM('bb');if(cs()!==a)log.push('화면만 바꿨는데 보드가 바뀜');}
   else {op='저장·불러오기';setVM('sch');setVM('pcb');setVM('bb');const n=netS(),p0=pd(),a=cs(),d=JSON.parse(JSON.stringify(circuitData()));loadComps([],false);const pr=loadComps(d.comps,false,d.boards);schLoadIf(d.sch,d.comps);pcbLoadIf(d.pcb);await sleep(5);
     if(S.comps.length!==d.comps.length)log.push('불러오니 부품 수 '+d.comps.length+'→'+S.comps.length+' 보드 '+JSON.stringify(d.boards)+' 지금 '+JSON.stringify(S.boards)+' '+JSON.stringify(d.comps[0]));else if(netS()!==n)log.push('불러오니 연결 다름');setVM('sch');setVM('pcb');setVM('bb');if(pd()!==p0){const q=JSON.parse(p0),z=JSON.parse(pd());log.push('불러오니 PCB 다름 '+Object.keys(q).filter(k=>JSON.stringify(q[k])!==JSON.stringify(z[k])).map(k=>k+JSON.stringify(q[k]).slice(0,160)+'→'+JSON.stringify(z[k]).slice(0,160)));}}
  }catch(e){log.push(op+' 예외 '+e.message+' '+String(e.stack).split('\n')[1]);}
  const v=inv();if(v)log.push(op+': '+v);if(hist.length>n0&&!/오가기|불러/.test(op)){const a=snap();for(let k=hist.length;k>n0;k--)undo();const f=t=>{const o=JSON.parse(t);return JSON.stringify([o.comps,o.boards]);};if(f(snap())!==f(b4))log.push(op+': 취소해도 다름');while(fut.length)redo();if(f(snap())!==f(a))log.push(op+': 다시 다름');}
  for(let k=0;k<log.length;k++)log[k]='#'+i+' '+log[k];}
 out.push((log.length?'BAD ':'ok  ')+st+' '+ex+' '+log.join(' / ').slice(0,700));}

{load('ls90');S.comps.push({t:'wire',pins:['g7','j25'],id:S.nextId++});commit(true);const n=S.comps.length;setVM('sch');setVM('bb');out.push((S.comps.length===n?'ok  ':'BAD ')+'빈 핀에 꽂은 전선이 회로도로 바꿔도 남음');}
{load('dff');addBoard('full','below');const c=S.comps.filter(c=>c.t==='res')[0],id=S.boards[1].id;S.comps=[{t:'res',pins:[id+':e5',id+':f5'],ohms:330,id:1}];S.nextId=2;commit(true);deleteBoard(1);const d=JSON.parse(JSON.stringify(circuitData()));loadComps(d.comps,false,d.boards);out.push((S.comps.length===1?'ok  ':'BAD ')+'1번 보드를 지운 회로를 다시 열어도 부품이 남음');}
{load('dff');setVM('sch');const c=S.comps.find(c=>c.t==='btn'),p=SCH.parts.find(p=>p.bid===c.id),k=pinHoles(c).findIndex(h=>isRail(HOLES.get(h).r)),w=SCH.wires.find(w=>(w.a.p===p.id&&w.a.k===k)||(w.b.p===p.id&&w.b.k===k)),t0=toast,m=[];toast=x=>{m.push(x);};ssel={type:'wire',id:w.id};schDelSel();toast=t0;setVM('bb');out.push((m.some(x=>/바로 꽂혀/.test(x))?'ok  ':'BAD ')+'전원 줄에 바로 꽂힌 다리의 선을 회로도에서 지우면 알려 줌 '+m);}
}else{
// PCB 편집 무작위
for(const [st,ex] of RUN){const r=(s=>()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;})(st*977+5),pick=a=>a[Math.floor(r()*a.length)];load(ex);toPcb();phist.length=0;pfut.length=0;const log=[];const st_=()=>{const d=pcbData();delete d.nextId;d.tr=d.tr.map(t=>[t.l,t.w,t.a,t.b]);d.vias=d.vias.map(v=>[v.x,v.y]);return JSON.stringify([d,SCH.parts.map(p=>[p.id,p.t,p.x,p.y]),SCH.wires.length]);};
 for(let i=0;i<35&&!log.length;i++){const x=r();let op='';const b4=st_(),e0=(pcache=null,pcbDRC().filter(e=>e.k==='bad').length),n0=phist.length;try{
  if(x<.2){op='돌리기';psel={type:'fp',key:pick(PCB.fps).key};pRot();}else if(x<.35){op='자동 배선';if(pcalc().rats.length)pcbAutoRoute();}else if(x<.45){op='선 지우기';if(PCB.tr.length){psel={type:'seg',id:pick(PCB.tr).id};pDel();}}
  else if(x<.52){op='층';pSetNL(pick([1,2,4,6]));}else if(x<.62){op='자동 배치';pPush();pcbAutoPlace(null,true);pCommit();}else if(x<.7){op='부품 지우기';psel={type:'fp',key:pick(PCB.fps).key};if(PCB.fps.length>4)pDelFp();}
  else if(x<.78){op='크기 맞춤';pAction('fitb');}else if(x<.86){op='비아 지우기';if(PCB.vias.length){psel={type:'via',id:pick(PCB.vias).id};pDel();}}
  else{op='거버';const G=pcbGerbers();if(G.layers.some(l=>/NaN|undefined|Infinity/.test(l.data))||/NaN|undefined/.test(G.drl))log.push('거버에 이상한 값');}
  pcache=null;const C=pcalc();if(PCB.fps.some(f=>!Number.isFinite(f.x)||!Number.isFinite(f.y)))log.push('NaN');const nb=new Set(C.pads.filter(q=>q.P.p&&q.P.p.bid).map(q=>q.P.p.bid));for(const b of nb)if(!compById(b))log.push('보드에 없는 부품 '+b);
  if(S.comps.filter(c=>c.t!=='wire'&&!INST.has(c.t)).some(c=>!SCH.parts.some(p=>p.bid===c.id)))log.push('회로도에 없는 보드 부품');
  if(phist.length>n0){const a=st_();let k=phist.length-n0;while(k--)pUndo();if(st_()!==b4)log.push(op+': 취소해도 다름');while(pfut.length)pRedo();if(st_()!==a)log.push(op+': 다시 다름');}
  if(op==='자동 배선'&&!log.length){pcache=null;const E=pcbDRC().filter(e=>e.k==='bad');if(E.length&&!e0)log.push('DRC '+E[0].t);}
 }catch(e){log.push(op+' 예외 '+e.message+String(e.stack).split('\n')[1]);}for(let k=0;k<log.length;k++)log[k]='#'+i+' '+op+' '+log[k];}
 out.push((log.length?'BAD ':'ok  ')+'PCB '+st+' '+ex+' '+log.join(' / ').slice(0,500));}

}
return out;},[kind,RUN]));await p.close();};
await Promise.all([job('bb',[[1,'counter'],[2,'dff'],[3,'t555']]),job('bb',[[9,'cnt20'],[12,'paana']]),job('bb',[[11,'ls90'],[22,'pastr']]),job('pcb',[[1,'counter'],[2,'dff'],[6,'paana'],[10,'pasdio']])]);
for(const l of all)console.log(l);console.log('errors',errs);console.log(all.some(x=>/^BAD/.test(x))||errs.length?'board-fuzz FAIL':'board-fuzz PASS');await b.close();})();
