'use strict'
const $ = s => document.querySelector(s)
const play = $('#play'), seek = $('#seek'), loop = $('#loop'), canvas = $('canvas')
const ctx = canvas.getContext('2d')
const hints = [
  'En la primera entrada, ¿cómo encaja la voz de Pedro con las guitarras?',
  'Al entrar todo el grupo, ¿se entiende la letra y se sigue oyendo el bajo?',
  'Fíjate en la nota sostenida justo cuando vuelve la voz. ¿Qué equilibrio prefieres?'
]
// Inicios exactos dentro del MP3 comparativo, con 0,5 s entre versiones y 2 s entre pares.
const offsets = [[0,10.5],[22.5,33],[45,55.5]]
const names = ['estrofa','estribillo','ultima']
let clip = Math.max(0,names.indexOf(location.hash.slice(1))), take = 0
let context, audio, pending, sources = [], start = 0, paused = 0, frame

async function load() {
  const response = await fetch('Telaranas-AB.mp3')
  if (!response.ok) throw Error(response.status)
  const decoder = new OfflineAudioContext(2,1,44100)
  const buffer = await decoder.decodeAudioData(await response.arrayBuffer())
  if(buffer.duration < 65.49) throw Error('Audio incompleto')
  // Recortar antes de reproducir para que nunca se cuele el siguiente fragmento.
  audio = offsets.map(pair => pair.map(at => {
    const part = decoder.createBuffer(2,441000,44100)
    for (let c=0;c<2;c++) part.copyToChannel(buffer.getChannelData(c).subarray(at*44100,(at+10)*44100),c)
    const samples = part.getChannelData(0)
    const peaks = Array.from({length:210},(_,i)=>{
      let sum = 0
      for(let j=i*2100;j<(i+1)*2100;j++) sum += samples[j]**2
      return Math.sqrt(sum/2100)
    })
    return {part,peaks}
  }))
  draw()
}
function ready(){
  if(!pending) pending = load().catch(e=>{pending=null;throw e})
  return pending
}
function position(){
  if(!sources.length) return paused
  const p = Math.max(0,context.currentTime-start)
  return loop.checked ? p%10 : Math.min(p,10)
}
function draw(){
  const p = position()
  const w = canvas.clientWidth, h = canvas.clientHeight
  const scale = window.devicePixelRatio || 1
  if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
    canvas.width = Math.round(w*scale)
    canvas.height = Math.round(h*scale)
    ctx.setTransform(scale,0,0,scale,0,0)
  }
  ctx.clearRect(0,0,w,h)
  const peaks = audio?.[clip][take].peaks || [0]
  const max = Math.max(.001,...peaks)
  const step = w/peaks.length
  peaks.forEach((value,i)=>{
    const height = Math.max(2,value/max*(h-4))
    ctx.fillStyle = i*step < p*w/10 ? '#ff794a' : '#c9c6bc'
    ctx.fillRect(i*step,(h-height)/2,Math.max(1,step*.68),height)
  })
  ctx.fillStyle = '#fff'
  ctx.fillRect(Math.min(w-2,p*w/10),0,2,h)
  seek.value = p
  $('time').textContent = '0:'+String(Math.floor(p)).padStart(2,'0')+' / 0:10'
}
function tick(){
  draw()
  frame = requestAnimationFrame(tick)
}
function stop(at){
  paused = at
  cancelAnimationFrame(frame)
  for(const {node,gain} of sources){
    node.onended = null
    node.stop()
    node.disconnect()
    gain.disconnect()
  }
  sources = []
  play.classList.remove('on')
  play.textContent = 'Reproducir'
  draw()
}
function begin(at){
  stop(at)
  const when = context.currentTime+.015
  start = when-at
  sources = audio[clip].map(({part},i)=>{
    const node = context.createBufferSource(), gain = context.createGain()
    node.buffer = part
    node.loop = loop.checked
    gain.gain.value = Number(i===take)
    node.connect(gain).connect(context.destination)
    node.start(when,at)
    return {node,gain}
  })
  const first = sources[0]
  first.node.onended = ()=>{if(sources[0]===first) stop(0)}
  play.classList.add('on')
  play.textContent = 'Pausa'
  tick()
}
function move(at){
  if(sources.length) begin(at>=10?0:at)
  else stop(at)
}
function mark(group,n){
  document.querySelectorAll(group+' button').forEach((el,i)=>el.setAttribute('aria-pressed',i===n))
}
function choose(n){
  clip = n
  mark('#clips',n)
  $('#hint').textContent = hints[n]
  move(0)
}
document.querySelectorAll('#clips button').forEach((el,i)=>el.onclick=()=>{
  history.replaceState(null,'','#'+names[i])
  choose(i)
})
document.querySelectorAll('#takes button').forEach((el,i)=>el.onclick=()=>{
  take = i
  mark('#takes',i)
  sources.forEach(({gain},j)=>gain.gain.setTargetAtTime(Number(j===i),context.currentTime,.004))
  draw()
})
seek.oninput = ()=>move(+seek.value)
loop.onchange = ()=>{
  if(sources.length) begin(Math.max(0,context.currentTime-start)%10)
}
play.onclick = async()=>{
  if(sources.length) return stop(position())
  play.disabled = true
  play.textContent = 'Cargando…'
  $('#message').textContent = ''
  try{
    context ||= new AudioContext()
    await Promise.all([context.resume(),ready()])
    begin(paused>=10?0:paused)
  }catch{
    $('#message').textContent = 'No se pudo iniciar el audio. Vuelve a intentarlo o abre el MP3 de abajo.'
    stop(0)
  }finally{play.disabled=false}
}
$('#copy').onclick = async()=>{
  try{
    await navigator.clipboard.writeText(location.href)
    $('#copy').textContent = 'Copiado'
    setTimeout(()=>$('#copy').textContent='Copiar enlace',1800)
  }catch{
    prompt('Copia este enlace para compartirlo',location.href)
  }
}
window.addEventListener('resize',draw)
window.addEventListener('pagehide',()=>stop(position()))
choose(clip)
ready().catch(()=>{}) // Reintentar desde el gesto de reproducción.
