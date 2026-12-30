// 회로도 무작위 편집(부품·선 넣기, 지우기, 돌리기, 취소·다시): 할 때마다 브레드보드 연결이 회로도와 같은지, 취소·다시가 그대로 되돌리는지
// 씨앗 5·9 = 클럭을 VCC에 이었을 때 전원 줄, 28 = 지운 부품 자리에 남은 전선에 새 칩이 걸리던 것
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const all=[];
await Promise.all([[5,16],[9,28],[1,2,3],[13,21]].map(async SEEDS=>{const p=await b.newPage({viewport:{width:1300,height:850}});p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
all.push(...await p.evaluate(SEEDS=>{const out=[],B=[{id:1,type:'full',x:0,y:0}];$('ex').value='counter';$('ex').onchange();const cs0=JSON.parse(JSON.stringify(S.comps));
const P=S=>JSON.stringify({p:SCH.parts.map(p=>[p.id,p.t,p.x,p.y,p.rot,p.ohms]),w:SCH.wires.map(w=>[w.id,w.a,w.b])});
const bsig=()=>boardSig();
const eq=()=>{ // 회로도 넷 vs 보드 넷: 핀 쌍 비교
 const N=schNets(false),pw=new Map();let v=null,g=null;const par={};for(const p of SCH.parts){if(p.t==='vcc')pw.set(N.net(p.id,0),'V');if(p.t==='gnd')pw.set(N.net(p.id,0),'G');}if(SCH.parts.some(p=>p.t==='vcc'&&pw.get(N.net(p.id,0))==='G')||SCH.parts.some(p=>p.t==='gnd'&&pw.get(N.net(p.id,0))==='V'))return[];   /* 회로도에서 VCC와 GND를 이어 버린(단락) 상태는 비교하지 않음 */
 
 const uf=makeUF(HL.length);for(let i=0;i<HL.length;i++)uf.u(i,baseRep[i]);for(const c of S.comps)if(c.t==='wire'){const [x,y]=c.pins.map(h=>HOLES.get(h));if(x&&y)uf.u(x.i,y.i);}
 const BP=boardPower(i=>uf.f(i),new Set(SCH.parts.filter(p=>p.t==='clk'&&p.bid&&pw.has(N.net(p.id,0))).map(p=>p.bid))),a2b=new Map(),b2a=new Map(),bad=[];
 for(const p of SCH.parts){if(isSchSym(p))continue;const c=compById(p.bid);if(!c){bad.push('보드에 없음 '+p.t);continue;}const hs=pinHoles(c);for(const q of symOf(p).pins){const h=HOLES.get(hs[q.k]);if(!h)continue;if(c.t==='ic'){const nm=CHIPS[c.chip].pins[q.k];if(nm===CHIPS[c.chip].vcc||nm===CHIPS[c.chip].gnd)continue;}const n=N.net(p.id,q.k),A=pw.get(n)||'n'+n,u=uf.f(h.i),Bb=BP.plus.has(u)?'V':BP.minus.has(u)?'G':'b'+u;
  if(!a2b.has(A))a2b.set(A,new Set());a2b.get(A).add(Bb);if(!b2a.has(Bb))b2a.set(Bb,new Set());b2a.get(Bb).add(A);}}
 for(const [k,s] of a2b)if(s.size>1)bad.push('회로도에서 이어졌는데 보드는 끊김 '+k+':'+[...s]);for(const [k,s] of b2a)if(s.size>1)bad.push('보드에서만 이어짐 '+k+':'+[...s]);return bad;};
const toast0=toast;let notes=[];toast=m=>{notes.push(m);};
const kinds=['res','led','ic:74HC00','ic:74HC74','cap','btn','sw','vcc','gnd','lbl','seg7','px:q3904','diode','clk'].filter(t=>{try{const o=schNew(t);return o&&(isSchSym(o)||symOf(o).pins.length);}catch(e){return false;}});
out.push('종류 '+kinds);const seen=new Map();
for(const st of SEEDS){const r=(s=>()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;})(st*977+5),pick=a=>a[Math.floor(r()*a.length)];
 loadComps(st%2?[]:JSON.parse(JSON.stringify(cs0)),true,B);SCH.parts=[];SCH.wires=[];SCH.link=true;SCH.sig='';setVM('sch');shist.length=0;sfut.length=0;const start=P();const log=[];const stack=[P()];
 for(let i=0;i<45;i++){notes=[];const x=r();let op='';const n0=shist.length,b4=P(),b4b=bsig();
  try{if(x<.35||SCH.parts.length<3){const t=pick(kinds);op='add '+t;schAddPart(t,Math.round(r()*600),Math.round(r()*500));}
  else if(x<.75){const a=pick(SCH.parts),b_=pick(SCH.parts),qa=pick(symOf(a).pins),qb=pick(symOf(b_).pins);op='wire '+a.t+a.id+'.'+qa.k+'-'+b_.t+b_.id+'.'+qb.k;schAddWire({p:a.id,k:qa.k},{p:b_.id,k:qb.k});}
  else if(x<.83&&SCH.wires.length){const w_=pick(SCH.wires);ssel={type:'wire',id:w_.id};op='delwire';schDelSel();}
  else if(x<.9){const p=pick(SCH.parts);ssel={type:'part',id:p.id};op='del '+p.t;schDelSel();}
  else if(x<.95){const p=pick(SCH.parts);ssel={type:'part',id:p.id};op='rot '+p.t;schRotSel();}
  else {op='undo-redo';if(shist.length){const a=P(),ab=bsig();sUndo();sRedo();if(P()!==a)log.push('다시 하면 다름');if(bsig()!==ab)log.push('다시 하면 보드 다름');}}
  }catch(e){log.push(op+' 예외 '+e.message);}
  if(shist.length>n0&&op!=='undo-redo'){const a=P(),ab=bsig();sUndo();if(P()!==b4)log.push(op+': 취소해도 회로도 다름');if(bsig()!==b4b)log.push(op+': 취소해도 보드 다름');sRedo();if(P()!==a)log.push(op+': 다시 다름');}
  const bad=eq();if(bad.length&&!notes.some(m=>/반영|빈자리|없어요|끊을 수/.test(m))){log.push('#'+i+' '+op+' → '+bad[0]+' 알림:'+notes.join('/')+' '+S.comps.filter(c=>c.t!=='wire').map(c=>c.t+c.id+'@'+(c.pins||c.col)).join(' '));break;}
  if(bad.length){break;}
 }
 for(const l of log.slice(0,3))out.push('BAD 씨앗 '+st+' '+l);if(!log.length)seen.set('ok',(seen.get('ok')||0)+1);}
out.push('깨끗한 씨앗 '+(seen.get('ok')||0)+'/'+SEEDS.length);

return out;},SEEDS));}));
for(const l of all)console.log(l);console.log('errors',errs);console.log(all.some(x=>/^BAD/.test(x))||errs.length?'sch-fuzz FAIL':'sch-fuzz PASS');await b.close();})();
