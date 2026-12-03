// 74HC·74HCT: 목록에 있음, 74HCT 입력 문턱은 TTL(0.8V/2.0V), 74HC는 전원의 30%/70%. 저항 분압으로 입력 전압을 바꿔 확인
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').join(__dirname,'../../index.html'));await p.waitForTimeout(900);
const out=[],T=(k,ok,m)=>out.push([k,!!ok,m||'']);
const r=await p.evaluate(()=>{const t=document.getElementById('tut');if(t&&!t.hidden&&typeof endTut==='function')endTut(true);
  const names=Object.keys(CHIPS),res={hct:names.filter(n=>/^74HCT/.test(n)).length,hc:names.filter(n=>/^74HC\d/.test(n)).length,
    noHct:names.filter(n=>/^74HC\d/.test(n)&&!CHIPS['74HCT'+n.slice(4)]),noHc:names.filter(n=>/^74LS/.test(n)&&!CHIPS['74HC'+n.slice(4)]),
    tab:CATALOG.flatMap(t=>t.items).filter(it=>/^ic:74HCT/.test(it.t[0])).length,imp:typeof partOf==='function'};
  // 인버터 입력(1A=f10)에 분압: 위 저항 bp10–j10, 아래 저항 i10–bn11. 출력 1Y=f11
  const run=(chip,rt_,rb)=>{loadComps([{t:'ic',chip,col:10,b:1},{t:'wire',pins:['a10','tp10']},{t:'wire',pins:['j16','bn15']},{t:'wire',pins:['tn8','bn8']},{t:'wire',pins:['tp7','bp7']},
      {t:'res',pins:['bp10','j10'],ohms:rt_},{t:'res',pins:['i10','bn11'],ohms:rb}],false,null);S.power=true;commit(true);settle();
    const c=S.comps.find(c=>c.t==='ic'),hs=pinHoles(c),d=CHIPS[chip];return{v:+(SIM.volt.get(SIM.netOf?SIM.netOf[hs[0]]:null)??NaN),y:levelOfHole(hs[d.idx['1Y']]).v};};
  const LV=v=>v===Hh?'H':v===L?'L':'X';
  for(const [k,rt_,rb] of [['v25',1000,1000],['v1',4000,1000],['v4',1000,4000],['v05',9000,1000]])for(const ch of ['74HC04','74HCT04']){const o=run(ch,rt_,rb);res[ch+k]=LV(o.y);}
  return res;});
T('74HC 전부에 74HCT 판',r.hct===r.hc&&!r.noHct.length,r.hct+'/'+r.hc+' '+r.noHct);
T('74LS 중 CMOS 판이 없는 건 46·47·48뿐',r.noHc.sort().join()==='74LS46,74LS47,74LS48',r.noHc.join());
T('부품 고르기에 74HCT가 보임',r.tab===r.hct,r.tab);
T('2.5V 입력: 74HC는 정해지지 않음(X), 74HCT는 HIGH → 출력 L',r['74HC04v25']==='X'&&r['74HCT04v25']==='L',JSON.stringify(r));
T('1.0V 입력: 74HC는 LOW → H, 74HCT는 X',r['74HC04v1']==='H'&&r['74HCT04v1']==='X');
T('4.0V 입력: 둘 다 HIGH → L',r['74HC04v4']==='L'&&r['74HCT04v4']==='L');
T('0.5V 입력: 둘 다 LOW → H',r['74HC04v05']==='H'&&r['74HCT04v05']==='H');
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+m);console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'hct PASS':'hct FAIL');await b.close();})();
