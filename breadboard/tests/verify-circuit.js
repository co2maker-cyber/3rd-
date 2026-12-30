#!/usr/bin/env node
/* verify-circuit.js — 여러 부품을 이은 회로가 손으로 계산한 답대로 움직이는지 확인한다(부품 하나씩은 verify-parts·verify-char·verify74).
 *
 *   node breadboard/tests/verify-circuit.js [-v]
 *
 * 저항망(따로 만든 마디 해석과 비교)·LED, RC·RL·RLC·555, 정류·제너·충전 펌프, 트랜지스터 증폭·스위치·멀티바이브레이터,
 * 연산 증폭기·비교기·레귤레이터·발진기, 카운터·가산기·비교기·시프트 사슬, 릴레이·센서·전원, 발진 알림과 래치.
 * 시간은 화면 시계와 상관없이 직접 움직인다(느린 컴퓨터에서도 결과가 같다). 종료 코드: 0 통과, 1 불일치.
 */
const {chromium}=require('playwright');const path=require('path');const V=process.argv.includes('-v');
const LIB=String.raw`opt.tol=false;const out=[],T=(k,ok,m)=>out.push((ok?'ok  ':'BAD ')+k+'  '+(m==null?'':m)),near=(a,b,t)=>a!=null&&isFinite(a)&&Math.abs(a-b)<=t;
const B=[{id:1,type:'full',x:0,y:0}];
const w=(a,b)=>({t:'wire',pins:[a,b]}),R=(a,b,o,pw)=>({t:'res',pins:[a,b],ohms:o,pw:pw||5}),C=(a,b,f,dk,vr)=>({t:'cap',pins:[a,b],farad:f,dk:dk||'film',vr:vr||400}),X=(kind,pins,e)=>Object.assign({t:'px',kind,pins},e||{});
const IC=(chip,col)=>({t:'ic',chip,col,b:1});
const PSU=V=>[{t:'psu',k:1,x:20,y:440,v:V,on:true},w('@1:0','tp1'),w('@1:1','tn1'),w('tp2','bp2'),w('tn2','bn2')];
const FG=(q)=>[Object.assign({t:'fg',k:2,x:300,y:440,wave:'sin',hz:10,vpp:5,off:0,duty:50,ph:0,on:true},q),w('@2:1','tn62')];
let CLK=0;
// 시간을 우리가 직접 움직인다: 일시정지한 채 tHold를 올린다
const go=(cs,noset)=>{setPaused(false);S.power=true;loadComps(JSON.parse(JSON.stringify(cs)),true,B);const pins=S.comps.length;if(pins!==cs.length)out.push('BAD 놓지 못한 부품 '+(cs.length-pins));RT.clear();setPaused(true);tHold=1000;SIM.lastA=1000;settle();settle();};
const adv=(dt,n,f)=>{for(let i=0;i<n;i++){tHold+=dt;settle();if(f)f(tHold);}};
const net=id=>SIM.netOf[HOLES.get(id).i],v=id=>SIM.vOf(net(id));
const lv=id=>{const l=SIM.lvl.get(net(id));return l===Hh?1:l===L?0:'X';};
const rnd=(s=>()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;})(7);
const by=k=>S.comps.filter(c=>c.t==='px'&&c.kind===k);
`;
const P={};
P['저항·LED·계측']=async()=>{
// 1) 무작위 저항망 40개를 따로 만든 마디 해석과 비교
const solve=(A,b)=>{const n=b.length;for(let i=0;i<n;i++){let p=i;for(let r=i;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];for(let r=0;r<n;r++)if(r!==i){const f=A[r][i]/A[i][i];for(let k=i;k<n;k++)A[r][k]-=f*A[i][k];b[r]-=f*b[i];}}return b.map((x,i)=>x/A[i][i]);};
let worst=0,cnt=0;for(let q=0;q<40;q++){const N=3+Math.floor(rnd()*7),V=3.3+rnd()*20,rows='abcde',use=Array(N+2).fill(0),E=[];const col=i=>10+i*4;const hole=i=>rows[use[i]++]+col(i);
 // 마디 0 = +, N+1 = GND
 const cs=[...PSU(V)];cs.push(w('tp'+(col(0)-(col(0)%6===0?1:0)),hole(0)));cs.push(w('tn'+(col(N+1)-(col(N+1)%6===0?1:0)),hole(N+1)));
 const add=(a,b)=>{if(use[a]>4||use[b]>4)return;const o=[100,330,1000,4700,22000,1e5][Math.floor(rnd()*6)];cs.push(R(hole(a),hole(b),o,5));E.push([a,b,o]);};
 for(let i=0;i<=N;i++)add(i,i+1);for(let k=0;k<N;k++){const a=Math.floor(rnd()*(N+2)),b=Math.floor(rnd()*(N+2));if(a!==b)add(a,b);}
 go(cs);const A=Array.from({length:N},()=>Array(N).fill(0)),b=Array(N).fill(0);for(const [a,c,o] of E)for(const [x,y] of [[a,c],[c,a]])if(x>=1&&x<=N){A[x-1][x-1]+=1/o;if(y>=1&&y<=N)A[x-1][y-1]-=1/o;else if(y===0)b[x-1]+=V/o;}
 const s=solve(A,b);for(let i=1;i<=N;i++){const x=v('a'+col(i));if(x==null){worst=99;continue;}worst=Math.max(worst,Math.abs(x-s[i-1]));cnt++;}}
T('저항망 40개 '+cnt+'마디: 최대 오차',worst<5e-3,worst.toExponential(2)+'V');
// 휘트스톤 다리, 전류계
go([...PSU(10),R('tp10','a10',1000),R('b10','tn11',2000),R('tp20','a20',3000),R('b20','tn21',1000)]);T('휘트스톤 6.667/2.5V',near(v('a10'),6.6667,1e-3)&&near(v('a20'),2.5,1e-3),v('a10')+' '+v('a20'));
go([...PSU(9),{t:'dmm',k:5,x:20,y:700,mode:'a'},R('tp10','a10',470),w('@5:2','b10'),w('@5:0','tn20')]);T('전류계 9V/470Ω=19.15mA',near(rt(S.comps.find(c=>c.t==='dmm')).rd.x,9/470.1,2e-5),rt(S.comps.find(c=>c.t==='dmm')).rd.x);
go([{t:'dmm',k:5,x:20,y:700,mode:'o'},R('a10','a14',1000),R('b10','b14',2000),R('c14','c18',3300),w('@5:1','d10'),w('@5:0','d18')]);T('저항계 1k∥2k+3.3k',near(rt(S.comps.find(c=>c.t==='dmm')).rd.x,3966.67,1),rt(S.comps.find(c=>c.t==='dmm')).rd.x);
// LED 전류 색마다: KVL
for(const [c,lo,hi] of [['red',1.75,2.1],['green',1.9,2.4],['blue',2.8,3.3],['white',2.8,3.3],['yellow',1.8,2.2]]){go([...PSU(5),R('tp10','a10',330),{t:'led',pins:['b10','b14'],color:c},w('a14','tn14')]);const L_=S.comps.find(x=>x.t==='led'),vf=v('a10'),i=(5-vf)/330;T('LED '+c+' Vf·KCL',vf>lo&&vf<hi&&near(rt(L_).ai,i,1e-5),vf.toFixed(2)+'V '+(i*1e3).toFixed(1)+'mA');}
// LED 2개 직렬/병렬
go([...PSU(9),R('tp10','a10',470),{t:'led',pins:['b10','b14'],color:'red'},{t:'led',pins:['a14','a17'],color:'red'},w('b17','tn17')]);{const i=(9-v('a10'))/470;T('LED 직렬 2개',v('a10')>3.5&&v('a10')<4.2&&i>.01,v('a10')+' '+i);}
// 가변저항·부하 효과
go([...PSU(5),X('pot9',['a10','a11','a12'],{ohms:10000,pos:.25}),w('b10','tn10'),w('b12','tp13'),R('b11','b15',10000),w('a15','tn15')]);{const r1=2500,r2=7500,p=1/(1/r1+1/1e4);T('가변저항 25% + 부하 10k',near(v('a11'),5*p/(p+r2),.02),v('a11')+' / '+5*p/(p+r2));}
};
P['과도 응답·필터·555']=async()=>{
// 2) 과도 응답
{go([...PSU(5),{t:'sw',pins:['tp10','a10'],on:false},R('b10','b14',10000),C('a14','tn14',1e-5)]);adv(.02,20);S.comps.find(c=>c.t==='sw').on=true;settle();let e=0;const t0=tHold;for(let i=0;i<30;i++){adv(.01,1);const x=5*(1-Math.exp(-(tHold-t0)/.1));e=Math.max(e,Math.abs(v('a14')-x));}T('RC 충전 τ=0.1s 오차',e<.1,e.toFixed(3)+'V');}
{go([...PSU(12),{t:'sw',pins:['tp10','a10'],on:false},R('b10','b14',100),X('inda',['a14','a18'],{henry:.1}),w('b18','tn19'),]);adv(.01,5);S.comps.find(c=>c.t==='sw').on=true;settle();const L=by('inda')[0],m=indModel(L),t0=tHold;let e=0;for(let i=0;i<20;i++){adv(2e-4,1);const Rt=100+m.R,x=12/Rt*(1-Math.exp(-(tHold-t0)*Rt/m.L));e=Math.max(e,Math.abs((rt(L).iL||0)-x));}T('RL 전류 증가 오차(12V 100Ω 100mH)',e<4e-3,(e*1e3).toFixed(2)+'mA DCR='+m.R+' imax='+indImaxOf(L)+' iL='+rt(L).iL);}
// 저역 통과 필터 1kΩ·1µF(fc 159Hz)
const ampl=(cs,h,f,cyc,ppc)=>{go(cs);const dt=1/f/ppc;adv(dt,ppc*cyc);let mx=-9,mn=99;adv(dt,ppc*2,()=>{const x=v(h);mx=Math.max(mx,x);mn=Math.min(mn,x);});return mx-mn;};
for(const f of [16,159.15,800]){const a=ampl([...PSU(5),...FG({hz:f,vpp:4}),w('@2:0','a10'),R('b10','b14',1000),C('a14','tn14',1e-6)],'a14',f,8,60),x=4/Math.hypot(1,f/159.15);T('RC 저역 통과 '+f+'Hz 진폭',near(a/x,1,.05),a.toFixed(3)+' / '+x.toFixed(3));}
for(const f of [16,159.15,1600]){const a=ampl([...PSU(5),...FG({hz:f,vpp:4}),w('@2:0','a10'),C('b10','b14',1e-6),R('a14','tn14',1000)],'a14',f,8,60),x=4*(f/159.15)/Math.hypot(1,f/159.15);T('RC 고역 통과 '+f+'Hz 진폭',near(a/x,1,.05),a.toFixed(3)+' / '+x.toFixed(3));}
// 직렬 RLC 공진 10mH·10µF → 503Hz
for(const f of [200,503.3,1200]){const L=.01,Cc=1e-5,Rr=100;const a=ampl([...PSU(5),...FG({hz:f,vpp:1}),w('@2:0','a10'),X('indt',['b10','b13'],{henry:L}),C('a13','a17',Cc),R('b17','tn17',Rr)],'a17',f,15,100);const c=by('indt')[0],m=indModel(c),X_=2*Math.PI*f*m.L-1/(2*Math.PI*f*Cc),x=Rr/Math.hypot(Rr+m.R+.05,X_);T('RLC '+f+'Hz 저항 전압',near(a/x,1,.06),a.toFixed(3)+' / '+x.toFixed(3));}
// 555 비안정 주기·듀티 여러 값
for(const [r1,r2,c] of [[1000,10000,1e-5],[10000,10000,4.7e-6],[4700,47000,1e-6],[1000,100000,1e-5]]){go([IC('NE555',20),w('a20','tp20'),w('j20','bn20'),w('j23','bp23'),R('tp21','b21',r1),R('c21','c22',r2),w('d22','g21'),C('i21','bn21',c)]);const Tt=Math.LN2*(r1+2*r2)*c,dt=Tt/200;adv(dt,400);let ed=[],p=lv('j22'),hi=0,n=0;adv(dt,1000,t=>{const q=lv('j22');if(q===1&&p===0)ed.push(t);p=q;});const per=(ed[ed.length-1]-ed[0])/(ed.length-1);let h=0;adv(dt,1000,()=>{h+=lv('j22');});const du=(r1+r2)/(r1+2*r2);T(`555 ${r1}/${r2}/${c}`,near(per/Tt,1,.03)&&near(h/1000,du,.03),`주기 ${per.toFixed(4)}/${Tt.toFixed(4)} 듀티 ${(h/1000).toFixed(3)}/${du.toFixed(3)}`);}
// 555 단안정 100k·10µF → 1.1s
{go([IC('NE555',20),w('a20','tp20'),w('j20','bn20'),w('j23','bp23'),R('tp21','b21',100000),w('c21','c22'),C('d22','tn22',1e-5),R('j21','bp21',10000),{t:'btn',pins:['i21','bn21']}]);adv(.02,20);const b=S.comps.find(c=>c.t==='btn');const q0=lv('j22');rt(b).pressed=true;settle();adv(.01,2);rt(b).pressed=false;settle();const t0=tHold;let t1=null;adv(.005,400,t=>{if(t1==null&&lv('j22')===0)t1=t;});T('555 단안정 1.1s',q0===0&&near(t1-t0+.02,1.1,.04),q0+' '+(t1-t0+.02));}
// 커패시터 직렬·병렬
{go([...PSU(6),{t:'sw',pins:['tp10','a10'],on:false},R('b10','b13',1000),C('a13','a16',1e-6),C('b16','tn16',2e-6)]);S.comps.find(c=>c.t==='sw').on=true;settle();adv(1e-3,30);T('커패시터 직렬 분압 6V → 1µF 4V · 2µF 2V',near(v('a16'),2,.05),v('a16'));}
// 역기전력·다이오드
{const mk=d=>[...PSU(12),{t:'sw',pins:['tp10','a10'],on:true},X('rlyc',['b10','b12','b14','b16','b18'],{cv:12}),w('a12','tn13'),...(d?[X('d4007',['c12','c8']),w('d8','d10')]:[])];go(mk(false));}
};
P['다이오드']=async()=>{
// 3) 다이오드 회로
const ac=(q)=>[...PSU(5),...FG(q),w('@2:0','a10')];
{go([...ac({hz:50,vpp:10,off:0}),X('d4007',['b10','b14']),R('a14','tn14',1000)]);let mx=0;adv(1/50/80,160,()=>mx=Math.max(mx,v('a14')));T('반파 정류 첨두 10V−0.7',near(mx,9.3,.12),mx.toFixed(2));}
{go([...ac({hz:50,vpp:10}),X('d4007',['b10','b14']),R('a14','tn14',1000),C('c14','tn15',1e-4,'alu',25)]);adv(1/50/80,800);let mx=0,mn=99;adv(1/50/80,160,()=>{const x=v('a14');mx=Math.max(mx,x);mn=Math.min(mn,x);});T('평활 리플 ≈ I·T/C=1.7V 안팎',mx-mn>.8&&mx-mn<1.9&&mx>9,(mx-mn).toFixed(2)+' 최대 '+mx.toFixed(2));}
// 브리지: 두 채널 역위상 FG로 전파 정류
{const f=[...PSU(5),{t:'fg',k:2,x:300,y:440,wave:'sin',hz:50,vpp:10,off:0,duty:50,ph:0,on:true,ch:[{wave:'sin',hz:50,vpp:10,off:0,duty:50,ph:180,on:true},{on:false,wave:'sin',hz:1,vpp:1,off:0,duty:50,ph:0}]},w('@2:1','tn62'),X('brdg',['f20','f21','e21','e20']),w('@2:0','j21'),w('@2:2','a20'),R('j20','j25',1000),w('i25','b21')];go(f);const pn=PX.brdg.pins;let mn=9,mx=0,zero=0;adv(1/50/80,160,()=>{const b=by('brdg')[0],x=v(b.pins[0])-v(b.pins[2]);mx=Math.max(mx,x);mn=Math.min(mn,x);});T('브리지 전파 정류 첨두 10−1.4, 음수 없음',near(mx,8.5,.3)&&mn>-.05,mx.toFixed(2)+' '+mn.toFixed(2)+' '+pn);}
// 제너 정전압: 부하 변화
{const g=[];for(const rl of [1e5,1000,470]){go([...PSU(12),R('tp10','a10',220),X('dz51',['b14','b10']),w('a14','tn14'),R('c10','tn11',rl)]);g.push(v('a10'));}T('제너 부하 변동 규제(±5%)',g.every(x=>x>4.8&&x<5.36),g.map(x=>x.toFixed(3)).join(' '));}
{go([...PSU(12),R('tp10','a10',220),X('dz51',['b14','b10']),w('a14','tn14'),R('c10','tn11',100)]);T('부하가 너무 크면 제너가 놓음 12·100/320=3.75',near(v('a10'),3.75,.01),v('a10'));}
// 다이오드 OR·AND, 클램프
{go([X('d4148',['a10','a13']),X('d4148',['a16','b13']),w('b10','tp10'),w('b16','tn16'),R('c13','tn13',10000)]);T('다이오드 OR 5V·0V → 4.4V',near(v('a13'),4.4,.1),v('a13'));}
{go([X('d4148',['a13','a10']),X('d4148',['b13','a16']),w('b10','tp10'),w('b16','tn16'),R('c13','tp13',10000)]);T('다이오드 AND 5V·0V → 0.6V',near(v('a13'),.6,.1),v('a13'));}
{go([...PSU(12),R('tp10','a10',1000),X('d4148',['b10','b13']),{t:'psu',k:7,x:20,y:900,v:5,on:true},w('@7:0','a13'),w('@7:1','tn20')]);T('5V 클램프 12V 1k → 5.6V',near(v('a10'),5.6,.15),v('a10')+' '+SIM.warns.filter(x=>x[0]!=='info').map(x=>x[1].slice(0,80)));}
// 전압 두 배 회로(충전 펌프)
{go([...ac({hz:100,vpp:5,wave:'sq'}),C('b10','b13',1e-5,'alubp',50),X('d4148',['d17','d13'])/*A=5V*/,w('a17','tp17'),X('d4148',['c13','c20']),C('a20','tn20',1e-5,'alubp',50)]);adv(1/100/40,2400);T('충전 펌프 5+5−2·0.6=8.8V',v('a20')>8.3&&v('a20')<9.2,v('a20'));}
// 릴레이 코일 역전압
{for(const d of [0,1]){go([...PSU(12),{t:'sw',pins:['tp10','a10'],on:true},X('indr',['b10','b12'],{henry:.01}),R('a12','tn13',100),...(d?[X('d4007',['c12','c8']),w('d8','d10')]:[])]);adv(1e-3,20);const L=by('indr')[0],i0=rt(L).iL;S.comps.find(c=>c.t==='sw').on=false;settle();adv(1e-5,3);T('코일 끊기 '+(d?'다이오드 있음':'없음'),d?rt(L).vpk<20:rt(L).vpk>100,'i0='+(i0*1e3).toFixed(1)+'mA vpk='+rt(L).vpk.toFixed(1));}}
};
P['트랜지스터']=async()=>{
// 4) 트랜지스터 회로
// 공통 이미터 바이어스: 12V, 47k/10k, Rc 2.2k, Re 1k
{go([...PSU(12),X('q3904',['a10','a11','a12']),R('tp13','c11',47000),R('b11','tn14',10000),R('tp15','b12',2200),R('b10','tn9',1000)]);const vb=v('a11'),ve=v('a10'),vc=v('a12'),be=150,Vth=12*10/57,Rth=47000*10000/57000,ib=(Vth-.65)/(Rth+25+(be+1)*1000),ic=be*ib;T('CE 바이어스 Vb·Ve·Vc',near(vc,12-ic*2200,.15)&&near(ve,(ic+ib)*1000,.05),[vb,ve,vc].map(x=>x.toFixed(2))+' 기대 Ve '+((ic+ib)*1000).toFixed(2)+' Vc '+(12-ic*2200).toFixed(2));}
// 교류 증폭률 −Rc/Re = −2.2
{go([...PSU(12),...FG({hz:200,vpp:.4,off:0}),w('@2:0','a5'),C('b5','d11',1e-5,'alubp',50),X('q3904',['a10','a11','a12']),R('tp13','c11',47000),R('b11','tn14',10000),R('tp15','b12',2200),R('b10','tn9',1000)]);adv(1/200/40,2600);let mx=-9,mn=99,bx=-9,bn=99;adv(1/200/40,160,()=>{mx=Math.max(mx,v('a12'));mn=Math.min(mn,v('a12'));bx=Math.max(bx,v('a11'));bn=Math.min(bn,v('a11'));});T('CE 증폭률 ≈ −2.15',near((mx-mn)/(bx-bn),2.13,.12),((mx-mn)/(bx-bn)).toFixed(2)+' Vb폭 '+(bx-bn).toFixed(2));}
// 이미터 팔로워
{go([...PSU(9),X('q3904',['a10','a11','a12']),w('b12','tp13'),R('tp9','b11',10000),R('c11','tn11',20000),R('b10','tn10',1000)]);T('이미터 팔로워 Vb−0.7',near(v('a11')-v('a10'),.72,.08),v('a11').toFixed(2)+' '+v('a10').toFixed(2));}
// 스위치 포화·차단 여러 종류(NPN 낮은 쪽, PNP 높은 쪽)
for(const [k,E,Bs,Cl] of [['q3904',0,1,2],['q2222',0,1,2],['qbc547',2,1,0],['qbc337',2,1,0],['q4401',0,1,2],['qtip31',2,0,1],['qtip',2,0,1],['qmpsa13',0,1,2],['qbd139',0,2,1]]){const p=i=>'a'+(10+i),q=i=>'b'+(10+i);const r=[];for(const hi of [1,0]){go([X(k,['a10','a11','a12']),w(q(E),'tn'+(9+E)),R(q(Bs),(hi?'tp':'tn')+(14+Bs),1000),R('tp'+(19+Cl===24?25:19+Cl),q(Cl),220)]);r.push(v(p(Cl)));}T(k+' NPN 스위치 켜짐/꺼짐',r[0]<1&&near(r[1],5,.02),r.map(x=>x.toFixed(2)));}
for(const [k,E,Bs,Cl] of [['q3906',0,1,2],['qbc557',2,1,0],['qbc327',2,1,0],['q4403',0,1,2],['qtip32',2,0,1],['qtip125',2,0,1],['qbd140',0,2,1]]){const p=i=>'a'+(10+i),q=i=>'b'+(10+i);const r=[];for(const lo of [1,0]){go([X(k,['a10','a11','a12']),w(q(E),'tp'+(9+E)),R(q(Bs),(lo?'tn':'tp')+(14+Bs),1000),R('tn'+(19+Cl),q(Cl),220)]);r.push(v(p(Cl)));}T(k+' PNP 스위치 켜짐/꺼짐',r[0]>4&&near(r[1],0,.02),r.map(x=>x.toFixed(2)));}
for(const [k,s,g,d,n] of [['m7000',0,1,2,1],['mbs170',2,1,0,1],['mnpow',2,0,1,1],['mppow',2,0,1,0]]){const q=i=>'b'+(10+i),r=[];for(const on of [1,0]){const gh=n?on:!on;go([X(k,['a10','a11','a12']),w(q(s),(n?'tn':'tp')+(9+s)),R(q(g),(gh?'tp':'tn')+(14+g),1000),R((n?'tp':'tn')+(19+d),q(d),220)]);r.push(v('a'+(10+d)));}T(k+' MOSFET 스위치',n?r[0]<.3&&near(r[1],5,.02):r[0]>4.8&&near(r[1],0,.02),r.map(x=>x.toFixed(3)));}
// 비안정 멀티바이브레이터는 켤 때마다 시작해야 한다(좌우가 똑같아도, 첫 계산 간격이 달라도). 예전엔 열에 넷은 둘 다 켜진 채 멈춰 있었음
{let bad=0,n=0;for(const tol of [true,false])for(const d0 of [1e-6,.008,.016,.05])for(const st of [.004,.02]){opt.tol=tol;go([...PSU(5),X('q3904',['a10','a11','a12']),X('q3904',['a30','a31','a32']),w('b10','tn10'),w('b30','tn31'),R('tp13','b12',1000),R('tp33','b32',1000),R('tp11','b11',47000),R('tp31','b31',47000),C('c12','d31',1e-5,'alubp',50),C('c32','d11',1e-5,'alubp',50)]);
 adv(d0,1);let e=0,p=v('a12')>2.5;adv(st,Math.round(3/st),()=>{const x=v('a12')>2.5;if(x!==p)e++;p=x;});n++;if(e<4)bad++;}opt.tol=false;T('멀티바이브레이터 '+n+'번 켜서 모두 시작',!bad,bad);}
// 비안정 멀티바이브레이터: 베이스는 −(5−Vce−Vbe)에서 5V를 향해 오르다 0.65V에서 켜짐 → T = 2·RC·ln((5+4.26)/(5−0.65)) = 0.71s. 양쪽이 똑같으면 시작하지 못하므로 부품 오차를 켬
{opt.tol=true;go([...PSU(5),X('q3904',['a10','a11','a12']),X('q3904',['a30','a31','a32']),w('b10','tn10'),w('b30','tn31'),R('tp13','b12',1000),R('tp33','b32',1000),R('tp11','b11',47000),R('tp31','b31',47000),C('c12','d31',1e-5,'alubp',50),C('c32','d11',1e-5,'alubp',50)]);adv(.002,1500);const ed=[];let p=v('a12')>2.5;adv(.002,2000,t=>{const q=v('a12')>2.5;if(q&&!p)ed.push(t);p=q;});const per=(ed[ed.length-1]-ed[0])/(ed.length-1);T('비안정 멀티바이브레이터 주기 0.71s ±12%',ed.length>3&&near(per/.71,1,.12),per);opt.tol=false;}
// 전류 거울, 푸시풀, 달링턴 전류원
{go([...PSU(9),X('q3904',['a10','a11','a12']),X('q3904',['a20','a21','a22']),w('b10','tn10'),w('b20','tn20'),R('tp13','b12',8200),w('c12','c11'),w('d11','c21'),R('tp23','b22',2200)]);const i1=(9-v('a12'))/8200,i2=(9-v('a22'))/2200;T('전류 거울 비율 ≈1',near(i2/i1,1,.05),(i1*1e3).toFixed(3)+' '+(i2*1e3).toFixed(3)+'mA');}
// SR 래치(쌍안정)
{go([X('q3904',['a10','a11','a12']),X('q3904',['a30','a31','a32']),w('b10','tn10'),w('b30','tn31'),R('tp13','b12',1000),R('tp33','b32',1000),R('c12','b31',22000),R('c32','b11',22000),{t:'btn',pins:['d11','tn14']},{t:'btn',pins:['d31','tn34']}]);const bs=S.comps.filter(c=>c.t==='btn'),r=[];for(const i of [0,1,0]){rt(bs[i]).pressed=true;settle();adv(.01,3);rt(bs[i]).pressed=false;settle();adv(.01,3);r.push([v('a12')>2.5,v('a32')>2.5].map(Number).join(''));}T('쌍안정 래치 기억',r.join()==='10,01,10',r);}
};
P['아날로그 IC']=async()=>{
// 5) 아날로그 IC. DIP8: 1~4 = f10..f13, 5~8 = e13..e10
const OA=(k)=>X(k,['f10','f11','f12','f13','e13','e12','e11','e10']),PW=[w('a10','tp10'),w('j13','bn13')];
for(const [k,V] of [['oa2b',12],['oa2j',12],['oa2n',12]]){
 go([...PSU(V),OA(k),...PW,R('bp15','j12',10000),R('i12','bn14',10000*3/(V-3)),R('h10','h11',10000),R('g11','bn9',10000)]);T(k+' 비반전 ×2 (3V→6V)',near(v('f10'),6,.02),v('f12')+' → '+v('f10'));
 go([...PSU(V),OA(k),...PW,R('bp15','j12',10000),R('i12','bn14',10000),R('h10','h11',20000),R('g11','g5',10000),R('bp5','j5',10),]);
 go([...PSU(V),OA(k),...PW,R('bp15','j12',10000),R('i12','bn14',10000),w('g10','g11')]);T(k+' 버퍼 '+V/2+'V',near(v('f10'),V/2,.01),v('f10'));}
// 반전(가상접지 6V): Vin 5V, gain −2 → 6+2=8V
go([...PSU(12),OA('oa2b'),...PW,R('bp15','j12',10000),R('i12','bn14',10000),R('h10','h11',20000),R('g11','g5',10000),{t:'psu',k:9,x:20,y:900,v:5,on:true},w('@9:0','j5'),w('@9:1','bn4')]);T('반전 증폭 −2: 6−2·(5−6)=8V',near(v('f10'),8,.02),v('f10'));
// 포화
go([...PSU(12),OA('oa2b'),...PW,w('bp15','j12'),w('j11','bn11'),R('h10','bn9',10000)]);T('포화 상한 VCC−1.5',near(v('f10'),10.5,.1),v('f10'));go([...PSU(12),OA('oa2b'),...PW,w('bn15','j12'),w('j11','bp11'),R('h10','bn9',10000)]);T('포화 하한 ≈0',v('f10')<.1,v('f10'));
// 적분기: Vref 6V, Vin 5V, R 100k C 1µF → 10V/s 상승
{go([...PSU(12),OA('oa2b'),...PW,R('bp15','j12',10000),R('i12','bn14',10000),C('h10','h11',1e-6),R('g11','g5',100000),{t:'btn',pins:['i10','i11']},{t:'psu',k:9,x:20,y:900,v:5,on:true},w('@9:0','j5'),w('@9:1','bn4')]);const b=S.comps.find(c=>c.t==='btn');rt(b).pressed=true;settle();adv(.01,5);rt(b).pressed=false;settle();const a=v('f10'),t0=tHold;adv(.01,20);T('적분기 기울기 10V/s',near((v('f10')-a)/(tHold-t0),10,.4),a.toFixed(2)+' → '+v('f10').toFixed(2));}
// 비교기 + 풀업 + 히스테리시스
for(const [x,e] of [[2,'L'],[4,'H']]){go([...PSU(12),OA('cmp2'),...PW,w('j12','j20'),{t:'psu',k:9,x:20,y:900,v:x,on:true},w('@9:0','i20'),w('@9:1','bn20'),R('bp15','j11',9000),R('i11','bn14',3000),{t:'psu',k:8,x:240,y:900,v:5,on:true},w('@8:0','j25'),w('@8:1','bn25'),R('i25','h10',4700)]);const y=v('f10');T(`비교기 ${x}V vs 3V → ${e}(5V 풀업)`,e==='H'?near(y,5,.02):y<.2,y);}
// LM317
for(const [r2,vo] of [[720,5],[2200,12.71],[390,3.28]]){go([...PSU(18),X('reg317',['a10','a11','a12']),w('b12','tp13'),R('b10','b11',240),R('c10','tn9',r2),R('c11','tn15',470)]);const y=v('a11');T(`LM317 R2=${r2} → ${vo}V`,near(y,vo,.03),y);}
go([...PSU(6),X('reg317',['a10','a11','a12']),w('b12','tp13'),R('b10','b11',240),R('c10','tn9',720),R('c11','tn15',470)]);T('LM317 입력 6V면 5V를 못 냄',v('a11')<4.3&&v('a11')>3.5,v('a11'));
// 이완 발진기(슈미트): HC14 10k·10µF
{go([IC('74HC14',20),w('a20','tp20'),w('j26','bn26'),R('h20','h21',10000),C('j20','bn20',1e-5)]);const [lo,hi]=schmVt(CHIPS['74HC14'],5),Tt=.1*Math.log(hi/lo*(5-lo)/(5-hi));adv(.001,400);let p=lv('g21'),ed=[];adv(.001,1500,t=>{const q=lv('g21');if(q===1&&p===0)ed.push(t);p=q;});const per=(ed[ed.length-1]-ed[0])/(ed.length-1);T('74HC14 RC 발진기 주기',ed.length>4&&near(per/Tt,1,.08),per+' / '+Tt);}
// DAC + 연산 증폭기는 verify-parts(가산 코드 4종)가 맡음
};
P['여러 칩 논리']=async()=>{
// 6) 여러 칩을 이은 논리 회로(실제 배선)
const pinH=(col,n,i)=>i<n/2?['f',col+i]:['e',col+n-1-i];
const mk=(chips)=>{const cs=[],use={};const P={};let col=4;for(const [nm,chip] of chips){const d=CHIPS[chip],n=d.pins.length;cs.push(IC(chip,col));P[nm]={d,col,n};col+=n/2+1;}
 const slot=(nm,p)=>{const {d,col,n}=P[nm];const i=d.pins.indexOf(p);if(i<0)throw new Error(nm+p);const [r,c]=pinH(col,n,i);const rows=r==='f'?'ghij':'dcba';const k=c+r;use[k]=use[k]||0;return rows[use[k]++]+c;};
 const rl={};const rail=(p,h)=>{const c=+/\d+$/.exec(h)[0],t='abcde'.includes(h[0]);for(let d=0;d<30;d++)for(const s of [1,-1]){const x=c+s*d,id=(t?'t':'b')+p+x;if(x>0&&HOLES.has(id)&&!rl[id]){rl[id]=1;return id;}}throw new Error('rail');};
 const self={cs,P,link:(a,p,b,q)=>cs.push(w(slot(a,p),slot(b,q))),hi:(a,...ps)=>ps.forEach(p=>{const h=slot(a,p);cs.push(w(h,rail('p',h)));}),lo:(a,...ps)=>ps.forEach(p=>{const h=slot(a,p);cs.push(w(h,rail('n',h)));}),clk:(a,p,hz)=>cs.push({t:'clk',pins:[slot(a,p)],hz:hz||1}),sw:(a,p)=>{const h=slot(a,p);cs.push({t:'sw',pins:[h,rail('p',h)],on:false,ref:a+p});const g=slot(a,p);cs.push(R(g,rail('n',g),470));},get:(a,p)=>{const {d,col,n}=P[a];const [r,c]=pinH(col,n,d.pins.indexOf(p));return lv(r+c);}};
 for(const [nm] of chips){const d=P[nm].d;self.hi(nm,d.vcc);self.lo(nm,d.gnd);}return self;};
const setS=vals=>{S.comps.filter(c=>c.t==='sw').forEach((c,i)=>c.on=!!vals[i]);settle();};
const num2=(M,a,ps)=>ps.reduce((s,p,i)=>s+(M.get(a,p)===1?1<<i:M.get(a,p)==='X'?NaN:0),0);
// 8비트 카운터: 161 두 개(ENT-RCO)
for(const f of ['74HC161','74HC163','74HCT161']){const M=mk([['A',f],['B',f]]);for(const q of ['A','B']){M.hi(q,'~CLR','~LOAD','ENP');M.lo(q,'A','B','C','D');}M.hi('A','ENT');M.link('A','RCO','B','ENT');M.clk('A','CLK',1);M.link('A','CLK','B','CLK');go(M.cs);let bad=0,p=null,n=0;for(let i=0;i<300;i++){adv(.5,2);const x=num2(M,'A',['QA','QB','QC','QD'])+16*num2(M,'B',['QA','QB','QC','QD']);if(p!=null&&x!==(p+1)%256)bad++;p=x;n++;}T('8비트 동기 카운터 '+f+' 300클럭',!bad,'끝값 '+p+' 틀림 '+bad);}
// 100진 카운터: 90 두 개 리플
{const M=mk([['A','74LS90'],['B','74LS90']]);for(const q of ['A','B']){M.lo(q,'R01','R02','R91','R92');M.link(q,'QA',q,'CKB');}M.clk('A','CKA');M.link('A','QD','B','CKA');go(M.cs);let bad=0,p=null;for(let i=0;i<220;i++){adv(.5,2);const x=num2(M,'A',['QA','QB','QC','QD'])+10*num2(M,'B',['QA','QB','QC','QD']);if(p!=null&&x!==(p+1)%100)bad++;p=x;}T('100진 카운터 74LS90×2 220클럭',!bad,p+' '+bad);}
// 192 두 개 업/다운 100진
{const M=mk([['A','74LS192'],['B','74LS192']]);for(const q of ['A','B']){M.lo(q,'CLR','A','B','C','D');M.hi(q,'~LOAD');}M.hi('A','UP');M.clk('A','DOWN');M.link('A','~CO','B','UP');M.link('A','~BO','B','DOWN');go(M.cs);let bad=0,p=null;for(let i=0;i<130;i++){adv(.5,2);const x=num2(M,'A',['QA','QB','QC','QD'])+10*num2(M,'B',['QA','QB','QC','QD']);if(p!=null&&x!==(p+99)%100)bad++;p=x;}T('100진 다운 카운터 74LS192×2',!bad,p+' '+bad);}
// 8비트 가산기 283×2 — 스위치 대신 난수 배선
{let bad=0;for(let k=0;k<24;k++){const a=Math.floor(rnd()*256),b=Math.floor(rnd()*256),ci=k&1,M=mk([['A','74LS283'],['B','74HC283']]);for(let i=0;i<8;i++){const q=i<4?'A':'B',n=i%4+1;(a>>i&1?M.hi:M.lo)(q,'A'+n);(b>>i&1?M.hi:M.lo)(q,'B'+n);}(ci?M.hi:M.lo)('A','C0');M.link('A','C4','B','C0');go(M.cs);const x=num2(M,'A',['S1','S2','S3','S4'])+16*num2(M,'B',['S1','S2','S3','S4'])+(M.get('B','C4')===1?256:0);if(x!==a+b+ci)bad++;}T('8비트 가산기 난수 24개',!bad,bad);}
// 8비트 비교기 85×2
{let bad=0;for(let k=0;k<24;k++){const a=Math.floor(rnd()*256),b=k%4?Math.floor(rnd()*256):a,M=mk([['A','74LS85'],['B','74HC85']]);for(let i=0;i<8;i++){const q=i<4?'A':'B',n=i%4;(a>>i&1?M.hi:M.lo)(q,'A'+n);(b>>i&1?M.hi:M.lo)(q,'B'+n);}M.hi('A','A=Bi');M.lo('A','A<Bi','A>Bi');for(const x of ['A>B','A=B','A<B'])M.link('A',x,'B',x+'i');go(M.cs);const r=['A>B','A=B','A<B'].map(x=>M.get('B',x)).join('');if(r!==(a>b?'100':a===b?'010':'001'))bad++;}T('8비트 비교기 난수 24개',!bad,bad);}
// 595 두 개 사슬 + 165로 다시 읽기
{const M=mk([['A','74HC595'],['B','74HC595']]);for(const q of ['A','B']){M.lo(q,'~OE');M.hi(q,'~SRCLR');}M.link('A',"QH'",'B','SER');M.link('A','SRCLK','B','SRCLK');M.link('A','RCLK','B','RCLK');M.sw('A','SER');M.sw('A','SRCLK');M.sw('A','RCLK');go(M.cs);const Q=['QA','QB','QC','QD','QE','QF','QG','QH'];let bad=0;for(let k=0;k<6;k++){const x=Math.floor(rnd()*65536);for(let i=15;i>=0;i--){const b=x>>i&1;setS([b,0,0]);setS([b,1,0]);}setS([0,0,0]);setS([0,0,1]);setS([0,0,0]);const y=num2(M,'A',Q)+256*num2(M,'B',Q);if(x!==y)bad++;}T('595×2 직렬→병렬 16비트',!bad,bad);}
// 존슨 카운터 194? 링 카운터 164 + 74 분주
{const M=mk([['A','74LS74'],['B','74LS74']]);for(const q of ['A','B'])M.hi(q,'~1CLR','~1PRE','~2CLR','~2PRE');const st=[['A',1],['A',2],['B',1],['B',2]];for(const [q,n] of st)M.link(q,'~'+n+'Q',q,n+'D');M.clk('A','1CLK');M.link('A','~1Q','A','2CLK');M.link('A','~2Q','B','1CLK');M.link('B','~1Q','B','2CLK');go(M.cs);let bad=0,p=null;for(let i=0;i<40;i++){adv(.5,2);const x=(M.get('A','1Q')?1:0)+(M.get('A','2Q')?2:0)+(M.get('B','1Q')?4:0)+(M.get('B','2Q')?8:0);if(p!=null&&x!==(p+1)%16)bad++;p=x;}T('74LS74×2 리플 16분주',!bad,bad);}
// NAND SR 래치, 링 발진(홀수 인버터는 멈추지 않음 경고)
{const M=mk([['A','74HC00']]);M.link('A','1Y','A','2A');M.link('A','2Y','A','1B');M.sw('A','1A');M.sw('A','2B');M.lo('A','3A','3B','4A','4B');go(M.cs);const r=[];for(const s of [[0,1],[1,1],[1,0],[1,1],[0,1],[1,1]]){setS(s);r.push(M.get('A','1Y'));}T('NAND 래치 세트·유지·리셋·유지',r.join('')==='110011',r.join(''));}
{const M=mk([['A','74HC04']]);M.link('A','1Y','A','2A');M.link('A','2Y','A','3A');M.link('A','3Y','A','1A');M.lo('A','4A','5A','6A');go(M.cs);T('인버터 3개 고리 → 발진 알림',SIM.warns.some(x=>/발진/.test(x[1])),'');}
// 3상태 버스: 244 두 묶음
{const M=mk([['A','74LS244']]);for(let i=1;i<=4;i++){M.link('A','1Y'+i,'A','2Y'+i);(i%2?M.hi:M.lo)('A','1A'+i);(i%2?M.lo:M.hi)('A','2A'+i);}M.sw('A','~1G');M.sw('A','~2G');go(M.cs);const rd=()=>[1,2,3,4].map(i=>M.get('A','1Y'+i)).join('');setS([0,1]);const a=rd();setS([1,0]);const b=rd();setS([1,1]);const c=rd();setS([0,0]);T('3상태 버스: 번갈아·모두 끊김·충돌 경고',a==='1010'&&b==='0101'&&c==='XXXX'&&SIM.warns.some(x=>x[0]==='bad'&&/충돌/.test(x[1])),a+' '+b+' '+c);}
};
P['릴레이·센서·전원']=async()=>{
// 7) 릴레이·스위치·센서·계측기
const drive=(k,cv)=>[...PSU(cv),{t:'sw',pins:['tp10','a3'],on:false}];
for(const [k,cv] of [['rlyc',5],['rlyc',12],['rlyc',24],['rlyrf',12],['rlyrf',24]]){go([...PSU(cv),{t:'sw',pins:['tp10','b10'],on:false},X(k,['c10','c12','c14','c16','c18'],{cv}),w('a12','tn13'),w('a14','tp14'),R('a16','tn16',1000),R('a18','tn19',1000)]);const a=[v('c16'),v('c18')];S.comps.find(c=>c.t==='sw').on=true;settle();adv(.01,3);const b=[v('c16'),v('c18')];S.comps.find(c=>c.t==='sw').on=false;settle();adv(.01,3);const c=[v('c16'),v('c18')];T(`${k} ${cv}V NC↔NO`,a[0]>cv-.1&&a[1]<.1&&b[0]<.1&&b[1]>cv-.1&&c[0]>cv-.1,JSON.stringify([a,b,c]));}
{go([X('rlyd',['f20','f21','f22','f23','e23','e22','e21','e20']),{t:'sw',pins:['bp20','j20'],on:false},w('a20','tn20'),w('j21','bp21'),R('j22','bn22',1000),R('j23','bn23',1000)]);const a=[v('f22'),v('f23')];S.comps.find(c=>c.t==='sw').on=true;settle();adv(.01,2);T('rlyd DPDT',a[0]>4.9&&a[1]<.1&&v('f22')<.1&&v('f23')>4.9,a+' → '+[v('f22'),v('f23')]);}
{go([X('reed',['a10','a11','a12','a13']),{t:'sw',pins:['tp10','b10'],on:false},w('b13','tn13'),w('b11','tp11'),R('b12','tn14',1000)]);const a=v('a12');S.comps.find(c=>c.t==='sw').on=true;settle();adv(.01,2);T('reed',a<.1&&v('a12')>4.9,a+' '+v('a12'));}
{go([X('ssr',['a10','a12','a15','a18']),{t:'sw',pins:['tp10','b10'],on:false},w('b12','tn13'),w('b15','tp15'),R('b18','tn19',1000)]);const a=v('a18');S.comps.find(c=>c.t==='sw').on=true;settle();adv(.01,2);T('ssr',a<.1&&v('a18')>4.9,a+' '+v('a18'));}
// 트랜지스터 + 릴레이 + 다이오드
{go([...PSU(5),X('q2222',['a30','a31','a32']),w('b30','tn31'),R('b31','b35',1000),{t:'sw',pins:['tp35','a35'],on:false},X('rlyc',['c10','c12','c14','c16','c18'],{cv:5}),w('a10','tp10'),w('a12','c32'),X('d4148',['b12','b9']),w('a9','b10'),w('a14','tp14'),R('a18','tn19',1000)]);const a=v('c18');S.comps.find(c=>c.t==='sw').on=true;settle();adv(.01,3);const b=v('c18');T('2N2222로 릴레이 켜기',a<.1&&b>4.9&&!SIM.warns.some(x=>x[0]!=='info'),a+' '+b+' '+SIM.warns.filter(x=>x[0]!=='info').map(x=>x[1].slice(0,60)));}
// 함수 발생기 파형 평균·첨두
for(const [wv,avg] of [['sin',2.5],['tri',2.5],['saw',2.5],['sq',2.5]]){go([...PSU(5),...FG({wave:wv,hz:10,vpp:5}),w('@2:0','a10'),R('b10','tn10',10000)]);let s=0,mx=0,mn=9;adv(1/10/200,400,()=>{const x=v('a10');s+=x;mx=Math.max(mx,x);mn=Math.min(mn,x);});T('함수 발생기 '+wv,near(s/400,avg,.05)&&near(mx,5,.06)&&near(mn,0,.06),(s/400).toFixed(2)+' '+mn.toFixed(2)+'~'+mx.toFixed(2));}
// 선형 온도·가스·초음파
{go([X('slm35',['a10','a11','a12'],{temp:37}),w('b10','tp10'),w('b12','tn13')]);T('온도 센서 37°C 0.37V',near(v('a11'),.37,.005),v('a11'));}
{go([...PSU(5),X('susr',['a10','a11','a12','a13'],{cm:100}),w('b10','tp10'),w('b13','tn13'),...FG({wave:'sq',hz:10,vpp:5,duty:10}),w('@2:0','b11')]);let h=0,n=0;adv(1e-4,3000,()=>{h+=v('a12')>2.5?1:0;});T('초음파 100cm 에코 5.83ms × 3회',near(h*1e-4/3,.00583,.0003),h*1e-4/3);}
{go([...PSU(5),X('adcm',['a10','a13']),w('b10','tp10'),w('b13','tn13')]);T('모터 5V 500mA',near((v('a10')-v('a13'))/10,.5,.01),'');}
{const o=[];for(const ps of [0,.5,1]){go([...PSU(5),X('sjoy',['a10','a11','a12','a13','a14'],{jx:ps,jy:1-ps}),w('b10','tn10'),w('b11','tp11')]);o.push(v('a12'),v('a13'));}T('조이스틱',near(o[0],0,.02)&&near(o[1],5,.02)&&near(o[2],2.5,.01)&&near(o[4],5,.02),o.map(x=>x.toFixed(2)));}
// 건전지·여러 채널 서플라이
go([{t:'psu',k:1,x:20,y:440,v:5,on:true,ch:[{v:12,on:true},{v:3.3,on:true}]},w('@1:1','tn1'),w('@1:0','a5'),w('@1:2','a10'),w('@1:4','a15'),w('@1:3','tn7'),w('@1:5','tn8'),R('b5','tn5',1000),R('b10','tn10',1000),R('b15','tn15',1000)]);T('3채널 서플라이 5/12/3.3V',near(v('a5'),5,.01)&&near(v('a10'),12,.01)&&near(v('a15'),3.3,.01),[v('a5'),v('a10'),v('a15')]);
};
P['발진·래치']=async()=>{
const osc=()=>SIM.warns.some(x=>/발진/.test(x[1]));
for(const ch of ['74HC04','74LS04','74HC14']){go([IC(ch,4),w('a4','tp4'),w('j10','bn10'),w('g5','g6'),w('g7','g8'),w('g9','h4')]);T(ch+' 3개 고리 발진',osc());go([IC(ch,4),w('a4','tp4'),w('j10','bn10'),w('g5','g6'),w('g7','h4')]);T(ch+' 2개 고리는 발진 아님',!osc());}
go([{t:'gate',kind:'NOT',pins:['e10','e14']},w('a10','a14')]);T('NOT 자기 고리',osc());
go([{t:'gate',kind:'AND',pins:['e10','e11','e14']},w('a10','a14'),w('b11','tp11')]);T('AND 자기 고리는 발진 아님',!osc());
// 여러 래치 세트·리셋·유지, LS·HC·HCT
for(const ch of ['74LS00','74HC00','74HCT00','74LS132','74LS03']){const oc=ch==='74LS03';go([IC(ch,4),w('a4','tp4'),w('j10','bn10'),{t:'sw',pins:['g4','bp4'],on:false},R('h4','bn4',470),{t:'sw',pins:['g8','bp8'],on:false},R('h8','bn8',470),w('g6','g7'),w('g9','h5'),...(oc?[R('i6','bp5',1000),R('i9','bp9',1000)]:[])]);const q=()=>lv('j6'),sw=S.comps.filter(c=>c.t==='sw'),r=[];const st=(a,b)=>{sw[0].on=!!a;sw[1].on=!!b;settle();r.push(q());};st(0,1);st(1,1);st(1,0);st(1,1);st(0,1);T(ch+' SR 래치',r.join('')==='11001'&&!osc(),r.join('')+osc());
 go([IC(ch,4),w('a4','tp4'),w('j10','bn10'),w('g4','bp4'),w('g8','bp8'),w('g6','g7'),w('g9','h5'),...(oc?[R('i6','bp5',1000),R('i9','bp9',1000)]:[])]);T(ch+' 켜자마자 S=R=1',ch.startsWith('74HC')||(!osc()&&lv('j6')!==lv('j9')),lv('j6')+' '+lv('j9'));}
};
(async()=>{const b=await chromium.launch();let n=0,bad=0;
  const run=async([name,f])=>{const p=await b.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));await p.goto('file://'+path.join(__dirname,'../index.html'));await p.waitForTimeout(900);
    let r;try{r=await p.evaluate('(async()=>{'+LIB+'\nawait ('+f+')();return out;})()');}catch(e){r=['BAD 실행 오류  '+e.message.slice(0,300)];}await p.close();
    if(er.length)r.push('BAD 페이지 오류  '+er);for(const x of r){n++;const q=x.startsWith('BAD');if(q)bad++;if(V||q)console.log(`[${name}] ${x}`);}};
  const L=Object.entries(P);await Promise.all([0,1].map(async k=>{for(let i=k;i<L.length;i+=2)await run(L[i]);}));await b.close();
  console.log(`회로 ${n}개 확인: 통과 ${n-bad}, 불일치 ${bad} ${bad?'FAIL':'PASS'}`);process.exit(bad?1:0);})();
