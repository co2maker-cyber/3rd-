#!/usr/bin/env node
// 파이썬 없이 저장소를 내 컴퓨터 웹 서버로 띄운다(127.0.0.1만). 쓰는 법: npm run serve → http://localhost:8765/breadboard/
const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'../..'),PORT=Number(process.env.PORT)||8765;
const type={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.md':'text/plain; charset=utf-8'};
http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';
  const f=path.join(root,path.normalize(p));if(!f.startsWith(root)){r.writeHead(403);return r.end();}
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end('없음');}r.writeHead(200,{'Content-Type':type[path.extname(f)]||'application/octet-stream'});r.end(d);});
}).listen(PORT,'127.0.0.1',()=>console.log(`브레드보드 CAD: http://localhost:${PORT}/breadboard/  (끝내려면 Ctrl+C)`));
