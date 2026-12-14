// Piece glyphs in a 100 × 100 square. The same outlines are used in both colourways.
const shapes={
p:['M34 79C29 75 29 71 35 67Q43 60 43 48L37 48Q30 47 34 41L39 37A16 16 0 1 1 61 37L66 41Q70 47 63 48H57Q57 60 65 67Q71 71 66 79Z M31 74H69Q74 74 75 80L77 87H23L25 80Q26 74 31 74Z','M38 47H62 M34 73H66'],
r:['M20 14H33V25H43V14H57V25H67V14H80V35L69 45L72 69L78 74V79H82V88H18V79H22V74L28 69L31 45L20 35Z','M23 35H77 M32 44H68 M30 68H70 M24 78H76'],
b:['M49 15A6.5 6.5 0 1 1 51 15Q71 32 71 44Q71 53 60 60Q59 65 65 72Q76 70 86 79L80 87Q64 81 50 86Q36 81 20 87L14 79Q24 70 35 72Q41 65 40 60Q29 53 29 44Q29 32 49 15Z M33 58Q50 55 67 58L66 65Q50 62 34 65Z','M50 37L60 26 M35 58Q50 55 65 58 M36 65Q50 62 64 65 M29 74Q40 73 50 78Q60 73 71 74'],
n:['M19 86C19 68 34 63 41 45L30 49L22 57Q16 60 10 51L14 39L25 24L28 11L39 17L45 8L51 17C74 18 86 42 79 74L83 86Z','M27 29L33 27L30 31Z M18 48L17 50 M41 45Q48 42 50 35 M54 23Q80 35 71 73 M24 77H77'],
q:['M15 28L33 48L31 21L44 45L50 13L56 45L69 21L67 48L85 28L73 62L69 69L77 81V88H23V81L31 69L27 62Z','M29 60Q50 53 71 60 M32 68Q50 62 68 68 M27 79Q50 72 73 79'],
k:['M47 6H53V13H61V19H53V26Q65 32 59 44C76 24 96 42 82 59L72 71L76 85Q50 92 24 85L28 71L18 59C4 42 24 24 41 44Q35 32 47 26V19H39V13H47Z','M41 44L50 60L59 44 M50 30V57 M27 67Q50 58 73 67 M29 75Q50 67 71 75']
}
export function piece(t,c,ghost=false){
const [shape,lines]=shapes[t],white=c==='w',edge='#151923'
return `<svg aria-hidden="true" class="piece${ghost?' ghost':''}" viewBox="0 0 100 100"><g fill="url(#ink${c})" stroke="${edge}" stroke-width="3.7" stroke-linejoin="round" stroke-linecap="round"><path d="${shape}"/>${t==='q'?[[14,26],[30,19],[50,12],[70,19],[86,26]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5.6"/>`).join(''):''}<path fill="none" stroke="${white?edge:'#eef1fa'}" stroke-width="${white?3.5:2.8}" d="${lines}"/></g></svg>`
}
export const defs='<svg width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true"><defs><linearGradient id="inkw" x2="0.35" y2="1"><stop stop-color="#fff"/><stop offset=".65" stop-color="#fffefb"/><stop offset="1" stop-color="#e6e9f2"/></linearGradient><linearGradient id="inkb" x2="0.4" y2="1"><stop stop-color="#39404d"/><stop offset=".65" stop-color="#212531"/><stop offset="1" stop-color="#181c25"/></linearGradient></defs></svg>'
