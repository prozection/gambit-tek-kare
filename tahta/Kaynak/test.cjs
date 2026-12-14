const {chromium}=require('playwright-core'),fs=require('node:fs'),{pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert')
const link=pathToFileURL(path.resolve('../Gambit-156-3B.html')).href
const channels=fs.readFileSync('../Gambit-156-Kanallar.csv','utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(';'))
;(async()=>{
let b=await chromium.launch({channel:'msedge',headless:true})
let errors=[]
try{
 let p
 async function start(failed=false){
  p=await b.newPage({viewport:{width:1440,height:940},acceptDownloads:true})
  p.setDefaultTimeout(10500)
  p.on('pageerror',e=>errors.push(e.message.slice(0,200)))
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,200))})
  p.on('request',r=>{if(/^https?/.test(r.url()))errors.push(r.url().slice(0,70))})
  if(failed)await p.addInitScript(()=>{let a=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...r){if(t==='webgl2')return null;return a.call(this,t,...r)}})
  await p.goto(link);await p.waitForTimeout(550)
 }
 async function snap(file){await p.waitForTimeout(310);await p.screenshot({path:file+'.png',fullPage:true})}
 async function png(file){
  let [d]=await Promise.all([p.waitForEvent('download'),p.click('#save')])
  await d.saveAs(file+'.png');console.log(file,fs.statSync(file+'.png').size)
 }
 const click=s=>p.click(s)
 const read=s=>p.locator(s).innerText()
 await start()
 await snap('../Gambit-156-Kapali')
 assert.equal(await read('#amount'),'10 / 10')
 await click('#fees');await snap('cost');console.log(await read('#totalBox'))
 const field=p.locator('[data-index="10"]')
 await field.fill('182,13');assert((await read('#totalBox')).includes('18.798,29'))
 await field.fill('1.234,56');assert((await read('#totalBox')).includes('19.850,72'))
 await field.fill('');assert((await read('#totalBox')).includes('Fiyatı kontrol'))
 await click('#resetCost')
 await click('.tabs3 button:nth-child(2)');await snap('dim')
 await click('.tabs3 button:nth-child(3)');await click('.verify input:first-child >> nth=0')
 await click('#leaveCost')
 await click('#inside');await p.mouse.move(5,5);await snap('../Gambit-156-Ic')
 assert.equal(await read('#amount'),'5 / 10')
 await click('#wireSwitch');await click('#wireSwitch')
 await click('#sealed');await p.waitForTimeout(650)
 await click('#loose');await p.waitForTimeout(2310);await p.mouse.move(1,1);await snap('../Gambit-156-Acik')
 assert.equal(await read('#amount'),'10 / 10')
 await click('#closed');await p.waitForFunction(()=>document.querySelector('#spread').value==='0')
 await snap('closed')
 await click('#open');await p.waitForFunction(()=>document.querySelector('#spread').value==='100')
 await click('#wireSwitch');await p.waitForTimeout(2100);await snap('wires')
 assert.equal(await read('#amount'),'10 / 10')
 await click('[data-idx="2"] .visibility');assert.equal(await read('#amount'),'9 / 10')
 await click('[data-idx="6"] .selectPart');await click('#isolate');await snap('isolated')
 assert.equal(await read('#amount'),'1 / 10')
 await click('#all');await click('#resetParts')
 console.log('montaj OK')
 await p.setViewportSize({width:1320,height:820})
 await click('[data-mode="1"]');await p.selectOption('#type','11');await p.mouse.move(0,0);await snap('disk')
 for(let i=0;i<12;i++){
  await p.selectOption('#type',''+i);assert((await read('#info')).includes(['327','527','722','943','1129','1347','1497','1658','1807','1985','2126','2272'][i]))
 }
 await png('out-token');await click('[data-mode="2"]');await snap('schematic')
 const compare=await p.evaluate(rows=>{
   for(let [i,sq,u,c,g,x,y,,,_bits] of rows){
    const sel=document.querySelector('[data-cell="'+i+'"]')
    if(!sel||sel.getAttribute('aria-label')!==sq)return [i,sq,'label']
    sel.dispatchEvent(new MouseEvent('click',{bubbles:true}))
    const detail=document.querySelector('#pathNumbers').parentElement.parentElement.innerText; const row=rows[Number(i)];if(!document.body.innerText.includes('Şerit '+row[10]+' · uç '+row[11]+'.'))return [i,'pin'];if(!document.body.innerText.includes(parseFloat(x)+' × '+parseFloat(y)+' mm'))return [i,'mm'];const values=[...document.querySelectorAll('#pathNumbers b')].map(e=>e.textContent).join(',')
    if(values!==[sq,u+' · '+c,'GPIO'+g,'GPIO15'].join(',')||!document.querySelector('#pathNumbers').innerText.includes(_bits))return [i,values,_bits]
   }
   return rows.length
 },channels)
 assert.equal(compare,64);console.log('ALL 64 matching')
 await click('[data-cell="36"]');await p.selectOption('#load','0');await click('#routeDemo');await png('out-circuit');await click('#toToken')
 assert.equal(await p.inputValue('#type'),'0')
 await click('[data-mode="0"]')
 console.log('Drag target',await p.evaluate(()=>document.elementFromPoint(291,280).outerHTML.slice(0,100)));await p.mouse.move(454,328);await p.mouse.down();await p.mouse.move(636,421,{steps:10});await p.mouse.up()
 assert.equal(await p.locator('[data-cam].on').count(),0)
 for(let angle of ['Üst','Ön','Sağ','Alt','3B']){await click('[data-cam="'+angle+'"]');await p.waitForTimeout(590)}
 await png('out-assembly')
 await p.setViewportSize({width:390,height:844});await snap('mobile');await click('#inside');await snap('mobile-in');await click('#fees');await snap('mobile-prices');await click('#leaveCost')
 for(let i of [0,1,2]){
  await click('[data-mode="'+i+'"]')
  const excess=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
  assert.equal(excess,0)
 }
 await p.close();await start(true);await p.waitForTimeout(4400);await snap('no-webgl');await click('#inside');await snap('no-inner')
 await click('[data-cam="Ön"]');await click('#closed');await p.waitForTimeout(2100)
 await click('[data-mode="1"]');await p.selectOption('#type','10');await snap('no-detail')
 console.log('fallback OK')
}finally{console.log('errors',errors.slice(0,4));await b.close()}
assert(!errors.length)
})().catch(e=>{console.error(e.message.slice(0,480),e.stack.split('\n').filter(l=>l.includes('test.cjs')).join('').slice(0,320));process.exit(1)})

