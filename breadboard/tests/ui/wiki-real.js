// 부품 백과 '실물 주의' 칸: 기본 부품과 많이 쓰는 IC 문서에 칸이 있는지(목표 4 완료 조건)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
const r=await p.evaluate(()=>{const W=wikiBuild(),all=[];for(const g of W.groups)for(const it of g.items)all.push(it.t[0]);
  const want=[/^res/,/^led$/,/^btn/,/^sw/,/^cap/,/^seg7/,/^ic:74LS47$/,/^ic:74LS90$/,/^ic:74LS192$/,/^ic:74LS193$/,/^ic:NE555$/,/^ic:CD4511$/,/^ic:74HC74$/];
  const miss=[],no=[];for(const re of want){const t=all.find(x=>re.test(x));if(!t){miss.push(String(re));continue;}if(!/<h3>실물 주의<\/h3><ul class="wreal"><li>/.test(wikiDoc(t)))no.push(t);}
  let n=0;const none=[];for(const t of all)if(/<h3>실물 주의<\/h3>/.test(wikiDoc(t)))n++;else none.push(t);return{miss,no,none,n,total:all.length};});
console.log(JSON.stringify(r));const ok=!r.miss.length&&!r.no.length&&!r.none.length&&!errs.length;
console.log('errors',errs);console.log(ok?'wiki-real PASS':'wiki-real FAIL');await b.close();})();
