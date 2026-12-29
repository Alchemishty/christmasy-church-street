// Eight bars of a quiet 6/8 miniature. Numbers are MIDI notes, zero is a rest.
const tune = [
  [76,0,79,83,0,81], [79,0,0,74,0,0],
  [72,0,76,79,0,76], [74,0,0,0,0,71],
  [72,0,76,81,0,83], [84,0,83,79,0,76],
  [78,0,74,76,0,78], [79,0,0,0,0,0]
]
const bass = [[48,55],[47,55],[45,52],[43,50],[41,48],[40,47],[38,45],[43,50]]

function note(ctx,output,midi,start,volume){
  const hz=440*Math.pow(2,(midi-69)/12)
  // The short, slightly sharp upper partial gives each tine a soft click.
  for(const [ratio,level,length] of [[1,1,2.2],[2.004,.27,.79],[4.09,.073,.18]]){
    const voice=ctx.createOscillator(), env=ctx.createGain()
    voice.frequency.value=hz*ratio
    env.gain.setValueAtTime(0,start)
    env.gain.linearRampToValueAtTime(level*volume,start+.014)
    env.gain.exponentialRampToValueAtTime(.00001,start+length)
    voice.connect(env).connect(output)
    voice.start(start)
    voice.stop(start+length+.02)
  }
}

function playBeat(ctx,output,beat,next){
  const bar=Math.floor(beat/6),step=beat%6
  if(step%3===0)note(ctx,output,bass[bar][step/3],next,.057)
  if(tune[bar][step])note(ctx,output,tune[bar][step],next+.027,step%3===0?.046:.036)
}

// Render the same voices as the game. Include the previous bar so its
// bell tails carry across the join. Each phrase is exactly half the film.
export async function score(seconds){
  const rate=48000, samples=Math.round(rate*seconds)
  const ctx=new OfflineAudioContext(1,samples+3*rate,rate)
  for(let i=-6;i<96;i++)playBeat(ctx,ctx.destination,(i+48)%48,3+.035+i*seconds/96)
  const buffer=await ctx.startRendering()
  return buffer.getChannelData(0).slice(3*rate)
}

export function music(button){
  let ctx, output, timer, beat, next, enabled=true
  button.setAttribute('aria-pressed','true')

  function schedule(){
    const now=ctx.currentTime
    if(next<now)next=now+.025
    while(next<now+.3){
      playBeat(ctx,output,beat,next)
      beat=(beat+1)%48
      next+=.31
    }
  }

  function start(){
    if(!enabled||document.hidden||output||ctx.state!=='running')return
    output=ctx.createGain()
    output.connect(ctx.destination)
    beat=0
    next=ctx.currentTime+.035
    schedule()
    timer=setInterval(schedule,120)
  }

  // Autoplay is browser-controlled. Keep the score at beat zero until unlocked.
  function play(){
    if(!enabled||document.hidden||!window.AudioContext)return
    if(!ctx){
      try{ctx=new AudioContext()}catch{return}
      ctx.addEventListener('statechange',start)
    }
    if(ctx.state==='running')start()
    else ctx.resume().catch(()=>{})
  }

  function stop(){
    clearInterval(timer)
    if(!output)return
    const bus=output
    output=null
    bus.gain.setTargetAtTime(0,ctx.currentTime,.024)
    setTimeout(()=>bus.disconnect(),180)
  }

  function unlock(event){
    if(!event.isTrusted||button.contains(event.target)||ctx?.state==='running')return
    play()
  }
  for(const type of ['pointerdown','touchend','keydown','click'])
    document.addEventListener(type,unlock,{capture:true,passive:true})
  play()

  button.addEventListener('click',()=>{
    enabled=!enabled
    if(enabled)play()
    else stop()
    button.setAttribute('aria-pressed',String(enabled))
  })
  document.addEventListener('visibilitychange',()=>{
    if(!enabled)return
    if(document.hidden)stop()
    else play()
  })
}
