// Browser acceptance suite with a fixed animation clock.
const {chromium}=require('playwright')
const fs=require('fs'),assert=require('node:assert/strict')
const [dir,url='http://localhost:4174/',...widths]=process.argv.slice(2)
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const {stroll}=await import('./stroll.js')
 const b=await chromium.launch({args:(process.env.FLAGS||'').split(' ').filter(Boolean)})
 const errors=[]
 try{
 for(const width of widths.map(Number)){
  const mobile=width===390
  const p=await b.newPage({viewport:{width,height:800},hasTouch:mobile})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('requestfailed',r=>errors.push(r.url()))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.addInitScript(()=>{
    const pending=[]
    window.requestAnimationFrame=fn=>pending.push(fn)
    let t=0
    window.advance=(n,ms,staging=false)=>{
      const {camera,state:s,blocked}=walkDebug
      const samples=[]
      for(let i=0;i<n;i++){
        t+=ms
        pending.splice(0).forEach(fn=>fn(t))
        const foot=camera.position.clone().set(s.x,s.y,s.z).project(camera)
        const head=camera.position.clone().set(s.x,s.y+2,s.z).project(camera)
        if(!staging&&(blocked(s.x,s.z)||Math.abs(foot.x)>.985||foot.y<-.995||head.y>.995))throw Error('invalid frame '+JSON.stringify({s,head,foot}))
        samples.push([s.x,s.z,s.y,s.zoom,...camera.position.toArray()])
      }
      return samples
    }
  })
  await p.goto(url+'?debug=1',{waitUntil:'networkidle'})
  await p.locator('#loading').waitFor({state:'detached'})
  const tick=(n=1,ms=50)=>p.evaluate(([n,ms])=>advance(n,ms),[n,ms])
  const state=()=>p.evaluate(()=>({...walkDebug.state}))
  const capture=async label=>{
    await p.waitForTimeout(45)
    await p.screenshot({path:dir+'/'+width+'-'+label+'.png'})
  }
  const reset=async()=>{await p.evaluate(()=>document.querySelector('#home').click());await tick(2)}
  const hide=()=>p.keyboard.press('c')
  const go=async(key,n)=>{await p.keyboard.down(key);await tick(n);await p.keyboard.up(key);await tick(9)}
  const click=async id=>p.evaluate(id=>document.querySelector(id).click(),id)
  await p.waitForSelector("#inspector",{state:"attached"})
  await p.evaluate(()=>document.querySelector('#inspector').hidden=true)
  await tick(2)
  await hide()
  await p.evaluate(()=>Object.assign(walkDebug.state,{x:2.47,z:6.48}))
  await p.mouse.wheel(0,-850);await p.waitForTimeout(80)
  await p.evaluate(()=>advance(20,50,true))
  await capture('cat')
  await reset()
  await p.keyboard.down('s')
  await tick(Math.ceil((8.85-.72)/stroll.speed*20)+1)
  let last=.764
  for(let i=0;i<10;i++){
    await tick(4)
    const a=await state()
    console.log(width,i,a.z,a.azimuth,a.tilt)
    assert(a.azimuth>=last&&a.azimuth-last<.77)
    last=a.azimuth
    if(width===1280||i%2===1)await capture('arc'+i)
  }
  await p.keyboard.up('s');await tick(6)
  assert.equal((await state()).viewSide,1)
  // The timed camera arc ends farther across the road at faster paces.
  // Return to the original pavement mark from the actual stopping point.
  const distance=(await state()).z-5.5
  await p.keyboard.down('s');await tick(Math.ceil(distance/stroll.speed*20));await p.keyboard.up('s');await tick(16)
  const back=await state()
  console.log('return',back.z,back.azimuth)
  assert(back.z<7&&back.viewSide===0)
  await p.keyboard.press('v');await tick(40)
  assert.equal((await state()).viewSide,1)
  await reset()
  await p.mouse.move(width/2,370);await p.mouse.down();await p.mouse.move(width/2+100,480);await p.mouse.up()
  await tick(13)
  assert(Math.abs((await state()).azimuth-.364)<.01&&(await state()).tilt>.90)
  const x=await p.evaluate(()=>walkDebug.camera.position.x)
  await p.keyboard.down('Shift')
  await p.mouse.move(width/2,370);await p.mouse.down();await p.mouse.move(width/2+110,370);await p.mouse.up();await p.keyboard.up('Shift')
  await tick(16)
  assert(await p.evaluate(()=>walkDebug.camera.position.x)<x-.5)
  await capture('pan')
  console.log(width,'passed')
  await p.close()
 }
 assert.deepEqual(errors,[])
 console.log('No browser errors')
 }finally{await b.close()}
})()
