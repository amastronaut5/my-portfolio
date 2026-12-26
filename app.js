const $=s=>document.querySelector(s)
const repo=name=>'https://github.com/amastronaut5/'+encodeURIComponent(name)
const arrow='<svg aria-hidden="true"><use href="#external"/></svg>'
const menu=$('#menu'),nav=$('#nav')
function openMenu(open){
  nav.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',open)
}
menu.onclick=()=>openMenu(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))openMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')openMenu(false)})
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',second:'2-digit'})
function tick(){$('time').textContent=clock.format(new Date())+' IST'}
tick();setInterval(tick,1000)
$('#bio').textContent=bio
$('#stack').innerHTML=Object.entries(skills).map(([label,value])=>`<div><b>${label}</b><br>${value}</div>`).join('')
const dialog=$('dialog')
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{
  const b=dialog.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
}
const archive=$('#archive'),filter=$('select'),search=$('#archive input')
for(const cat of new Set(projects.map(p=>p[1])))filter.add(new Option(cat,cat))
function render(){
 const matches=projects.filter(p=>(!filter.value||p[1]===filter.value)&&p.join(' ').toLowerCase().includes(search.value.trim().toLowerCase()))
 $('#list').innerHTML=matches.map(([name,cat,desc])=>`<a href="${repo(name)}"><span><b>${name}</b><small>${cat}</small><br>${desc}</span>${arrow}</a>`).join('')||'<p>No matches. Try a different search or category.</p>'
}
filter.onchange=search.oninput=render
render()
$('#browse').onclick=()=>{
 archive.open=true
 archive.scrollIntoView()
 search.focus({preventScroll:true})
}
// Plot the optimizer's elevation grid, cropped to rows 60–254, columns 200–499.
function drawSites(){
  const canvas=$('#land'),ctx=canvas.getContext('2d')
  const data=Uint8Array.from(atob(terrainData),ch=>ch.charCodeAt(0))
  const grid=document.createElement('canvas')
  grid.width=300;grid.height=195
  const g=grid.getContext('2d'),pixels=g.createImageData(300,195)
  for(let i=0;i<data.length;i++){
    const height=data[i],dx=(data[i+1]-data[i-1])||0,dy=(data[i+300]-data[i-300])||0
    const light=.32*height+4*(dx+dy)+(height%20<2?30:0)
    pixels.data.set([light+6,light+16,light+27,255],4*i)
  }
  g.putImageData(pixels,0,0);ctx.drawImage(grid,0,0,1200,780)
  ctx.strokeStyle='#ffffff25'
  for(let i=0;i<=1200;i+=80){
    ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,780);ctx.moveTo(0,i);ctx.lineTo(1200,i);ctx.stroke()
  }
  const cable=[[384, 512], [388, 512], [392, 512], [396, 512], [400, 512], [404, 512], [408, 512], [412, 512], [416, 512], [420, 512], [424, 512], [428, 512], [432, 512], [436, 512], [440, 512], [444, 512], [448, 512], [452, 512], [456, 512], [460, 512], [464, 512], [468, 512], [472, 512], [476, 512], [480, 512], [484, 512], [488, 512], [492, 512], [496, 512], [500, 512], [504, 512], [508, 512], [512, 512], [516, 512], [520, 512], [524, 512], [528, 512], [532, 512], [536, 512], [540, 512], [544, 512], [548, 512], [552, 512], [556, 512], [560, 512], [564, 512], [568, 512], [572, 512], [576, 512], [580, 512], [584, 512], [588, 512], [592, 512], [596, 512], [600, 512], [604, 512], [608, 512], [612, 512], [616, 512], [620, 512], [624, 512], [628, 512], [632, 512], [636, 512], [640, 512], [644, 508], [648, 504], [652, 500], [656, 496], [660, 492], [664, 488], [668, 484], [672, 480], [676, 476], [680, 472], [684, 468], [688, 464], [692, 460], [696, 456], [700, 452], [704, 448], [708, 444], [712, 440], [716, 436], [720, 432], [724, 428], [728, 424], [732, 420], [736, 416], [740, 412], [744, 408], [748, 404], [752, 400], [756, 396], [760, 392], [764, 388], [768, 384], [772, 380], [776, 376], [780, 372], [784, 368], [788, 364], [792, 360], [796, 356], [800, 352], [804, 348], [808, 344], [812, 340], [816, 336], [820, 332], [824, 328], [828, 324], [832, 320], [836, 316], [840, 312], [844, 308], [848, 304], [852, 300], [856, 296], [860, 292], [864, 288], [868, 284], [872, 280], [876, 276], [880, 272], [884, 268]]
  ctx.strokeStyle='#ff8545'
  ctx.lineWidth=5
  ctx.beginPath()
  cable.forEach(([x,y])=>ctx.lineTo(x,y))
  ctx.stroke()
  ctx.font='28px Plex, monospace'
  for(const [x,y,name] of [[884,268,'Habitat'],[384,512,'Ice mine']]){
    ctx.strokeStyle='#ff712e';ctx.lineWidth=4
    ctx.beginPath();ctx.arc(x,y,24,0,Math.PI*2);ctx.stroke()
    ctx.fillStyle='#ff712e';ctx.beginPath();ctx.arc(x,y,11,0,Math.PI*2);ctx.fill()
    ctx.fillStyle='#040810df';ctx.fillRect(x+39,y-30,177,60)
    ctx.fillStyle='white';ctx.fillText(name,x+53,y+10)
  }
}
document.fonts.ready.then(drawSites)

// Each row in the original plot is a saved stage, each column the same sample.
const step=$('#step')
function showStage(){
  const top=40+178*Number(step.value)
  step.setAttribute('aria-valuetext','Stage '+(Number(step.value)+1)+' of 7')
  $('#sequence').innerHTML=Array.from({length:8},(_,i)=>{
    const left=13+173*i
    return '<span style="background-position:'+left*100/(1392-153)+'% '+top*100/(1273-153)+'%"></span>'
  }).join('')
}
step.oninput=showStage
showStage()

