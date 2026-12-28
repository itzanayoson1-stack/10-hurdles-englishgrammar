import {useEffect,useState} from 'react'
import {tiers} from './map'
let watched=false
const key='th:map:demo:2.3'
function fresh(){
 if(watched||typeof window==='undefined'||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return false
 try{return sessionStorage.getItem(key)!=='1'}catch{return true}
}
export function useDemo(){
 const [cycle,setCycle]=useState(()=>fresh()?1:0)
 const [form,setForm]=useState()
 useEffect(()=>{
  if(!cycle)return
  watched=true
  try{sessionStorage.setItem(key,'1')}catch{/* In-memory fallback */}
  const stop=()=>{setCycle(0);setForm(undefined)}
  const times=[...tiers,null].map((f,i)=>setTimeout(()=>f?setForm(f):stop(),(cycle===1?2550:350)+2300*i))
  const events=['pointerdown','keydown','focusin','pointermove','touchstart','wheel']
  events.forEach(e=>window.addEventListener(e,stop,{passive:true,capture:true}))
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  motion.addEventListener('change',stop)
  return ()=>{
    times.forEach(clearTimeout)
    events.forEach(e=>window.removeEventListener(e,stop,true))
    motion.removeEventListener('change',stop)
  }
 },[cycle])
 return {intro:cycle===1,form,replay:()=>{setForm(undefined);setCycle(2)}}
}
