// Preferencia de navegación local. Los recursos de Pages siguen siendo públicos.
const users=['pedro','gonzalo','sergio','david','javi']
const key='calamari-union:zona:v1'
const digest='fdf10cac2cbeaf2a3fbde8b389b5096e3468877d3f70b7975f949c1fd608c2a2'
export function member(){
 for(const store of ['localStorage','sessionStorage']){
  try{
   const name=window[store].getItem(key)
   if(users.includes(name))return name
  }catch{}
 }
 return ''
}
export async function login(name,password){
 name=name.trim().toLowerCase()
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(password))
 if(!users.includes(name)||Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')!==digest)return false
 for(const store of ['localStorage','sessionStorage']){
  try{window[store].setItem(key,name);return true}catch{}
 }
 throw Error('Sin almacenamiento')
}
export function logout(){
 for(const store of ['localStorage','sessionStorage']){
  try{window[store].removeItem(key)}catch{}
 }
}
export function watch(change){
 window.addEventListener('storage',e=>{if(!e.key||e.key===key)change()})
 window.addEventListener('pageshow',e=>{if(e.persisted)change()})
}
