// 회로도·PCB 슬로우: 도구 막대 [슬로우]·O 키, 왼쪽 아래 배속 띠(½·¼·⅒·✕), 흐름 점·바뀜 빛이 느려짐, 클럭도 느려짐, 끄면 원래대로
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(800);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);});
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
await p.evaluate(()=>{const ex=EXAMPLES.counter();S.power=true;loadComps(Array.isArray(ex)?ex:ex.comps,false,Array.isArray(ex)?null:ex.boards);orthoWires();commit(true);setVM('sch');});
await p.waitForTimeout(400);
const dur=sel=>p.evaluate(sel=>{const m=document.querySelector(sel);return m?getComputedStyle(m).animationDuration:null;},sel);
T('회로도: 보통 흐름 점 0.7초',await dur('#sch .sfm')==='0.7s');
await p.click('#sSlow');await p.waitForTimeout(200);
T('회로도 [슬로우] → 켜짐·띠 보임',await p.evaluate(()=>SLOW.on&&$('sSlow').getAttribute('aria-pressed')==='true'&&!$('sbadgeS').hidden&&$('sbadgeS').getBoundingClientRect().width>0));
await p.waitForTimeout(150);T('흐름 점 4배 느리게(¼)',await dur('#sch .sfm')==='2.8s',await dur('#sch .sfm'));
await p.click('#sbadgeS [data-rate="0.1"]');await p.waitForTimeout(150);
T('⅒ 고르면 10배',await p.evaluate(()=>SLOW.rate===.1)&&await dur('#sch .sfm')==='7s',await dur('#sch .sfm'));
// 클럭이 느려졌는지: 1Hz 클럭 → ⅒이면 10초에 한 번
const c=await p.evaluate(async()=>{const ck=SCH.parts.find(x=>x.t==='clk');const v=()=>clkVal(ck,simNow());let n=0,pv=v();const t0=performance.now();while(performance.now()-t0<1500){await new Promise(r=>setTimeout(r,30));const x=v();if(x!==pv){n++;pv=x;}}return n;});
T('클럭도 느려짐(1.5초 동안 거의 안 바뀜)',c<=1,'바뀐 횟수 '+c);
// 바뀜 빛 한 칸 시간이 길어짐
const hop=await p.evaluate(async()=>{const t0=performance.now();let f=null;while(!f&&performance.now()-t0<12000){await new Promise(r=>setTimeout(r,50));f=SFL.fl.find(x=>!x.chip&&x.born>t0);}return f&&f.dur;});
T('바뀜 빛도 느리게',hop>=400,'한 칸 '+hop+'ms');
// PCB로 가도 그대로
await p.evaluate(()=>setVM('pcb'));await p.waitForTimeout(900);
T('PCB: 슬로우 유지·띠 보임',await p.evaluate(()=>SLOW.on&&$('pSlow').getAttribute('aria-pressed')==='true'&&!$('sbadgeP').hidden&&$('sbadgeP').getBoundingClientRect().width>0));
T('PCB 흐름 점도 10배',await dur('#pcb .pfm')==='7s',await dur('#pcb .pfm'));
await p.click('#sbadgeP [data-rate="0.5"]');await p.waitForTimeout(200);T('PCB에서 ½',await dur('#pcb .pfm')==='1.4s',await dur('#pcb .pfm'));
await p.click('#sbadgeP [data-x]');await p.waitForTimeout(200);
T('✕로 끄면 원래대로',await p.evaluate(()=>!SLOW.on&&$('sbadgeP').hidden&&$('pSlow').getAttribute('aria-pressed')==='false')&&await dur('#pcb .pfm')==='0.7s');
await p.keyboard.press('o');await p.waitForTimeout(200);T('PCB에서 O 키',await p.evaluate(()=>SLOW.on));
await p.evaluate(()=>setVM('sch'));await p.waitForTimeout(200);await p.keyboard.press('o');await p.waitForTimeout(200);T('회로도에서 O 키로 끔',await p.evaluate(()=>!SLOW.on&&$('sbadgeS').hidden));
// 배속 직접 조절: 막대·숫자 칸
await p.evaluate(()=>setVM('sch'));await p.waitForTimeout(200);if(!(await p.evaluate(()=>SLOW.on)))await p.click('#sSlow');
await p.evaluate(()=>{const rg=$('sbadgeS').querySelector('.srate');rg.value=150;rg.dispatchEvent(new Event('input'));rg.dispatchEvent(new Event('change'));});await p.waitForTimeout(200);
T('막대로 약 31.6배',await p.evaluate(()=>Math.abs(1/SLOW.rate-31.62)<.1&&$('sbadgeS').querySelector('.srateN').value==='32'),await p.evaluate(()=>1/SLOW.rate));
await p.fill('#sbadgeS .srateN','25');await p.press('#sbadgeS .srateN','Enter');await p.waitForTimeout(250);
T('숫자 칸 25 → 25배',await p.evaluate(()=>Math.abs(SLOW.rate-.04)<1e-9),await p.evaluate(()=>SLOW.rate));
T('흐름 점 17.5초',await dur('#sch .sfm')==='17.5s',await dur('#sch .sfm'));
T('다른 화면 띠도 같은 값',await p.evaluate(()=>[...document.querySelectorAll('.sbadge .srateN')].every(x=>x.value==='25')&&$('sbadgeS').querySelector('.srate').value==='140'));
T('미리 정한 버튼은 꺼짐 표시',await p.evaluate(()=>!$('sbadgeS').querySelector('[data-rate].on')));
await p.fill('#sbadgeS .srateN','500');await p.press('#sbadgeS .srateN','Enter');await p.waitForTimeout(200);
T('100배 넘으면 100배',await p.evaluate(()=>Math.abs(SLOW.rate-.01)<1e-9&&$('sbadgeS').querySelector('.srateN').value==='100'));
await p.fill('#sbadgeS .srateN','1');await p.press('#sbadgeS .srateN','Enter');await p.waitForTimeout(200);
T('1배 아래는 1.1배',await p.evaluate(()=>Math.abs(1/SLOW.rate-1.1)<1e-6));
await p.fill('#sbadgeS .srateN','6.5');await p.press('#sbadgeS .srateN','Enter');await p.waitForTimeout(200);
await p.focus('#sbadgeS .srateN');await p.keyboard.press('o');await p.waitForTimeout(150);T('숫자 칸에서 O를 쳐도 슬로우 안 꺼짐',await p.evaluate(()=>SLOW.on));
await p.evaluate(()=>setVM('bb'));await p.waitForTimeout(300);
T('브레드보드 상태 줄 6.5배',await p.evaluate(()=>/6\.5배 느리게/.test($('sSim').textContent)&&!$('sbadge').hidden&&$('sbadge').querySelector('.srateN').value==='6.5'),await p.evaluate(()=>$('sSim').textContent));
await p.reload();await p.waitForTimeout(900);
T('다시 열어도 배속 기억',await p.evaluate(()=>Math.abs(1/SLOW.rate-6.5)<1e-6));
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);setSlow(true,.25);setSlow(false);});
await p.evaluate(()=>{const ex=EXAMPLES.counter();S.power=true;loadComps(Array.isArray(ex)?ex:ex.comps,false,Array.isArray(ex)?null:ex.boards);orthoWires();commit(true);setVM('sch');});await p.waitForTimeout(300);
await p.selectOption('#langSel','en');await p.click('#sSlow');await p.waitForTimeout(200);
T('번역(영어 안내)',await p.evaluate(()=>/Slow mode: running \d+× slower\. Clocks slow down/.test($('toast').textContent)),await p.evaluate(()=>$('toast').textContent));
await p.selectOption('#langSel','ko');
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'slow-views PASS':'slow-views FAIL');await b.close();})();
