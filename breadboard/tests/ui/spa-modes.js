// 스펙트럼 분석기: 마커(피크·다음 피크=3고조파 −9.5dB), 검파기·트레이스 모드, UNCAL, 속성 창 단추
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../../index.html'));await p.waitForTimeout(900);
const r=await p.evaluate(async()=>{const t=document.getElementById('tut');if(t&&!t.hidden)endTut(true);$('ex').value='pspec';$('ex').onchange();await new Promise(r=>setTimeout(r,200));
 const c=S.comps.find(c=>c.t==='spa');const wait=ms=>new Promise(r=>setTimeout(r,ms));const o={};
 const sweep=async()=>{rt(c).tr=null;rt(c).done=null;rt(c).mx=null;await wait(6500);return spaMarker(c);};
 o.pk=await sweep();
 c.mk='next';o.next=spaMarker(c);c.mk='pk';
 c.det='pk';o.det_pk=(await sweep()).db;c.det='samp';o.det_samp=(await sweep()).db;c.det='avg';
 c.tm='max';await wait(100);o.tm=spaInfo(c).mode;
 c.swt=0.2;c.rbw=0.03;o.unc=spaUncal(c);o.need=spaSwtNeed(c);o.top=spaInfo(c).unc;
 sel={type:'comp',id:c.id};renderInfo();o.panelHas=['최대값 유지','가장 큰 값(PEAK)','다음 피크','UNCAL'].map(k=>$('info').textContent.includes(k));
 // click seg button for tm
 const bt=[...$('info').querySelectorAll('[data-f="tm"] button')].find(b=>b.dataset.v==='avg');bt.click();o.tmSet=c.tm;
 const bd=[...$('info').querySelectorAll('[data-f="det"] button')].find(b=>b.dataset.v==='pk');bd.click();o.detSet=c.det;
 return o;});
const ok=!errs.length&&r.pk&&r.pk.f===2&&r.next&&r.next.f===6&&Math.abs(r.pk.db-r.next.db-9.54)<1&&r.unc&&r.top&&r.panelHas.every(Boolean)&&r.tmSet==='avg'&&r.detSet==='pk'&&/MAX HOLD/.test(r.tm);console.log(ok?'':JSON.stringify(r)+errs);console.log(ok?'spa-modes PASS':'spa-modes FAIL');await b.close();})();
