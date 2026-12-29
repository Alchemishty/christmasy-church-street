import fs from 'node:fs'
import path from 'node:path'
import {chromium} from 'playwright'
import {flags} from '../tools/graphics.mjs'
import {spawnSync} from 'node:child_process'
import {signReport} from '../tests/shots/sign-check.mjs'
import {blocked,groundHeight} from '../src/collision.js'
import {createServer} from 'vite'
const [list,out]=process.argv.slice(2)
const defs=JSON.parse(fs.readFileSync(list))
fs.mkdirSync(out,{recursive:true})
const server=process.env.STUDIO?null:await createServer({server:{host:'127.0.0.1',port:5274,hmr:false,watch:null},logLevel:'error'})
await server?.listen()
const url=process.env.STUDIO||server.resolvedUrls.local[0]
const browser=await chromium.launch({args:flags})
try{
 const page=await browser.newPage()
 page.on('pageerror',console.error)
 await page.goto(url+'?photo=1')
 await page.waitForFunction(()=>window.photo?.render)
 const records=[]
 for(const [index,def] of defs.entries()){
  const id=def.id??path.basename(list,'.json')+String(index).padStart(3,'0')
  if(!/^[\w-]+$/.test(id)||records.some(r=>r.id===id))throw Error('bad id '+id)
  const signs=signReport(def),clips=signs.filter(s=>s.clipped)
  const entry={id,def,signs:signs.map(s=>s.label),reason:clips.length?'cut lettering '+clips.map(s=>s.label).join(', '):''}
  records.push(entry)
  if(def.actor&&(blocked(def.actor.x,def.actor.z)||Math.abs((def.actor.y??groundHeight(def.actor.x,def.actor.z))-groundHeight(def.actor.x,def.actor.z))>.01))entry.reason+=' blocked or floating walker'
  if(entry.reason)continue
  const result=await page.evaluate(d=>{
    const {png,definition}=window.photo.render(d)
    const clean=d.actor?window.photo.render({...d,actor:null}).png:null
    return {png,definition,clean,voids:window.photo.emptyPixels()}
  },def)
  for(const k of ['x','y','z','zoom','tilt'])if(def[k]!==result.definition[k])throw Error('outside camera limits '+id+' '+k)
  entry.def=result.definition
  if(result.voids)entry.reason=result.voids+" uncovered pixels"
  for(const [suffix,png] of [['',result.png],['-empty',result.clean]])if(png)fs.writeFileSync(path.join(out,id+suffix+'.png'),Buffer.from(png.split(',')[1],'base64'))
  if(index%50===0)console.log(index,defs.length,new Date().toISOString())
 }
 fs.writeFileSync(path.join(out,'raw.json'),JSON.stringify(records))
}finally{await browser.close();await server?.close()}
const check=spawnSync('python3',['shots/screen.py',out,'--export'],{stdio:'inherit'})
process.exitCode=check.status??1
