// Study content is keyed by the same repository IDs used by the archive.
const studies = {
  lunar_outpost_optimizer: [
    ['Where to build', 'A habitat needs daylight for power. A mining site needs access to water ice. I searched a 500 × 500 grid for pairs of sites that work well together.'],
    ['Search strategy', 'I scored 5 × 5 patches using illumination, water ice, signal obstruction and terrain roughness. Keeping the strongest candidates made it practical to evaluate cable routes with A*. The search rejects slopes above 22°.'],
    ['Result', 'The saved run connects the habitat at row 127, column 421 to the mine at row 188, column 296. The 126-cell path scored 0.8686 after the cable length penalty. This project won first place at the 2025 GNDU × ISRO National Space Day Hackathon.']
  ],
  'EPL-Player': [
    ['The question','How much could a Premier League player have been worth in July 2017? The dataset covers 461 players from 20 clubs. Its age matters when interpreting these estimates.'],
    ['Model selection','At Sabudh Foundation, I benchmarked linear, Lasso, Ridge, support vector, random forest and gradient boosting regressors. Touchline serves a support vector regression model through FastAPI.'],
    ['Reading the estimate','The held-out mean absolute error was £2.46 million. I paired the point estimate with a prediction interval and feature contributions so a scout can see the uncertainty and investigate which attributes drive the prediction.']
  ],
  ddpm: [
    ['Reproducing the paper','I adapted the DDPM method from Ho et al. to 60,000 MNIST digits. I used a 93.6-million-parameter DiffUNet from DeepInv to predict the noise added to each image.'],
    ['Training and sampling','I trained for 35 epochs on a Tesla T4 with Adam and batches of 32. During sampling, the model starts from Gaussian noise and repeatedly estimates what to remove over 1,000 steps.'],
    ['What the samples show','Several digits are clear, but some strokes blur and shapes repeat. The run reported an FID of 44.3 on 128 generated and 128 real images. With such a small evaluation set, the result is best read alongside the samples.']
  ],
  KAALI: [
    ['Three workflows','KAALI pairs a React web app with an Express API and Python services. Route planning, emergency alerts and image analysis use different workflows. This study focuses on the image comparison module, HashShield.'],
    ['Recognizing edited copies','SHA-256 checks whether two files contain the same bytes. Even a tiny edit changes the digest. HashShield also calculates pHash and dHash to compare visual structure across versions.'],
    ['Reading the fingerprint','The browser demo shrinks each image to 9 × 8 pixels and compares adjacent brightness values to produce 64 bits. Counting changed bits gives the Hamming distance. Darkening often preserves the pattern, while mirroring rearranges it. A close match gives a reviewer a lead. Establishing origin takes more evidence.']
  ],
  'ImageVoyager2.0': [
    ['Responsive editing','The desktop app passes image data from a Qt interface to OpenCV for cropping, flipping, Gaussian blur and color adjustment. I optimized the preview pipeline to respond in under 200 ms in my development setup.'],
    ['Undo and redo','The editor keeps earlier states in a C++ stack. Undo moves the current state to the redo stack. Making a new edit after undo clears that future branch. The browser example follows the same history rules using JavaScript.'],
    ['Build compatibility','I resolved conflicting MinGW and MSVC DLLs and wrote a 30-page guide to the architecture and build process. The project uses CMake to configure the C++ build.']
  ],
  FreeFlow: [
    ['Separate detections','The GridLock 2.0 submission uses Roboflow workflows to locate vehicles and flag possible violations. Those outputs can arrive as separate sets of boxes, with no shared vehicle identifier.'],
    ['Assigning a candidate','The TypeScript service widens the vehicle box by 20%, increases its height by 80% and shifts the center up by a quarter of the original height. It assigns the detection to the vehicle with the largest positive overlap. The diagram runs this calculation on three simulated vehicles.'],
    ['Review boundary','With no overlap, the service leaves the detection unmatched. Crowded scenes can produce overlapping candidates, so the system keeps the image evidence for a reviewer to inspect.']
  ],
  CaptionAI: [
    ['From pixels to words','I reproduced the Show and Tell architecture on Flickr8k. InceptionV3 encodes each photo as 2,048 features. A dense layer projects these to 256 values, which the network combines with the LSTM’s representation of the caption so far.'],
    ['Training and serving','During training the decoder receives the correct previous words and learns to predict the next one with cross-entropy loss. The Flask API accepts an image and chooses the most probable next word at each step.'],
    ['Evaluating a caption','BLEU-1 measures individual word matches. BLEU-4 combines matches across sequences of one to four words. Both penalize short captions. The interactive example uses one reference and no smoothing, so losing every four-word match sets BLEU-4 to zero. Even an accurate paraphrase can score poorly.']
  ]
}

function showStudy(button){
  const article=button.closest('article')
  const id=button.dataset.project
  $('#title').textContent=article.querySelector('h3').innerText.replace(/\s+/g,' ')
  $('#source').href=repo(id)
  $('#story').replaceChildren()
  for(const [heading,body] of studies[id]){
    const title=document.createElement('h3'),p=document.createElement('p')
    title.textContent=heading
    p.textContent=body
    $('#story').append(title,p)
  }
  let original=article.querySelector('.visual canvas, .visual img')
  let copy
  if(id==='FreeFlow'){
    copy=$('#street').cloneNode(true)
    copy.querySelectorAll('[id]').forEach(el=>el.id='snapshot-'+el.id)
    for(const el of copy.querySelectorAll('use'))el.setAttribute('href','#snapshot-car')
    for(const el of copy.querySelectorAll('[fill^="url"]'))el.setAttribute('fill',el.getAttribute('fill').replace('#','#snapshot-'))
  }else if(id==='KAALI'){
    copy=document.createElement('canvas')
    copy.width=660;copy.height=320
    const ctx=copy.getContext('2d')
    ctx.drawImage($('#original'),0,0);ctx.drawImage($('#variant'),340,0)
    copy.setAttribute('role','img')
    copy.setAttribute('aria-label','Moon comparison. '+$('#distance').textContent)
  }else{
    copy=original.cloneNode()
    copy.hidden=false
    if(original.tagName==='CANVAS')copy.getContext('2d').drawImage(original,0,0)
  }
  copy.removeAttribute('id')
  $('#preview').replaceChildren(copy)
  dialog.showModal()
  dialog.scrollTop=0
}
for(const button of document.querySelectorAll('[data-project]')){
  button.setAttribute('aria-haspopup','dialog')
  button.onclick=()=>showStudy(button)
}

// HashShield demonstration. Take one local snapshot so both images use the same angle.
function fingerprint(canvas){
  const grid=document.createElement('canvas')
  grid.width=9;grid.height=8
  const ctx=grid.getContext('2d')
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(canvas,0,0,9,8)
  const pixels=ctx.getImageData(0,0,9,8).data
  const light=i=>.299*pixels[i*4]+.587*pixels[i*4+1]+.114*pixels[i*4+2]
  return Array.from({length:64},(_,i)=>{
    const j=i+Math.floor(i/8)
    return light(j+1)>light(j)
  })
}
function updateHash(mode){
  const canvas=$('#variant'),ctx=canvas.getContext('2d')
  ctx.save()
  ctx.fillStyle='#040509';ctx.fillRect(0,0,320,320)
  if(mode==='Darker')ctx.filter='brightness(46%)'
  if(mode==='Mirrored'){ctx.translate(320,0);ctx.scale(-1,1)}
  if(mode==='Cropped')ctx.drawImage($('#original'),35,40,215,215,0,0,320,320)
  else ctx.drawImage($('#original'),0,0)
  ctx.restore()
  const original=fingerprint($('#original')),variant=fingerprint(canvas)
  const changes=original.filter((bit,i)=>bit!==variant[i]).length
  $('#distance').textContent=changes+' / 64 bits changed'
  $('#variant-label').textContent=mode
  for(const b of document.querySelectorAll('[data-variation]'))b.setAttribute('aria-pressed',b.dataset.variation===mode)
}
function initHash(){
  const ctx=$('#original').getContext('2d')
  ctx.fillStyle='#040509';ctx.fillRect(0,0,320,320)
  ctx.drawImage($('#moon'),10,10,300,300)
  updateHash('Mirrored')
}
if($('#moon').dataset.ready)initHash()
else $('#moon').addEventListener('rendered',initHash,{once:true})
document.querySelectorAll('[data-variation]').forEach(b=>b.onclick=()=>updateHash(b.dataset.variation))

// The preview stores adjustment states, never a stack of full-resolution image copies.
const fresh={brightness:100,saturate:100,flip:false}
let historyStack=[fresh],future=[],localURL
const preview=$('.viewport img')
const adjustments=document.querySelectorAll('.edits input')
function paint(state){
  preview.style.filter='brightness('+state.brightness+'%) saturate('+state.saturate+'%)'
  preview.style.transform=state.flip?'scaleX(-1)':'none'
  for(const input of adjustments){
    input.value=state[input.name]
    input.nextElementSibling.textContent=input.value+'%'
  }
  $('#undo').disabled=historyStack.length<2
  $('#redo').disabled=future.length===0
}
function commit(change){
  const next={...historyStack.at(-1),...change}
  if(Object.keys(next).some(key=>next[key]!==historyStack.at(-1)[key])){
    historyStack.push(next)
    future=[]
  }
  paint(next)
}
for(const input of adjustments){
  input.oninput=()=>paint({...historyStack.at(-1),[input.name]:Number(input.value)})
  input.onchange=()=>commit({[input.name]:Number(input.value)})
}
$('#flip').onclick=()=>commit({flip:!historyStack.at(-1).flip})
$('#gray').onclick=()=>commit({saturate:0})
$('#reset-image').onclick=()=>commit(fresh)
$('#undo').onclick=()=>{future.push(historyStack.pop());paint(historyStack.at(-1))}
$('#redo').onclick=()=>{historyStack.push(future.pop());paint(historyStack.at(-1))}
$('#upload').onclick=()=>$('#photo').click()
$('#photo').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  e.target.value=''
  const url=URL.createObjectURL(file),img=new Image()
  img.src=url
  try{
    await img.decode()
    if(localURL)URL.revokeObjectURL(localURL)
    localURL=url
    preview.src=url
    historyStack=[fresh];future=[]
    paint(fresh)
    $('#edit-alert').textContent=''
  }catch{
    URL.revokeObjectURL(url)
    $('#edit-alert').textContent='Couldn’t open that file. Choose a JPEG, PNG or WebP image.'
  }
}

// FreeFlow's box-overlap rule, rendered on a synthetic overhead road frame.
const cars=[[148,239],[360,182],[572,262]]
function match(){
  const x=Number($('#position').value)
  $('#detection').setAttribute('x',x-60)
  let best=0,index=-1
  const boxes=cars.map(([cx,cy],i)=>{
    const w=92*1.2,h=180*1.8,left=cx-w/2,top=cy-180*.25-h/2
    const area=Math.max(0,Math.min(left+w,x+60)-Math.max(left,x-60))*Math.max(0,Math.min(top+h,182)-Math.max(top,100))
    if(area>best){best=area;index=i}
    return {left,top,w,h}
  })
  $('#boxes').innerHTML=boxes.map(({left,top,w,h},i)=>{
    const color=i===index?'#7effce':'#e6ebf5'
    return `<rect x="${left}" y="${top}" width="${w}" height="${h}" stroke="${color}" stroke-width="3" stroke-dasharray="${i===index?'none':'9 6'}"/><rect x="${left+1}" y="8" width="108" height="38" rx="4" fill="#151a1e" stroke="none"/><text x="${left+15}" y="36" fill="${color}" stroke="none" font-size="26" font-family="Plex, monospace">Car ${i+1}</text>`
  }).join('')
  $('#owner').textContent=index<0?'No match':'Match · Car '+(index+1)
}
$('#position').oninput=match
match()

// Single-reference, case-insensitive sentence BLEU. No smoothing.
const words=s=>s.toLowerCase().match(/[a-z0-9]+/g)||[]
const reference=words($('.caption p b').textContent)
function grams(tokens,n){
  const counts=new Map()
  for(let i=n;i<=tokens.length;i++){
    const phrase=tokens.slice(i-n,i).join(' ')
    counts.set(phrase,(counts.get(phrase)||0)+1)
  }
  return counts
}
function score(){
  const candidate=words($('#candidate').value)
  const brevity=candidate.length?Math.min(1,Math.exp(1-reference.length/candidate.length)):0
  let product=1
  for(let n=1;n<=4;n++){
    const known=grams(reference,n)
    let hits=0
    for(const [phrase,count] of grams(candidate,n))hits+=Math.min(count,known.get(phrase)||0)
    product*=hits/Math.max(1,candidate.length-n+1)
    if(n===1||n===4){
      const value=brevity*Math.pow(product,1/n)
      const bar=$('#scores').children[n===1?0:1]
      bar.querySelector('output').textContent=value.toFixed(2)
      bar.querySelector('meter').value=value
    }
  }
  $('#reference').textContent=$('#candidate').value===$('.caption p b').textContent?'Try synonym':'Use reference'
}
$('#reference').onclick=()=>{
  const field=$('#candidate')
  field.value=field.value===$('.caption p b').textContent?field.defaultValue:$('.caption p b').textContent
  score()
}
$('#candidate').oninput=score
score()
