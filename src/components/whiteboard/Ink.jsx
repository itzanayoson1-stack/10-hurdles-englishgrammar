// Hand-inked diagram pieces. The diagrams are independent of page coordinates.
import {useId} from 'react'
const INK='#1a1c1b'
const PEN='#c42e26'
const NOUN='#F91942'
const GOLD='#F5A623'
export function Ink({box="0 0 24 24",color=INK,w=1.8,children,...props}){
  return <svg aria-hidden="true" focusable="false" viewBox={box} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" {...props}>{children}</svg>
}
export function Icon({name,size=20,...props}){
 const paths={
    down:'M6 9l6 6 6-6',left:'M20 12H4m7 7-7-7 7-7',right:'M4 12h16m-7-7 7 7-7 7',
    close:'M5 5l14 14M5 19L19 5',out:'M5 19 19 5M7 5h12v12',
    print:'M6.5 8V3h11v5M6 17H3V8h18v9h-3M6 13h12v8H6zM17.5 10.5h.45',
    levels:'M4 18h2v2H4zM11 11h2v9h-2zM18 4h2v16h-2z',
    up:'M6 14l6-6 6 6',home:'M4 4h16M5 14l7-7 7 7m-7-7v14'
 }
 return <Ink width={size} height={size} color="currentColor" {...props}><path d={paths[name]}/></Ink>
}
// V is the driving part: a wheel (short cylinder). Only the rim turns; the letter stays upright.
function Wheel(props){
 const stamp=useId().replace(/:/g,'')
 const spokes=Array.from({length:12},(_,i)=>{
   const a=i*Math.PI/6, r=(q)=>[52+Math.cos(a)*q,64+Math.sin(a)*q].map(n=>n.toFixed(1)).join(' ')
   return `M${r(35.5)}L${r(43.5)}`
 }).join('')
 return <Ink box="0 0 124 117" color={GOLD} w={3.1} {...props}>
   <defs><pattern id={'tread'+stamp} width="4.8" height="4.8" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path d="M0 0V5" stroke={GOLD} strokeWidth="2.7"/></pattern></defs>
   <path d="M24.4 26.1L45.4 9.1A47 47 0 0 1 100.6 84.9L79.6 101.9" fill="#fff" stroke="none"/>
   <path d="M24.4 26.1L45.4 9.1A47 47 0 0 1 100.6 84.9L79.6 101.9A47 47 0 0 0 24.4 26.1Z" fill={'url(#tread'+stamp+')'}/>
   <circle className="th-face" cx="52" cy="64" r="47" fill="#fff"/>
   <path d="M9 52Q14 24 42 19M96 78Q88 103 62 109" strokeWidth="1.2"/>
   <circle cx="52" cy="64" r="32" strokeWidth="2.2" fill="#fff"/>
   <g className="th-spin"><path d={spokes} strokeWidth="3.4"/></g>
   <path fill={INK} stroke="none" transform="translate(-1 0)" d="M28 47C26 39 36 39 38 44C40 51 44 67 47 78C52 69 61 50 70 42C76 37 81 42 76 48C65 61 57 81 51 88C48 92 42 92 40 87Q35 69 28 47Z"/>
 </Ink>
}
export function Cube({kind,...props}){
 if(kind==='v')return <Wheel {...props}/>
 return <Basket kind={kind} {...props}/>
}
function Basket({kind,raised,...props}){
 const s=kind==="s",tint=s?NOUN:INK,blank=!s
 const stamp=useId().replace(/:/g,'')
 const face=s?'M9 26Q52 24 91 26Q89 65 91 105Q51 107 10 105Q8 63 9 26Z':'M9 26L91 26L91 105L10 105L9 26Z'
 return <Ink box="0 0 124 117" color={tint} w={3.1} {...props}>
    {!blank&&<defs><pattern id={'etch'+stamp} width="4.8" height="4.8" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path d="M0 0V5" stroke={tint} strokeWidth="2.7" /></pattern></defs>}
    <g strokeDasharray={blank?'8 6':undefined} fill="#fff">
      <path d="M9 26Q21 16 35 6L115 6L91 26Z"/>
      <path d="M91 26L115 6L115 83Q104 94 91 105Z" fill={blank?'white':'url(#etch'+stamp+')'}/>
      <path className="th-face" d={face} />
    </g>
<g className={"th-lettering"+(raised?" th-raised":"")}>
    {s?<path fill={INK} stroke="none" d="M72 46C69 37 53 37 43 42C32 46 21 59 37 66C47 70 68 70 60 77C54 83 40 86 35 81C33 79 38 74 33 74C28 74 22 85 31 89C43 96 66 89 70 78C76 63 51 64 41 59C32 54 58 43 64 47C66 48 59 53 65 54C68 54 75 49 72 46Z"/>:
     <path d="M40 44L28 44L27 87L38 87M61 44L73 44L72 87L60 87" strokeWidth="5.4"/>}
</g>
 </Ink>
}
export const Plus = props => <Ink box="0 0 44 44" w={4.4} {...props}><path d="M5 23Q20 22 39 21M23 5Q22 23 21 39"/><path strokeWidth="1" d="M9 25L27 24M25 9L24 22"/></Ink>
export const Flow = ({up=false,...props})=><Ink box="0 0 28 36" w={2} {...props}><path transform={up?'rotate(180 14 18)':undefined} d="M13 2Q12 17 15 32M7 23L15 33L22 22"/></Ink>
export const Arc=props=><Ink color={PEN} box="0 0 880 58" w={2.1} preserveAspectRatio="none" {...props}>
   <path d="M873 52C723 -12 160 -12 7 51M21 34Q15 44 6 52Q23 51 36 53"/>
   <path d="M64 34Q170 6 358 7M735 18Q812 28 858 47" strokeWidth="1.1"/>
</Ink>
export const Tail=props=><Ink box="0 0 69 36" w={2.1} {...props}><path d="M3 5Q15 37 63 21M53 15Q58 19 65 20L55 31"/></Ink>
export function Glyph({form,...props}){
 return <Ink box="0 0 24 18" w={2.2} color="currentColor" className="th-glyph" {...props}>
   {form==='word'?<circle cx="12" cy="9" r="3.6" fill="currentColor" stroke="none"/>:
    form==='phrase'?<path d="M2 10Q11 9 22 8"/>:
    <path d="M2 15Q5 9 8 3L22 2Q19 9 16 15L2 15Z"/>}
 </Ink>
}
export const Fork=props=><Ink box="0 0 270 40" preserveAspectRatio="none" w={2} {...props}>
 <path d="M135 2C134 21 55 6 18 35M135 2C138 17 219 9 253 35M22 24L17 36L33 34M240 33L254 36L247 24"/>
</Ink>
export const Engine=props=><Ink box="0 0 86 72" w={2.15} {...props}>
 <path d="M8 25L15 25L16 19L56 18L64 28H71V22L80 22L81 52L71 53V47L64 48L58 58L26 59L15 49L8 49ZM1 23L2 50M2 32H8M2 43H8M24 11L51 10M34 11V18M43 11V18"/>
 <path d="M21 23L45 22M12 30V43M29 54L53 53M76 27V48M25 4L21 1M60 14L65 8M54 6L55 2M15 14L9 9M68 56L73 60M64 60L66 65M4 59L11 55M12 65L17 59"/>
 <path d="M45 25L31 39L40 39L36 51L51 35L42 35Z" strokeWidth="1.8" fill={GOLD}/>
</Ink>
export const Target=props=><Ink box="0 0 70 62" w={2} {...props}>
 <path d="M50 19C66 50 26 73 9 47C-8 23 22 -1 42 13M43 24C54 47 24 57 15 40C6 25 25 11 36 20M35 31C38 44 20 45 21 32Q23 26 30 26"/>
 <path d="M28 35L57 10M47 18L48 10L58 3L57 10L65 10L56 18ZM34 14Q30 12 22 14"/>
</Ink>
export const Book=props=><Ink box="0 0 68 52" w={1.9} {...props}>
 <path fill="white" d="M3 10Q21 5 34 13Q48 3 65 9L65 43Q51 39 34 48Q21 42 3 45Z"/>
 <path fill="white" d="M7 6Q19 2 34 10Q45 2 61 5L61 39Q46 36 34 44Q21 38 7 40Z"/>
 <path d="M34 11V43M12 13Q20 11 29 16M12 20Q20 18 28 22M13 27Q21 26 26 29M39 16L45 14M39 22L54 18M40 29L53 25M49 5L49 15L53 12L56 14V5"/>
</Ink>
export const Timeline=props=><Ink box="0 0 300 46" w={2.1} preserveAspectRatio="none" {...props}>
 <path d="M3 36L297 35M284 28Q289 32 297 35L285 42"/>
 <path d="M48 31Q94 -12 150 30M139 29L150 31L147 22" strokeDasharray="4 4" strokeWidth="1.6"/>
 <circle cx="48" cy="36" r="4.2" fill="#fff"/><circle cx="150" cy="35.5" r="5.3" fill={GOLD}/><circle cx="252" cy="35" r="4.2" fill="#fff"/>
</Ink>
export const ThreeWay=props=><Ink box="0 0 324 35" w={1.7} preserveAspectRatio="none" {...props}>
 <path d="M162 1Q160 11 92 11Q54 12 54 31M162 1Q165 11 232 11Q270 10 270 31M162 2V31M48 24L54 32L61 24M155 24L162 32L169 24M263 24L270 32L277 24"/>
</Ink>

export const Ground=props=><Ink box="0 0 150 16" w={1.5} color="#a9adab" {...props}>
 <path d="M6 7Q70 3 144 6M20 11Q74 8 128 10M42 15Q76 12 104 14"/>
</Ink>
// A point, a continuous stroke and a flat ink wash. All three roles share this geometry.
export function Mark({form,pos,extra=''}) {
 return <span aria-hidden="true" className={'th-symbol '+extra} data-pos={pos} data-figure={form}>
  <Ink box="0 0 44 24" color="currentColor" w={2.5}>
   {form==='word'?<circle cx="22" cy="12" r="7.4" fill="currentColor" stroke="none"/>:
    form==='phrase'?<path d="M3 12.6Q17 11.5 41 12" strokeWidth="4.5"/>:
    <path d="M3 21L11 3Q27 2.5 41 3L33 21Q16 20.7 3 21Z" fill="currentColor" fillOpacity=".21"/>}
  </Ink>
 </span>
}
export const FunnelOutline=()=> <Ink box="0 0 280 194" w="1.85" preserveAspectRatio="none" className="th-glass">
 <path d="M5 14C4 1 271 -3 275 13C277 29 8 30 5 14Z"/>
 <path d="M5 14Q15 62 40 114C60 151 87 158 115 167L118 190M275 13Q267 55 238 114C220 150 185 158 165 167L162 190"/>
 <path d="M11 28Q19 65 36 97M224 129Q214 142 200 146M59 8Q95 5 138 5" strokeWidth="1.1" opacity=".56"/>
 <path d="M139 163v17m-5-5 5 6 6-6" strokeWidth="1.65"/>
</Ink>
