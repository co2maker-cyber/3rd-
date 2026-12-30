// 아두이노 코드 옮기기(C++ → 자바스크립트): 결과가 실제 8비트 보드와 같은지
//  ① tests/cpp/*.ino — 기대값(*.out)은 avr-g++로 컴파일해 simavr(ATmega328P 시뮬레이터)에서 돌린 출력. s*는 무작위로 만든 계산식
//  ② 문법별 작은 코드  ③ 32비트 보드의 int  ④ 틀린 코드 → 알아듣는 안내와 줄 번호  ⑤ 핀·시리얼과 함께
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.join(__dirname,'../../index.html'));await p.waitForTimeout(900);
const D=path.join(__dirname,'../cpp'),F=fs.readdirSync(D).filter(f=>/\.ino$/.test(f)).map(f=>({n:f,src:fs.readFileSync(path.join(D,f),'utf8'),exp:fs.readFileSync(path.join(D,f.replace('.ino','.out')),'latin1')}));
const out=await p.evaluate(async F=>{const out=[],T=(k,ok,m)=>out.push([k,!!ok,m==null?'':String(m)]);let c;
const board=t=>{S.power=true;loadComps([{t,k:5,x:0,y:470,usb:1}],true,[{id:1,type:'full',x:0,y:0}]);commit(true);c=S.comps[0];};board('auno3');
const run=async(code,ms)=>{c.code=code;const R=await ardStart(c);const t0=performance.now();let n=-1;while(performance.now()-t0<(ms||3000)){await new Promise(r=>setTimeout(r,25));if(R.err||(!ms&&R.ser.length&&R.ser.length===n))break;n=R.ser.length;}const o=R.ser.replace(/\r/g,''),e=R.err;R.stop();return e?'ERR '+e+' @'+R.errLine:o.trim();};
const cl=x=>x.replace(/[^\x20-\x7e\n]/g,'.').trim();
for(const f of F){const r=await run(f.src),a=cl(r).split('\n'),e=cl(f.exp).split('\n'),i=e.findIndex((x,k)=>x!==a[k]);T(`실제 AVR과 같음: ${f.n} (${e.length}줄)`,i<0&&a.length===e.length,i<0?a.length:`${i+1}째 출력 ${a[i]} ≠ ${e[i]}`);}
const S1=(body,g='')=>g+'\nvoid setup(){Serial.begin(9600);\n'+body+'\n}\nvoid loop(){}';
const CASES=[
['int 넘침',S1('int a=32767;a++;Serial.println(a);int b=300*300;Serial.println(b);'),'-32768\n24464'],
['byte 넘침',S1('byte b=250;b+=10;Serial.println(b);b=0;b--;Serial.println(b);uint8_t k=255;k++;Serial.println(k);'),'4\n255\n0'],
['unsigned int',S1('unsigned int u=0;u--;Serial.println(u);unsigned long L=0;L--;Serial.println(L);'),'65535\n4294967295'],
['long 곱',S1('long a=100000L*3;Serial.println(a);long b=2147483647L;b++;Serial.println(b);'),'300000\n-2147483648'],
['HEX BIN',S1('Serial.println(255,HEX);Serial.println(5,BIN);Serial.println(3.14159,3);Serial.println(1.0);Serial.println(8,OCT);'),'FF\n101\n3.142\n1.00\n10'],
['char 연산',S1("char c='A';c++;Serial.println(c);Serial.println(c+1);Serial.println((char)(c+1));int n='5'-'0';Serial.println(n);"),'B\n67\nC\n5'],
['define·삼항',S1('int x=MAX2(3,7);Serial.println(x);Serial.println(x>5?"big":"small");Serial.println(PIN_X);','#define MAX2(a,b) ((a)>(b)?(a):(b))\n#define PIN_X 9'),'7\nbig\n9'],
['배열',S1('int s=0;for(int i=0;i<sizeof(p)/sizeof(p[0]);i++)s+=p[i];Serial.println(s);Serial.println(m[1][2]);','int p[]={1,2,3,4};\nint m[2][3]={{1,2,3},{4,5,6}};'),'10\n6'],
['struct',S1('P a;a.x=3;a.y=4;P b={5,6};Serial.println(a.x*b.y);','struct P{int x;int y;};'),'18'],
['struct 배열',S1('for(int i=0;i<2;i++)Serial.println(L[i].pin+L[i].t);','struct Led{int pin;long t;};\nLed L[2]={{3,100},{5,200}};'),'103\n205'],
['enum switch',S1('St s=B_;switch(s){case A_:Serial.println("a");break;case B_:Serial.println("b");break;default:Serial.println("d");}','enum St{A_,B_,C_};'),'b'],
['map constrain',S1('Serial.println(map(512,0,1023,0,255));Serial.println(constrain(300,0,255));Serial.println(map(-5,-10,10,0,100));Serial.println(abs(-3));'),'127\n255\n25\n3'],
['bit',S1('byte r=0;bitSet(r,3);Serial.println(r);bitWrite(r,0,1);Serial.println(r,BIN);Serial.println(bitRead(r,3));Serial.println(r<<2);Serial.println(~r);Serial.println(1<<4|1);'),'8\n1001\n1\n36\n-10\n17'],
['while do',S1('int i=0;while(i<3)i++;do{i--;}while(i>0);Serial.println(i);for(;;){i++;if(i==2)continue;if(i>4)break;}Serial.println(i);'),'0\n5'],
['함수 앞쓰기',S1('Serial.println(sq(5));Serial.println(half(7),2);','int sq(int);\nfloat half(int v){return v/2.0;}\nint sq(int v){return v*v;}'),'25\n3.50'],
['static',S1('t();t();t();','void t(){static int n=0;n++;Serial.println(n);}'),'1\n2\n3'],
['참조',S1('int a=1,b=2;sw(a,b);Serial.println(a);','void sw(int &x,int &y){int t=x;x=y;y=t;}'),'2'],
['문자열',S1('String s="Hello";Serial.println(s.length());s.toUpperCase();Serial.println(s);Serial.println(s.substring(1,3));Serial.println(s.indexOf("L"));Serial.println(String(3.14159,2));Serial.println(String("12").toInt()+1);Serial.println(s.charAt(0));Serial.println(s=="HELLO");'),'5\nHELLO\nEL\n2\n3.14\n13\nH\n1'],
['char[]',S1('char b[10]="abc";Serial.println(b);Serial.println(strlen(b));Serial.println(b[1]);sprintf(b,"%02d:%02d",5,7);Serial.println(b);'),'abc\n3\nb\n05:07'],
['나머지·나눗셈',S1('Serial.println(-7/2);Serial.println(-7%3);Serial.println(7%3);int a=10;a/=4;Serial.println(a);float f=10;f/=4;Serial.println(f);Serial.println((float)7/2);Serial.println(7/2*2.0);'),'-3\n-1\n1\n2\n2.50\n3.50\n6.00'],
['cast',S1('Serial.println((int)3.9);Serial.println(int(2.7)+1);int x=3.99;Serial.println(x);long y=(long)1000*1000;Serial.println(y);Serial.println((byte)300);'),'3\n3\n3\n1000000\n44'],
['millis 뺄셈',S1('unsigned long t0=millis();delay(20);unsigned long d=millis()-t0;Serial.println(d>=20&&d<60);'),'1'],
['F매크로·const',S1('Serial.println(F("hi"));const char* m="yo";Serial.println(m);Serial.print("a\\tb\\n");'),'hi\nyo\na\tb'],
['bool',S1('bool b=true;b=!b;Serial.println(b);boolean z=5>3;Serial.println(z);Serial.println(HIGH);Serial.println(b==LOW);'),'0\n1\n1\n1'],
['class',S1('L_ a(7);a.on();Serial.println(a.get());','class L_{ int p; bool s; public: L_(int pin){p=pin;s=false;} void on(){s=true;} int get(){return s?p:0;} };'),'7'],
['주석·전처리',S1('/* x */ Serial.println(1); // y\n#ifdef DBG\nSerial.println(2);\n#else\nSerial.println(3);\n#endif','#define DBG'),'1\n2'],
['uint16 비교',S1('uint16_t a=65535;a+=2;Serial.println(a);int8_t s=127;s++;Serial.println(s);'),'1\n-128'],
['float 정밀',S1('float v=5.0*512/1023;Serial.println(v);Serial.println(v,4);double w=1.0/3;Serial.println(w);Serial.println(sqrt(2),4);Serial.println(pow(2,3));'),'2.50\n2.5024\n0.33\n1.4142\n8.00'],
['정수 넘침 함정',S1('long a=1000*60;Serial.println(a);unsigned long b=1000UL*60;Serial.println(b);'),'-5536\n60000'],
['콤마·증감',S1('int a[3]={0};int i=0;a[i++]=5;a[i]=i*2;Serial.println(a[0]+a[1]);Serial.println(i);for(int x=0,y=10;x<y;x++,y--)i=x;Serial.println(i);'),'7\n1\n4'],
['goto 없음 중첩',S1('for(int i=0;i<3;i++){for(int j=0;j<3;j++){if(j==1)break;Serial.print(i);}}Serial.println();if(1)Serial.println("k");else Serial.println("n");'),'012\nk'],
['Serial.write',S1('Serial.write(65);Serial.write("BC");Serial.println();Serial.print(1);Serial.print(\',\');Serial.println(2);'),'ABC\n1,2'],
['포인터',S1('int a=5;int *p=&a;*p=9;Serial.println(a);','' ),'9'],
['기본 인자',S1('Serial.println(ad(3));','int ad(int a,int b=4){return a+b;}'),'7'],
['오버로드 min max',S1('Serial.println(min(3,2));Serial.println(max(3.5,2));Serial.println(round(2.5));Serial.println(floor(2.7));'),'2\n3.50\n3\n2.00'],
];
for(const [n,code,exp] of CASES){const r=await run(code,n.startsWith('millis')?200:0);T(n,r===exp,r===exp?'':JSON.stringify(r)+' 기대 '+JSON.stringify(exp));}
// 틀린 코드
const W=(b,g)=>(g||'')+'void setup() {\n  Serial.begin(9600);\n'+b+'\n}\nvoid loop() {}';
for(const [n,code,rx,ln] of [['; 빠짐',W('  int a = 3\n  Serial.println(a);'),/;가 빠졌/,3],['선언 안 함',W('  Serial.println(1);\n  cnt = 3;'),/'cnt'.*선언/,4],['대소문자',W('  digitalwrite(3, HIGH);'),/digitalWrite/,3],['모르는 종류',W('  DHT d;'),/'DHT' 종류를 몰라/,3],
 ['상수 바꾸기',W('  K = 2;','const int K = 1;\n'),/const/,4],['글자열을 정수에',W('  int a = "12";'),/toInt|atoi/,3],['값 개수',W('  digitalWrite(3);'),/2개 넣어야/,3],['함수 값 개수',W('  f(1);','int f(int a, int b) { return a + b; }\n'),/2개 넣어야 하는데 1개/,4],['void를 값으로',W('  int a = f();','void f() {}\n'),/void/,4],
 ['글자열 +',W('  Serial.println("a" + "b");'),/String\(/,3],['멤버 없음',W('  P a;\n  a.z = 1;','struct P { int x; };\n'),/'z'/,5],['template',W('')+'\ntemplate <class T> T g(T a) { return a; }',/template/,6],['레지스터',W('  PORTB = 1;'),/PORTB/,3],['0으로 나눔',W('  int a = 5 / 0;'),/0으로/,3],['배열 = 배열',W('  int a[2], b[2];\n  a = b;'),/배열/,4],
 ['글자 배열 넘침',W('  char s[4];\n  strcpy(s, "hello");'),/모자라/,4],['따옴표',W('  Serial.println("a);'),/따옴표/,3],['함수 밖 문장','int a;\na = 3;\nvoid setup() {}\nvoid loop() {}',/함수 밖/,2],['두 번 선언',W('  int a;\n  int a;'),/두 번/,4],['빈 포인터',W('  P *q = NULL;\n  char *s = NULL;\n  Serial.println(s[1]);','struct P { int x; };\n'),/NULL/,6]]){const r=await run(code,400);const m=/^ERR ([\s\S]*) @(\w+)$/.exec(r);T('안내: '+n,m&&rx.test(m[1])&&+m[2]===ln,r);}
// 보드 핀과 함께: 배열로 LED 차례로, 클래스로 delay 없이 깜빡이기, 문자열 명령 나누기
{const r=await run('const int L[] = {3, 5, 6};\nclass Bl { int p; unsigned long t; bool s; public: Bl(int q) : p(q), t(0), s(false) {} void go() { if (millis() - t >= 50) { t = millis(); s = !s; digitalWrite(p, s); } } bool on() { return s; } };\nBl b(9);\nvoid setup() { for (int p : L) pinMode(p, OUTPUT); pinMode(9, OUTPUT); Serial.begin(9600); String c = "LED,12,on"; int i = c.indexOf(\',\'), j = c.lastIndexOf(\',\'); Serial.println(c.substring(i + 1, j).toInt() + 1); if (c.endsWith("on")) digitalWrite(L[1], HIGH); Serial.println(digitalRead(5)); }\nvoid loop() { static int n = 0; static bool last = false; b.go(); if (b.on() != last) { last = b.on(); if (++n == 4) Serial.println("4"); } }',700);T('클래스·배열·String 명령 나누기 + 핀',r==='13\n1\n4',r);}
board('aunor4m');{const r=await run('void setup() { int a = 32767; a++; Serial.println(a); Serial.println(300 * 300); Serial.println(sizeof(int)); unsigned int u = 0; u--; Serial.println(u); char b[16]; sprintf(b, "%.2f", 3.14159); Serial.println(b); int z = 2147483647; z++; Serial.println(z); }\nvoid loop() {}');T('32비트 보드: int 4바이트',r==='32768\n90000\n4\n4294967295\n3.14\n-2147483648',r);}
board('auno3');{const r=await run('void setup() { char b[16]; sprintf(b, "%.2f", 3.14159); Serial.println(b); dtostrf(3.14159, 6, 2, b); Serial.println(b); }\nvoid loop() {}');T('8비트 보드: sprintf %f는 ?, dtostrf는 됨',r==='?\n  3.14',r);}
return out;},F);
for(const [k,ok,m] of out)console.log((ok?'ok  ':'BAD ')+k+'  '+(ok?'':m));console.log('errors',errs);
console.log(out.every(x=>x[1])&&!errs.length?'ard-cpp PASS':'ard-cpp FAIL');await b.close();})();
