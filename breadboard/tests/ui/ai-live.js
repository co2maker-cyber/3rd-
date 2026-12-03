// AI 바로 연결: 가짜 Claude(sample)로 실시간 글 → 보드 배치, 지금 회로 글, 실패 안내
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../../index.html'));await p.waitForTimeout(1200);
const r=await p.evaluate(async()=>{const t=document.getElementById('tut');if(t&&!t.hidden)endTut(true);
 const o={};openImport();o.conn0=$('aiConn').textContent;o.keyOpen=$('aiKeyBox').open;
 $('aiAsk').value='';await aiRun();o.empty=$('impMsg').textContent;
 $('aiAsk').value='LED 하나 켜기';await aiRun();o.nokey=$('impMsg').textContent;
 // 가짜 sample(실시간 글 → 끝나면 배치)
 const ans='```json\n{"title":"LED","parts":[{"ref":"R1","type":"저항","value":"330"},{"ref":"D1","type":"LED","value":"red"}],"nets":[{"name":"VCC","pins":["R1.1"]},{"name":"N1","pins":["R1.2","D1.A"]},{"name":"GND","pins":["D1.K"]}]}\n```';
 const seen=[];AI.sample=async(input,opt)=>{o.inputHasGuide=input.includes('--- 안내서 ---');for(let i=10;i<=ans.length;i+=40){opt.onText({text:ans.slice(0,i)});seen.push($('aiOut').textContent.length);await new Promise(r=>setTimeout(r,5));}return{text:ans,truncated:false};};
 aiConnUI();o.conn1=$('aiConn').textContent;
 await aiRun();o.streamSteps=seen.length;o.after=S.comps.filter(c=>c.t!=='wire').map(c=>c.t);o.dlgHidden=$('impDlg').hidden;
 // 고치기: 지금 회로 글
 o.boardText=aiBoardText();o.schParts=SCH.parts.length;
 // 실패
 openImport();AI.sample=async()=>{throw{code:'rate_limited'}};await aiRun();o.fail=$('impMsg').textContent;
 return o;});
const ok=!errs.length&&r.keyOpen&&r.inputHasGuide&&r.streamSteps>3&&r.after.join()==='res,led'&&r.dlgHidden&&/D1.A/.test(r.boardText)&&r.schParts===0&&/사용량/.test(r.fail);console.log(ok?'':JSON.stringify(r)+errs);console.log(ok?'ai-live PASS':'ai-live FAIL');await b.close();})();
