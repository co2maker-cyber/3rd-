// 점검 경고 글의 틀을 코드에서 뽑는다: ${…} 자리는 {1}, {2}… 로. 안쪽에 든 한국어 조각도 따로 뽑는다.
// 쓰는 곳: tests/ui/warn-lang.js (새 경고를 넣고 번역을 빠뜨리면 알려 줌)
const fs=require('fs'),path=require('path');
const KO=/[가-힣]/;
function lits(code){const out=[];   // code 안의 글 상수(템플릿 포함)를 차례로
  for(let i=0;i<code.length;i++){const c=code[i];if(c==="'"||c==='"'){let t='';for(i++;code[i]!==c&&i<code.length;i++){if(code[i]==='\\')t+=code[++i];else t+=code[i];}out.push({t,sub:[]});}
    else if(c==='`'){let t='',n=0;const sub=[];for(i++;code[i]!=='`'&&i<code.length;i++){if(code[i]==='\\'){t+=code[++i];continue;}if(code[i]==='$'&&code[i+1]==='{'){let j=i+2,d=1,q=[];for(;j<code.length&&d;j++){const x=code[j],top=q[q.length-1];if(top==="'"||top==='"'){if(x==='\\')j++;else if(x===top)q.pop();continue;}if(top==='`'){if(x==='\\')j++;else if(x==='`')q.pop();else if(x==='$'&&code[j+1]==='{'){q.push('{');j++;}continue;}
          if(x==="'"||x==='"'||x==='`')q.push(x);else if(x==='{')q.push('{');else if(x==='}'){if(top==='{')q.pop();else d--;}}
          sub.push(code.slice(i+2,j-1));t+='{'+(++n)+'}';i=j-1;continue;}t+=code[i];}out.push({t,sub});}
    else if(c==='/'&&/[(,=!&|]\s*$/.test(code.slice(0,i))){for(i++;code[i]!=='/'&&i<code.length;i++)if(code[i]==='\\')i++;}}
  return out;}
module.exports=function(file){const s=fs.readFileSync(file||path.join(__dirname,'../index.html'),'utf8'),res=new Map();
  const add=(code,where)=>{for(const l of lits(code)){if(KO.test(l.t)&&!res.has(l.t))res.set(l.t,where);for(const q of l.sub)if(KO.test(q))add(q,where);}};
  const grab=i=>{let d=0,q=[];for(let j=i;j<s.length;j++){const x=s[j],top=q[q.length-1];if(top==="'"||top==='"'){if(x==='\\')j++;else if(x===top)q.pop();continue;}if(top==='`'){if(x==='\\')j++;else if(x==='`')q.pop();else if(x==='$'&&s[j+1]==='{'){q.push('${');j++;}continue;}
      if(x==='}'&&top==='${'){q.pop();continue;}
      if(x==="'"||x==='"'||x==='`')q.push(x);else if('([{'.includes(x)){d++;if(x==='{')q.push('{');}else if(')]}'.includes(x)){d--;if(x==='}'&&top==='{')q.pop();if(!d)return s.slice(i,j+1);}}return'';};
  const ln=i=>s.slice(0,i).split('\n').length;let m;
  for(const rx of [/W_\.push\(/g])while(m=rx.exec(s))add(grab(m.index+m[0].length-1),'점검 '+ln(m.index));
  for(const [fn,nm] of [['function schERC(','회로도'],['function _pcbDRC(','PCB']]){const a=s.indexOf(fn),b=s.indexOf('\nfunction ',a+10),body=s.slice(a,b);for(const rx of [/\bmk\(/g,/E\.push\(/g])while(m=rx.exec(body)){const c=a+m.index+m[0].length-1;add(grab(c),nm+' '+ln(c));}}
  {const a=s.indexOf('const WCAT=[');add(grab(a+11),'종류');}
  return res;};
if(require.main===module)for(const [t,w] of module.exports())console.log(w+'\t'+t);
