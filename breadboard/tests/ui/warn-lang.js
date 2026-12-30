// 점검 경고 번역: ① 코드에서 뽑은 모든 경고 틀(점검·회로도 검사·PCB 점검·종류 설명·용어)이 8개 언어로 바뀌고 한국어가 안 남는지, 숫자·이름 자리가 그대로인지
// ② 실제 회로로 경고를 띄워 점검 창·알림·회로도 검사·PCB 점검 글이 그 언어로 나오는지, 용어 단추가 되는지, 한국어로 되돌아오는지
const {chromium}=require('playwright');const L=[...require('../../tools/warn-list.js')()].map(x=>x[0]);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
const out=await p.evaluate(async L=>{const out=[],T=(k,ok,m)=>out.push([k,!!ok,m==null?'':String(m).slice(0,600)]),LG=['en','ja','zh','es','ru','uk','de','fr'],KO=/[가-힣]/;{const t=document.getElementById('tut');if(t&&!t.hidden)endTut(true);}
T('경고 틀을 뽑음',L.length>140,L.length);
for(const g of LG){LANG=g;const bad=[];for(const t of L){const ids=[...new Set(t.match(/\{\d+\}/g)||[])],k=t.replace(/\{(\d+)\}/g,(m,n)=>'Q'+n+'7'),r=trK(k.trim());if(r==null||KO.test(r))bad.push(t.slice(0,50)+' → '+r);else for(const i of ids)if(!r.includes('Q'+i.slice(1,-1)+'7')){bad.push('자리 '+i+' 빠짐: '+t.slice(0,50));break;}}T(g+': 틀 '+L.length+'개 모두 번역',!bad.length,bad.length+': '+bad.slice(0,5).join(' / '));
  const wb=[];for(const [a,d] of WTERMS)for(const x of [a,d])if(KO.test(x)){const i=LIDX[g],q=I18N.get(x);if(!q||!q[i])wb.push(x);}for(const c of WCAT)for(const x of [c.n,c.what,c.like,c.fix])if(x){const q=I18N.get(x);if(!q||!q[LIDX[g]])wb.push(x);}T(g+': 용어·종류 설명 빈칸 없음',!wb.length,wb.join(' / '));}
{const nb=new Set();for(const g of LG){LANG=g;for(const k in PX){const t=PX[k].title.replace(/ \(.*$/,'');for(const n of [t,PX[k].title])if(KO.test(n)&&KO.test(trCap('Q1 '+n)))nb.add(g+' '+n);}for(const k in CHIPS){const n=CHIPS[k].title;if(KO.test(n)&&KO.test(trCap('U1 '+n)))nb.add(g+' '+n);}}T('경고에 들어가는 부품 이름 모두 번역',!nb.size,nb.size+': '+[...nb].slice(0,12).join(' / '));}
LANG='ko';
const w=(a,b)=>({t:'wire',pins:[a,b]}),B=[{id:1,type:'full',x:0,y:0}],go=cs=>{S.power=true;loadComps(cs,true,B);RT.clear();settle();settle();render();};
const PS=V=>[{t:'psu',k:1,x:20,y:440,v:V,on:true},w('@1:0','tp1'),w('@1:1','tn1')];
const C={led:[...PS(5),{t:'led',pins:['a5','a7'],color:'red'},w('b5','tp5'),w('b7','tn7')],ledr:[...PS(5),{t:'led',pins:['a5','a7'],color:'red'},w('b7','tp5'),w('b5','tn7')],short:[...PS(5),w('tp9','tn9')],ic:[{t:'ic',chip:'74HC00',col:5,b:1},w('a5','tn5'),w('j11','bp11')],res:[...PS(12),{t:'res',pins:['a5','a9'],ohms:100,pw:.25},w('b5','tp5'),w('b9','tn9')],
 cap:[...PS(12),{t:'cap',pins:['a5','a7'],farad:1e-4,dk:'alu',vr:16},w('b7','tp5'),w('b5','tn7')],q:[...PS(5),{t:'px',kind:'q3904',pins:['a10','a11','a12']},w('b10','tn10'),w('b11','tp11'),w('b12','tp12')],btn:[{t:'ic',chip:'74HC74',col:10,b:1},w('a10','tn10'),w('j16','bp16'),{t:'btn',pins:['c12','c30']},w('a30','tp30')],clk:[{t:'clk',pins:['tp5'],hz:1},{t:'ic',chip:'74HC00',col:10,b:1},w('a10','tp10'),w('j16','bn16')]};
for(const g of LG){setLang(g);const bad=[];let n=0;for(const k in C){go(JSON.parse(JSON.stringify(C[k])));$('warns')._k=null;WFILT='all';renderWarns();const d=$('warns').cloneNode(true),tx=d.textContent;n+=SIM.warns.length;await new Promise(r=>setTimeout(r,0));const now=$('warns').textContent;if(!SIM.warns.length)bad.push(k+': 경고 없음');if(KO.test(now))bad.push(k+': '+(now.match(/[^.]{0,30}[가-힣][^.]{0,30}/)||[''])[0]);
    WSEEN.clear();notifyWarns();await new Promise(r=>setTimeout(r,0));if(KO.test($('alerts').textContent))bad.push(k+' 알림: '+($('alerts').textContent.match(/.{0,20}[가-힣].{0,30}/)||[''])[0]);closeAlerts();}
  T(g+`: 실제 회로 9개의 경고 ${n}개·알림에 한국어 없음`,!bad.length,bad.join(' | '));
  go(JSON.parse(JSON.stringify(C.led)));renderWarns();const tb=$('warns').querySelector('.term');if(tb){tb.click();await new Promise(r=>setTimeout(r,0));}const df=$('warns').querySelector('.tdef');T(g+': 용어 단추 → 뜻풀이',df&&!KO.test(df.textContent),df?df.textContent:'단추 없음');}
// 회로도 검사 · PCB 점검
for(const g of ['en','ja','ru']){setLang(g);go([...PS(5),{t:'led',pins:['a5','a7'],color:'red'},w('b5','tp5'),w('b7','tn7'),{t:'ic',chip:'74HC00',col:12,b:1}]);setVM('sch');const e=schERC().map(x=>t_(x.t));T(g+': 회로도 검사 '+e.length+'건',e.length>1&&!e.some(x=>KO.test(x)),e.filter(x=>KO.test(x)).join(' | '));
  setVM('pcb');const f=PCB.fps;if(f.length>1){f[1].x=f[0].x;f[1].y=f[0].y;}PCB.tr=[{id:1,l:'F',w:.4,a:{x:-5,y:2},b:{x:20,y:2}}];pcache=null;const d=pcbDRC().map(x=>t_(x.t));T(g+': PCB 점검 '+d.length+'건',d.length>2&&!d.some(x=>KO.test(x)),d.filter(x=>KO.test(x)).slice(0,4).join(' | '));setVM('bb');}
setLang('ko');go(JSON.parse(JSON.stringify(C.led)));renderWarns();T('한국어로 되돌리면 한국어 경고',/저항 없이/.test($('warns').textContent),$('warns').textContent);
{LANG='en';const t0=performance.now();for(let i=0;i<300;i++)trK('번역이 없는 긴 글 '+i+' 이것은 시험용 문장이라 어떤 틀에도 맞지 않아요 그래도 빨라야 해요');const ms=(performance.now()-t0)/300;LANG='ko';T('번역 없는 글도 빠르게(1ms 안)',ms<1,ms.toFixed(3)+'ms');}
return out;},L);
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+(ok&&!process.argv.includes('-v')?'':m));console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'warn-lang PASS':'warn-lang FAIL');await b.close();})();
