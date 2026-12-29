import {mkdirSync,writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {chromium} from 'playwright'
import {flags} from './graphics.mjs'

const comparison=process.argv[2]==='comparison'
const reel=process.argv[2]==='reel'
const sample=process.argv[2]==='sample'
const out='artifacts/'+(comparison?'comparison':reel?'reel':sample?'sample':'cinematic')
mkdirSync(out+'/frames',{recursive:true})
const server=await createServer({server:{port:0,host:'127.0.0.1',hmr:false,watch:null}})
const browser=await chromium.launch({args:flags})
try{
 await server.listen()
 const page=await browser.newPage({viewport:{width:1152,height:648}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('requestfailed',r=>errors.push(r.url()))
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 page.on('console',e=>{if(e.type()==='error'||e.text().includes('GL_INVALID'))errors.push(e.text())})
 await page.goto(server.resolvedUrls.local[0]+'?director=1&capture=1&seed=1225'+(reel?'&format=reel':''),{waitUntil:'networkidle'})
 const count=sample?30:await page.evaluate(async edit=>{
   if(edit)director.setLens((await import('/tools/montage.js')).lens)
   return edit?998:Math.round(director.duration*30)
 },comparison)
 for(let i=0;i<count;i++){
   const {png,state}=await page.evaluate(i=>director.frame(i,30),i)
   if(errors.length||state.error>.001)throw Error(errors.join(', ')||'Blocked route at '+i)
   writeFileSync(out+'/frames/'+String(i).padStart(4,'0')+'.png',Buffer.from(png.split(',')[1],'base64'))
 }
 if(!comparison){
   const audio=await page.evaluate(async()=>{
     const {score}=await import('/src/sound.js')
     const pcm=await score(director.duration)
     const bytes=new Uint8Array(pcm.buffer,pcm.byteOffset,pcm.byteLength)
     let s=''
     for(let i=0;i<bytes.length;i+=24576)s+=String.fromCharCode(...bytes.subarray(i,i+24576))
     return btoa(s)
   })
   writeFileSync(out+'/theme.f32',Buffer.from(audio,'base64'))
 }
 writeFileSync(out+'/count.txt',String(count))
 console.log(count,'frames saved in',out)
}finally{await browser.close();await server.close()}
