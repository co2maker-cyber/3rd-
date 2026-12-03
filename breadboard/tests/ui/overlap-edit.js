// 손으로 꽂기·키보드로 옮기기·붙여넣기·회로도→브레드보드에서 부품 몸통이 겹치지 않는지
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.goto('file://'+require('path').resolve(__dirname,'../../index.html'));await p.waitForTimeout(900);
const bad=[];
const r=await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);
 S.comps=[];commit(true);setTool('res');const H=k=>HOLES.get([...HOLES.keys()].find(x=>x.endsWith(k)&&!x.includes('@')));
 pending=null;place(H('c10'));place(H('c16'));setTool('res');pending=null;place(H('b12'));place(H('d14'));
 const ts=S.comps.map(c=>c.t).join();
 const o={hand:overlapPairs(),n:S.comps.length,ts,pins:S.comps.map(c=>c.pins.join('-')).join(' ')};SEL.clear();SEL.add(S.comps[0].id);nudge(-1,0);nudge(1,0);o.nudge=overlapPairs();
 pasteList(JSON.parse(JSON.stringify(S.comps)));o.paste=overlapPairs();o.n2=S.comps.length;return o;});
if(r.hand.length||r.nudge.length||r.paste.length||r.n<2||r.n2<=r.n)bad.push('edit '+JSON.stringify(r));
const exs=await p.evaluate(()=>[...$('ex').options].map(o=>o.value).filter(v=>v&&v!=='zall'&&!v.startsWith('__')));
for(const ex of exs){const P=await p.evaluate(async ex=>{$('ex').value=ex;$('ex').onchange();await new Promise(r=>setTimeout(r,30));boardToSch(true);schToBoard();return overlapPairs().filter(x=>!x.includes('보드'));},ex);
 if(P.length)bad.push(ex+': '+P.join(', '));}
if(errs.length)bad.push('errors '+errs.slice(0,3).join(' | '));
console.log(JSON.stringify(r));console.log(bad.join('\n'));console.log(bad.length?'overlap-edit FAIL':'overlap-edit PASS');await b.close();})();
