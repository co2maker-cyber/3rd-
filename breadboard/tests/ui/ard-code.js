// 아두이노 코드: 옮기기(정수 나눗셈·char·await) · 깜빡이 LED · 시리얼 입출력 · 버튼(풀업) · PWM 밝기 · 오류 줄 번호 · 슬로우 모션 · 전원 끄면 멈춤
// Wi-Fi 보드 + 가상 서버(값 올리기·읽기, 보드 웹 서버) · .hex 올리기(가짜 부트로더) · 오른쪽 창 · AI 채팅(가짜 AI)로 코드 넣기
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(800);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);});
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);const W=ms=>p.waitForTimeout(ms);
// 0) 옮기기
let r=await p.evaluate(()=>{const j=ardCompile('int a = 7/2;\nfloat f = 7/2.0;\nchar c = \'A\';\nvoid setup(){ Serial.print(c); int x = a; x /= 2; }\nint h(int v){ return v/3; }\nvoid loop(){ for(int i=0;i<3;i++) h(i); }').js;return j;});
T('옮기기: 정수 자르기·char 출력·await·반복문 숨쉬기(값이 맞는지는 ard-cpp.js)',/let a=3;/.test(r)&&/__C\(c\)/.test(r)&&/\(x\/2\)<<16>>16/.test(r)&&/return \(\(v\/3\)<<16>>16\)/.test(r)&&/await h\(i\)/.test(r)&&/await __y\(\)/.test(r),r);
r=await p.evaluate(()=>!!ardBuild('int a = 7/2;\nString s = "x";\nvoid setup(){ s += \'b\'; s += String(a); }\nvoid loop(){}',ARD_API).fn);
T('빌드 됨',r);
// 1) UNO R3형 + D13 → 330Ω + LED 깜빡이
const place=async(kind,code)=>p.evaluate(([kind,code])=>{S.power=true;const hdr=ARDX[kind].hdr.map(h=>h[2].split(' ')[0]),d=n=>hdr.indexOf(n);
  loadComps([{t:kind,k:5,x:0,y:470,usb:1},{t:'wire',pins:['@5:'+d('D13'),'a10']},{t:'led',pins:['c10','c12'],color:'red'},{t:'res',pins:['b12','b16'],ohms:330},{t:'wire',pins:['a16','tn17']},{t:'wire',pins:['@5:'+d('GND'),'tn31']},
    {t:'wire',pins:['@5:'+d('D2'),'a22']},{t:'btn',pins:['c22','c24']},{t:'wire',pins:['a24','tn25']},{t:'wire',pins:['@5:'+d('D9'),'a40']},{t:'led',pins:['c40','c42'],color:'green'},{t:'res',pins:['b42','b46'],ohms:330},{t:'wire',pins:['a46','tn47']}],true,[{id:1,type:'full',x:0,y:0}]);commit(true);
  const c=S.comps.find(x=>x.t===kind);RP.bid=c.id;if(code)ardUpload(code);return c.id;},[kind,code]);
const id=await place('auno3',`const int LED = 13;\nvoid setup(){ pinMode(LED, OUTPUT); Serial.begin(9600); }\nvoid loop(){ digitalWrite(LED, HIGH); Serial.println("on"); delay(250); digitalWrite(LED, LOW); Serial.println("off"); delay(250); }`);
const seen=new Set();for(let i=0;i<14;i++){await W(70);seen.add(await p.evaluate(()=>!!(SIM.led.get(S.comps.find(x=>x.t==='led').id)||{}).lit));}
T('깜빡이: LED가 켜졌다 꺼졌다',seen.size===2,[...seen].join());
r=await p.evaluate(id=>{const R=ARDRUN.get(id);return{on:R.on,ser:R.ser.slice(0,20),st:ardStTx(compById(id))};},id);
T('시리얼 출력 · 보드 표시 "코드 실행 중"',r.on&&/^on\r\noff/.test(r.ser)&&r.st==='코드 실행 중',JSON.stringify(r));
// 슬로우 모션이면 delay도 느려짐
await p.evaluate(()=>setSlow(true,.1));await W(150);let n0=await p.evaluate(id=>ARDRUN.get(id).ser.length,id);await W(900);let n1=await p.evaluate(id=>ARDRUN.get(id).ser.length,id);
await p.evaluate(()=>setSlow(false));T('슬로우 모션(10배)에선 0.9초에 출력이 한두 번뿐',n1-n0<=8,`${n1-n0}글자`);
// 전원 끄면 멈추고 켜면 처음부터
await p.evaluate(()=>{S.power=false;commit(true);});await W(400);r=await p.evaluate(id=>ARDRUN.has(id),id);T('전원 끄면 멈춤',!r);
await p.evaluate(()=>{S.power=true;commit(true);});await W(500);r=await p.evaluate(id=>ARDRUN.get(id)&&ARDRUN.get(id).on,id);T('전원 켜면 다시 시작',r);
// 2) 버튼(INPUT_PULLUP) · PWM 밝기 · 시리얼 입력
await p.evaluate(()=>ardUpload(`int n = 0;\nvoid setup(){ pinMode(2, INPUT_PULLUP); Serial.begin(9600); }\nvoid loop(){\n  analogWrite(9, 64);\n  Serial.print(digitalRead(2));\n  if (Serial.available()) { String s = Serial.readStringUntil('\\n'); s.trim(); Serial.print("[" + s + "]"); Serial.print(s.length()); n = 7/2; Serial.print(n); }\n  delay(60);\n}`));
await W(400);r=await p.evaluate(id=>ARDRUN.get(id).ser.slice(-3),id);T('버튼 안 누름 → 풀업으로 1',/1$/.test(r),r);
await p.evaluate(()=>{const bt=S.comps.find(x=>x.t==='btn');rt(bt).pressed=true;settle();render();});await W(300);
r=await p.evaluate(id=>ARDRUN.get(id).ser.slice(-2),id);T('버튼 누름 → 0',/0$/.test(r),r);
await p.evaluate(()=>{const bt=S.comps.find(x=>x.t==='btn');rt(bt).pressed=false;settle();render();});
r=await p.evaluate(()=>{const l=S.comps.filter(x=>x.t==='led')[1];return SIM.led.get(l.id);});T('analogWrite(9, 64) → LED 켜지고 어둡게',r&&r.lit&&r.br<.4,JSON.stringify(r));
await p.evaluate(()=>{rpOpen(true,'code');});await p.fill('#ardIn','hello ');await p.press('#ardIn','Enter');await W(400);
r=await p.evaluate(id=>ARDRUN.get(id).ser,id);T('시리얼 입력 → readStringUntil·trim·length·정수 나눗셈',/\[hello\]53/.test(r),r.slice(-30));
T('시리얼 모니터 창',await p.evaluate(()=>/\[hello\]/.test(document.getElementById('ardMon').textContent)));
// 3) 오류: 괄호 · 실행 중 오류 줄 번호
await p.evaluate(()=>ardUpload('void setup() {\n  pinMode(13, OUTPUT);\n\nvoid loop() {}'));await W(400);
r=await p.evaluate(id=>{const R=ARDRUN.get(id);return R&&{err:R.err,line:R.errLine};},id);T('괄호 오류 → 줄 번호',r&&r.err&&r.line===1,JSON.stringify(r));
await p.evaluate(()=>ardUpload('void setup() {\n  Serial.begin(9600);\n  pinMode(77, OUTPUT);\n}\nvoid loop() {}'));await W(500);
r=await p.evaluate(id=>{const R=ARDRUN.get(id);return R&&{err:R.err,line:R.errLine,st:document.getElementById('ardSt').textContent};},id);
T('없는 핀 → 오류와 3번째 줄',r&&/D77/.test(r.err)&&r.line===3&&/3번째 줄/.test(r.st),JSON.stringify(r));
// 4) Wi-Fi 없는 보드에서 WiFi 쓰면 알려 줌
await p.evaluate(()=>ardUpload('void setup(){ WiFi.begin("CAD-WiFi","12345678"); }\nvoid loop(){}'));await W(400);
r=await p.evaluate(id=>ARDRUN.get(id).err,id);T('Wi-Fi 없는 보드 → 안내',/Wi-Fi가 없어요/.test(r||''),r);
// 5) Wi-Fi 보드(UNO R4형 + Wi-Fi): 가상 서버에 값 올리고 읽기
const id2=await place('aunor4w',null);
await p.evaluate(()=>{VS.vars.led='on';setSlow(false);ardUpload(ARDEX.wget[1].replace('delay(3000)','delay(400)'));});
let ok=false;for(let i=0;i<40&&!ok;i++){await W(150);ok=await p.evaluate(()=>'a0' in VS.vars&&VS.log.some(e=>/\/api\/get\?key=led/.test(e.line)));}
r=await p.evaluate(id=>{const R=ARDRUN.get(id);return{err:R.err,ser:R.ser.slice(-60),wifi:R.wifi.st,log:VS.log.slice(0,3).map(e=>e.line+' '+e.st),led:(R.out.get(13)||{}).v};},id2);
T('Wi-Fi 연결 → /api/set · /api/get',ok&&r.wifi===3&&!r.err,JSON.stringify(r));
await W(600);r=await p.evaluate(id=>(ARDRUN.get(id).out.get(13)||{}).v,id2);T('서버 값 led=on → D13 켜짐',r===1);
await p.evaluate(()=>{VS.vars.led='off';});await W(1300);r=await p.evaluate(id=>(ARDRUN.get(id).out.get(13)||{}).v,id2);T('서버 값 led=off → D13 꺼짐',r===0);
// 비밀번호가 틀리면 연결 안 됨
await p.evaluate(()=>ardUpload('void setup(){ Serial.begin(9600); Serial.println(WiFi.begin("CAD-WiFi","nope")); }\nvoid loop(){}'));await W(1800);
r=await p.evaluate(id=>ARDRUN.get(id).ser,id2);T('틀린 비밀번호 → WL_CONNECT_FAILED(4)',/^4/.test(r),r);
// 6) 보드 웹 서버: 서버 창에서 /on 요청
await p.evaluate(()=>{ardUpload(ARDEX.wsrv[1]);rpOpen(true,'srv');});await W(1900);await p.evaluate(()=>vsUI());
r=await p.evaluate(()=>document.getElementById('vsBoard').options[0].textContent);T('서버 창에 웹 서버 보드',/:80/.test(r),r);
await p.fill('#vsPath','/on');await p.click('#vsGo');await W(700);
r=await p.evaluate(id=>({resp:document.getElementById('vsResp').textContent,led:(ARDRUN.get(id).out.get(13)||{}).v}),id2);
T('요청 /on → 보드 답 "LED is on" · D13 켜짐',/200 OK/.test(r.resp)&&/LED is on/.test(r.resp)&&r.led===1,JSON.stringify(r));
// 7) .hex 올리기: 가짜 부트로더(STK500)
r=await p.evaluate(async()=>{const mem=new Uint8Array(32768).fill(255);let addr=0;const q=[];let pend=null;
  const reply=b=>{q.push(...b);if(pend){const f=pend;pend=null;f();}};
  const port={open:async()=>{},close:async()=>{},setSignals:async()=>{},
    readable:{getReader:()=>({read:()=>new Promise(res=>{const go=()=>{const v=q.splice(0);res({value:new Uint8Array(v),done:false});};q.length?go():pend=go;}),releaseLock(){}})},
    writable:{getWriter:()=>({write:async u=>{const a=[...u];const c=a[0];
      if(c===0x30||c===0x50||c===0x51)reply([0x14,0x10]);else if(c===0x55){addr=(a[1]|(a[2]<<8))*2;reply([0x14,0x10]);}
      else if(c===0x64){const n=(a[1]<<8)|a[2];for(let i=0;i<n;i++)mem[addr+i]=a[4+i];reply([0x14,0x10]);}
      else if(c===0x74){const n=(a[1]<<8)|a[2];reply([0x14,...mem.slice(addr,addr+n),0x10]);}},releaseLock(){}})}};
  const data=Array.from({length:300},(_,i)=>(i*7)&255);let hex='';for(let a=0;a<data.length;a+=16){const d=data.slice(a,a+16),rec=[d.length,a>>8,a&255,0,...d];rec.push((256-rec.reduce((x,y)=>x+y,0)%256)%256);hex+=':'+rec.map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase()+'\n';}
  hex+=':00000001FF\n';const res=await stkUpload(port,hex,()=>{},{rst:1,boot:1});return{res,same:data.every((v,i)=>mem[i]===v)};});
T('.hex → STK500 쓰기·확인 (300바이트, 128바이트 쪽 3개)',r.res.ok&&r.same&&r.res.bytes===300,JSON.stringify(r));
r=await p.evaluate(()=>{try{hexParse(':0400000001020304F0\n');return'no';}catch(e){return e.message;}});T('HEX 검사합 오류 잡기',/검사합/.test(r),r);
// 8) 오른쪽 창: 열면 앱이 좁아짐
r=await p.evaluate(()=>{rpOpen(true,'chat');const a=document.querySelector('.app').getBoundingClientRect().width,pn=document.getElementById('rpanel').getBoundingClientRect();return{a,l:pn.left,w:innerWidth};});
T('오른쪽 창 + 앱 폭 줄어듦',Math.abs(r.a-r.l)<2&&r.l<r.w,JSON.stringify(r));
// 9) AI 채팅(가짜 AI): 답의 cpp 코드가 보드에 올라감 · 지금 회로·코드를 함께 보냄
r=await p.evaluate(async()=>{let sent=null;AI.sample=async(inp,o)=>{sent=inp;const t='좋아요! D13을 1초마다 깜빡여요.\n```cpp\nvoid setup(){ pinMode(13, OUTPUT); }\nvoid loop(){ digitalWrite(13, !digitalRead(13)); delay(1000); }\n```';o.onText({text:t});return{text:t};};
  chConnUI();await chSend('D13 LED를 1초마다 깜빡이게 해 줘');const c=S.comps.find(x=>x.t==='aunor4w');
  return{code:c.code,tag:document.querySelector('#chLog .msg.a .tag')&&document.querySelector('#chLog .msg.a .tag').textContent,first:sent[0].content.slice(0,40),ctx:/지금 브레드보드 회로/.test(sent[sent.length-1].content),n:CH.log.length};});
T('AI 답의 코드 → 보드에 올림',/delay\(1000\)/.test(r.code||'')&&/올렸어요/.test(r.tag||''),JSON.stringify(r));
T('AI에 안내서와 지금 회로를 함께 보냄',/브레드보드 CAD/.test(r.first)&&r.ctx);
// 10) [속성]의 [코드 편집] 단추
await p.evaluate(()=>{rpOpen(false);const c=S.comps.find(x=>x.t==='aunor4w');sel={type:'comp',id:c.id};SEL.clear();SEL.add(c.id);renderInfo();});
const has=await p.$('[data-ardcode]');T('속성에 [코드 편집] 단추',!!has);if(has){await has.evaluate(e=>e.click());await W(200);}
T('누르면 코드 창이 열림',await p.evaluate(()=>RP.open&&RP.tab==='code'&&/delay\(1000\)/.test(document.getElementById('ardCode').value)));
// 11) 예제 코드 모두 옮겨짐 · Firmata 메시지 해석 · AI 답의 회로 → 보드에 놓기
r=await p.evaluate(()=>Object.entries(ARDEX).map(([k,[n,c]])=>{const b=ardBuild(c,ARD_API);return b.err?k+':'+b.err:'';}).filter(Boolean));T('예제 6개 모두 옮겨짐',!r.length,JSON.stringify(r));
r=await p.evaluate(()=>{const x=firmParse([0xF0,0x79,1,2,0xF7,0x91,0x05,0x00,0xE2,0x7F,0x07,0xF9,2,5,0x90]);return JSON.stringify(x);});
T('Firmata: 디지털 포트·아날로그·버전 해석, 덜 온 바이트는 남김',r==='{"msgs":[[145,5,0],[226,127,7],[249,2,5]],"rest":[144]}',r);
r=await p.evaluate(async()=>{AI.sample=async(inp,o)=>{const t='이렇게 놓아 볼게요.\n```\n'+IMPORT_EXAMPLE+'\n```';return{text:t};};await chSend('예시 회로 놓아 줘');
  return{n:S.comps.filter(c=>c.t!=='wire').length,tag:[...document.querySelectorAll('#chLog .msg.a .tag')].pop().textContent};});
T('AI 답의 회로 → 보드에 놓음',r.n>0&&/회로를 보드에 놓았어요/.test(r.tag),JSON.stringify(r));
await p.evaluate(()=>{rpOpen(false);CH.log=[];chSave();});
for(const [k,ok,mm] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+(ok?'':mm));console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'ard-code PASS':'ard-code FAIL');await b.close();})();
