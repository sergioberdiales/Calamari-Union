import {member} from './zona.js'

const sites={publico:'calamari-union',grupo:'calamari-union-grupo'}
const preview=new URLSearchParams(location.search).get('vista')==='publica'
const sections=new Set(['inicio','grupo','discografia','extranos','grabacion','diseno','archivo'])
const music=new Set(['laboratorio','historia','letra','arpegio','analisis','habitacion-210'])
const internal=new Set(['zona','cuaderno','notes','notas-grabacion','telaranas'])
const host=location.hostname==='sergioberdiales.github.io'&&location.pathname.startsWith('/Calamari-Union/')
const enabled=host&&Object.values(sites).every(Boolean)&&sites.grupo!==sites.publico
const origin=key=>'https://'+sites[key]+'.goatcounter.com/'
let last='',current='',seconds=0
const sent=new Set()

export function dashboards(){
 if(!enabled)return
 for(const a of document.querySelectorAll('[data-visits]'))a.href=origin(a.dataset.visits)
 for(const el of document.querySelectorAll('[data-stats]'))el.hidden=false
}
function audience(){
 if(member())return 'grupo'
 return preview?'':'publico'
}
function send(path,event=false){
 const key=audience()
 if(!enabled||navigator.webdriver||!key||!current||navigator.globalPrivacyControl)return
 if(internal.has(current)&&key!=='grupo')return
 const query=new URLSearchParams({p:(preview?'/vista-previa':'')+path,e:event?'1':'0',rnd:String(Math.random())})
 if(!event&&!last&&key==='publico'&&document.referrer){
  try{
   const from=new URL(document.referrer)
   if(from.protocol==='https:'&&from.hostname!==location.hostname)query.set('r',from.origin)
  }catch{}
 }
 const pixel=new Image()
 pixel.referrerPolicy='no-referrer'
 pixel.src=origin(key)+'count?'+query
}
export function visit(section,song){
 const key=audience()
 current=''
 if(!key||internal.has(section)&&key!=='grupo'||!sections.has(section)&&!music.has(section)&&!internal.has(section)){
  last=''
  return
 }
 current=section
 const path='/'+section+(music.has(section)?'/'+song:'')
 if(last===key+path)return
 send(path)
 last=key+path
}
function once(type,song){
 if(!current||sent.has(type))return
 sent.add(type)
 send('/'+type+'/'+song,true)
}
export function listen(delta,song){
 if(!current||seconds>=10)return
 seconds+=Math.max(0,delta)
 if(seconds>=10)once('escucha',song)
}
export function mixer(song){once('mesa',song)}
