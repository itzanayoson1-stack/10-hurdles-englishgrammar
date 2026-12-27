import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import content from './content.json'
import {lesson,levels,two} from './lessons'
import {Icon,Ink,Glyph,Cube,Plus,Arc,Fork,Orbits,Flow,Tail,Engine,Target,Timeline,Book,ThreeWay} from './Ink'
import Notes from './Notes'
import {roles,forms,concepts,hits,inArea} from './map'
import './board.css'
import './compare.css'

const Board=createContext(null)
const areaLabels=[['s','주어'],['v','동사'],['o','목적어 · 보어']]
const topicGroups={
  be:['be','c'],action:['do','o'], '9':['be','cAdj'],passive:['be','cAdj'],progressive:['be','cAdj'],complement:['c','be']
}
function Filter({value,short=false}){
  const {preview,pin,toggle,active,node}=useContext(Board)
  const field=forms[value]||roles[value]
  const name=field.name+(field.sign?' ('+field.sign+')':'')
  return <button type="button" className={'th-filter'+(short?' th-mark':'')} data-pos={roles[value]?value:undefined}
     title={name} aria-label={name} aria-pressed={!node&&pin===value}
     data-match={active===value||undefined}
     {...preview({filter:value})}
     onClick={e=>toggle(value,e.currentTarget)}>
    {forms[value]?<Glyph form={value}/>:<i aria-hidden="true"/>}{!short&&field.name}
  </button>
}
function Key({phone=false}){
 return <div className={'th-key '+(phone?'th-key-mobile':'th-key-main')}>
   <div role="group" aria-label="품사">{Object.keys(roles).map(k=><Filter value={k} key={k}/>)}</div>
   <div role="group" aria-label="형태">{Object.keys(forms).map(k=><Filter value={k} key={k}/>)}</div>
 </div>
}
function Pick({k,classes='',children,label,group='',badge=false,place,...attrs}){
  const {node,choose,preview,panelId,modal,active,links}=useContext(Board)
  const id=String(k), info=concepts[id], key=info?.lesson||id
  const chosen=node?.origin===id && (!place||place===node.place)
  const focus=hits(active,info), related=links.includes(group), form=badge&&info?.form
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
  if(form) return <div {...outer}>
    <button type="button" className="th-topic" {...control}>{children}</button>
    <Filter value={form} short/>
  </div>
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
    {onPractice&&<button type="button" className="th-training" onClick={onPractice}>허들 연습</button>}
  </div>
 </header>
}
function Orbit({right=false}){
 const {active}=useContext(Board)
 const place=right?'목적어':'주어'
 return <div className={'th-orbit '+(right?'th-east':'th-west')}>
   <Orbits active={active}/>
   {['clause','phrase','word'].map((form,i)=>{
     const {name,sign,note}=forms[form]
     const topic=form==='clause'?(right?'nounO':'nounS'):form
     return <Pick key={topic} k={topic} place={right?'o':'s'} badge
             label={place+' 자리의 '+name+' ('+sign+')'+(note?' '+note:'')} classes={'th-orb th-orb-'+i}>
       <span><b>{name}</b> ({sign})</span>{note&&<small>{note}</small>}
     </Pick>
   })}
 </div>
}
function Chain({small=false}){
 return <div className={'th-chain '+(small?'th-small':'')} role="group" aria-label={(small?'목적어':'주어')+' 자리의 명사와 수식어'}>
   <Pick k="participle" badge place={small?'o':'s'} classes="th-piece th-a"><b>분사</b>{!small&&<small>형용사 단어</small>}</Pick>
   <Pick k={small?'object':'4'} classes="th-piece th-n"><b>명사</b></Pick>
   <Pick k="adjPhrase" badge place={small?'o':'s'} classes="th-piece th-a"><b>{small?'형용사구':<>분사+<wbr/>나머지 말</>}</b>{!small&&<small>형용사구</small>}</Pick>
   <Pick k="adjClause" badge place={small?'o':'s'} group="adjClause" classes="th-piece th-a"><b>{small?'형용사절':<>who/which/<wbr/>that+절</>}</b>{!small&&<small>형용사절</small>}</Pick>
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
function Block({kind}){
 const [key,aria,group]=kind==='s'?['subject','S 주어','s']:kind==='v'?['3','V 동사','v']:['object','빈칸 · O 목적어와 C 보어','o']
 return <div className={'th-block th-block-'+kind}>
  <div className="th-box">
    <Pick k={key} group={group} label={aria} classes="th-big"><Cube kind={kind}/></Pick>
    {kind==='v'&&<Pick k="6" classes="th-piece th-d th-adv" group="adverb">부사</Pick>}
    <span className="th-scribble">{kind==='v'?<>문장을<br/>연결하는 축</>:kind==='s'?<>여긴 명사만<br/>들어옴</>:<><b>O(목적어)</b><br/>C(보어)</>}<Tail/></span>
  </div>
  {kind!=='o'&&<Plus className="th-plus"/>}
 </div>
}
function Subject(){
 return <section aria-label="S 주어" className="th-column th-s" id="th-area-s">
  <div className="th-upper">
    <Head h="4"/><p>{content[4].core}</p>
    <Orbit/><Flow className="th-flow"/>
  </div>
  <Block kind="s"/>
  <div className="th-lower th-mods">
    <div className="th-phoneonly"><Pick k="subject" classes="th-under"><strong>S 주어</strong>　주어는 내 안에서 꺼낸 것.</Pick></div>
    <Flow up className="th-to-s"/><Chain/>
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
    <Orbit right/><Flow className="th-flow"/>
  </div>
  <Block kind="o"/>
  <div className="th-lower th-objects">
    <div className="th-chain-o"><Pick k="object" classes="th-under th-letter">O</Pick><Chain small/></div>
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
    <div className="th-chain th-advchain">
     <Pick k="advWord" badge classes="th-piece th-d">부사 단어</Pick><Pick k="advPhrase" badge classes="th-piece th-d">부사구</Pick><Pick k="advClause" badge group="advClause" classes="th-piece th-d">부사절</Pick>
    </div>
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
     <Pick k="nounJoin" badge classes="th-piece th-n" label="명사절 접속사">명사절</Pick>
     <Pick k="adjJoin" badge classes="th-piece th-a" label="형용사절 접속사">형용사절</Pick>
     <Pick k="advJoin" badge classes="th-piece th-d" label="부사절 접속사">부사절</Pick>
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
     {i<2&&<Plus/>}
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
   const next=lesson(meta?.lesson||origin)
   const keepArea=!target&&node?.id===next.id&&[4,5].includes(next.id)
   setReading(null)
   setNode({...next,origin,place:place??(keepArea?node?.place:meta?.slot)})
 }
 useLayoutEffect(()=>{
   if(!node&&!pin&&!focal)return
   const onEsc=e=>{if(e.key==='Escape'&&!(modal&&node)){e.preventDefault();close()}}
   window.addEventListener('keydown',onEsc)
   return ()=>window.removeEventListener('keydown',onEsc)
 },[node,modal,pin,focal])
 const active=node?(concepts[node.origin]?.pos||reading?.pos):pin||focal?.filter
 const links=active?[]:topicGroups[node?.key??focal?.key]??[]
 return <Board.Provider value={{node,choose,level,setLevel,preview,active,pin,toggle,links,panelId,modal}}>
  <div ref={root} className={'th-page'+(node&&!modal?' th-docked':'')}>
   <div className="th-paper" data-links={links.join(' ')} data-filter={active||undefined}
     data-slot={node&&(reading?.slot==='real'?'s':reading?.slot)||undefined}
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
