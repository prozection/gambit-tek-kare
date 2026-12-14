const fs=require('node:fs'), esbuild=require('esbuild')
const get=f=>fs.readFileSync(f,'utf8'),b64=f=>fs.readFileSync(f).toString('base64')
const lib='node_modules/',ico=lib+'lucide-static/icons/',fdir=lib+'@fontsource-variable/manrope/'
let icons={}
for(let k of 'layers component waypoints download maximize minimize circle-help box tag cable plus minus scan rotate-3d play fold-vertical unfold-vertical mouse rotate-ccw mouse-pointer-click x eye eye-off focus arrow-right pause circuit-board chevron-right lightbulb check'.split(' ')){
 icons[k]=get(ico+k+'.svg').replace(/<!--.*?-->/sg,'').replace(/\s+/g,' ').replace('<svg ','<svg class="ico" aria-hidden="true" ')
}
let fonts=get(fdir+'index.css');fonts=fonts.slice(fonts.indexOf('/* manrope-latin-ext-')).replaceAll('Manrope Variable','Manrope').replace(/url\(\.\/files\/([^)]+)\)/g,(_,p)=>'url(data:font/woff2;base64,'+b64(fdir+'files/'+p)+')')
const bake=process.argv.includes('--bake')
let source=get('view.js').replace('/*BAKE*/',()=>bake?get('bake-src.js'):'')
const js=esbuild.buildSync({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,format:'iife',target:'es2021',write:false,charset:'utf8',minify:true,legalComments:'none'}).outputFiles[0].text
const data={icons,renders:(!bake&&fs.existsSync('renders.json'))?JSON.parse(get('renders.json')):{},licenses:['node_modules/three/LICENSE',lib+'lucide-static/LICENSE',fdir+'LICENSE'].map(n=>n.split('node_modules/').pop()+'\n'+get(n)).join('\n\n')}
let html=get('index.html').replace(/%([a-z0-9-]+)%/g,(x,k)=>icons[k]||x).replace('/*STYLE*/',()=>fonts+get('style.css')+get('schema.css')+get('new.css')+get('numbers.css')).replace('/*JS*/',()=>('const ASSETS='+JSON.stringify(data)+';\n'+js).replaceAll('</script','<\\/script'))
fs.writeFileSync(bake?'bake.html':'../Gambit-156-3B.html',html)
console.log('HTML bytes',Buffer.byteLength(html))
