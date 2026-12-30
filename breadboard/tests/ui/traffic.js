// ⓢ6 신호등(UNO + 74LS193 다운 카운터 + 74LS47 + 7세그 + LED 3개): 초록 9→0 → 노랑 → 빨강 9→0 → 초록
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);$('ex').value='sx6';$('ex').onchange();});await p.waitForTimeout(1500);
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
const info=await p.evaluate(()=>{const a=S.comps.find(c=>c.t==='auno3'),R=ARDRUN.get(a.id);return{opt:[...$('ex').options].some(o=>o.value==='sx6'),code:!!a.code,run:!!(R&&R.on),err:R&&R.err,
  chips:S.comps.filter(c=>c.t==='ic').map(c=>c.chip).sort(),leds:S.comps.filter(c=>c.t==='led').map(c=>c.color).sort(),bad:(SIM.warns||[]).filter(w=>w[0]==='bad'||w[0]==='warn').map(w=>w[1])};});
T('예제 메뉴에 ⓢ6, 코드가 돌아감',info.opt&&info.code&&info.run&&!info.err,JSON.stringify(info));
T('74LS193·74LS47, LED 초록·빨강·노랑',JSON.stringify(info.chips)==='["74LS193","74LS47"]'&&JSON.stringify(info.leds)==='["green","red","yellow"]',JSON.stringify(info));
T('칩마다 0.1µF 바이패스 2개',await p.evaluate(()=>S.comps.filter(c=>c.t==='cap'&&c.farad===1e-7).length===2));
T('회로 점검 경고 없음',!info.bad.length,JSON.stringify(info.bad));
const DIG={'abcdef':0,'bc':1,'abdeg':2,'abcdg':3,'bcfg':4,'acdfg':5,'acdefg':6,'cdefg':6,'abc':7,'abcdefg':8,'abcdfg':9,'abcfg':9};
// 시험은 빠르게: TICK 1초 → 0.25초, 노란불 2초 → 0.6초로 바꿔 다시 올림
await p.evaluate(()=>{const a=S.comps.find(c=>c.t==='auno3');a.code=a.code.replace('TICK = 1000','TICK = 250').replace('YELLOW = 2000','YELLOW = 600');ardStart(a);});
const st=()=>p.evaluate(D=>{const c=S.comps.find(c=>c.t==='seg7');const o=SIM.seg.get(c.id)||{};const k='abcdefg'.split('').filter(x=>o[x]).join('');
  const L=S.comps.filter(c=>c.t==='led').filter(l=>(SIM.led.get(l.id)||{}).lit).map(l=>l.color[0].toUpperCase()).join('');return (k in D?D[k]:'?'+k)+L;},DIG);
// 한 바퀴가 다 돌 때까지 본다(컴퓨터가 바쁘면 9초보다 더 걸림)
const seen=[];const t0=Date.now();while(Date.now()-t0<9000||(!/0R 9G/.test(seen.join(' '))&&Date.now()-t0<40000)){const s=await st();if(seen[seen.length-1]!==s)seen.push(s);await p.waitForTimeout(40);}
const j=seen.join(' ');
T('초록 9→0 차례로',/9G 8G 7G 6G 5G 4G 3G 2G 1G 0G/.test(j),j);
T('초록 0 → 노랑 → 빨강 9→0 → 다시 초록 9',/0G 0Y 9R 8R 7R 6R 5R 4R 3R 2R 1R 0R 9G/.test(j),j);
const iGRY=seen.findIndex(s=>/G/.test(s)&&/Y/.test(s)&&/R/.test(s)),iG=seen.findIndex(s=>/^9G$/.test(s));
T('켤 때 세 불이 함께 한 번 켜짐(켜짐 표시), 그 뒤로는 한 번에 하나만',iGRY>=0&&iGRY<iG&&seen.filter(s=>/^\d[RYG]{3}$/.test(s)).length===1&&seen.slice(iG).every(s=>/^\d[GYR]$/.test(s)),j);
const ser=await p.evaluate(()=>ARDRUN.get(S.comps.find(c=>c.t==='auno3').id).ser);T('시리얼에 GREEN·YELLOW·RED, 점검 안내(?) 없음',/GREEN 9 8 7 6 5 4 3 2 1 0[\s\S]*YELLOW[\s\S]*RED 9/.test(ser)&&!/\(\?\d/.test(ser)&&/SELF TEST OK/.test(ser)&&!/0 대신/.test(ser),JSON.stringify(ser.slice(0,200)));
// 시뮬레이터에서 펄스를 놓치던 경우 두 가지: ① 화면을 끄는(드래그) 동안 ② LOW→HIGH 사이 지연 없는 아주 짧은 펄스. 둘 다 9→0까지 가야 함
const run2=async(mod,dragOn)=>{await p.evaluate(([mod])=>{const a=S.comps.find(c=>c.t==='auno3');a.code=SXCODE.tl.replace('TICK = 1000','TICK = 250').replace('YELLOW = 2000','YELLOW = 600');if(mod)a.code=a.code.replace('digitalWrite(pin, LOW); delay(50);','digitalWrite(pin, LOW);');ardStart(a);},[mod]);
  if(dragOn)await p.evaluate(()=>{drag={kind:'mid',id:-1,k:0,moved:false};});
  const sq=[];const t2=Date.now();while(Date.now()-t2<4800||(!/G [\s\S]*0G [\s\S]*0Y/.test(sq.join(' '))&&Date.now()-t2<25000)){const s=await st();if(sq[sq.length-1]!==s)sq.push(s);await p.waitForTimeout(30);}
  if(dragOn)await p.evaluate(()=>{drag=null;});return{sq:sq.join(' '),ser:await p.evaluate(()=>ARDRUN.get(S.comps.find(c=>c.t==='auno3').id).ser)};};
let r2=await run2(false,true);T('화면을 끄는 동안에도 펄스를 놓치지 않음(9→…→1→0)',/GREEN 9 8 7 6 5 4 3 2 1 0/.test(r2.ser),JSON.stringify(r2.ser.slice(0,140)));
r2=await run2(true,false);T('LOW→HIGH 바로 붙은 아주 짧은 펄스도 셈(9→…→1→0)',/GREEN 9 8 7 6 5 4 3 2 1 0/.test(r2.ser)&&/2G 1G 0G/.test(r2.sq),r2.sq+' | '+JSON.stringify(r2.ser.slice(0,140)));
// 실물에서 흔한 실수 1: UP·DOWN을 바꿔 꽂음(D2 → UP 5번, DOWN 4번 → 5V) → 9 다음 10(이상한 모양)…15(꺼짐). 자가 점검이 알려 줌
const sw=await p.evaluate(async()=>{const ic=S.comps.find(c=>c.chip==='74LS193'),hs=pinHoles(ic),D=CHIPS['74LS193'],dn=hs[D.idx.DOWN],up=hs[D.idx.UP];
  const col=h=>h.replace(/^\D+/,''),wd=S.comps.find(c=>c.t==='wire'&&String(c.pins[0]).startsWith('@5:')&&col(c.pins[1])===col(dn)&&/^[f-j]/.test(c.pins[1])),wu=S.comps.find(c=>c.t==='wire'&&c.pins.some(x=>/^[f-j]/.test(x)&&col(x)===col(up))&&c.pins.some(x=>/^bp/.test(x)));
  const keepD=wd.pins[1],keepU=wu.pins.find(x=>/^[f-j]/.test(x));wd.pins[1]='h'+col(up);wu.pins[wu.pins.indexOf(keepU)]='h'+col(dn);commit(true);
  const a=S.comps.find(c=>c.t==='auno3');a.code=a.code.replace('TICK = 1000','TICK = 250').replace('YELLOW = 2000','YELLOW = 600');ardStart(a);
  await new Promise(r=>setTimeout(r,1500));const ser=ARDRUN.get(a.id).ser;wd.pins[1]=keepD;wu.pins[wu.pins.indexOf('h'+col(dn))]=keepU;commit(true);return ser;});
T('자가 점검: UP·DOWN 바뀌면 "9 -> 10 … UP(5번)과 DOWN(4번)이 바뀌었어요"',/LOAD -> 9, DOWN -> 10/.test(sw)&&/UP\(5번\)과 DOWN\(4번\)이 바뀌었어요/.test(sw),JSON.stringify(sw.slice(0,200)));
// 실물에서 흔한 실수: 74LS193 CLR(14번)을 GND에 안 이음(떠 있으면 HIGH → 계속 0). 그래도 멈추지 않고 불은 바뀌고, 시리얼에 (?9)처럼 알려 줌
await p.evaluate(()=>{const i=S.comps.findIndex(c=>c.t==='wire'&&c.pins[0]==='a5'&&c.pins[1]==='tn5');S.comps.splice(i,1);commit(true);const a=S.comps.find(c=>c.t==='auno3');a.code=a.code.replace('TICK = 1000','TICK = 250').replace('YELLOW = 2000','YELLOW = 600');ardStart(a);});
const seen2=[];const t1=Date.now();while(Date.now()-t1<14000||(!/0Y 0 0Y[\s\S]*0G[\s\S]*0Y[\s\S]*0R/.test(seen2.join(' '))&&Date.now()-t1<50000)){const s=await st();if(seen2[seen2.length-1]!==s)seen2.push(s);await p.waitForTimeout(40);}
const ser2=await p.evaluate(()=>ARDRUN.get(S.comps.find(c=>c.t==='auno3').id).ser);
T('CLR을 안 이어도(계속 0): 노란 LED 1번씩 깜빡임 → 멈추지 않고 초록→노랑→빨강, 시리얼에 (?9)',/0Y 0 0Y[\s\S]*0G[\s\S]*0Y[\s\S]*0R/.test(seen2.join(' '))&&/GREEN 0\(\?9\) 0\(\?8\)/.test(ser2)&&/CLR\(14번\)이 GND/.test(ser2),seen2.join(' ')+' | '+JSON.stringify(ser2.slice(0,120)));
await p.evaluate(()=>{const b=document.querySelector('#fit');if(b)b.click();});await p.waitForTimeout(400);await p.screenshot({path:require('path').join(process.env.SHOT_DIR||'/tmp','traffic.png')});
// 실물에서 겪은 일: 7세그 획 저항(330Ω)을 안 꽂음 → [점검]에 경고
const nrw=await p.evaluate(async()=>{$('ex').value='sx6';$('ex').onchange();await new Promise(r=>setTimeout(r,800));const w0=(SIM.warns||[]).filter(w=>/7세그먼트의 획/.test(w[1])).length;
  S.comps.forEach(c=>{if(c.t==='res'&&c.ohms===330){c.t='wire';delete c.ohms;}});commit(true);await new Promise(r=>setTimeout(r,1500));settle();return{w0,w:(SIM.warns||[]).filter(w=>/7세그먼트의 획/.test(w[1])).map(w=>w[1])};});
T('7세그 획 저항을 빼면 점검 경고(“획마다 330Ω”), 꽂혀 있으면 경고 없음',nrw.w0===0&&nrw.w.length===1&&/330Ω/.test(nrw.w[0]),JSON.stringify(nrw).slice(0,200));
// 74LS 입력 10kΩ 풀다운 경고: btncnt RESET 풀다운을 10kΩ로 되돌리면 경고, 470Ω이면 없음
const pdw=await p.evaluate(async()=>{$('ex').value='btncnt';$('ex').onchange();await new Promise(r=>setTimeout(r,800));const f=()=>(SIM.warns||[]).filter(w=>/0\.4mA/.test(w[1])).map(w=>w[1]);const w0=f().length;
  const U=S.comps.find(c=>c.chip==='74LS90'),lv=()=>levelOfHole(pinHoles(U)[CHIPS['74LS90'].idx.R01]).v,l0=lv();
  const r=S.comps.find(c=>c.t==='res'&&c.ohms===470);r.ohms=10000;commit(true);await new Promise(r=>setTimeout(r,800));settle();return{w0,w:f(),l0,l1:lv(),L,Hh};});
T('74LS 입력 10kΩ 풀다운 → 실물처럼 HIGH로 읽힘 + 점검 경고, 470Ω이면 LOW·경고 없음',pdw.l0===pdw.L&&pdw.l1===pdw.Hh&&pdw.w0===0&&pdw.w.length===1&&/R01/.test(pdw.w[0])&&/1kΩ|470Ω|220Ω/.test(pdw.w[0]),JSON.stringify(pdw).slice(0,220));
// 바이패스 안내(정보): ⓢ6은 칩 2개·0.1µF 2개라 없음, cnt555(칩 8개·0개)는 있음
const byp=await p.evaluate(async()=>{const f=()=>(SIM.warns||[]).filter(w=>w[0]==='info'&&/바이패스/.test(w[1])).length;$('ex').value='sx6';$('ex').onchange();await new Promise(r=>setTimeout(r,600));const a=f();$('ex').value='cnt555';$('ex').onchange();await new Promise(r=>setTimeout(r,600));return[a,f()];});
T('바이패스 커패시터 정보 안내: 칩마다 있으면 없음, 모자라면 정보',byp[0]===0&&byp[1]===1,JSON.stringify(byp));
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'traffic PASS':'traffic FAIL');await b.close();})();
