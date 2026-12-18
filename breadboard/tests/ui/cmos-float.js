// [점검] 정보: 비워 둔 CMOS(74HC·CD4000) 입력 — 74LS와 달리 HIGH로 읽히지 않으니 GND·VCC에 이으라고 알려 줌(경고 수에는 안 셈)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);});
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
const load=async ex=>{await p.evaluate(e=>{$('ex').value=e;$('ex').onchange();},ex);await p.waitForTimeout(500);
  return p.evaluate(()=>(SIM.warns||[]).filter(w=>/비워 둔 CMOS 입력/.test(w[1])));};
let w=await load('nand');
T('nand: 예제를 불러오면 안 쓰는 74HC00 입력(4·5·9·10·12·13번)이 − 줄에 이어져 있어 알림 없음',!w.length,JSON.stringify(w));
const tie=await p.evaluate(()=>{const ic=S.comps.find(c=>c.chip==='74HC00'),hs=pinHoles(ic),col=k=>+hs[k-1].replace(/^\D+/,'');
  return [4,5,9,10,12,13].map(k=>S.comps.some(c=>c.t==='wire'&&c.pins.some(x=>/^[a-j]\d+$/.test(x)&&+x.slice(1)===col(k)&&(k<8?/^[f-j]/:/^[a-e]/).test(x))&&c.pins.some(x=>/^(tn|bn)/.test(x))));});
T('안 쓰는 입력 6개마다 − 레일로 가는 전선',tie.every(Boolean),JSON.stringify(tie));
const back=await p.evaluate(()=>{const ic=S.comps.find(c=>c.chip==='74HC00'),cols=[4,5,9,10,12,13].map(k=>+pinHoles(ic)[k-1].replace(/^\D+/,''));
  S.comps=S.comps.filter(c=>!(c.t==='wire'&&c.pins.some(x=>/^(tn|bn)/.test(x))&&c.pins.some(x=>/^[a-j]\d+$/.test(x)&&cols.includes(+x.slice(1)))));commit(true);settle();
  return (SIM.warns||[]).filter(w=>/비워 둔 CMOS 입력/.test(w[1])).map(w=>w[0]+' '+w[1]);});
T('그 전선을 빼면 [점검]에 "비워 둔 CMOS 입력" 정보(4·5·9·10·12·13번)',back.length===1&&/^info /.test(back[0])&&/U1 74HC00 4번·5번·9번·10번·12번·13번/.test(back[0]),JSON.stringify(back));
w=await load('lff');const lff=await p.evaluate(()=>{const ic=S.comps.find(c=>c.chip==='74HC112'),hs=pinHoles(ic),D=CHIPS['74HC112'];settle();return ['~2PRE','~2CLR','2J'].map(n=>(['L','H','X','Z'])[levelOfHole(hs[D.idx[n]]).v]);});
T('lff: ~ 핀(~2PRE·~2CLR)은 + 에, 2J는 − 에',JSON.stringify(lff)==='["H","H","L"]'&&!w.length,JSON.stringify(lff)+JSON.stringify(w));
const all=[];for(const ex of ['dff','counter','adder','ledfn','ledcbi','pascap','lg2','lg3','lbuf','lcnt','lmux','ldec','lbus']){const x=await load(ex);if(x.length)all.push(ex+': '+x[0][1].slice(0,80));}
T('74HC를 쓰는 다른 예제 13개도 알림 없음',!all.length,JSON.stringify(all));
w=await load('ls47');T('74LS만 쓰는 예제(ls47)에는 알림 없음',!w.length,JSON.stringify(w));
T('페이지 오류 없음',!errs.length,JSON.stringify(errs));
for(const [k,ok,m] of out)console.log((ok?'PASS':'FAIL')+' '+k+(ok?'':' :: '+m));
console.log(out.every(x=>x[1])?'ALL PASS':'SOME FAIL');await b.close();})();
