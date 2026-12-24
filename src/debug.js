export function inspect(pipe,canvas){
  const panel=document.createElement('details')
  panel.id='inspector'
  panel.open=false
  panel.innerHTML=`<summary>Studio · <output></output></summary>
  <div id="swatches"></div>
  <label>Compare <input id="ref" type="file" accept="image/*"></label>
  <button id="solo">End comparison</button>`
  document.body.append(panel)
  const swatches=panel.querySelector('#swatches')
  for(const [key,max] of Object.entries({scale:5,bloom:1.5,dither:.22,edge:1})){
    const label=document.createElement('label')
    label.textContent=key
    const input=document.createElement('input')
    Object.assign(input,{type:'range',min:key==='scale'?2:0,max,step:key==='scale'?1:.01,value:pipe.settings[key]})
    input.oninput=()=>{
      pipe.settings[key]=+input.value
      if(key==='scale'){pipe.manual=true;pipe.resize()}
    }
    label.append(input)
    panel.insertBefore(label,swatches)
  }
  pipe.palette.forEach((hex,i)=>{
    const input=document.createElement('input')
    Object.assign(input,{type:'color',value:'#'+hex,title:'Palette '+(i+1)})
    input.setAttribute('aria-label',input.title)
    input.onchange=()=>{
      pipe.palette[i]=input.value.slice(1)
      pipe.setPalette()
    }
    swatches.append(input)
  })
  const photo=new Image()
  photo.id='reference'
  photo.alt='Selected comparison image'
  panel.querySelector('#ref').onchange=e=>{
    const file=e.target.files[0]
    if(!file)return
    photo.onload=()=>URL.revokeObjectURL(photo.src)
    photo.src=URL.createObjectURL(file)
    document.body.append(photo)
    document.body.classList.add('compare')
    panel.open=false
  }
  panel.querySelector('#solo').onclick=()=>{
    photo.remove()
    document.body.classList.remove('compare')
  }
  let frames=0,last=performance.now()
  return ms=>{
    frames++
    if(ms-last>800){
      panel.querySelector('output').textContent=Math.round(frames*1000/(ms-last))+' fps · '+canvas.width+'×'+canvas.height
      frames=0;last=ms
    }
  }
}
