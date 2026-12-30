// 등급·가격 안내 페이지: 세 등급 카드 · 비교표 · 신청 4단계 · 연락처 · 폰 화면 · 로그인 창 링크
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
const p=await b.newPage({viewport:{width:1280,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.join(__dirname,'../../pricing.html'));await p.waitForTimeout(300);
let r=await p.evaluate(()=>({cards:[...document.querySelectorAll('.plan .tag')].map(x=>x.textContent.trim()),prices:[...document.querySelectorAll('.plan .price')].map(x=>x.textContent),rows:document.querySelectorAll('#cmpRows tr').length,steps:document.querySelectorAll('.steps li').length,contact:document.getElementById('contact').textContent,img:document.querySelector('.shot img').naturalWidth,copy:document.body.textContent.includes('© 2026 캐시라우팅')}));
T('세 등급 카드(로그인 안 함·무료·유료), 무료 0원',JSON.stringify(r.cards)==='["로그인 안 함","무료","유료"]'&&/0원/.test(r.prices[1]),JSON.stringify(r));
T('비교표 8줄 · 신청 4단계 · 연락처 칸 · 화면 사진 · © 캐시라우팅',r.rows===8&&r.steps===4&&/연락처/.test(r.contact)&&r.img>0&&r.copy,JSON.stringify(r));
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(200);
T('폰: 옆으로 넘치지 않음',await p.evaluate(()=>document.documentElement.scrollWidth<=390));
const q=await b.newPage();await q.goto('file://'+path.join(__dirname,'../../index.html'));await q.waitForTimeout(900);
r=await q.evaluate(()=>{acctOpen();return[...$('acctDlg').querySelectorAll('a')].map(a=>a.href).join(' ');});T('앱 로그인 창에 가격 안내 링크',/pricing\.html/.test(r),r);
T('페이지 오류 없음',!errs.length,JSON.stringify(errs));
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log(out.every(x=>x[1])?'pricing PASS':'pricing FAIL');await b.close();})();
