const {chromium}=require('playwright-core'),assert=require('node:assert'),path=require('node:path'),{pathToFileURL}=require('node:url'),{spawn}=require('node:child_process'),fs=require('fs')
const out='../',file=path.resolve(out,'Gambit-156-Oyun.html'),pos='rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR'
function frame(b,bad=false){
 let c=0
 for(const x of b){c^=x.charCodeAt(0);for(let n=0;n<8;n++)c=((c&128)?(c<<1)^7:c<<1)&255}
 return 'S:'+b+(bad?c^255:c).toString(16).padStart(2,'0').toUpperCase()+'\n'
}
;(async()=>{
let browser=await chromium.launch({channel:'msedge',headless:true}),pr,loop,err=[]
try{
 let p=await browser.newPage({viewport:{width:1920,height:1080},acceptDownloads:true})
 p.setDefaultTimeout(5500)
 p.on('pageerror',e=>{err.push(e.message);console.log('ERR',e.message.slice(0,100))})
 p.on('console',e=>{if(e.type()==='error')console.log('console',e.text().slice(0,110))})
 async function shot(n){await p.waitForTimeout(120);await p.screenshot({path:n+'.png'})}
 const info=i=>p.evaluate(i=>api.info(i),i),wait=(i,n)=>p.waitForFunction(([i,n])=>api.info(i)===n,[i,n])
 const key=(x,y)=>p.mouse.click(1112+808*(x-444)/356,2.25*y)
 const sq=(x,y)=>p.mouse.click(24+(x+.5)*133.5,6+(y+.5)*133.5)
 async function go(url){await p.goto(url);await p.waitForFunction(()=>typeof api!='undefined'&&api.info(8)===0)}
 await go(pathToFileURL(file).href);await shot(out+'Gambit-156-Oyun')
 await p.click('#gear');await p.fill('#w','194');await p.click('#apply');assert.equal(await p.evaluate(()=>ww),1057)
 await p.click('#gear');await p.click('#reset')
 await sq(4,6);await sq(4,4);await wait(8,2);await shot('bot')
 const [d]=await Promise.all([p.waitForEvent('download'),key(605,258)]);await d.saveAs('test.pgn')
 const pgn=fs.readFileSync('test.pgn','utf8');console.log(pgn.slice(-55));assert(pgn.includes('1. e4 '))
 await key(729,255);await wait(1,1);await wait(9,2);await shot(out+'Gambit-156-Inceleme');await key(720,455)
 await key(734,197);await key(510,82);await key(691,420);await p.waitForTimeout(200);await p.reload();await p.waitForFunction(()=>typeof api!='undefined'&&api.info(8)===0)
 await key(734,197);await key(684,82);await key(701,420);await wait(8,2);console.log('bot pgn review save load ok')
 pr=spawn(process.execPath,[path.resolve(out,'pi.cjs'),'--stdin'],{stdio:['pipe','pipe','inherit']})
 await new Promise((ok,no)=>{pr.stdout.once('data',ok);pr.once('exit',c=>no(new Error('Pi server '+c)))})
 await go('http://127.0.0.1:8765/')
 await key(678,99);await key(678,57);await wait(0,1)
 let stream=frame(pos,true)
 loop=setInterval(()=>{if(stream)pr.stdin.write(stream)},55)
 await p.waitForTimeout(530);assert.equal(await info(3),0);assert((await info(11))>=4)
 stream=frame(pos);await wait(5,1)
 await sq(4,6);await sq(4,4);assert.equal(await info(8),0)
 const move=(b,f,t)=>{let x=b.split('');x[t]=x[f];x[f]='.';return x.join('')}
 let e4=move(pos,52,36);stream=frame(e4);await wait(8,1)
 stream=null;await wait(3,0);assert.equal(await info(8),1)
 stream=frame(e4);await wait(5,1);stream=frame(move(e4,12,28));await wait(8,2);await shot('phys')
 console.log('SSE CRC loss reconnect 2 physical moves ok')
 await key(500,61);await wait(0,0);await sq(6,7);await sq(5,5);await wait(8,3)
 await key(675,260);await wait(9,3);await shot('review2');console.log('mode switch ok')
 await go('http://127.0.0.1:8765/');stream=frame(pos)
 await key(687,52);await wait(5,1)
 stream=frame(e4);await wait(4,1);assert.equal(await info(8),1)
 await shot('physicalbot')
 const botMove=await p.evaluate(()=>cells.filter(([i,id])=>[0xfef1,0x8795].includes(id>>>16)).map(([i,id])=>[i,id>>>16]))
 assert.equal(botMove.length,2)
 const from=botMove.find(([i,id])=>id===0xfef1)[0],to=botMove.find(([i,id])=>id===0x8795)[0]
 stream=frame(e4.slice(0,8)+'?'+e4.slice(9));await p.waitForTimeout(425);assert.equal(await info(8),1)
 stream=frame(move(e4,from,to));await wait(8,2);await wait(4,0)
 console.log('bot squares',from,to,'physical acknowledgement and unknown block ok')
 await key(505,61);await key(499,192);await shot('options')
 await key(732,100);await key(665,430);await wait(8,0)
 await sq(5,6);await sq(5,5);await sq(4,1);await sq(4,3);await sq(6,6);await sq(6,4);await sq(3,0);await sq(7,4);await wait(14,1);await shot('mate');console.log('checkmate ok')
 assert.equal(err.length,0)
}finally{clearInterval(loop);if(pr)pr.kill();await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,260),e.stack.split('\n').filter(l=>l.includes('testGame')).join('').slice(0,220));process.exit(1)})
