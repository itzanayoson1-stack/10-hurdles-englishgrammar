import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import content from './content.json'
import {lesson,levels,two} from './lessons'
import {Icon,Ink,Glyph,Cube,Plus,Arc,Fork,Ground,FunnelOutline,Mark,Flow,Tail,Engine,Target,Timeline,Book,ThreeWay} from './Ink'
import Notes from './Notes'
import {roles,forms,concepts,inArea,tiers,adverbs,captions,matches,sceneFor,relativeWords} from './map'
import {phrases,extraLesson} from './supplements'
import {useDemo} from './useDemo'
import './board.css'
import './compare.css'

const Board=createContext(null)
const areaLabels=[['s','주어'],['v','동사'],['o','목적어 · 보어']]
const topicGroups={
  be:['be','c'],action:['do','o'], '9':['be','cAdj'],passive:['be','cAdj'],progressive:['be','cAdj'],complement:['c','be']
}
function Filter({value}){
  const {preview,pin,toggle,active,node}=useContext(Board)
  const field=forms[value]||roles[value]
  const name=field.name+(field.sign?' ('+field.sign+')':'')
  return <button type="button" className='th-filter' data-pos={roles[value]?value:undefined}
     title={name} aria-label={name} aria-pressed={!node&&pin===value}
     data-match={active===value||undefined}
     {...preview({filter:value})}
     onClick={e=>toggle(value,e.currentTarget)}>
    {forms[value]?<Glyph form={value}/>:<i aria-hidden="true"/>}{field.name}
  </button>
}
function Key({phone=false}){
 return <div className={'th-key '+(phone?'th-key-mobile':'th-key-main')}>
   <div role="group" aria-label="품사">{Object.keys(roles).map(k=><Filter value={k} key={k}/>)}</div>
   <div role="group" aria-label="형태">{Object.keys(forms).map(k=><Filter value={k} key={k}/>)}</div>
 </div>
}
function Pick({k,classes='',children,label,group='',place,...attrs}){
  const {node,choose,preview,panelId,modal,active,links,scene}=useContext(Board)
  const id=String(k), info=concepts[id], key=info?.lesson||id
  const chosen=node?.origin===id && (!place||place===node.place)
  const focus=matches(active,scene,info,id,place), related=links.includes(group)
  const outer={
    className:'th-pick '+classes+(chosen?' th-picked':'')+(related?' th-related':''),
    'data-pos':info?.pos,'data-form':info?.form,'data-match':focus||undefined,
    ...attrs
  }
  const control={
    onClick:e=>choose(id,e.currentTarget,place),
    ...preview({key,filter:info?.pos}),
    'aria-expanded':chosen,'aria-controls':node?panelId:undefined,
    'aria-haspopup':modal?'dialog':undefined,'aria-label':label
  }
  return <button type="button" {...outer} {...control}>{children}</button>
}
function Head({h,children,classes=''}) {
  return <h2 className={'th-head '+classes}><Pick k={h} classes="th-under">
    <span className="th-num">H{two(h)}</span><span>{children??content[h].title}</span>
  </Pick></h2>
}
function PrintControl(){
 return <button type="button" className="th-print" onClick={()=>window.print()} title="A3 지도 인쇄" aria-label="A3 지도 인쇄"><Icon name="print" size={21}/></button>
}
function Header({print,onPractice}){
 const {level,setLevel}=useContext(Board)
 const lev=levels.find(l=>l[0]===level)
 return <header className="th-top">
  <div className="th-titles">
    <div className="th-wordmark" lang="en">10 hurdles<span>.</span></div>
    <h1><span className="th-vh">UK TIGER 영문법 한 장 지도. </span>여러 이름, 하나의 원리.</h1>
  </div>
  <div className="th-tools">
    <Key/>
    <label className="th-level">
      <span aria-hidden="true">{lev[1]}</span><b>{lev[2]}</b><Icon name="down" size={15}/>
      <select value={level} aria-label="예문 레벨" onChange={e=>setLevel(e.target.value)}>
        {levels.map(([code,emoji,kr,en])=><option key={code} value={code}>{emoji} {kr} · {en}</option>)}
      </select>
    </label>
    {print&&<PrintControl/>}
    {onPractice&&<button type="button" className="th-training" onClick={()=>onPractice(level)}>허들 연습</button>}
  </div>
 </header>
}
function Funnel({place}){
 const {flight,demo,node}=useContext(Board)
 const formHere=flight(place)
 const topic=place==='s'?'nounS':'nounO'
 const placeName=place==='s'?'주어':'목적어'
 return <div className="th-hopper">
   <div className="th-funnel" data-moving={formHere}>
     <FunnelOutline/>
     {tiers.map(f=><Pick key={f} k={f==='clause'?topic:f} place={place} classes={'th-option th-opt-'+f}
       label={placeName+' 자리의 '+forms[f].name+' ('+forms[f].sign+')'}>
         <Mark pos="noun" form={f}/><b>{captions.noun[f]}</b>
     </Pick>)}
     <div className="th-extras">
      <Pick k="infinitive" place={place}>{phrases[0].label}</Pick>, <Pick k="gerund" place={place}>{phrases[1].label}</Pick>
     </div>
     {formHere&&<Mark key={formHere} pos="noun" form={formHere} extra="th-flight"/>}
   </div>
   <span className="th-scribble">{place==='s'?<>여긴 명사만<br/>들어옴</>:<><b>O(목적어)</b><br/>C(보어)</>}<Tail/></span>
   {place==='s'&&!node&&<button type="button" title="다시 보기" aria-label="명사 단어 · 명사구 · 명사절 다시 보기" className="th-replay" onClick={demo.replay}>
     <Ink color="currentColor" w="1.8"><path d="M5 8A8 8 0 1 1 4 15M4 3L4 9L10 9"/></Ink>
   </button>}
 </div>
}
function Adj({form,place}){
 const {scene}=useContext(Board)
 const [label,sub]=captions.adj[form].split(/(?=\(분사구\)|\(문장)/)
 const selected=scene?.pos==='adj'&&scene.form===form&&scene.area!=='c'&&
  (!scene.target||scene.target==='both'||scene.target===place)
 return <Pick k={{word:'participle',phrase:'adjPhrase',clause:'adjClause'}[form]}
    place={place} classes={'th-adjective th-adj-'+form} data-selected={selected||undefined}
    label={captions.adj[form]}>
    <Mark pos="adj" form={form}/><b>{form==='word'?<>형용사<br/>(분사)<wbr/> 단어</>:<>{label}{sub&&<small>{sub}</small>}</>}</b>
    {form==='clause'&&<i>{relativeWords}</i>}
 </Pick>
}
function NounSeat({kind}){
 const {flight,scene}=useContext(Board)
 const s=kind==='s',f=flight(kind)
 return <div role="group" className="th-seatrow" aria-label={(s?'주어':'목적어')+' 자리의 명사와 수식어'}>
   <div className="th-optional"><Adj form="word" place={kind}/></div>
   <div className="th-seatwrap" data-seated={f} data-target={scene?.target===kind||scene?.target==='both'||undefined}>
     <Pick k={s?'subject':'object'} group={kind} label={s?'S 주어':'빈칸 · O 목적어와 C 보어'} classes="th-basket">
       <Cube kind={kind} raised={!!f}/>
       {f&&<span className="th-landed" key={f}><Mark form={f} pos="noun"/><b>{captions.noun[f]}</b></span>}
     </Pick>
     <Pick k={s?'4':'object'} classes="th-seatname">명사</Pick>
   </div>
   <div className="th-optional th-after"><Adj form="phrase" place={kind}/><Adj form="clause" place={kind}/></div>
   {!s&&<i className="th-stop" aria-hidden="true"/>}
 </div>
}
function Adverbs({rim=false}){
 const {adverbFilter,scene}=useContext(Board)
 return <div role="group" aria-label={rim?'V 옆 부사':'부사'} className={rim?'th-rim':'th-trio'} data-lit={rim&&adverbFilter||undefined}>
  {tiers.map((form,i)=><Pick key={form} k={adverbs[i]} place={rim?'v':'lower'} classes="th-adverb"
    data-selected={scene?.pos==='adv'&&scene.form===form||undefined}>
    <Mark pos="adv" form={form}/><b>{captions.adv[form]}</b>
  </Pick>)}
 </div>
}
function Block({kind}){
 return <div className={'th-block th-block-'+kind}>
  {kind==='v'?<div className="th-drive">
   <span className="th-scribble">문장을<br/>연결하는 축<Tail/></span>
   <Pick k="3" label="V 동사" group="v" classes="th-wheel"><Cube kind="v"/><Ground/></Pick>
   <Adverbs rim/>
  </div>:<NounSeat kind={kind}/>}
  {kind!=='o'&&<Plus className="th-plus"/>}
 </div>
}
function Branches(){
 return <div className="th-branchtree">
   <Head h="1"/>
   <Fork className="th-fork"/>
   <div className="th-duo">
     <Pick k="be" group="be" classes="th-eq th-under" label="BE 동사, S = C">
       <span><b>BE 동사</b> <small>~이다</small></span><strong>S = C</strong>
     </Pick>
     <Pick k="action" group="do" classes="th-eq th-under" label="DO 동사, S → O">
       <span><b>DO 동사</b> <small>~하다</small></span><strong>S <Ink box="0 0 43 24" w="2.8"><path d="M3 13Q21 12 40 11M30 3L40 11L30 21"/></Ink> O</strong>
     </Pick>
   </div>
 </div>
}
function Subject(){
 return <section aria-label="S 주어" className="th-column th-s" id="th-area-s">
  <div className="th-upper">
    <Head h="4"/><p>{content[4].core}</p>
    <Funnel place="s"/>
  </div>
  <Block kind="s"/>
  <div className="th-lower th-mods">
    <div className="th-phoneonly"><Pick k="subject" classes="th-under"><strong>S 주어</strong>　주어는 내 안에서 꺼낸 것.</Pick></div>
    <Head h="5"/><p>{content[5].core}</p>
    <Pick k="limit" classes="th-aim th-under"><Target/><span>긴 수식은 장식이 아니라 조준입니다.</span></Pick>
    <Pick k="energy" classes="th-under th-energy"><b>-ing</b> 시키는 쪽 <span>/</span> <b>p.p</b> 당하는 쪽</Pick>
  </div>
 </section>
}
function Verb(){
 return <section aria-label="V 동사" className="th-column th-v" id="th-area-v">
  <div className="th-upper">
    <div className="th-headingart"><Engine/><Head h="3"/></div>
    <p>{content[3].core}</p>
    <Branches/><Flow className="th-flow"/>
  </div>
  <Block kind="v"/>
  <div className="th-lower th-times">
    <Head h="8"/>
    <div className="th-time">
      <Pick k="perfect" classes="th-under th-perfect" label="현재완료 have/has + p.p.">have/has + p.p.</Pick>
      <Pick k="8" classes="th-timeaxis" label="시제 · 과거 현재 미래">
        <Timeline/><span><b>과거</b><b>현재</b><b>미래</b></span>
      </Pick>
    </div>
    <Head h="9"/>
    <div className="th-state">
      <Pick k="be" classes="th-under" group="be">BE 동사</Pick>
      <span>+</span><Pick k="stateAdj" classes="th-piece th-a">형용사</Pick>
    </div>
    <div className="th-forms">
     <Pick k="passive" classes="th-under"><b>p.p</b> ~된 상태</Pick><span>·</span>
     <Pick k="progressive" classes="th-under"><b>-ing</b> ~하고 있는 상태</Pick>
    </div>
  </div>
 </section>
}
function ObjectSide(){
 return <section aria-label="목적어와 보어" className="th-column th-o" id="th-area-o">
  <div className="th-upper">
    <div className="th-mobilearc"><ReturnArc/></div>
    <Head h="2"/>
    <p className="th-axis-text"><Pick k="subject" classes="th-under">주어는 내 안에서 꺼낸 것.</Pick> <Pick k="object" group="o" classes="th-under">목적어는 눈앞에 놓인 것.</Pick></p>
    <Funnel place="o"/>
  </div>
  <Block kind="o"/>
  <div className="th-lower th-objects">
    <div className="th-c" role="group" aria-label="C 보어">
     <Pick k="complement" classes="th-under th-cname" label="C 보어 · 명사와 형용사" group="c"><b>C <span>보어</span></b></Pick>
     <Ink box="0 0 56 58"><path d="M1 30C25 30 16 8 52 8M1 30C25 30 17 50 52 50M45 3L53 8L46 14M44 44L53 50L45 56"/></Ink>
     <span className="th-cparts">
       <Pick k="cNoun" classes="th-piece th-n" label="C 보어 · 명사">명사</Pick>
       <Pick k="cAdj" classes="th-piece th-a" label="C 보어 · 형용사">형용사</Pick>
     </span>
     <Pick k="complement" classes="th-under th-equal" group="c">S = C</Pick>
    </div>
    <Head h="6"/><p>{content[6].core}</p>
    <Adverbs/>
  </div>
 </section>
}
function ReturnArc(){
 return <div className="th-arc"><Arc/><Pick k="4" classes="th-under th-arc-label" label="주어와 목적어의 명사 확장">결국 앞에 본 S(명사) 지도와 똑같습니다!</Pick></div>
}
function Base({print}){
 return <div className="th-bottom">
  <section className="th-join">
   <div><Head h="7"/><p>{content[7].core}</p></div>
   <div className="th-joinroles"><Ink className="th-feed" box="0 0 170 16" preserveAspectRatio="none"><path d="M2 14Q12 4 23 4L168 4V14" /></Ink><ThreeWay/>
     {Object.keys(roles).map(pos=><Pick k={pos+'Join'} key={pos} classes="th-plane" label={roles[pos].name+'절 접속사'}>
       <Ink color="var(--role)" box="0 0 100 36" preserveAspectRatio="none" w="2.2">
        <path d="M2 34L12 2Q55 1 98 2L88 34Q47 35 2 34Z" fill="currentColor" fillOpacity=".12"/>
       </Ink><b>{roles[pos].name}절{pos==='adj'&&<small>{relativeWords}</small>}</b>
     </Pick>)}
   </div>
  </section>
  <section className="th-last">
    <Book/><div><Head h="10"/><p>문법은 암기가 아니다. 설계도다.</p></div>
  </section>
  {print&&<PrintControl/>}
  <div className="th-sign" lang="en">UK TIGER<Ink box="0 0 130 15"><path d="M4 8Q74 0 126 6M40 12Q73 7 99 8"/></Ink></div>
 </div>
}
function CompactNav(){
 const {active:filter}=useContext(Board)
 const [active,setActive]=useState('s')
 useEffect(()=>{
  const measure=()=>{
   const wentBy=areaLabels.filter(([id])=>document.getElementById('th-area-'+id)?.getBoundingClientRect().top<160)
   setActive(wentBy.at(-1)?.[0]??'s')
  }
  measure()
  window.addEventListener('scroll',measure,{passive:true})
  window.addEventListener('resize',measure)
  return ()=>{ window.removeEventListener('scroll',measure);window.removeEventListener('resize',measure) }
 },[])
 return <nav className="th-jump" aria-label="지도 위치">
   {areaLabels.map(([id,label],i)=><div key={id}>
     <button type="button" data-pos={roles[filter]?filter:undefined} data-match={inArea(filter,id)||undefined} aria-current={active===id?'location':undefined} onClick={()=>{
       const area=document.getElementById('th-area-'+id)
       area.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'})
       if (document.activeElement?.matches(':focus-visible')) area.querySelector('h2 button').focus({preventScroll:true})
     }}><Cube kind={id}/><b>{label}</b></button>
     {i<2?<Plus/>:<i className="th-stop" aria-hidden="true"/>}
   </div>)}
 </nav>
}
export default function GrammarBoard({initialLevel='ms', onLevelChange, onPractice, showPrint=true}){
 const [level,updateLevel]=useState(()=>levels.some(l=>l[0]===initialLevel)?initialLevel:'ms')
 const [node,setNode]=useState(null)
 const [focal,setFocal]=useState(null)
 const [pin,setPin]=useState(null)
 const [reading,setReading]=useState(null)
 const returning=useRef(false)
 const [modal,setModal]=useState(()=>typeof window==='undefined'||matchMedia('(max-width:1179px)').matches)
 const trigger=useRef(null),panelId=useId(),root=useRef(null)
 const setLevel=key=>{updateLevel(key);onLevelChange?.(key)}
 useEffect(()=>{
   const media=window.matchMedia('(max-width:1179px)')
   const changed=()=>setModal(media.matches)
   media.addEventListener('change',changed)
   return ()=>media.removeEventListener('change',changed)
 },[])
 const restore=target=>{
   returning.current=true
   requestAnimationFrame(()=>{
     const el=target?.getClientRects().length?target:root.current?.querySelector('.th-head button')
     el?.focus({preventScroll:true})
     const box=el?.getBoundingClientRect()
     if (box&&(box.top<0||box.bottom>innerHeight)) el.scrollIntoView({block:'center'})
     returning.current=false
   })
 }
 const close=()=>{
   setNode(null);setFocal(null);setPin(null)
   if(node) restore(trigger.current)
 }
 const toggle=(value,el)=>{
   if(node){setNode(null);restore(el)}
   setFocal(null);setPin(p=>p===value?null:value)
 }
 const preview=info=>({
   onPointerEnter:e=>{if(e.pointerType==='mouse'&&!node)setFocal(info)},
   onPointerLeave:()=>setFocal(null),
   onFocus:e=>{if(!returning.current&&!node&&e.currentTarget.matches(':focus-visible'))setFocal(info)},
   onBlur:()=>setFocal(null)
 })
 const choose=(origin,target,place)=>{
   if (target) {
     if (node&&target===trigger.current&&node.origin===origin){close();return}
     trigger.current=target
   }
   const meta=concepts[origin]
   setFocal(null);setPin(null)
   const next=extraLesson(origin)||lesson(meta?.lesson||origin)
   const keepArea=!target&&node?.id===next.id&&[4,5].includes(next.id)&&['s','o'].includes(node.place)
   setReading(null)
   setNode({...next,origin,place:place??(keepArea?node?.place:meta?.slot)})
 }
 useLayoutEffect(()=>{
   if(!node&&!pin&&!focal)return
   const onEsc=e=>{if(e.key==='Escape'&&!(modal&&node)){e.preventDefault();close()}}
   window.addEventListener('keydown',onEsc)
   return ()=>window.removeEventListener('keydown',onEsc)
 },[node,modal,pin,focal])
 const scene=sceneFor(node,reading)
 const active=node?scene?.pos:pin||focal?.filter
 const adverbFilter=!node&&active==='adv'&&(pin==='adv'||!focal?.key)
 const demo=useDemo()
 const flight=place=>node?(scene.pos==='noun'&&scene.area===place?scene.form:undefined):
   (place==='s'&&!active?demo.form:undefined)
 const [printing,setPrinting]=useState(false)
 useEffect(()=>{
   const before=()=>setPrinting(true), after=()=>setPrinting(false)
   window.addEventListener('beforeprint',before)
   window.addEventListener('afterprint',after)
   return ()=>{window.removeEventListener('beforeprint',before);window.removeEventListener('afterprint',after)}
 },[])
 const links=active?[]:topicGroups[node?.key??focal?.key]??[]
 return <Board.Provider value={{node,choose,level,setLevel,preview,active,pin,toggle,links,panelId,modal,scene,demo,flight,adverbFilter}}>
  <div ref={root} className={'th-page'+(node&&!modal?' th-docked':'')}>
   <div className="th-paper" data-links={links.join(' ')} data-filter={!printing&&active||undefined} data-intro={demo.intro||undefined} data-shape={scene?.form}
     data-slot={scene?.area||undefined}
     data-head={node&&reading?.modifies||undefined}>
    <div className="th-inner">
     <Header print={showPrint} onPractice={onPractice}/>
     <CompactNav/>
     <Key phone/>
     <ReturnArc/>
     <main className="th-grid" aria-label="영문법 한 장 지도">
       <Subject/><Verb/><ObjectSide/>
     </main>
     <Base print={showPrint}/>
    </div>
   </div>
   {node&&<Notes key={modal?'sheet':'dock'} {...{node,level,setLevel,choose,modal,panelId,close,setReading}}/>}
  </div>
 </Board.Provider>
}
