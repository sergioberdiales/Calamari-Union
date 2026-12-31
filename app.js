import {visit,listen,mixer} from './visitas.js?v=3'
import {showStats} from './panel.js'
import {member,login,logout,watch} from './zona.js'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const paths={
 note:"M4 20L5 15L17 3Q19 1 21 3T21 7L9 19ZM15 5L19 9M4 21H20",
 play:'M6 3L21 12L6 21Z',pause:'M5 4H10V20H5ZM14 4H19V20H14Z',
 prev:'M4 5H6V19H4ZM20 5L8 12L20 19Z',next:'M20 5H18V19H20ZM4 5L16 12L4 19Z',
 sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
 mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
 repeat:'M16 2L20 6L16 10M20 6H7Q3 6 3 10V12M8 22L4 18L8 14M4 18H17Q21 18 21 14V12',
 reset:'M3 4V10H9M3 10A9 9 0 1 1 5 18',
 mix:'M5 3V9M5 13V21M2 9H8V13H2ZM12 3V14M12 18V21M9 14H15V18H9ZM19 3V6M19 10V21M16 6H22V10H16Z',
 text:'M4 5H20M4 10H16M4 15H20M4 20H13',
 book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
 chart:'M2 12H6L10 3L14 21L18 12H22',
 disc:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M14 12A2 2 0 1 1 10 12A2 2 0 1 1 14 12M6 12Q6 7 11 6',
 users:'M13 8A4 4 0 1 1 5 8A4 4 0 1 1 13 8M2 21V19Q2 15 9 15T16 19V21M16 4Q22 8 16 12M18 15Q22 16 22 20',
 vocals:'M9 5A3 3 0 0 1 15 5V11A3 3 0 0 1 9 11ZM5 10A7 7 0 0 0 19 10M12 17V22M8 22H16',
 guitar:'M12 10L19 3L21 5L14 12Q16 16 12 17Q10 24 4 20Q0 15 7 12Q8 8 12 10ZM10 15L11 14M18 4L20 2L22 4L20 6',
 bass:'M3 12H21M6 7V17M10 3V21M14 8V16M18 6V18',
 drums:'M2 9Q12 4 22 9V18Q12 23 2 18ZM2 9Q12 15 22 9M6 11V19M18 11V19M7 8L3 2M14 8L21 2',
 other:'M2 12Q6 2 12 12T22 12M2 17Q6 7 12 17T22 17M2 7Q6 -3 12 7T22 7'
}
function icon(name,size=20){
 const fill=['play','prev','pause','next'].includes(name)
 return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(fill?1:1.75)+'"><path d="'+paths[name]+'"/></svg>'
}
for(const el of all('[data-i]')){
 el.insertAdjacentHTML('afterbegin',icon(el.dataset.i,el.id==='play'?26:20))
 if(el.title)el.setAttribute('aria-label',el.title)
}
const params=new URLSearchParams(location.search)
const preview=params.get('vista')==='publica'
const album=await fetch('album.json').then(r=>r.json())
const pilot='habitacion-210'
const selected=album.find(x=>x.id===params.get('tema'))?.id||pilot
const first=selected===pilot
const rotation=selected==='trayectoria-de-rotacion'
const folder=first?'':'audio/'+selected+'/'
const song=await fetch(folder+'tema.json?v=19').then(r=>r.json())
function link(id,view){
 if(id===selected)return '#'+view
 const target=new URL(location.pathname,location.origin)
 if(id!==pilot)target.searchParams.set('tema',id)
 if(preview)target.searchParams.set('vista','publica')
 return target.pathname+target.search+'#'+view
}
const {duration,sections,waves}=song
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const seek=$('#seek'), play=$('#play'), status=$('#status')
seek.max=duration
$('#total').textContent=fmt(Math.round(duration))
$('#songtitle').textContent=song.title
$('#album').textContent=song.album
$('#track').textContent='Pista '+song.track
$('#currentTitle').textContent=song.title
if(first||selected==='planes'){
 const guest=document.createElement('p')
 guest.className='hint guest'
 guest.textContent='Voz invitada · Cristina (Luftballons)'+(first?' dobla a Pedro en los estribillos.':'')
 $('#songtitle').after(guest)
}
$('.playing span').firstChild.textContent=song.title
$('.progress span:last-child').textContent=$('#total').textContent
for(const item of album){
 const name=String(item.track).padStart(2,'0')+'　'+item.title
 $('#choose').add(new Option(name,item.id,false,item.id===selected))
 for(const [target,view,detail] of [['#catalog','laboratorio',fmt(Math.round(item.duration))],['#songbook','letra',''],['#notebooks','notes','Notas']]){
  const a=document.createElement('a'),span=document.createElement('span')
  a.className='jump'
  a.href=link(item.id,view)
  span.textContent=detail?detail+'　↗':'↗'
  if(target!=='#notebooks'){
   const number=document.createElement('code')
   number.textContent=String(item.track).padStart(2,'0')
   a.append(number,item.title,span)
  }else a.append(name,span)
  $(target).append(a)
 }
}
$('#choose').onchange=e=>location.assign(link(e.target.value,'laboratorio'))
if(!first){
 for(const a of all('a[href="#historia"],[data-page=archivo] a[href="#analisis"]')){
  a.href=link(pilot,a.hash.slice(1))
 }
 $('.playing').href='#laboratorio'
 for(const el of all('[data-tab=story],#story,#entries + .entry'))el.remove()
 $('#analysis h3').textContent=song.cues?'Estructura aproximada':'Tramos de práctica'
 $('.analysis article:last-child').innerHTML='<h3>Mediciones del MP3</h3><dl><dt>Duración</dt><dd>'+fmt(Math.round(duration))+'</dd><dt>Audio estéreo</dt><dd>44,1 kHz</dd><dt>Nivel RMS</dt><dd>'+song.rms+' dBFS</dd><dt>Correlación estéreo</dt><dd>'+song.correlation+'</dd><dt>Residuo relativo</dt><dd>'+song.residual+' dB</dd></dl><p>El residuo mide cuánto queda al restar a la mezcla la suma de las seis pistas antes de comprimirlas. Un valor bajo no garantiza que cada instrumento esté bien aislado.</p>'
 const info=document.createElement('p')
 info.textContent=song.cues?'Pulsa una sección para escucharla. Activa el bucle para repetirla.':'Los tramos de 20 segundos sirven para ensayar y repetir fragmentos. El último se ajusta al final de la canción.'
 $('.analysis article:last-child').append(info)
}
const labels={vocals:['Voces','#b63c22'],guitar:['Guitarras','#12695f'],bass:['Bajo','#665193'],drums:['Batería','#a05a1a'],other:['Otros','#615b51']}
const tracks=Object.keys(labels)
// Seis fuentes sincronizadas y cinco canales. Otros comparte ganancia con piano.
const files=[...tracks,'piano']
const pressed=el=>el.getAttribute('aria-pressed')==='true'
const set=(el,v)=>el.setAttribute('aria-pressed',String(v))
const row=k=>$('#'+k)
for(const k of tracks){
 const [name,color]=labels[k]
 $('#rows').insertAdjacentHTML('beforeend','<div class="row" id="'+k+'" style="--color:'+color+'"><strong>'+icon(k,24)+name+'</strong><canvas aria-hidden="true"></canvas><button class="solo" aria-pressed="false" aria-label="Solo '+name+'">S</button><button class="mute" aria-pressed="false" aria-label="Silenciar '+name+'">M</button><input type="range" aria-label="Volumen de '+name+'" value="100"></div>')
}
let ctx,master,base=0,start=0,rate=1,playing=false,mode='original',version=0,loop=null
const buffers={},sources=new Map()
function time(){
 let t=base+(playing?Math.max(0,ctx.currentTime-start)*rate:0)
 if(loop&&t>=loop[1])t=loop[0]+(t-loop[0])%(loop[1]-loop[0])
 return Math.min(t,duration)
}
function section(t){return sections.reduce((a,[s],i)=>s<=t?i:a,0)}
let measured=0
function measure(){
 if(!playing)return
 const now=ctx.currentTime
 if(now>measured){
  listen(now-measured,selected)
  measured=now
 }
}
function stop(){
 measure()
 for(const {node} of sources.values())node.stop()
 sources.clear()
 playing=false
}
async function load(k){
 if(!buffers[k])buffers[k]=fetch(folder+k+(first?'.flac':'.mp3')).then(r=>{
  if(!r.ok)throw Error(k)
  return r.arrayBuffer()
 }).then(b=>ctx.decodeAudioData(b)).catch(e=>{delete buffers[k];throw e})
 return buffers[k]
}
function levels(initial=false){
 const solos=all('.solo').some(pressed)
 for(const k of tracks){
  const active=!pressed($('#'+k+' .mute'))&&(!solos||pressed($('#'+k+' .solo')))
  row(k).classList.toggle('off',!active)
  const gain=sources.get(k)?.gain
  if(!gain)continue
  const level=active?$('#'+k+' input').value/100:0
  if(initial)gain.gain.value=level
  else gain.gain.setTargetAtTime(level,ctx.currentTime,.008)
 }
 if(master)master.gain.value=$('#volume').value/100
}
function button(){
 play.innerHTML=icon(playing||loading?'pause':'play',26)
 play.title=playing||loading?'Pausar':'Reproducir'
 play.setAttribute('aria-label',play.title)
 for(const b of [$('#toggle'),$('#mixPlay')]){
  b.innerHTML=icon(playing||loading?'pause':'play',19)
  b.title=play.title
  b.setAttribute('aria-label',play.title)
 }
 $('.listen').innerHTML=icon(playing||loading?'pause':'play',17)+(loading?'Cargando…':playing?'Pausar':time()>0&&time()<duration?'Continuar':'Escuchar ahora')
 $('#source').textContent=loading?'Cargando audio…':status.textContent.startsWith('Error')?'Error de audio · Reintentar':mode==='original'?'Calamari Union · Extraños':'Extraños · Por pistas'
}
let loading=false
async function run(){
 const id=++version
 loading=true
 button()
 try{
  if(!ctx){ctx=new AudioContext({sampleRate:44100});master=ctx.createGain();master.connect(ctx.destination)}
  await ctx.resume()
  if(version!==id)return
  const keys=mode==='original'?['original']:files
  status.textContent=keys.every(k=>buffers[k])?'':'Cargando audio…'
  const decoded=await Promise.all(keys.map(load))
  if(version!==id)return
  base=time()
  stop()
  if(base>=duration)base=0
  start=ctx.currentTime+.035
  keys.forEach((k,i)=>{
   const node=ctx.createBufferSource()
   const gain=k==='piano'?sources.get('other').gain:ctx.createGain()
   node.buffer=decoded[i]
   node.playbackRate.value=rate
   if(loop){node.loop=true;node.loopStart=loop[0];node.loopEnd=loop[1]}
   node.connect(gain)
   if(k!=='piano')gain.connect(master)
   sources.set(k,{node,gain})
   node.start(start,base)
  })
  measured=start
  playing=true
  levels(true)
  status.textContent=rate===1?'':'La velocidad también cambia la afinación.'
 }catch(err){
  if(version===id){stop();status.textContent='Error al cargar el audio. Vuelve a pulsar reproducir.'}
 }finally{if(version===id){loading=false;button();draw()}}
}
function pause(){
 version++
 base=time()
 stop()
 loading=false
 status.textContent=''
 button()
 draw()
}
function jump(t,autoplay=false){
 const resume=autoplay||playing||loading
 pause()
 base=Math.max(0,Math.min(t,duration))
 if(loop&&(base<loop[0]||base>=loop[1])){loop=null;set($('#loop'),false)}
 draw()
 if(resume)run()
}
function change(m){
 mode=m
 for(const k of ['original','stems'])set(row(k),m===k)
 button()
 if(playing||loading)run()
}
play.onclick=()=>playing||loading?pause():run()
seek.oninput=()=>jump(+seek.value)
$('#prev').onclick=()=>jump(sections[Math.max(0,section(time())-1)][0])
$('#next').onclick=()=>jump(sections[(section(time())+1)%sections.length][0])
$('#loop').onclick=()=>{
 const i=section(time())
 loop=loop?null:[sections[i][0],sections[i+1]?.[0]??duration]
 set($('#loop'),!!loop)
 draw()
 if(playing||loading)run()
}
$('#speed').onchange=e=>{
 const resume=playing||loading
 pause();rate=+e.target.value
 status.textContent=rate===1?'':'La velocidad también cambia la afinación.'
 if(resume)run()
}
let saved=70
function slider(el){el.style.setProperty('--fill',el.value+'%')}
function volume(){
 const el=$('#volume')
 slider(el);levels()
 $('#sound').innerHTML=icon(+el.value?'sound':'mute')
 $('#quiet').innerHTML=$('#sound').innerHTML
 $('#quiet').title=+el.value?'Silenciar todo':'Restaurar sonido'
 $('#quiet').setAttribute('aria-label',$('#quiet').title)
 $('#gain').value=el.value
 slider($('#gain'))
 $('#sound').setAttribute('aria-label',+el.value?'Silenciar todo':'Restaurar sonido')
}
$('#volume').oninput=volume
$('#sound').onclick=()=>{
 const el=$('#volume')
 if(+el.value){saved=el.value;el.value=0}else el.value=saved
 volume()
}
$('#original').onclick=()=>change('original')
$('#stems').onclick=()=>change('stems')
for(const k of tracks){
 const el=row(k)
 function adjust(){if(mode!=='stems')change('stems');levels()}
 for(const b of el.querySelectorAll('button'))b.onclick=()=>{
  set(b,!pressed(b))
  if(pressed(b))mixer(selected)
  if(pressed(b))set(el.querySelector(b.className==='mute'?'.solo':'.mute'),false)
  adjust()
 }
 el.querySelector('input').oninput=e=>{slider(e.target);adjust()}
 el.querySelector('canvas').onclick=e=>jump(e.offsetX/e.target.clientWidth*duration)
}
$('#reset').onclick=()=>{
 for(const el of all('.row button'))set(el,false)
 for(const el of all('.row input')){el.value=100;slider(el)}
 levels()
}
for(const el of all('.row input'))slider(el)
volume()
// Una guía viva compartida por la pestaña y el desplegable, sin duplicar ids ni eventos.
function tab(id){
 const words=$('#words'), rehearsal=$('#rehearsal')
 if(words){
  if(id==='mix')rehearsal.append(words)
  else $('#mix').after(words)
 }else rehearsal.hidden=true
 for(const el of all('.tabs button'))set(el,el.dataset.tab===id)
 for(const el of all('.panel'))el.hidden=el.id!==id&&!(id==='mix'&&el===words)
 draw()
}
for(const el of all('.tabs button'))el.onclick=()=>openTab(el.dataset.tab)
$('#chapter').onclick=()=>openTab('analysis')
function cue(parent,t,text){
 const b=document.createElement('button'),stamp=document.createElement('span')
 stamp.textContent=fmt(t);b.dataset.time=t;b.append(stamp,text);$(parent).append(b)
}
sections.forEach(([t,text])=>cue('#markers',t,text))
if(first||song.cues){
 const cues=song.cues??[2,3,4,6,7,8].map(i=>sections[i][0])
 song.lyrics.forEach((s,i)=>cue('#lyrics',cues[i],s))
 if(song.writtenLine){
  const detail=document.createElement('details')
  const summary=document.createElement('summary')
  summary.textContent='Ver el verso de la primera estrofa en la hoja de 2002'
  const text=document.createElement('p')
  text.className='hint'
  text.textContent=song.writtenLine
  detail.append(summary,text)
  $('#lyrics').after(detail)
  $('#words .hint').textContent='Pulsa una estrofa para escucharla. Seguimos la versión cantada. Al pie de la letra puedes consultar el verso que cambió en la grabación.'
 }
 if(rotation)$('#words .hint').textContent='Pulsa una estrofa para escucharla. Seguimos la letra de 2002 y repetimos el estribillo al final, como en el disco.'
}else if(song.lyrics.length){
 $('#words h2').textContent=song.title
 $('#words .hint').textContent='Letra del documento «Canciones para Extraños» (2002).'+
  (selected==='en-el-porche'?' En el documento figura como «Preguntas».':'')
 const verse=(parent,text)=>{
  const p=document.createElement('p')
  p.textContent=text
  parent.append(p)
 }
 for(const stanza of song.lyrics)verse($('#lyrics'),stanza)
}else{
 $('[data-tab=words]').remove()
 $('#words').remove()
}
if(song.variant){
  const detail=document.createElement('details'),summary=document.createElement('summary')
  summary.textContent='Ver la estrofa de la segunda versión que se canta al final'
  detail.append(summary)
  const extra=document.createElement('p')
  extra.textContent=song.variant
  detail.append(extra)
  $('#words').append(detail)
}
let followChords=()=>{}
if(song.discChords){
 $('#words h2').textContent=$('[data-tab=words] span').textContent='Letra y acordes'
 if(selected==='en-el-porche')$('#words .hint').textContent+=' En la hoja de 2002 figura como «Preguntas».'
 const controls=document.createElement('div')
 controls.className='chordControls'
 controls.innerHTML=`
  <label><input type="checkbox" checked id="showChords" aria-controls="lyrics"> Mostrar acordes</label>
  <label>Notación <select id="notation">
   <option value="latin">Do, Re, Mi</option>
   <option value="letters">C, D, E</option>
  </select></label>`
 $('#lyrics').before(controls)
 const toggle=$('#showChords'), notation=$('#notation')
 toggle.onchange=notation.onchange=renderChords
 const blocks=all('#lyrics > *')
 const names={A:'La',B:'Si',C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol'}
 const spell=symbol=>symbol.split('/').map(part=>
  (notation.value==='latin'?names[part[0]]:part[0])+part.slice(1).replace('#','♯').replace('b','♭')
 ).join('/')
 const note=document.createElement('p')
 note.className='hint chordHint'
 note.textContent='Acordes estimados con IA. El 5 indica una quinta sin tercera y el signo ? marca una nota dudosa.'
 const reading=document.createElement('details')
 reading.innerHTML='<summary>Cómo se sacaron los acordes</summary><p class="hint">Partimos de una estimación con IA y completamos la transcripción con una revisión humana.</p>'
 if(rotation||song.chordNote){
  note.textContent=song.chordNote??'Dos compases por acorde · 4/4 · unos 110 pulsos por minuto. En la introducción puedes practicar los adornos de la segunda cuerda.'
  if(song.arpeggio?.introStart!=null)note.textContent+=' Estimación con IA pendiente de revisión.'
  reading.querySelector('p').textContent='Estimación con IA a partir de la mezcla y las pistas separadas. Los acordes sirven para acompañar la voz con la guitarra. Pendiente de revisión por el grupo.'
 }
 $('#lyrics').after(reading)
 const jumps=document.createElement('div')
 jumps.className='chorusJumps'
 controls.after(note,jumps)
 const positions=document.createElement('details')
 if(song.shapes){
  positions.id='guitarShapes'
  positions.innerHTML='<summary>Cómo poner los acordes en la guitarra</summary><p class="hint">Posiciones sugeridas, de la sexta cuerda a la primera. El 0 indica una cuerda al aire y la ×, una que no se toca. En el La suspendido, baja del traste 3 al 2 de la segunda cuerda para llegar a La mayor.</p><dl></dl>'
  if(selected!=='planes')positions.querySelector('p').textContent='Posiciones sugeridas de la sexta cuerda a la primera. El 0 indica una cuerda al aire y la ×, una que no se toca.'
  jumps.after(positions)
 }
 song.discChords.forEach((part,i)=>{
  if(!(part.jump??part.bass))return
  const playPart=document.createElement('button')
  playPart.append(part.name.replace(/ · A$/,'')+' · '+fmt(+blocks[i].dataset.time))
  playPart.insertAdjacentHTML('afterbegin',icon('play',14))
  playPart.onclick=()=>{
   blocks[i].click()
   blocks[i].focus({preventScroll:true})
   blocks[i].scrollIntoView({block:'start'})
  }
  jumps.append(playPart)
 })
 function span(cls,text=''){
  const el=document.createElement('span')
  el.className=cls
  el.textContent=text
  return el
 }
 function renderChords(){
  const visible=toggle.checked
  notation.parentElement.hidden=note.hidden=reading.hidden=!visible
  jumps.hidden=!visible||!jumps.childElementCount
  $('#lyrics').classList.toggle('withChords',visible)
  if(song.shapes){
   positions.hidden=!visible
   const list=positions.querySelector('dl')
   list.replaceChildren()
   for(const [name,shape] of Object.entries(song.shapes)){
    const term=document.createElement('dt'),value=document.createElement('dd')
    term.textContent=spell(name)
    value.textContent=shape.replaceAll('x','×').split('').join(' ')
    const item=document.createElement('div')
    item.append(term,value)
    list.append(item)
   }
  }
  const chords=[],bass=[]
  for(const old of all('#lyrics .instrumental'))old.remove()
  if(visible)for(const {section,after,changes} of song.instrumentals??[]){
   const [time,name]=sections[section]
   const button=document.createElement('button')
   button.className='instrumental'
   button.dataset.time=time
   button.onclick=()=>jump(time,true)
   const line=span('changes')
   changes.forEach(([start,symbol],i)=>{
    const label=document.createElement('b')
    label.textContent=spell(symbol)
    line.append(label)
    chords.push({label,start,end:changes[i+1]?.[0]??sections[section+1]?.[0]??duration})
   })
   button.append(span('stamp',fmt(time)),span('partName',name),line)
   $('#lyrics').insertBefore(button,blocks[after]??null)
  }
  blocks.forEach((block,i)=>{
   const part=song.discChords[i]
   const verse=span('verse')
   block.classList.toggle('guitarVerse',visible&&!!song.chordNote)
   block.classList.toggle('chorus',visible&&!!part.bass)
   if(visible)verse.append(span('partName',part.name))
   let index=0
   if(!visible)verse.textContent=song.lyrics[i]
   else for(const line of part.lines){
    const row=span('lyricLine')
    for(const word of line.split(' ')){
     if(row.childNodes.length)row.append(' ')
     const unit=span('lyricWord')
     for(const fragment of word.split(/(?=\[)/)){
      const match=fragment.match(/^\[(.+?)\](.*)$/)
      if(!match){unit.append(fragment);continue}
      const [,symbol,text]=match
      const pair=span(text?'chordPair':'chordPair rest'),label=document.createElement('b')
      label.textContent=spell(symbol)
      if(song.chordNote&&(song.arpeggio?.introStart!=null||!text||word.lastIndexOf('[')>word.indexOf('[')||label.textContent.length>=5&&text.length<=2)){
       pair.style.minWidth=(label.textContent.length*.49+.45)+'em'
      }
      const start=part.times[index++]
      label.title=start.toFixed(2).replace('.',',')+' s'
      chords.push({label,start,end:part.times[index]??part.end})
      pair.append(label,text||'\u00a0')
      unit.append(pair)
     }
     row.append(unit)
    }
    verse.append(row)
   }
   if(visible&&part.bass){
    const panel=span('bassGuide')
    panel.append(span('partName','Bajo · notas principales'))
    const events=part.bass.flat()
    let n=0
    part.bass.forEach((line,j)=>{
     const row=span('bassLine')
     if(part.bass.length>1)row.append(span('passNumber',(j+1)+'ª vuelta'))
     for(const [start,symbol] of line){
      const label=span('bassNote',spell(symbol))
      label.title=start.toFixed(2).replace('.',',')+' s'
      bass.push({label,start,end:events[++n]?.[0]??part.end})
      row.append(label)
     }
     panel.append(row)
    })
    if(first)panel.append(span('bassTip','En la primera vuelta, mantén Sol5 en la guitarra mientras sube el bajo. En la segunda, ambos se quedan en Sol.'))
    verse.append(panel)
   }
   block.lastChild.replaceWith(verse)
  })
  let current=[]
  followChords=t=>{
   const next=[chords,bass].map(list=>list.find(e=>e.start<=t&&t<e.end)?.label)
   next.forEach((label,i)=>{
    if(label===current[i])return
    current[i]?.classList.remove('sounding')
    label?.classList.add('sounding')
   })
   current=next
  }
  followChords(time())
 }
 renderChords()
}
let followTab=()=>{}
if(song.arpeggio){
 const {intro,patterns,secondPass,end}=song.arpeggio
 const tabSection=$('#arpegio')
 tabSection.hidden=false
 const shortcut=document.createElement('a')
 shortcut.href='#arpegio'
 shortcut.append('Ver tablatura ↓')
 $('.chorusJumps').append(shortcut)
 const events=[],practiceButtons=[]
 function practice(control,start,stop){
  const label=control.textContent,range=[start,stop]
  practiceButtons.push({control,range,label})
  control.onclick=()=>{
   const finish=loop===range&&(playing||loading)
   pause()
   loop=finish?null:range
   set($('#loop'),!!loop)
   if(!finish){
    base=start
    run()
   }
   draw()
  }
 }
 const firstNote=patterns[0].starts[0][0]
 const {introEnd=firstNote-.04,start=firstNote-.04}=song.arpeggio
 const lesson=song.arpeggio
 if(rotation||lesson.title){
  $('#arpTitle').textContent=lesson.title??'El rasgueo de la introducción'
  $('#arpTitle + p').textContent=lesson.hint??'La segunda cuerda va del si al aire al do del primer traste. Practica primero ese movimiento y luego añade el rasgueo. Cada columna indica una posición, no todos los golpes de púa. La cuerda más fina está arriba y el 0 indica una cuerda al aire.'
  if(lesson.introStart!=null){
   $('#wholeIntro').textContent='Repetir pasaje'
   $('#arpTitle + p').textContent+=' La cuerda fina está arriba. El 0 indica una cuerda al aire.'
  }
  $('#wholeIntro + span').textContent=fmt(lesson.introStart??0)+' – '+fmt(introEnd)
  $('#figureTitle').textContent=lesson.secondTitle??'La melodía del instrumental'
  $('#figureTitle + p').textContent=lesson.secondHint??'En el minuto 2:54 entra una melodía aguda. Aquí tienes la primera vuelta adaptada para guitarra. Coloca el índice en el traste 10 y el anular en el 12. Sigue las columnas iluminadas para escuchar cuánto dura cada nota.'
  $('#wholeArp + span').textContent=fmt(start)+' – '+fmt(Math.round(end))
  $('#figures + p').textContent='Tablaturas estimadas con IA. Las posiciones son propuestas para practicar y están pendientes de revisión por el grupo.'
  const skip=document.createElement('button')
  skip.textContent=(lesson.jumpLabel??'Ir a la melodía')+' · '+fmt(start)
  skip.onclick=()=>$('#figureTitle').scrollIntoView()
  $('#wholeIntro').parentElement.append(skip)
 }
 practice($('#wholeIntro'),lesson.introStart??0,introEnd)
 practice($('#wholeArp'),start,secondPass===undefined?end:secondPass-.04)
 function phrase(group,index,opening){
  const card=document.createElement('article')
  const title=document.createElement('h3')
  title.textContent=group.title
  const head=document.createElement('div')
  head.className='tabHeading'
  head.append(title)
  const sheet=document.createElement('div')
  sheet.className='tabSheet'
  const tuning=['Mi','Si','Sol','Re','La','Mi']
  const names=document.createElement('div')
  names.setAttribute('aria-hidden','true')
  for(const name of tuning){
   const line=document.createElement('span')
   line.textContent=name
   names.append(line)
  }
  sheet.append(names)
  const columns=group.frets.map(frets=>{
   const column=document.createElement('div')
   column.className='tabColumn'
   column.setAttribute('role','img')
   column.setAttribute('aria-label',Object.entries(frets).map(([string,fret])=>
    'Cuerda '+string+(fret?', traste '+fret:' al aire')).join(' y '))
   tuning.forEach((name,i)=>{
    const line=document.createElement('span')
    if(frets[i+1]!==undefined){
     const n=document.createElement('b')
     n.textContent=frets[i+1]
     line.append(n)
    }
    column.append(line)
   })
   sheet.append(column)
   return column
  })
  const badge=document.createElement('span')
  badge.textContent=opening||secondPass===undefined?fmt(group.starts[0][0]):'× '+group.starts.filter(times=>times[0]<secondPass).length
  head.append(badge)
  card.append(head,sheet)
  if(group.tip){
   const hint=document.createElement('p')
   hint.className='hint'
   hint.textContent=group.tip
   card.append(hint)
  }
  const control=document.createElement('button')
  control.textContent=opening?'Repetir frase '+(index+1):'Repetir figura '+(index+1)
  const groups=opening?intro:patterns
  const next=group.starts[1]?.[0]??groups[index+1]?.starts[0][0]
  practice(control,Math.max(0,group.starts[0][0]-.04),next!==undefined?next-.04:opening?introEnd:end)
  card.append(control)
  $(opening?'#opening':'#figures').append(card)
  group.starts.forEach(times=>times.forEach((start,i)=>events.push({start,column:columns[i]})))
 }
 intro.forEach((group,i)=>phrase(group,i,true))
 patterns.forEach((group,i)=>phrase(group,i,false))
 events.sort((a,b)=>a.start-b.start)
 let last
 followTab=t=>{
  const current=events.findLast(event=>event.start<=t&&(event.start<introEnd?t<introEnd:t>=start&&t<end))?.column
  if(current!==last){
   last?.classList.remove('sounding')
   current?.classList.add('sounding')
   last=current
  }
  for(const {control,range,label} of practiceButtons){
   const active=loop===range&&(playing||loading)
   if(control.hasAttribute('aria-pressed')&&pressed(control)===active)continue
   set(control,active)
   control.innerHTML=icon(active?'pause':'repeat',16)
   control.append(active?'Detener':label)
  }
 }
}
for(const b of all('[data-time]'))b.onclick=()=>{
 jump(+b.dataset.time,true)
}
function wave(canvas,key,t,color){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w)return
 const dpr=window.devicePixelRatio||1
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
 }
 const c=canvas.getContext('2d')
 c.setTransform(dpr,0,0,dpr,0,0)
 c.clearRect(0,0,w,h)
 const x=w*t/duration, main=key==='original',values=key==='other'?waves.otherGroup:waves[key],n=Math.floor(w/(main?3.3:2.5))
 for(let i=0;i<n;i++){
  const pos=i*w/n
  let peak=0
  for(let j=Math.floor(i*values.length/n);j<(i+1)*values.length/n;j++)peak=Math.max(peak,values[j])
  const height=Math.max(1.5,h*(peak/100)**(main?2.1:.88))
  c.fillStyle=pos<x?'#cf3c14':color
  c.fillRect(pos,(h-height)/2,w/n-1,height)
 }
 if(main||x>0){c.fillStyle='#cf3c14';c.fillRect(Math.min(w-2,x),0,2,h)}
}
function draw(){
 const t=time(),i=section(t)
 followChords(t)
 followTab(t)
 seek.value=t;seek.setAttribute('aria-valuetext',fmt(t))
 $('#elapsed').textContent=fmt(t)
 $('#position').value=t
 $('#position').setAttribute('aria-valuetext',fmt(t))
 $('#position').style.setProperty('--fill',100*t/duration+'%')
 $('#now').textContent=fmt(t)
 $('#chapter').textContent=sections[i][1]
 wave($('#mainWave'),'original',t,'#282722')
 if(!$('#mix').hidden)for(const k of tracks)wave($('#'+k+' canvas'),k,t,labels[k][1])
 for(const b of all('[data-time]'))b.classList.toggle('active',+b.dataset.time===sections[i][0])
}
function tick(){
 if(playing){
  measure()
  if(time()>=duration)pause()
  draw()
 }
}
window.addEventListener('resize',draw)
setInterval(tick,70)
draw()

// El borrador es local. Solo el usuario puede enviar la propuesta desde GitHub.
const repo='sergioberdiales/Calamari-Union', github='https://github.com/'+repo
let albumNotes=false,factId=''
const facts=all('[data-fact]')
function showFacts(fact){
 $('#facts-intro').hidden=!!fact
 $('#fact-notes').hidden=!fact
 $('#facts-back').href=fact?'#hechos':'#zona'
 $('#facts-back').textContent=fact?'← Todos los hechos':'← Zona Calamari'
 for(const item of facts){
  item.hidden=fact?item!==fact:item.dataset.fact==='nuevo'
  item.querySelector('.comment-link').hidden=!!fact
 }
 if(fact){
  scopeNotes(false,fact.dataset.fact)
  refresh()
 }
}
const notebook=$('.notebook')
const oldNoteKey=()=>factId?'hechos-'+factId+'-v1':albumNotes?'extranos-estudio-nota-v1':selected+'-nota-v1'
const noteKey=()=>oldNoteKey()+':'+member()
const prefix=()=>factId?'[Hechos · '+factId+']':albumNotes?'[Extraños · Grabación]':'['+song.title+']'
const kind=$('#kind'),author=$('#author'),message=$('#message'),feedback=$('#feedback')
let mark=null
function formatMark(t){return fmt(t)+'.'+Math.floor(t*10+1e-6)%10}
function showMark(){
 $('#mark').textContent=mark===null?'Usar el momento actual':formatMark(mark)+' · Actualizar marca'
 $('#clearMark').hidden=mark===null
}
function save(){
 showMark()
 feedback.textContent=''
 if(!member()||notebook.dataset.ready!==member())return
 $('#recover').hidden=true
 try{localStorage.setItem(noteKey(),JSON.stringify({kind:kind.value,author:author.value,message:message.value,mark}))}
 catch{feedback.textContent='Este navegador no permite guardar el borrador.'}
}
function scopeNotes(studio,id=''){
 if(id===factId && studio===albumNotes && notebook.dataset.ready===member())return
 factId=id
 albumNotes=studio
 notebook.querySelector('h3').textContent=id?'Comentarios del grupo':'Cuaderno de escucha'
 kind.options[1].textContent=id?'Fuente':'Arreglo'
 message.placeholder=id?'Añade un recuerdo, un enlace o una corrección…':'Escribe lo que recuerdas o lo que cambiarías…'
 notebook.dataset.ready=member()
 $(id?'#fact-notes':studio?'#session-notes':'#notes').append(notebook)
 $('.moment').hidden=studio||!!id
 $('#entries').replaceChildren()
 feedback.textContent=''
 message.setCustomValidity('')
 let draft,old
 try{
  draft=JSON.parse(localStorage.getItem(noteKey()))
  if(!id&&!draft)old=JSON.parse(localStorage.getItem(oldNoteKey()))
 }catch{}
 $('#recover').hidden=!old
 $('#recover').onclick=()=>{fillDraft(old);save()}
 fillDraft(draft)
}
function fillDraft(draft){
 kind.value=draft?.kind||'Recuerdo'
 author.value=draft?.author??$('#member').textContent
 message.value=draft?.message||''
 mark=albumNotes||factId?null:(draft?.mark??null)
 showMark()
}
$('#write').oninput=save
$('#mark').onclick=()=>{mark=Math.floor(time()*10)/10;save()}
$('#clearMark').onclick=()=>{mark=null;save()}
function content(){
 const url=new URL(location.pathname,location.origin)
 if(!factId&&!albumNotes&&!first)url.searchParams.set('tema',selected)
 url.hash=factId?'hechos/'+factId:albumNotes?'grabacion':first?'habitacion-210':'laboratorio'
 if(mark!==null)url.searchParams.set('t',mark)
 return [author.value.trim()?'Firma · '+author.value.trim():'',message.value.trim(),
         (factId?$('.facts [data-fact]:not([hidden]) h2').textContent:albumNotes?'Grabación':mark===null?'Canción':formatMark(mark))+' · '+url.href].filter(Boolean).join('\n\n')
}
function title(){return prefix()+' '+kind.value+(mark===null?'':' · '+formatMark(mark))}
function valid(){
 message.setCustomValidity(message.value.trim()?'':'Escribe una nota antes de compartirla.')
 return message.reportValidity()
}
message.oninput=()=>message.setCustomValidity('')
$('#write').onsubmit=e=>{
 e.preventDefault()
 if(!valid())return
 const params=new URLSearchParams({title:title(),body:content()})
 window.open(github+'/issues/new?'+params,'_blank','noopener,noreferrer')
 feedback.textContent='Confirma en GitHub para enviar la propuesta. El borrador sigue aquí.'
}
$('#copy').onclick=async()=>{
 if(!valid())return
 const text=title()+'\n\n'+content()
 try{await navigator.clipboard.writeText(text);feedback.textContent='Nota copiada con su enlace.'}
 catch{window.prompt('Copia la nota',text)}
}
function entry(issue){
 const el=document.createElement('article')
 el.className='entry'
 const head=document.createElement('small'),body=document.createElement('p'),link=document.createElement('a')
 const reviewed=issue.labels.some(l=>l.name==='revisada')
 head.textContent='@'+issue.user.login+' · '+(reviewed?'Revisada':'Pendiente de revisión')
 const text=issue.body||''
 body.textContent=issue.title.replace(prefix()+' ','')+'\n'+text.replace(/\n\n[^\n]* · https?:\/\/\S+$/,'').slice(0,1200)
 el.append(head,body)
 const match=issue.title.match(/ · (\d+):(\d\d\.\d)$/)
 if(match&&!albumNotes&&!factId){
  const t=Number(match[1])*60+Number(match[2])
  if(t<duration){
   const b=document.createElement('button')
   b.textContent='Escuchar '+formatMark(t)
   b.onclick=()=>jump(t,true)
   el.append(b)
  }
 }
 link.href=github+'/issues/'+issue.number;link.target='_blank';link.rel='noopener'
 link.textContent='Responder en GitHub ↗'
 el.append(link)
 return el
}
let request=0
async function refresh(){
 const current=++request
 const state=$('#noteState')
 state.textContent='Consultando notas…'
 $('#reload').disabled=true
 try{
  const r=await fetch('https://api.github.com/repos/'+repo+'/issues?state=all&labels=grupo&per_page=100',{credentials:'omit',cache:'no-cache'})
  if(!r.ok)throw Error()
  const items=(await r.json()).filter(x=>!x.pull_request&&x.title.startsWith(prefix()))
  if(request!==current)return
  $('#entries').replaceChildren(...items.map(entry))
  state.textContent=items.length?'Notas actualizadas.':'Todavía no hay nuevas notas del grupo.'
 }catch{if(request===current)state.textContent='No se han podido consultar las notas. Puedes verlas en GitHub.'}
 finally{if(request===current)$('#reload').disabled=false}
}
$('#reload').onclick=refresh

// Ambas superficies controlan el mismo transporte. Navegar solo cambia la vista.
for(const b of all('[data-toggle]'))b.onclick=()=>play.click()
$('#position').max=duration
$('#position').oninput=e=>jump(+e.target.value)
$('#gain').oninput=e=>{$('#volume').value=e.target.value;volume()}
$('#quiet').onclick=()=>$('#sound').click()
$('#forward').onclick=()=>$('#next').click()
$('#back').onclick=()=>$('#prev').click()
$('.mixerLink').innerHTML=icon('mix',22)
button()
const routes={laboratorio:'mix',letra:'words',...(song.arpeggio?{arpegio:'words'}:{}),historia:'story',analisis:'analysis',notes:'notes','habitacion-210':'story'}
const pages=all('[data-page]')
const menu=$('#menu')
function toggleMenu(open){
 menu.setAttribute('aria-expanded',open)
 $('#sections').classList.toggle('open',open)
}
menu.onclick=()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true')
// Tras usar el ratón, Espacio controla la música. Al navegar con Tab
// se mantiene la activación nativa del botón o desplegable enfocado.
let pointerFocus=null
document.addEventListener('pointerdown',e=>{pointerFocus=e.target.closest('button,summary,a')})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')toggleMenu(false)
 if(e.key==='Tab')pointerFocus=null
 if(e.code!=='Space'||e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return
 if(e.target.isContentEditable||e.target.closest('textarea,select,input:not([type=range]),[role=textbox]'))return
 const control=e.target.closest('button,summary,a')
 if(control&&control!==pointerFocus&&!control.matches('[data-toggle],#play'))return
 e.preventDefault()
 if(!e.repeat)play.click()
})
for(const a of all('a[href^="#"]'))a.addEventListener('click',()=>{
 toggleMenu(false)
 if(location.hash===a.hash)showPage()
})
function openTab(id){
 const hash='#'+Object.keys(routes).find(key=>routes[key]===id)
 if(location.hash===hash)showPage()
 else location.hash=hash
}
const restricted=['hechos','cuaderno','notes','notas-grabacion','visitas']
const access=$('#access')
access.onsubmit=async e=>{
 e.preventDefault()
 const error=$('#access-error')
 error.textContent=''
 try{
  if(!await login($('#user').value,$('#password').value)){
   error.textContent='Revisa el usuario y la clave.'
   $('#password').select()
   return
  }
  error.textContent=''
  access.reset()
  showPage()
 }catch{error.textContent='Para entrar, abre la web por HTTPS y permite el almacenamiento del navegador.'}
}
$('#logout').onclick=()=>{logout();showPage()}
watch(showPage)
function showPage(){
 const user=preview?'':member()
 const hash=location.hash.slice(1)
 const route=hash.startsWith('hechos/')?'hechos':hash||'inicio'
 const compare=route.startsWith('telaranas/')
 // Volver al espacio del grupo abandona la vista pública sin alterar la sesión.
 if(preview&&(route==='zona'||restricted.includes(route)||compare)){
  const target=new URL(location.href)
  target.searchParams.delete('vista')
  location.replace(target.href)
  return
 }
 if(compare&&user){
  location.replace('telaranas/#'+route.slice('telaranas/'.length))
  return
 }
 const key=compare||(!user&&restricted.includes(route))?'zona':route
 for(const el of all('[data-member]'))el.hidden=!user
 access.hidden=!!user
 $('#member').textContent=user.charAt(0).toUpperCase()+user.slice(1)
 if(!user){
  delete notebook.dataset.ready
  $('#entries').replaceChildren()
  $('#write').reset()
  request++
 }

 measure()
 visit(key,selected)
 const isSong=Object.hasOwn(routes,key)
 const page=isSong?'tema':pages.some(p=>p.dataset.page===key)?key:'inicio'
 for(const el of pages)el.hidden=el.dataset.page!==page
 const active=restricted.includes(key)?'zona':['letra','arpegio'].includes(key)?'letras':key==='laboratorio'?'laboratorio':['tema','extranos','grabacion','diseno'].includes(page)?'discografia':page
 for(const a of all('#sections a')){
  if(a.hash==='#'+active)a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 }
 if(key==='hechos')showFacts(facts.find(item=>hash==='hechos/'+item.dataset.fact))
 if(key==='visitas')showStats(album)
 if(isSong)tab($('#'+routes[key])?routes[key]:'mix')
 if(key==='notes'||key==='notas-grabacion'){scopeNotes(key==='notas-grabacion');refresh()}
 const heading=$('[data-page]:not([hidden]) h1')
 document.title=page==='inicio'?'Calamari Union · Archivo musical':heading.textContent+' · Calamari Union'
 toggleMenu(false)
 heading.tabIndex=-1
 heading.focus({preventScroll:true})
 if(key==='arpegio'&&song.arpeggio)$('#arpegio').scrollIntoView()
 else if(isSong&&key!=='habitacion-210')$('.tabs').scrollIntoView()
 else window.scrollTo(0,0)
 draw()
}
if(params.has('t')&&Number.isFinite(+params.get('t'))){
 jump(+params.get('t'))
 if(!location.hash)history.replaceState(null,'',location.pathname+location.search+(first?'#habitacion-210':'#laboratorio'))
}
window.addEventListener('hashchange',showPage)
showPage()
