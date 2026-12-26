// The texture packs two slope bands and one albedo band from NASA SVS 4720.
// Precompute the view and light vectors once. Only longitude changes on drag.
(() => {
const sky=document.querySelector('#sky')
function stars() {
  const ctx=sky.getContext('2d')
  const w=sky.width=sky.clientWidth*2,h=sky.height=sky.clientHeight*2
  let seed=317
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  for(let i=0;i<w*h/2450;i++){
    const x=w*rand(), y=h*rand(), k=rand()**6, r=.55+1.6*k
    ctx.globalAlpha=w<1520?(y<h*.55?.32:.85):Math.max(.22,Math.min(1,x/w*2-.42))
    ctx.fillStyle='rgba(217,231,255,'+(.14+rand()*.32+k*.45)+')'
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
    if(k>.986){
      const glow=ctx.createRadialGradient(x,y,0,x,y,15)
      glow.addColorStop(0,'#aaceff55');glow.addColorStop(1,'#9bcaff00')
      ctx.fillStyle=glow;ctx.fillRect(x-15,y-15,30,30)
    }
  }
}
new ResizeObserver(stars).observe(sky)
const moon=document.querySelector('#moon'),ctx=moon.getContext('2d',{alpha:true})
const play=document.querySelector('#play'),probe=document.querySelector('#probe')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let spinning=!motion.matches,visible=true,angle=22,phase=2.42
let map,frame,offsets,light,east,north,size,drag,last=0,timer
const W=3072,H=1536,band=W*H
const slopes=Float32Array.from({length:256},(_,i)=>Math.max(-.74,Math.min(.74,Math.tan((i-128)/82)*.258)))
function geometry(){
  size=moon.width=moon.height=Math.min(960,Math.max(460,Math.round(moon.clientWidth*1.65)))
  const n=size*size
  frame=ctx.createImageData(size,size)
  offsets=new Int32Array(n).fill(-1)
  light=new Float32Array(n)
  east=new Float32Array(n)
  north=new Float32Array(n)
  const lx=-.71,ly=.67,lz=.22
  for(let i=0;i<n;i++){
    const x=(2*(i%size)+1)/size-1, y=1-(2*Math.floor(i/size)+1)/size
    const z2=1-x*x-y*y
    if(z2<0)continue
    const z=Math.sqrt(z2), c=Math.sqrt(1-y*y)
    const u=Math.atan2(x,z)/Math.PI+.0
    const v=.5-Math.asin(y)/Math.PI
    offsets[i]=Math.floor(v*H)*W+Math.floor((u+1)*W/2)
    light[i]=x*lx+y*ly+z*lz
    east[i]=(z*lx-x*lz)/c
    north[i]=(-x*y*lx-z*y*lz)/c+c*ly
    frame.data[i*4+3]=Math.min(255,z2*size*68)
  }
}
function draw(){
  probe.setAttribute('transform','translate('+(500+699*Math.cos(phase))+' '+(500+174*Math.sin(phase))+')')
  probe.style.opacity=phase<0?Math.max(0,Math.min(1,(Math.abs(Math.cos(phase))-.71)*12)):1
  if(!map)return
  const out=frame.data,step=angle*W/360,shift=Math.floor(step),blend=step-shift
  for(let i=0;i<offsets.length;i++){
    const base=offsets[i]
    if(base<0)continue
    const j=base+shift-((base%W+shift>=W)?W:0)
    const next=(j+1)%W===0?j+1-W:j+1
    const slope=(slopes[map[j]]*east[i]-slopes[map[j+band]]*north[i])*(1-blend)
      +(slopes[map[next]]*east[i]-slopes[map[next+band]]*north[i])*blend
    const l=light[i],sun=Math.max(0,l-slope*1.38)
    const albedo=map[j+2*band]*(1-blend)+map[next+2*band]*blend
    const strength=Math.min(1,Math.max(0,(l+.12)*4.6))
    const tone=Math.min(251,(albedo-41)*(Math.sqrt(sun)*1.65*strength+.066))
    out[i*4]=tone*.981+1
    out[i*4+1]=tone+2
    out[i*4+2]=tone*1.034+5
  }
  ctx.putImageData(frame,0,0)
  moon.setAttribute('aria-valuenow',Math.round(angle))
}
function animate(t){
  if(!visible||!spinning||drag||!map)return
  const dt=Math.min(t-last,100)
  if(dt>42){
    angle=(angle+dt*.00062)%360
    phase-=dt*.000086
    if(phase<-Math.PI)phase+=2*Math.PI
    last=t
    draw()
  }
  timer=requestAnimationFrame(animate)
}
function update(){
  cancelAnimationFrame(timer)
  play.setAttribute('aria-label',spinning?'Pause rotation':'Start rotation')
  play.querySelector('svg').innerHTML=spinning?'<path d="M8 5v14M16 5v14"/>':'<path d="M7 4v16l12-8z"/>'
  timer=requestAnimationFrame(animate)
}
play.onclick=()=>{spinning=!spinning;update()}
motion.onchange=()=>{spinning=!motion.matches;update()}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(moon)
moon.onpointerdown=e=>{
  if(!e.isPrimary)return
  drag={x:e.clientX,a:angle}
  moon.setPointerCapture(e.pointerId)
}
moon.onpointermove=e=>{
  if(!drag||!e.isPrimary)return
  angle=((drag.a-(e.clientX-drag.x)*140/moon.clientWidth)%360+360)%360
  draw()
}
moon.onlostpointercapture=()=>{drag=null;update()}
moon.onkeydown=e=>{
  const keys={ArrowLeft:-6,ArrowRight:6,ArrowUp:6,ArrowDown:-6,Home:-angle,End:360-angle}
  if(!(e.key in keys))return
  e.preventDefault()
  spinning=false
  angle=e.key==='End'?360:(angle+keys[e.key]+360)%360
  draw();update()
}
const image=new Image()
image.onload=()=>{
  const buffer=document.createElement('canvas')
  buffer.width=W;buffer.height=H*3
  const source=buffer.getContext('2d')
  source.drawImage(image,0,0)
  const bytes=source.getImageData(0,0,W,H*3).data
  map=new Uint8Array(band*3)
  for(let i=0;i<map.length;i++)map[i]=bytes[i*4]
  buffer.width=buffer.height=1
  image.removeAttribute('src')
  geometry();draw();update();moon.dataset.ready='true';moon.dispatchEvent(new Event('rendered'))
}
image.src=reliefMap
let resize
window.addEventListener('resize',()=>{
  clearTimeout(resize)
  resize=setTimeout(()=>{if(map){geometry();draw()}},200)
})
draw();update()
})()

