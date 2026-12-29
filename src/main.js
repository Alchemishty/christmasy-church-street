import {bakeBounce} from './lights.js'
import * as T from 'three'
import {batch} from './kit'
import {figures} from './figures'
import {ends} from './ends'
import {decor} from './decor'
import {cats} from './cats'
import {player} from './player'
import {north} from './north'
import {shells} from './blocks'
import {shops} from './shops'
import {street} from './street'
import {pipeline} from './render'
import {ui} from './ui'
import {navigation,reduced} from './navigation'
import {lighting,weather} from './effects'
import {cutaway} from './foreground'
import {drawColliders,blocked} from './collision'
import {director,randomStream} from './director'

const query=new URLSearchParams(location.search)
const movie=__CAPTURE_TOOLS__&&query.get('director')==='1'
const photo=__CAPTURE_TOOLS__&&!movie&&query.get("photo")==="1"
const canvas=document.querySelector('#world'),pipe=pipeline(canvas,movie,query.get("format")==="reel")
const scene=new T.Scene(),camera=new T.OrthographicCamera(-7,7,4.375,-4.375,.1,90)
scene.background=new T.Color('#151d32')
const south=new T.Group(),opposite=new T.Group(),rows=[]
const steam=shops(south),animate=figures(south)
north(opposite)
for(const [row,back] of [[south,false],[opposite,true]]){
  shells(row,back)
  const ground=new T.Group(),low=cutaway(row,back,ground)
  street(ground,back)
  rows.push({row,low})
  for(const layer of [row,ground,low]){
    batch(layer)
    layer.traverse(o=>{if(o.userData.moving)o.traverse(part=>part.layers.set(1))})
    if(back){
      layer.position.set(11.59,0,21.55)
      layer.rotation.y=Math.PI
    }
    scene.add(layer)
    layer.updateMatrixWorld(true)
    bakeBounce(layer)
  }
}
const frameEnds=ends(scene)
const festivities=[decor(south,false),decor(opposite,true)]
const pose=player(scene),animals=cats(scene,movie),points=lighting(scene)
const random=movie?randomStream(Number(query.get('seed')??1225)):Math.random
const catOffset=movie?random()*.7:0,lightOffset=movie?random()*2:0
const snow=weather(scene,random)
const light=t=>points(t+lightOffset)
const tabbies=(t,...args)=>animals(t+catOffset,...args)

function showRow(side){
  rows.forEach(({row,low},i)=>{
    row.visible=side===2||side===i
    low.visible=side===2||!row.visible
  })
}

function actors(t,dt,state,reduce=false){
  pose(t,dt,state,reduce)
  tabbies(t,dt,state,reduce)
}

function render(t,state){
  frameEnds(camera)
  for(const update of festivities)update(t+lightOffset)
  steam(t)
  animate(t)
  snow(t,state.photo?state.cx:state.x,state.random)
  pipe.draw(scene,camera,light(t),state,showRow)
  if(movie)document.querySelector('#loading')?.remove()
}

if(movie){
  canvas.style.cursor='none'
  window.onresize=pipe.resize
  director(canvas,camera,actors,render,query.get('capture')==='1')
}else if(photo){
  import('./photo').then(({studio})=>studio({canvas,camera,scene,pipe,actors,render,randomStream}))
}else{
  const controls=navigation(canvas,camera),overlay=ui(controls.reset,controls.turn)
  const inspect=__CAPTURE_TOOLS__&&query.has('debug')
  let debug,showBounds=inspect,last=0,t=0
  if(inspect){
    import('./debug').then(m=>debug=m.inspect(pipe,canvas))
    window.addEventListener('keydown',e=>{
      if(e.code==='KeyC'){showBounds=!showBounds;if(!showBounds)drawColliders(null)}
    })
    window.walkDebug={state:controls.state,camera,blocked,pipe}
  }
  let dirty=true,lastZoom=0
  async function prepare(){
    document.body.classList.add('preparing')
    const fonts=[600,700].map(weight=>document.fonts.load(weight+' 20px "Pixelify Sans"'))
    await Promise.race([Promise.allSettled(fonts),new Promise(resolve=>setTimeout(resolve,3000))])
    if(!document.fonts.check('700 20px "Pixelify Sans"')||!document.fonts.check('600 20px "Pixelify Sans"'))
      document.body.classList.add('fixed-type')
    draw(0)
    document.body.classList.remove('preparing')
    const loading=document.getElementById('loading')
    if(reduced.matches)loading.remove()
    else loading.animate([{opacity:1},{opacity:0}],{duration:220}).onfinish=()=>loading.remove()
  }
  window.onresize=()=>{pipe.resize();dirty=true}
  reduced.onchange=()=>dirty=true
  for(const event of ['keydown','pointerdown','pointerup','wheel','click','input','change'])
    window.addEventListener(event,()=>dirty=true)
  const lastView=new T.Matrix4()
  function draw(ms){
    requestAnimationFrame(draw)
    const dt=Math.min(.075,(ms-last)*.001)
    last=ms
    if(!reduced.matches)t+=dt
    const state=controls.update(dt)
    camera.updateMatrixWorld()
    if(reduced.matches&&!dirty&&!debug&&!state.dx&&!state.dz&&
      lastView.equals(camera.matrixWorld)&&state.zoom===lastZoom)return
    dirty=false
    lastZoom=state.zoom
    lastView.copy(camera.matrixWorld)
    actors(t,dt,state,reduced.matches)
    overlay(state)
    render(t,state)
    if(showBounds)drawColliders(camera,state)
    debug?.(ms)
  }
  prepare()
  const visit=import.meta.env.VITE_VISIT_URL
  if(!__CAPTURE_TOOLS__ && visit && location.origin===import.meta.env.VITE_SITE_ORIGIN &&
     !['debug','photo','director'].some(key=>query.has(key))){
    fetch(visit,{mode:'no-cors',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'}).catch(()=>{})
  }
}
