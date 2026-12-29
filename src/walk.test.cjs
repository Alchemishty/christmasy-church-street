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
    window.advance=(n,ms)=>{
      const {camera,state:s,blocked}=walkDebug
      const samples=[]
      for(let i=0;i<n;i++){
        t+=ms
        pending.splice(0).forEach(fn=>fn(t))
        const foot=camera.position.clone().set(s.x,s.y,s.z).project(camera)
        const head=camera.position.clone().set(s.x,s.y+2,s.z).project(camera)
        if(blocked(s.x,s.z)||Math.abs(foot.x)>.985||foot.y<-.995||head.y>.995)throw Error('invalid frame '+JSON.stringify({s,head,foot}))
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
  await capture('collision')
  await hide()
  await tick(4)
  await capture('home')
  await p.mouse.move(width/2,360);await p.mouse.down();await p.mouse.move(width/2+80,290);await p.mouse.up()
  await tick()
  assert.equal((await state()).x,0)
  await p.mouse.wheel(0,1000);await p.mouse.wheel(0,1000);await p.waitForTimeout(60)
  await tick(22)
  await capture('min')
  const min=(await state()).zoom
  assert(min<.65)
  await p.mouse.wheel(0,-1000);await p.mouse.wheel(0,-1000);await p.mouse.wheel(0,-1000);await p.waitForTimeout(60)
  await tick(22)
  const max=(await state()).zoom
  assert(max>2.3)
  await capture('max')
  console.log(width,'zoom',min,max)
  await reset()
  const keys=['s','d','w','a','ArrowDown','ArrowRight','ArrowUp','ArrowLeft']
  for(const key of keys){
    await reset()
    const start=await state()
    await go(key,key==='w'||key==='ArrowUp'?5:6)
    const end=await state(),idx=keys.indexOf(key)%4
    const d=[end.z-start.z,end.x-start.x,start.z-end.z,start.x-end.x][idx]
    assert(d>.18&&d<1.25&&end.side===0,key+JSON.stringify(end))
    console.log(width,key,d.toFixed(3))
  }
  await reset()
  await p.keyboard.down('w');await p.keyboard.down('d');await tick(20)
  const slide=await state()
  assert(slide.x>.8&&Math.abs(slide.z-.47)<.002)
  await p.keyboard.up('w');await p.keyboard.up('d')
  await reset()
  await p.keyboard.down('s');await p.keyboard.down('d');await tick(5)
  const diag=await state()
  assert(Math.abs(Math.hypot(diag.vx,diag.vz)-stroll.speed*(1-Math.exp(-stroll.accel*.25)))<.02)
  await p.keyboard.up('s');await p.keyboard.up('d')
  console.log(width,'wall slide',slide.x,slide.z,'diagonal',Math.hypot(diag.vx,diag.vz))
  await reset()
  if(mobile){
    const cdp=await p.context().newCDPSession(p)
    const dispatch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))})
    const rect=await p.locator('#joystick').boundingBox()
    assert(rect.x>width/2&&rect.x+rect.width<=width-24,"joystick must sit inside the right safe area")
    const x=rect.x+rect.width/2,y=rect.y+rect.height/2
    for(const [u,v] of [[1,1],[-1,1],[1,-1],[-1,-1]]){
      await reset()
      await dispatch('touchStart',[[x,y]])
      await dispatch('touchMove',[[x+u*15,y+v*15]])
      await tick(2)
      const half=await state()
      await dispatch('touchMove',[[x+u*32,y+v*32]])
      await tick(5)
      const full=await state()
      if(u===-1&&v===1)await capture('joystick')
      console.log('stick',u,v,'partial speed',Math.hypot(half.vx,half.vz).toFixed(2),'position',full.x,full.z)
      assert(Math.hypot(half.vx,half.vz)<stroll.speed*.7)
      assert((u===v?full.x*u:(full.z-.72)*v)>.16)
      await dispatch('touchEnd',[]);await tick(20)
    }
    await reset()
    await dispatch('touchStart',[[132,400],[258,400]])
    await dispatch('touchMove',[[70,400],[320,400]])
    await tick(17);await dispatch('touchEnd',[])
    assert((await state()).zoom>1.6)
    await reset()
  }
  await p.keyboard.down('s')
  const road=await tick(Math.ceil(10/stroll.speed*20))
  await capture('road')
  console.log(width,'road',await state())
  assert(Math.min(...road.map(r=>r[2]))===-.155)
  await tick(Math.ceil(5.6/stroll.speed*20))
  await p.keyboard.up('s');await tick(23)
  assert((await state()).z>15)
  await capture('near')
  assert.equal((await state()).side,1);await tick(25)
  await capture('north')
  const still=await tick(12)
  assert.deepEqual(still.at(-1),still[0])
  assert.equal((await state()).side,1)
  await p.keyboard.press('m');await tick()
  await capture('map')
  const marker=await p.locator('.pin').first().getAttribute('transform')
  assert.equal(await p.locator('#directory button').count(),1)
  assert(!/Metro|Brigade|ODbL|96 m|North side|South side|Return/.test(await p.locator('#directory').innerText()))
  await p.keyboard.press('Escape');await tick()
  assert.equal(await p.locator('#directory').isVisible(),false)
  await reset();await click('#map');await tick()
  assert.notEqual(await p.locator('.pin').first().getAttribute('transform'),marker)
  await click('#closeMap')
  await tick(5)
  await p.keyboard.down('s');await tick(Math.ceil(5.6/stroll.speed*20))
  await p.keyboard.up('s');await tick(11)
  await p.keyboard.down('d');await tick(9);await capture('walk')
  await p.keyboard.up('d')
  console.log(width,'passed')
  await p.close()
 }
 assert.deepEqual(errors,[])
 console.log('No browser errors')
 }finally{await b.close()}
})()
