// 오실로스코프 주파수 재기: 느린 클럭(화면에 한 주기도 안 들어와도) · 주기·듀티 · 함수 발생기 kHz(샘플보다 빠름 → 카운터) · 화면 위 표시 · kHz 단위 · 번역
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(800);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);});
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
T('단위',await p.evaluate(()=>[fmtHz(1),fmtHz(50),fmtHz(1000),fmtHz(25000),fmtHz(2e6),fmtPer(1),fmtPer(.001),fmtPer(2e-5)].join()==='1.00Hz,50.0Hz,1.00kHz,25.0kHz,2.00MHz,1.00s,1.00ms,20.0µs'),await p.evaluate(()=>[fmtHz(1),fmtHz(50),fmtHz(1000),fmtHz(25000),fmtHz(2e6),fmtPer(1),fmtPer(.001),fmtPer(2e-5)].join()));
// 1) 2Hz 클럭을 CH1에, 시간/칸 0.01초(화면 0.1초 = 주기보다 짧음)
await p.evaluate(()=>{S.power=true;loadComps([{t:'clk',pins:['a5'],hz:2},{t:'osc',k:2,x:0,y:470,tdiv:.01},{t:'wire',pins:['@2:0','b5']},{t:'wire',pins:['@2:4','tn20']}],true,[{id:1,type:'full',x:0,y:0}]);settle();render();});
await p.waitForTimeout(2600);
let m=await p.evaluate(()=>{const c=S.comps.find(x=>x.t==='osc');const o=oscTrace(c);return{meas:o.meas[0],fq:o.fq[0],scr:document.querySelector('#gC .of1').textContent};});
T('느린 클럭도 잼(화면보다 긴 주기)',/^2\.00Hz · 주기 500ms · 듀티 50% · 5.0Vpp/.test(m.meas),JSON.stringify(m));T('화면 위 주파수 표시',m.scr==='2.00Hz');
// 2) 함수 발생기 1kHz 구형파 듀티 25%: 20ms 샘플로는 못 잡지만 카운터처럼 정확히
await p.evaluate(()=>{const fg=S.comps.find(x=>x.t==='clk');S.comps=S.comps.filter(x=>x!==fg);S.comps.push({id:S.nextId++,t:'fg',k:9,x:330,y:470,wave:'sq',hz:1000,vpp:5,off:0,duty:25,ph:0,on:true,ch:FG2(),pins:[]});loadComps(JSON.parse(JSON.stringify(S.comps.map(c=>{const o=Object.assign({},c);if(o.t==='fg'){delete o.pins;}return o;}))),true,[{id:1,type:'full',x:0,y:0}]);});
await p.evaluate(()=>{const g=S.comps.find(x=>x.t==='fg');const w=S.comps.filter(x=>x.t==='wire');S.comps.push({id:S.nextId++,t:'wire',pins:[g.pins[0],'a5']},{id:S.nextId++,t:'wire',pins:[g.pins[1],'tn22']});commit(true);settle();render();});
await p.waitForTimeout(1500);
m=await p.evaluate(()=>{const c=S.comps.find(x=>x.t==='osc');const o=oscTrace(c);return{meas:o.meas[0],fq:o.fq[0]};});
T('1kHz 함수 발생기 → 1.00kHz · 주기 1.00ms · 듀티 25%',/^1\.00kHz · 주기 1\.00ms · 듀티 25%/.test(m.meas),JSON.stringify(m));
await p.selectOption('#langSel','en');await p.waitForTimeout(400);
T('번역',await p.evaluate(()=>/^CH1 1\.00kHz · period 1\.00ms · duty 25%/.test(document.querySelector('#gC .om1').textContent)),await p.evaluate(()=>document.querySelector('#gC .om1').textContent));
await p.selectOption('#langSel','ko');
// 3) 예제 ⑩ 그대로 동작
await p.evaluate(()=>{const ex=EXAMPLES.scope();S.power=true;loadComps(Array.isArray(ex)?ex:ex.comps,false,Array.isArray(ex)?null:ex.boards);commit(true);});await p.waitForTimeout(2500);
m=await p.evaluate(()=>{const c=S.comps.find(x=>x.t==='osc');const o=oscTrace(c);return o.meas;});T('예제 ⑩ 채널마다 Hz',m.filter(x=>/Hz/.test(x)).length>=1,JSON.stringify(m));
for(const [k,ok,mm] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+mm);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'osc-freq PASS':'osc-freq FAIL');await b.close();})();
