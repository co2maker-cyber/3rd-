#!/usr/bin/env node
// 시험 전체(또는 이름에 글자가 들어간 것만) 4개씩 동시에 돌리고, 각 시험의 마지막 줄을 보여 준다.
// 쓰는 법: npm test   ·   npm test -- acct pricing   (윈도우·맥·리눅스 모두)
const {spawn}=require('child_process'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const list=[...fs.readdirSync(path.join(root,'tests/ui')).map(f=>'tests/ui/'+f),...fs.readdirSync(path.join(root,'tests')).map(f=>'tests/'+f)]
  .filter(f=>f.endsWith('.js'));
const want=process.argv.slice(2);
const files=want.length?list.filter(f=>want.some(w=>f.includes(w))):list;
if(!files.length){console.log('맞는 시험이 없어요: '+want.join(' '));process.exit(1);}
const N=Number(process.env.JOBS)||4;let i=0,bad=[];
const run=()=>new Promise(done=>{const f=files[i++];if(!f)return done();
  const c=spawn(process.execPath,[f],{cwd:root});let out='';
  c.stdout.on('data',d=>out+=d);c.stderr.on('data',d=>out+=d);
  c.on('close',code=>{const last=out.trim().split('\n').pop()||'';
    if(code||/FAIL/.test(last))bad.push(f);console.log(f+': '+last);run().then(done);});});
Promise.all(Array.from({length:N},run)).then(()=>{
  console.log(`\n${files.length-bad.length}/${files.length} 통과`+(bad.length?' — 실패: '+bad.join(', '):''));
  process.exit(bad.length?1:0);});
