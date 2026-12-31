const root=document.querySelector('[data-page="visitas"]')
const get=id=>root.querySelector('#'+id)
const labels={inicio:'Portada',grupo:'El grupo',discografia:'Discografía',letras:'Letras y acordes',extranos:'Extraños',grabacion:'Grabación',diseno:'Diseño y fotografías',archivo:'Archivo',laboratorio:'Laboratorio',historia:'Historia',letra:'Letra',arpegio:'Arpegio',analisis:'Análisis','habitacion-210':'Habitación 210',zona:'Zona Calamari',cuaderno:'Cuaderno',notes:'Notas','notas-grabacion':'Cuaderno de estudio',telaranas:'Telarañas',visitas:'Visitas'}
const regions=new Intl.DisplayNames(['es'],{type:'region'})
const number=n=>n.toLocaleString('es-ES')
const sum=map=>Object.values(map).reduce((a,b)=>a+b,0)
const date=iso=>new Date(iso+'T12:00Z').toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'})
let audience='publico',days=7,report,titles,pending=false
function element(tag,text){
 const el=document.createElement(tag)
 el.textContent=text
 return el
}
function ranking(title,map,name){
 const block=element('section','')
 block.append(element('h2',title))
 const list=element('ol','')
 for(const [id,count] of Object.entries(map).sort((a,b)=>b[1]-a[1])){
  const row=element('li','')
  row.append(element('span',name(id)),element('b',number(count)))
  list.append(row)
 }
 block.append(list.childElementCount?list:element('p','Sin actividad en este periodo.'))
 return block
}
function render(){
 if(!report)return
 const data=report[audience][days]
 const updated=new Date(report.updated)
 const until=report.updated.slice(0,10)
 const series=[]
 for(let i=days-1;i>=0;i--){
  const day=new Date(until+'T12:00Z')
  day.setUTCDate(day.getUTCDate()-i)
  const key=day.toISOString().slice(0,10)
  if(key>='2026-12-31')series.push([key,data.days[key]??0])
 }
 const stamp=updated.toLocaleString('es-ES',{timeZone:'Europe/Madrid',dateStyle:'short',timeStyle:'short'})
 get('statsStatus').textContent='Actualizado el '+stamp+' · Hora peninsular'+(series.length<days?' · Hay datos desde el 31 de diciembre de 2026.':'')
 const cards=get('figures')
 cards.replaceChildren()
 for(const [title,value] of [['Visitas',data.visits],['Escuchas',sum(data.plays)],['Uso de mesa',sum(data.desk)]]){
  const card=element('div','')
  card.append(element('span',title),element('strong',number(value)))
  cards.append(card)
 }
 const bars=get('bars'),max=Math.max(1,...series.map(row=>row[1]))
 bars.replaceChildren()
 for(const [day,value] of series){
  const bar=element('button','')
  const description=date(day)+' · '+number(value)+(value===1?' visita':' visitas')
  bar.setAttribute('aria-label',description)
  bar.title=description
  bar.style.setProperty('--level',100*value/max+'%')
  bar.onclick=bar.onfocus=bar.onmouseenter=()=>{
   for(const item of bars.children)item.setAttribute('aria-pressed',String(item===bar))
   get('dayDetail').textContent=description
  }
  bars.append(bar)
 }
 bars.lastElementChild?.onclick()
 get('dates').replaceChildren(...series.filter((row,i)=>!i||i===series.length-1).map(([key])=>element('span',date(key))))
 const title=id=>titles.get(id)||id
 get('rankings').replaceChildren(
  ranking('Canciones escuchadas',data.plays,title),
  ranking('Uso de la mesa',data.desk,title),
  ranking('Secciones',data.sections,id=>labels[id]||id),
  ranking('Actividad por país',data.countries,id=>id==='ZZ'?'Sin identificar':regions.of(id)))
 get('previewCount').textContent=audience==='grupo'?'El grupo incluye las vistas previas de la web pública ('+number(data.preview)+').':''
 get('summary').hidden=false
}
for(const button of root.querySelectorAll('.periods button')){
 button.onclick=()=>{
  if(button.dataset.days)days=Number(button.dataset.days)
  else audience=button.dataset.audience
  for(const item of button.parentElement.children)item.setAttribute('aria-pressed',String(item===button))
  render()
 }
}
export async function showStats(album){
 if(pending)return
 pending=true
 titles=new Map(album.map(t=>[t.id,t.title]))
 get('statsStatus').textContent='Consultando visitas…'
 try{
  const res=await fetch('https://raw.githubusercontent.com/sergioberdiales/Calamari-Union/visitas/resumen.json?v='+Math.floor(Date.now()/300000),{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-cache'})
  if(!res.ok)throw Error()
  report=await res.json()
  render()
 }catch{
  get('statsStatus').textContent=report?'No se ha podido actualizar. Se conserva la última consulta.':'El resumen aún no está disponible. Vuelve a intentarlo más tarde.'
 }finally{pending=false}
}
