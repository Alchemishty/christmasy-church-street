import {createServer} from 'vite'
import {chromium} from 'playwright'
import {PNG} from 'pngjs'
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {flags} from './graphics.mjs'

const update=process.argv.includes('--update')
const out='artifacts/check'
mkdirSync(out,{recursive:true})
// Stage poses in the test server only. The regular frame loop still performs
// collision projection, camera bounds, actor updates and post-processing.
const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false,watch:null},plugins:[{
  name:'stage',enforce:'pre',transform(code,id){
    if(id.endsWith('/src/navigation.js'))return code.replace('  return {update,state,reset,turn}',`
  window.stage=(x,z,q,side,yaw=.764,tilt=.625)=>{
    reset()
    Object.assign(state,{x,z,side})
    previousSide=heading=start=side
    orbit.yaw=follow.yaw=yaw
    orbit.tilt=follow.tilt=tilt
    Object.assign(follow,{x,z,zoom:q})
    zoom=q
  }
  return {update,state,reset,turn}`)
  }
}]})
const results=new Map()
async function capture(page,name){
 const bytes=await page.screenshot()
 results.set(name,bytes)
 if(update)return
 const a=PNG.sync.read(bytes),b=PNG.sync.read(readFileSync('golden/'+name+'.png'))
 assert.equal(a.width,b.width,name)
 assert.equal(a.height,b.height,name)
 let changed=0
 for(let i=0;i<a.data.length;i+=4)
   if([0,1,2].some(j=>Math.abs(a.data[i+j]-b.data[i+j])>8))changed++
 if(changed>a.width*a.height*.001){
   writeFileSync(out+'/'+name+'.png',bytes)
   throw Error(name+' differs by '+changed+' pixels. Inspect '+out)
 }
}
async function suite(url){
 const errors=[]
 const b=await chromium.launch({args:flags})
 try{
  for(const [width,height] of [[1280,800],[390,844],[512,512]]){
   const page=await b.newPage({viewport:{width,height},hasTouch:width===390,deviceScaleFactor:1})
   page.on('pageerror',e=>errors.push(e.message))
   page.on('requestfailed',r=>errors.push(r.url()))
   page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
   page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
   await page.addInitScript(()=>{
    let seed=1225,tick=0
    const q=[]
    Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    window.requestAnimationFrame=fn=>q.push(fn)
    window.advance=()=>{tick++;q.splice(0).forEach(fn=>fn(tick*1000/60))}
   })
   if(width===512){
    await page.goto(url+'character.html',{waitUntil:'networkidle'})
    for(const [name,yaw] of Object.entries({NE:0,NW:Math.PI/2,SE:-Math.PI/2,SW:Math.PI})){
     await page.evaluate(yaw=>preview({yaw,phase:.77,pixelsPerMeter:91}),yaw)
     await capture(page,'character-'+name)
    }
   }else{
    await page.goto(url+'?debug=1&detail=full',{waitUntil:'networkidle'})
    await page.locator('#loading').waitFor({state:'detached'})
    await page.locator('#inspector').evaluate(e=>e.hidden=true)
    await page.keyboard.press('c')
    const shots={
     wide:[4,6,.8,0,.35,.48],matteo:[0,3.68,1.12,0,.32,.42],blossom:[13,4,1.13,0,.22,.42],
     pavilion:[10.5,15,.75,1,.16,.38],road:[12,10.5,.93,0],
     east:[-49,5,1,0],west:[44,5,1,0],
     minimum:[4,6,width===390?.60:.58,0],maximum:[0,.72,2.35,0]
    }
    for(const [name,args] of Object.entries(shots)){
     await page.evaluate(args=>{
       stage(...args)
       advance();advance()
       const {state:s,blocked}=walkDebug
       if(blocked(s.x,s.z)||Math.abs(s.zoom-args[2])>.001||s.viewSide!==args[3])
         throw Error('Invalid camera '+args)
     },args)
     await capture(page,width+'-'+name)
    }
   }
   await page.close()
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
 for(const [name,bytes] of results)if(update)writeFileSync('golden/'+name+'.png',bytes)
 console.log(results.size,update?'goldens written':'goldens matched')
}
try{
 await server.listen()
 const url=server.resolvedUrls.local[0]
 await suite(url)
 if(!update)for(const name of ['walk','turn']){
   const child=spawn(process.execPath,['src/'+name+'.test.cjs',out+'/'+name,url,'390','1280'],
    {stdio:'inherit',env:{...process.env,FLAGS:flags.join(' ')}})
   await new Promise((resolve,reject)=>child.on('exit',code=>code===0?resolve():reject(Error(name+' test failed'))))
 }
}finally{await server.close()}
