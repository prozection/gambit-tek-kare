// Deterministic browser game clock. Wall time, refresh timestamps and input
// events can be interleaved without waiting three real minutes for flag fall.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const link=process.argv[2]||pathToFileURL(path.resolve(__dirname,'../Gambit-156-Oyun.html')).href
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
  const p=await browser.newPage({viewport:{width:1920,height:1080}})
  p.setDefaultTimeout(7500)
  await p.addInitScript(()=>{
   window.drawn={}
   window.testTime=1000
   Object.defineProperty(performance,'now',{value:()=>window.testTime})
   window.requestAnimationFrame=callback=>{window.nextFrame=callback;return 1}
   const draw=CanvasRenderingContext2D.prototype.fillText
   CanvasRenderingContext2D.prototype.fillText=function(s,...args){
    const match=/^(Beyaz|Siyah)\s+(\d\d:\d\d|--:--)$/.exec(s)
    if(match)drawn[match[1]]=match[2]
    return draw.call(this,s,...args)
   }
  })
  await p.goto(link)
  await p.waitForFunction(()=>window.nextFrame!==undefined,null,{polling:25})
  const frame=(dt,lag=0)=>p.evaluate(([dt,lag])=>{testTime+=dt;nextFrame(testTime-lag)},[dt,lag])
  const info=i=>p.evaluate(i=>api.info(i),i)
  const clocks=()=>p.evaluate(()=>[drawn.Beyaz,drawn.Siyah,api.info(14)])
  const button=(x,y)=>p.mouse.click(1112+808*(x-444)/356,2.25*y)
  const sq=(x,y)=>p.mouse.click(24+(x+.5)*133.5,6+(y+.5)*133.5)
  const e4=async()=>{await sq(4,6);await sq(4,4)}
  const newGame=async(minutesIndex,increment=0,bot=false)=>{
   await button(505,190);await button(bot?504:722,99)
   await button(508+minutesIndex%3*111,187+Math.floor(minutesIndex/3)*43)
   if(minutesIndex)await button(497+increment*83,278)
   await button(694,428)
  }
  await frame(20)
  await newGame(1)
  await e4()
  await frame(1000)
  assert.deepEqual(await clocks(),['03:00','02:59',0])
  // Pointer callback at +19 ms. The next frame was timestamped 4 ms
  // before that pointer callback but is only delivered 1 ms afterwards.
  await p.evaluate(()=>{testTime+=19})
  await sq(4,1)
  await frame(1,5)
  console.log('After delayed frame:',await clocks())
  assert.deepEqual(await clocks(),['03:00','02:59',0])
  // A stale timestamp sent by a host must not rewind the WASM clock either.
  await p.evaluate(()=>api.tick(gameTime()-10,0))
  assert.deepEqual(await clocks(),['03:00','02:59',0])
  await frame(178960)
  assert.deepEqual(await clocks(),['03:00','00:01',0])
  await frame(20)
  assert.deepEqual(await clocks(),['03:00','00:00',1])
  await newGame(1)
  await e4()
  await frame(179990)
  await sq(4,1)
  await p.evaluate(()=>{testTime+=11})
  await sq(4,3)
  assert.equal(await info(8),1)
  assert.deepEqual(await clocks(),['03:00','00:00',1])
  console.log('Stale frame ignored, real expiry honored')
  await newGame(1,1)
  await e4()
  await frame(1500)
  assert.deepEqual(await clocks(),['03:02','02:59',0])
  await button(613,150);await frame(250000)
  assert.deepEqual(await clocks(),['03:02','02:59',0])
  await button(613,150);await frame(1500)
  assert.deepEqual(await clocks(),['03:02','02:57',0])
  await sq(4,1);await sq(4,3);await frame(1000)
  assert.deepEqual(await clocks(),['03:01','02:59',0])
  await button(735,196);await frame(600000);await button(618,422)
  assert.deepEqual(await clocks(),['03:01','02:59',0])
  console.log('Increment, pause, turns and menu OK')
  await newGame(0);await e4();await frame(2000000)
  assert.deepEqual(await clocks(),['--:--','--:--',0])
  await newGame(3,0,true);await e4()
  for(let i=0;i<130&&await info(8)<2;i++)await frame(17)
  assert.equal(await info(8),2)
  await frame(1000)
  assert.equal((await clocks())[0],'09:59')
  assert.equal(await info(14),0)
  await p.evaluate(()=>{testTime+=19})
  await sq(6,7)
  await frame(1,5)
  assert.equal((await clocks())[0],'09:59')
  assert.equal(await info(14),0)
  console.log('Untimed and bot clocks OK')
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
