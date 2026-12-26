export const tune={practice:88,perfect:.16,good:.34}
const limits={practice:[50,120],perfect:[.08,.22],good:[.24,.42]}
export function set(id,value){
 if(!Object.hasOwn(limits,id)||!Number.isFinite(value))return
 const [min,max]=limits[id]
 tune[id]=Math.max(min,Math.min(value,max))
}
if(typeof window!=='undefined'){
 const edited=new Set()
 window.__OHMYGAME_TUNING__={set(id,value){edited.add(id);set(id,value)}}
 fetch('./tuning.json').then(res=>res.json()).then(file=>{
  for(const {id,value} of file.values)if(!edited.has(id))set(id,value)
 }).catch(()=>console.warn('调参文件不可用，沿用默认值'))
}
