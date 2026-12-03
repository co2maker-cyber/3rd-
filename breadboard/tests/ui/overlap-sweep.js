// 모든 예제: 부품 몸통끼리 겹치는 곳이 없는지(브레드보드 부품 + 계측기·보드)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
const exs=await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);return[...$('ex').options].map(o=>o.value).filter(Boolean);});
let bad=0;
for(const ex of exs){const r=await p.evaluate(ex=>{$('ex').value=ex;$('ex').onchange();return overlapPairs();},ex).catch(e=>['ERR '+e.message]);
  if(r.length){bad++;console.log('BAD '+ex+'  '+r.length+'  '+r.slice(0,6).join(' / '));}else console.log('ok  '+ex);}
console.log('errors',errs);console.log(!bad&&!errs.length?'overlap-sweep PASS':'overlap-sweep FAIL');await b.close();})();
