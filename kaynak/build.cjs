const fs=require('fs'),esbuild=require('esbuild')
const get=f=>fs.readFileSync(f,'utf8'),b64=f=>fs.readFileSync(f).toString('base64')
const lib='node_modules/',ico=lib+'lucide-static/icons/',fdir=lib+'@fontsource-variable/manrope/'
let icons={}
for(let k of 'castle folder-open box layers shopping-cart activity plus minus scan tag download arrow-right arrow-left chevron-right chevron-left cable book-open usb circle-check external-link play rotate-ccw file-code'.split(' ')){
 icons[k]=get(ico+k+'.svg').replace(/<!--.*?-->/sg,'').replace(/\s+/g,' ').replace('<svg ','<svg class="ico" aria-hidden="true" ')
}
let fonts=get(fdir+'index.css');fonts=fonts.slice(fonts.indexOf('/* manrope-latin-ext-')).replaceAll('Manrope Variable','Manrope').replace(/url\(\.\/files\/([^)]+)\)/g,(_,p)=>'url(data:font/woff2;base64,'+b64(fdir+'files/'+p)+')')
let js=esbuild.buildSync({entryPoints:['web/app.js'],nodePaths:[require('path').resolve('node_modules')],bundle:true,format:'iife',target:'es2021',write:false,charset:'utf8',minify:true,legalComments:'none'}).outputFiles[0].text
const data={icons,images:fs.existsSync('shots.json')?JSON.parse(get('shots.json')):[],licenses:['node_modules/three/LICENSE',lib+'lucide-static/LICENSE',fdir+'LICENSE'].map(n=>n.split('node_modules/').pop()+'\n'+get(n)).join('\n\n')}
let html=get('web/index.html').replace(/%([a-z0-9-]+)%/g,(x,k)=>icons[k]||x).replace('/*STYLE*/',()=>fonts+get('web/style.css')).replace('/*JS*/',()=>('const ASSETS='+JSON.stringify(data)+';\n'+js).replaceAll('</script','<\\/script'))
fs.writeFileSync('../index.html',html)
console.log('HTML bytes',Buffer.byteLength(html))
