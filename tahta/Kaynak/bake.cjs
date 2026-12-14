const {chromium}=require('playwright-core'),fs=require('node:fs'),{pathToFileURL}=require('node:url'),path=require('node:path')
;(async()=>{
let b=await chromium.launch({channel:'msedge',headless:true})
try{
 const p=await b.newPage({viewport:{width:1440,height:940}})
 p.on('pageerror',e=>console.log(e.message.slice(0,200)));p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,200))})
 await p.goto(pathToFileURL(path.resolve('bake.html')).href)
 await p.waitForTimeout(500);await p.screenshot({path:'pre.png'})
 const d=await p.evaluate(async()=>{
  let renders={}
  for(let mode=0;mode<2;mode++)for(let i=0;i<(mode?6:11);i++)for(let a of ['3B','Üst','Ön','Sağ','Alt']){
   renders[mode+'-'+i+'-'+a]=window.layerPicture(mode,i,a)
  }
  for(let t=1;t<12;t++)for(let i=0;i<2;i++)for(let a of ['3B','Üst','Ön','Sağ','Alt']){
   renders['1-'+i+'-p'+t+'-'+a]=window.layerPicture(1,i,a,t)
  }
  return renders
 })
 fs.writeFileSync('renders.json',JSON.stringify(d));console.log('Views',Object.keys(d).length)
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
