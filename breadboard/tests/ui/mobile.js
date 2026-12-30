// 휴대폰(390px·360px): 페이지가 화면보다 넓어지지 않고, 창마다 단추(닫기 포함)가 화면 안에 있고, 세 화면(브레드보드·회로도·PCB)의 단추가 다른 것에 가려지지 않는지
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']),errs=[];
for(const [w,h] of [[390,664],[360,640]]){const p=await (await b.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true})).newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.join(__dirname,'../../index.html'));await p.waitForTimeout(900);
  await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden)endTut(true);$('ex').value='counter';$('ex').onchange();});await p.waitForTimeout(400);
  for(const m of ['bb','sch','pcb']){await p.evaluate(m=>setVM(m),m);await p.waitForTimeout(500);
    const r=await p.evaluate(()=>{const W=innerWidth,H=innerHeight,bad=[];for(const e of document.querySelectorAll('button,select,input')){const q=e.getBoundingClientRect();if(!q.width||!e.offsetParent)continue;const x=q.left+q.width/2,y=q.top+q.height/2;if(x<0||x>W||y<0||y>H)continue;const t=document.elementFromPoint(x,y);if(t&&t!==e&&!e.contains(t)&&!t.contains(e))bad.push((e.id||e.textContent.trim()).slice(0,16));}return{sw:document.documentElement.scrollWidth,W,bad};});
    T(`${w}px ${m}: 화면 너비 그대로`,r.sw===w&&r.W===w,r.sw+'/'+r.W);T(`${w}px ${m}: 가려진 단추 없음`,!r.bad.length,r.bad.join());}
  await p.evaluate(()=>setVM('bb'));
  for(const id of ['partOpen','acctBtn','wikiOpen','saveB','upl']){await p.evaluate(id=>{const e=document.getElementById(id);if(e)e.click();},id);await p.waitForTimeout(250);
    const o=await p.evaluate(()=>{const L=[];for(const e of document.querySelectorAll('.modal:not([hidden]) .mhead button,[id$=Dlg]:not([hidden]) .mhead button')){const r=e.getBoundingClientRect();if(r.width&&(r.right>innerWidth+1||r.left<-1||r.top<-1))L.push(e.id||e.textContent.trim());}return L;});
    T(`${w}px ${id} 창: 머리 단추가 화면 안`,!o.length,o.join());await p.keyboard.press('Escape');}
  await p.close();}
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'mobile PASS':'mobile FAIL');await b.close();})();
