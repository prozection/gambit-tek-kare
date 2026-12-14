const fs=require('node:fs'),read=f=>fs.readFileSync(f,'utf8'),bin=f=>fs.readFileSync(f).toString('base64')
const dep='node_modules/@fontsource-variable/manrope/'
let font=read(dep+'index.css');font=font.slice(font.indexOf('/* manrope-latin-ext-')).replaceAll('Manrope Variable','Manrope').replace(/url\(\.\/files\/([^)]+)\)/g,(_,p)=>'url(data:font/woff2;base64,'+bin(dep+'files/'+p)+')')
const glyphs=read('pieces.js').split('export function')[0]
const html=read('game.in.html').replace('/*source*/',()=>read('screen.js')).replace('/*shapes*/',()=>glyphs).replace('/*font*/',()=>font).replace('__WASM__',()=>bin('game.wasm'))
const out='../'
fs.writeFileSync(out+'Gambit-156-Oyun.html',html)
fs.copyFileSync('pi.cjs',out+'pi.cjs')
console.log('Gambit HTML',html.length)
