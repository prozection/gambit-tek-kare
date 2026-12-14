// Gambit 15.6 — Raspberry Pi OS, Node.js 18+, no npm dependencies
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const port=8765,host='127.0.0.1',base='http://'+host+':'+port
const html=fs.readFileSync(path.join(__dirname,'Gambit-156-Oyun.html'))
const clients=new Set(),dev='/dev/serial0'
const server=http.createServer((req,res)=>{
 if(req.headers.host!==host+':'+port||req.method!=='GET'||(req.headers.origin&&req.headers.origin!==base)){
  res.writeHead(403);res.end();return
 }
 res.setHeader('X-Frame-Options','DENY')
 res.setHeader('Cache-Control','no-store')
 if(req.url==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(html);return}
 if(req.url==='/sensors'){
  res.writeHead(200,{'Content-Type':'text/event-stream','Connection':'keep-alive'})
  res.write(': gambit\n\n');clients.add(res);res.on('close',()=>clients.delete(res));return
 }
 res.writeHead(req.url==='/favicon.ico'?204:404);res.end()
})
let buf=''
function consume(s){
 for(let c of s){
  if(c==='\r')continue
  if(c!=='\n'){if(buf.length<70)buf+=c;continue}
  // CRC and stability are checked in the game engine. Never replay a previous frame.
  if(/^S:[.PNBRQKpnbrqk?]{64}[0-9A-F]{2}$/.test(buf)){
   for(const res of clients)if(!res.writableNeedDrain)res.write('data: '+buf+'\n\n')
  }
  buf=''
 }
}
let input
if(process.argv[2]==='--stdin')input=process.stdin
else{
 try{
  require('node:child_process').execFileSync('stty',['-F',dev,'115200','raw','-echo','-ixon','-ixoff','cs8','-cstopb','-parenb','-crtscts','clocal','min','1','time','0'])
  input=fs.createReadStream(dev,{highWaterMark:256})
 }catch(e){console.error('UART açılamadı. Seri konsolu kapat, UART ve seri port erişimini doğrula.');process.exit(1)}
}
input.setEncoding('utf8');input.on('data',consume)
input.on('error',e=>{console.error('Sensör bağlantısı kesildi',e.message);process.exit(1)})
server.listen(port,host,()=>console.log('Gambit '+base+'/'))

