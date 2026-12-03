// 언어 바꾸기: 제목 줄 선택 상자 → 도구 막대·title·창 글자 번역, 새로 그려지는 창도, 기억, 한국어로 되돌림, 브레드보드 그림은 그대로 동작
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);});
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
T('처음엔 한국어',await p.evaluate(()=>LANG==='ko'&&$('clr').textContent.trim()==='새로'));
T('언어 9개',await p.evaluate(()=>[...$('langSel').options].map(o=>o.value).join()==='ko,en,ja,zh,es,ru,uk,de,fr'));
const W={en:['New','Pick parts','Undo (Ctrl+Z)'],ja:['新規','部品を選ぶ','元に戻す (Ctrl+Z)'],zh:['新建','选择元件','撤销 (Ctrl+Z)'],es:['Nuevo','Elegir piezas','Deshacer (Ctrl+Z)'],ru:['Создать','Выбрать детали','Отменить (Ctrl+Z)'],uk:['Створити','Вибрати деталі','Скасувати (Ctrl+Z)'],de:['Neu','Bauteile wählen','Rückgängig (Ctrl+Z)'],fr:['Nouveau','Choisir des composants','Annuler (Ctrl+Z)']};
for(const [l,[a,c,d]] of Object.entries(W)){await p.selectOption('#langSel',l);await p.waitForTimeout(150);
  const r=await p.evaluate(()=>[$('clr').textContent.trim(),$('partOpen').textContent.trim(),$('undo').title,document.documentElement.lang]);T(l+' 도구 막대·title',r[0]===a&&r[1]===c&&r[2]===d,JSON.stringify(r));}
await p.selectOption('#langSel','en');
await p.evaluate(()=>{const o=[...$('ex').options].find(o=>o.value&&o.textContent.startsWith('①'));$('ex').value=o.value;$('ex').onchange();openDock('warn');});await p.waitForTimeout(400);
T('예제 이름·새로 그린 창도 번역',await p.evaluate(()=>[...$('ex').options].some(o=>o.textContent.startsWith('① NAND gate test'))&&$('pwrTx').textContent==='Power ON'));
await p.click('#pwr');await p.waitForTimeout(100);T('바뀐 글자도 바로 번역(전원 OFF)',await p.evaluate(()=>$('pwrTx').textContent==='Power OFF'));await p.click('#pwr');
T('시뮬레이션은 그대로',await p.evaluate(()=>S.comps.length>5&&SIM&&SIM.warns!=null));
await p.reload();await p.waitForTimeout(900);T('다시 열어도 기억',await p.evaluate(()=>LANG==='en'&&$('clr').textContent.trim()==='New'&&$('langSel').value==='en'));
await p.selectOption('#langSel','ko');await p.waitForTimeout(150);
T('한국어로 되돌림(글자·title)',await p.evaluate(()=>$('clr').textContent.trim()==='새로'&&$('undo').title==='실행 취소 (Ctrl+Z)'&&$('pwrTx').textContent==='전원 ON'));
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'lang PASS':'lang FAIL');await b.close();})();
