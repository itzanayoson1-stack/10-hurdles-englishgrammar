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
export function Cube({kind,...props}){
 const s=kind==='s', v=kind==='v', blank=!s&&!v
 const tint=s?NOUN:v?GOLD:INK
 const stamp=useId().replace(/:/g,'')
 const face=s?'M9 26Q52 24 91 26Q89 65 91 105Q51 107 10 105Q8 63 9 26Z':v?'M9 26Q50 24 91 26Q92 64 90 105L9 105Q8 61 9 26Z':'M9 26L91 26L91 105L10 105L9 26Z'
 return <Ink box="0 0 124 117" color={tint} w={3.1} {...props}>
    {!blank&&<defs><pattern id={'etch'+stamp} width="4.8" height="4.8" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path d="M0 0V5" stroke={tint} strokeWidth="2.7" /></pattern></defs>}
    <g strokeDasharray={blank?'8 6':undefined} fill="#fff">
      <path d="M9 26Q21 16 35 6L115 6L91 26Z"/>
      <path d="M91 26L115 6L115 83Q104 94 91 105Z" fill={blank?'white':'url(#etch'+stamp+')'}/>
      <path className="th-face" d={face} />
    </g>
    {!blank&&<g strokeWidth="1.25">
      <path d="M6 33Q6 49 7 68M15 108L54 108M40 9L86 9M94 31L94 73M16 24Q36 23 59 24"/>
      <path d="M31 22L48 9M40 22L57 9M49 22L66 9M58 22L75 9M67 22L84 9M76 22L93 9M85 22L102 9" opacity=".6"/>
    </g>}
    {s?<path fill={INK} stroke="none" d="M72 46C69 37 53 37 43 42C32 46 21 59 37 66C47 70 68 70 60 77C54 83 40 86 35 81C33 79 38 74 33 74C28 74 22 85 31 89C43 96 66 89 70 78C76 63 51 64 41 59C32 54 58 43 64 47C66 48 59 53 65 54C68 54 75 49 72 46Z"/>:
     v?<path fill={INK} stroke="none" d="M26 45C24 37 34 37 36 42C38 49 42 67 45 79C51 69 61 48 71 39C77 34 82 39 77 45C65 59 55 82 49 90C46 94 40 94 38 89Q33 69 26 45Z"/>:
     <path d="M40 44L28 44L27 87L38 87M61 44L73 44L72 87L60 87" strokeWidth="5.4"/>}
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
export function Orbits({active, ...props}){
 // The same three bezier paths are used on both sides and remain legible at narrow widths.
 const tracks=[
  ['clause','M169 4C64 2 6 39 6 95C6 149 90 177 171 176C263 176 335 147 334 92C333 38 261 1 158 4Z','M100 8Q125 2 159 2M325 124Q309 153 254 168'],
  ['phrase','M171 60C102 59 45 74 45 113C45 150 105 168 170 168C243 168 293 147 295 113C296 78 245 58 165 60Z','M195 58Q231 59 258 69M49 133Q60 152 100 162'],
  ['word','M168 118C122 118 99 127 100 140C101 153 137 160 170 159C212 159 239 151 239 138C239 125 205 117 163 118Z','M101 132Q110 122 139 118M207 158Q230 154 237 146']
 ]
 return <Ink box="0 0 340 180" className="th-tracks" w={1.95} preserveAspectRatio="none" {...props}>
 {tracks.map(([form,main,echo])=><g key={form} data-form={form} data-match={active==='noun'||active===form||undefined}
    stroke={form==='word'?NOUN:INK}>
    <path d={main} strokeWidth={form==='word'?2.6:2} fill="#fff" vectorEffect="non-scaling-stroke"/>
    <path d={echo} strokeWidth="1.1"/>
 </g>)}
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
