'use strict'
const $ = s => document.querySelector(s)
const play = $('#play'), seek = $('#seek'), loop = $('#loop'), canvas = $('canvas')
const ctx = canvas.getContext('2d')
const hints = [
  'En la primera entrada, ¿cómo encaja la voz de Pedro con las guitarras?',
  'Al entrar todo el grupo, ¿se entiende la letra y se sigue oyendo el bajo?',
  'Fíjate en la nota sostenida justo cuando vuelve la voz. ¿Qué equilibrio prefieres?',
  'Compara las tres mezclas completas desde el mismo punto. La primera carga descarga unos 24 MB.'
]
const names = ['estrofa','estribillo','ultima','completa']
let clip = 0, take = 2
function openLink(initial=false){
  const [section,version] = location.hash.slice(1).split('-')
  const target = Math.max(0,names.indexOf(section))
  const selected = ['a','b','c'].indexOf(version)
  switchTake(selected<0 ? (section ? 0 : 2) : selected)
  if(initial || target!==clip) choose(target)
}
const full = 3, audio = [], pending = new Map()
let preview, context, sources = [], start = 0, paused = 0, frame, request = 0
function duration(){
  return clip===full ? (audio[full]?.[0].part.duration ?? 8930304/44100) : 10
}
function format(seconds){
  return Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')
}
function prepare(part){
  const samples = part.getChannelData(0), right = part.getChannelData(1)
  const peaks = Array.from({length:210},(_,i)=>{
    let sum = 0
    const a = Math.floor(i*samples.length/210), b = Math.floor((i+1)*samples.length/210)
    for(let j=a;j<b;j++) sum += samples[j]**2+right[j]**2
    return Math.sqrt(sum/(b-a))
  })
  return {part,peaks}
}
async function load(complete){
  const decoder = new OfflineAudioContext(2,1,44100)
  async function decode(id){
    const response = await fetch('Telaranas-'+id+'.mp3')
    if(!response.ok) throw Error(response.status)
    return decoder.decodeAudioData(await response.arrayBuffer())
  }
  if(complete){
    const tracks = []
    for(const id of 'ABC') tracks.push(prepare(await decode(id)))
    const length = tracks[0].part.length
    if(Math.abs(length-8930304)>3000 || tracks.some(t=>t.part.length!==length))
      throw Error('Longitudes distintas')
    audio[full] = tracks
  }else{
    const buffer = await decode('ABC')
    if(buffer.duration<96.99) throw Error('Audio incompleto')
    // Tres bloques de 31 s con 2 s de separación, medio segundo entre tomas.
    for(let i=0;i<3;i++){
      audio[i] = [0,10.5,21].map(offset=>{
        const at = (33*i+offset)*44100
        const part = decoder.createBuffer(2,441000,44100)
        for(let c=0;c<2;c++) part.copyToChannel(buffer.getChannelData(c).subarray(at,at+441000),c)
        return prepare(part)
      })
    }
  }
  seek.max = duration()
  draw()
}
function ready(){
  const key = clip===full
  if(!pending.has(key)) pending.set(key,load(key).catch(e=>{pending.delete(key);throw e}))
  return pending.get(key)
}
function position(){
  if(!sources.length) return paused
  const p = Math.max(0,context.currentTime-start)
  return loop.checked ? p%duration() : Math.min(p,duration())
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
  const peaks = audio[clip]?.[take].peaks || (clip===full && preview?.[take]) || Array(210).fill(0)
  const max = Math.max(.001,...peaks)
  const step = w/peaks.length
  peaks.forEach((value,i)=>{
    const height = Math.max(2,value/max*(h-4))
    ctx.fillStyle = i*step < p*w/duration() ? '#ff794a' : '#c9c6bc'
    ctx.fillRect(i*step,(h-height)/2,Math.max(1,step*.68),height)
  })
  ctx.fillStyle = '#fff'
  ctx.fillRect(Math.min(w-2,p*w/duration()),0,2,h)
  seek.value = p
  $('time').textContent = format(p)+' / '+format(Math.round(duration()))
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
  if(sources.length) begin(at>=duration()?0:at)
  else stop(at)
}
function mark(group,n){
  document.querySelectorAll(group+' button').forEach((el,i)=>el.setAttribute('aria-pressed',i===n))
}
function updateLink(){
  const suffix = take ? '-'+['a','b','c'][take] : ''
  history.replaceState(null,'','#'+names[clip]+suffix)
}
function choose(n){
  const resume = sources.length>0 || play.disabled
  ++request
  play.disabled = false
  $('#message').textContent = ''
  if((clip===full)!==(n===full)) loop.checked = n!==full
  clip = n
  seek.max = duration()
  mark('#clips',n)
  $('#hint').textContent = hints[n]
  stop(0)
  if(resume) run()
  else if(clip!==full) ready().catch(()=>{})
}
document.querySelectorAll('#clips button').forEach((el,i)=>el.onclick=()=>{
  choose(i)
  updateLink()
})
function switchTake(i){
  take = i
  mark('#takes',i)
  sources.forEach(({gain},j)=>gain.gain.setTargetAtTime(Number(j===i),context.currentTime,.004))
  draw()
}
document.querySelectorAll('#takes button').forEach((el,i)=>el.onclick=()=>{
  switchTake(i)
  updateLink()
})
seek.oninput = ()=>move(+seek.value)
loop.onchange = ()=>{
  if(sources.length) begin(Math.max(0,context.currentTime-start)%duration())
}
async function run(){
  const id = ++request
  if(sources.length) return stop(position())
  play.disabled = true
  play.textContent = 'Cargando…'
  $('#message').textContent = ''
  try{
    context ||= new AudioContext()
    await Promise.all([context.resume(),ready()])
    if(id===request) begin(paused>=duration()?0:paused)
  }catch{
    if(id!==request) return
    $('#message').textContent = 'No se pudo iniciar el audio. Vuelve a intentarlo o usa los enlaces MP3 de abajo.'
    stop(0)
  }finally{if(id===request) play.disabled=false}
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
window.addEventListener('pagehide',()=>{
  ++request
  play.disabled = false
  stop(position())
})
play.onclick = run
window.addEventListener('hashchange',()=>openLink())
fetch('ondas.json').then(r=>r.json()).then(data=>{preview=data; draw()}).catch(()=>{})
openLink(true)
