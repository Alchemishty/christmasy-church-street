import blocks from "./blocks.json"
import {music} from './sound'
import '@fontsource/pixelify-sans/latin-600.css'
import '@fontsource/pixelify-sans/latin-700.css'

const svg=(path,size=16)=>`<svg aria-hidden="true" viewBox="0 0 ${size} ${size}" fill="currentColor" shape-rendering="crispEdges"><path d="${path}"/></svg>`
const gift=`<svg viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true">
<path fill="#8c152a" d="M2 8h16v11H2z"/><path fill="#ed4634" d="M2 11h14v6H2zM1 6h18v4H1z"/>
<path fill="#ffc348" fill-rule="evenodd" d="M8 6H4V4H2V1h5v2h2v2h2V3h2V1h5v3h-2v2h-4v13H8zM4 3v1h3V3zm9 0v1h3V3z"/>
<path fill="#ffe1a8" d="M8 6h2v4H8zM2 6h5v1H2zM8 11h2v6H8z"/></svg>`
export const by=id=>document.getElementById(id)
// Chainage, signed northing of the frontage and the label's along-street
// position. Close neighbours share a block, with offset leader lines.
const shops=[
  ['Third Wave',-32.16,6.67,-29.7],['Bookhive',-24.25,7.15,-19.9],
  ['Lacoste',-11.54,10.98,-10.35],['The Pavilion',5.7,9.75,.94],
  ['WeWork',14.42,11,11.8],['Falafel Jee',21.26,11,21.87],
  ['Starbucks',35.76,9.77,33.14],['Prestige RR',45.45,9.68,44.52],
  ['Cititalk Plaza',59.71,6.72,56.65],
  ['Federal Bank',-28.8,-8.62,-28.2],['HDFC Bank',-16.4,-9.19,-16.56],
  ['Blossom',1.2,-10.43,-5.73],['Mel’s Korner',3.6,-10.47,4.35],
  ['Matteo',11.59,-10.61,14.32],['Wolf’ish',25.97,-6.43,24.2],
  ['City Walk',35.25,-6.31,34.48],['Miniso',47.82,-6.02,45.66],
  ['Under Armour',62.05,-6.08,56.86]
]

function plan(tall){
  const w=tall?330:990,h=tall?538:402,scale=tall?5.24:9.96
  const point=(s,n)=>tall?[w/2-scale*n,h/2-scale*(s-14.25)]:[w/2+scale*(s-14.25),h/2-scale*n]
  const rect=(s,n,a,b,color)=>{
    const [x,y]=point(s,n)
    const u=(tall?b:a)*scale,v=(tall?a:b)*scale
    return '<rect x="'+(x-u/2)+'" y="'+(y-v/2)+'" width="'+u+'" height="'+v+'" fill="'+color+'"/>'
  }
  const hues=['#345059','#294759','#3a445e','#593d4c','#553944','#324960']
  let art=rect(14.25,0,106,26,'#404863')
  for(const side of [1,-1]){
    art+=rect(14.25,3.08*side,106,.32,'#7685a4')
    art+=rect(14.25,4.42*side,106,.22,'#bf7b59')
  }
  for(const [i,{poly}] of blocks.entries()){
    const shape=poly.map(([s,n])=>point(s,n).join(',')).join(' ')
    art+='<polygon points="'+shape+'" fill="'+hues[i%hues.length]+'" stroke="#86a0ad" stroke-width="1.5"/>'
  }
  art+=rect(14.25,0,106,5.5,'#171e30')
  for(let i=-36;i<=65;i+=3)if(Math.abs(i-11.86)>2)art+=rect(i,0,1.64,.19,'#a0a4ba')
  for(let i=0;i<6;i++)art+=rect(11.86,-2+i*.8,1.24,.393,'#e9d9b1')

  for(const [name,s,n,pos] of shops){
    const sign=Math.sign(n)
    const [x,y]=point(s,n)
    const [lx,ly]=point(pos,sign*(tall?14.48:15.54))
    const [tx,ty]=point(pos,sign*(tall?29.8:17.24))
    const label=name.split(' ')
    const lines=(tall||name.length<10)?[name]:label
    art+='<path d="M'+x+' '+y+' L'+lx+' '+ly+'" stroke="#9bafc3" stroke-width="1.5"/>'
    art+=rect(s,n,.85,.85,'#ffd087')
    for(const [j,line] of lines.entries()){
      const offset=(j-(lines.length-1)*.5)*18
      const textY=ty+offset+(tall?0:sign*6)
      // Anchor portrait labels to the outer margin. A fallback font can
      // be wider than Pixelify Sans while the webfont loads.
      const edge=tall?(sign>0?'north':'south'):''
      art+='<text class="'+edge+'" x="'+tx+'" y="'+textY+'" dy=".33em">'+line+'</text>'
    }
  }
  return {
    point,
    svg:'<svg viewBox="0 0 '+w+' '+h+'" class="'+(tall?'portrait':'wide')+'" role="img" aria-label="Church Street, '+(tall?'east is up':'north is up')+'">'+
      '<g shape-rendering="crispEdges">'+art+'</g>'+
      '<g class="pin" shape-rendering="crispEdges"><path fill="#101524" d="M-5 -9H5V-6H9V6H5V9H-5V6H-9V-6H-5Z"/>'+
      '<path fill="#fff4d7" d="M-4 -7H4V-4H7V4H4V7H-4V4H-7V-4H-4Z"/>'+
      '<path fill="#ed4634" d="M-3 -5H3V-3H5V3H3V5H-3V3H-5V-3H-3Z"/>'+
      '<path class="facing" fill="#ffc348" stroke="#101524" stroke-width="1.4" d="M-5 -10V-12H-3V-14H-1V-16H1V-14H3V-12H5V-10Z"/></g></svg>'
  }
}

export function ui(reset,turn){
  const layouts=[plan(false),plan(true)]
  document.body.insertAdjacentHTML('beforeend',`
  <header><button id="home" aria-label="Christmas Lane, return to Matteo" title="Return to Matteo">${gift}<span>Christmas Lane</span></button>
    <button class="panel" id="turn" title="Turn around (V)" aria-label="Turn around" aria-keyshortcuts="V">${svg('M2 5h1V4h1V3h2V2h5V0h1v1h1v1h1v1h1v1h-1v1h-1v1h-1v1h-1V5H6v1H5v1H4v1H2zM14 11h-1v1h-1v1h-2v1H5v2H4v-1H3v-1H2v-1H1v-1h1v-1h1v-1h1V9h1v2h5v-1h1V9h1V8h2z')}</button>
    <button class="panel" id="map" title="Church Street map (M)" aria-label="Church Street map" aria-keyshortcuts="M">${svg('M1 3h2V2h3v1h4v1h2V3h3v10h-2v1h-3v-1H6v-1H4v1H1zm2 2v6h1v-1h1V4H4v1zm4 0v6h2V5zm4 1v6h1v-1h1V5h-1v1z')}</button>
    <button class="panel" id="sound" aria-label="Music" title="Music">${svg('M1 6h3V5h1V4h1V3h2v10H6v-1H5v-1H4v-1H1z')}<span></span></button>
    <button class="panel" id="help" aria-label="How to explore">?</button>
  </header>
  <dialog class="panel" id="guide" aria-labelledby="how"><button aria-label="Close help" id="done">×</button>
    <strong id="how">Walk Church Street</strong>
    <p>Move with WASD or the arrow keys. Hold two keys to walk between directions. On touchscreens, push the joystick to walk.</p>
    <p>Cross the road to turn the view automatically. Press V or tap the circular arrows to turn manually.</p>
    <p>Drag to rotate or tilt. Shift-drag or slide two fingers to pan. Pinch or scroll to zoom. M opens the map.</p>
    <p>Tap the gift to return to Matteo.</p>
    <small>Building footprints © OpenStreetMap contributors · ODbL</small>
  </dialog>
  <dialog class="panel directory" id="directory" aria-labelledby="streetName">
    <button aria-label="Close map" id="closeMap">×</button>
    <strong id="streetName">Church Street</strong>
    <div class="mapFrame">${layouts.map(l=>l.svg).join('')}</div>
  </dialog>`)
  music(by('sound'))
  const help=by('guide'),map=by('directory')
  const pins=map.querySelectorAll('.pin')
  let state={x:0,z:2,side:0},last=''
  function update(next){
    state=next
    if(!map.open)return
    const s=11.59-state.x,n=state.z-10.55
    const angle=Math.round(180-(state.yaw||0)*180/Math.PI)
    const key=[s,n,angle].join(',')
    if(key===last)return
    last=key
    layouts.forEach((l,i)=>{
      const [x,y]=l.point(s,n)
      const nearest=shops.reduce((a,b)=>Math.hypot(s-a[1],n-a[2])<Math.hypot(s-b[1],n-b[2])?a:b)
      const surface=Math.abs(n)<2.75?'road':n>0?'north pavement':'south pavement'
      pins[i].ownerSVGElement.setAttribute('aria-label','Church Street, '+(i?'east':'north')+' is up. You are on the '+surface+' near '+nearest[0]+'.')
      pins[i].setAttribute('transform','translate('+Math.round(x)+' '+Math.round(y)+') rotate('+(angle-90*i)+')')
    })
  }
  function cancel(){document.dispatchEvent(new Event('cancel-input'))}
  function show(dialog){
    cancel()
    dialog.showModal()
    update(state)
  }
  by('home').onclick=()=>{cancel();reset()}
  by('turn').onclick=turn
  by('help').onclick=()=>show(help)
  by('done').onclick=()=>help.close()
  by('map').onclick=()=>show(map)
  by('closeMap').onclick=()=>map.close()
  window.addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.matches?.('input,textarea,select,[contenteditable]'))return
    const key=e.key.toLowerCase()
    if(map.open){
      if(key==='m'||key==='x')map.close()
      return
    }
    if(document.querySelector('dialog[open]'))return
    if(key==='m')show(map)
    if(key==='v')turn()
  })
  return update
}
