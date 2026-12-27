import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Icon,Glyph} from './Ink'
import data from './content.json'
import {levels,two} from './lessons'
import {concepts,forms,positions,roles} from './map'
import {readings} from './reading'
import {articleFor} from './links'

// Controls pair related concepts directly, even if a bottom sheet covers their position on the map.
const groups=[
  [['subject','S 주어'],['object','O 목적어'],['complement','C 보어']],
  [['be','BE 동사'],['action','DO 동사']],
  [['nounJoin','명사절'],['adjJoin','형용사절'],['advJoin','부사절']],
  [['advWord','부사 단어'],['advPhrase','부사구'],['advClause','부사절']],
  [['passive','p.p'],['progressive','-ing']],
  [['participle','분사'],['adjPhrase','형용사구'],['adjClause','형용사절'],['adjPair','구·절 비교']]
]
function tabs(node){
 const {id,key}=node
 if(id===4&&key!=='limit')return [
   ['word','단어'],['phrase','구'],[key==='nounO'||node.place==='o'?'nounO':'nounS','절'],['nounPair','구·절 비교']
 ]
 const anchor=({5:'participle',6:'advWord',7:'nounJoin'})[key]||key
 return groups.find(group=>group.some(i=>i[0]===anchor))
}
const roleText=pos=>roles[pos].name+(pos==='noun'?'':' 역할')
const hintName=h=>h.pos==='noun'?(h.form==='word'?'명사 단어':('명사'+forms[h.form].name)):roles[h.pos].name+(h.form==='word'?' 단어':forms[h.form].name)
function Mini({node,hint}){
 const info=concepts[node.origin]||{}
 const pos=hint?.pos||info.pos
 const slot=hint?.slot||info.slot||(info.pos==='noun'?node.place:undefined)
 const focus=slot==='real'?'s':slot
 const noun=pos==='noun',adj=pos==='adj',adv=pos==='adv'
 const cell=id=><b data-match={noun&&id!=='v'||adj&&id==='c'||!pos&&id===focus||undefined}
   data-target={adj&&['s','o'].includes(id)||adv&&id==='v'&&(!hint?.modifies||hint.modifies==='동사')||undefined}
   data-here={id===focus||undefined} key={id}>{id.toUpperCase()}</b>
 return <div className="th-mini" data-pos={pos} role="img"
   aria-label={[pos&&roles[pos].name,positions[slot]||'S 주어, V 동사, O 목적어, C 보어'].filter(Boolean).join(' · ')}>
   {cell('s')}<i>+</i>{cell('v')}{adv&&<span>부사</span>}<i>+</i>
   <div>{cell('o')}<i>/</i>{cell('c')}</div>
 </div>
}
function Chunk({part,folded,onChange,onFocus}){
 const {hint,text}=part
 const name=roleText(hint.pos)
 const action=folded?'펼치기':'접기'
 return <span className="th-chunk" role="button" tabIndex={0} data-pos={hint.pos} aria-pressed={folded}
   lang={folded?'ko':'en'} title={hintName(hint)+' · '+action} aria-label={text+' · '+hintName(hint)+' '+action}
   onFocus={onFocus} onClick={onChange} onKeyDown={e=>{
     if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)onChange()}
   }}>{folded?<span className="th-folded">{name}</span>:text}</span>
}
function Row({row,showKo,takeaway,source,folded,toggle,activate}){
 const hints=row.parts.filter(p=>p.hint)
 const hint=hints.length===1?hints[0].hint:null
 return <li onPointerEnter={e=>{if(e.pointerType==='mouse'&&hint)activate(hint)}}>
    {(source||hint)&&<div className="th-row-source">
      {source&&<b>H{two(row.id.split('.')[0])}</b>}
      {hint&&<><span><Glyph form={hint.form}/>{hintName(hint)}</span>
       {hint.slot&&<span>{positions[hint.slot]}</span>}
       {hint.head&&<span className="th-headword">{hint.modifies||'명사'} {hint.modifies!=='문장'&&<b lang="en">{hint.head}</b>}</span>}
      </>}
    </div>}
    <div className="th-en" lang={takeaway?'ko':'en'}>{row.parts.map((part,i)=>{
       const id=row.id+'-'+i
       if(part.hint)return <Chunk part={part} folded={folded.has(id)} key={i} onFocus={()=>activate(part.hint)}
          onChange={()=>{activate(part.hint);toggle(id)}}/>
       if(part.target)return <span className="th-target" key={i}>{part.text}</span>
       return part.hit?<mark key={i}>{part.text}</mark>:part.text
    })}</div>
    {showKo&&<p className="th-ko">{row.ko}</p>}
 </li>
}
export default function Notes({node,level,setLevel,modal,panelId,choose,close,setReading}){
 const panel=useRef(),scroll=useRef(),title=useRef()
 const [showKo,setShowKo]=useState(true)
 const [all,setAll]=useState(false)
 const id=node.id, th=data[id]
 const url=articleFor(id,node.key)
 const compare=tabs(node)
 const [folded,setFolded]=useState(new Set())
 const [focus,setFocus]=useState(null)
 const entire=all&&node.label
 const rows=readings(data,node,level,entire)
 const chunks=rows.flatMap(row=>row.parts.flatMap((part,i)=>part.hint?[row.id+'-'+i]:[]))
 const closed=chunks.length>0&&chunks.every(k=>folded.has(k))
 const firstHint=rows[0]?.parts.find(p=>p.hint)?.hint
 const hint=focus||(!entire&&node.label?firstHint:null)
 useLayoutEffect(()=>setReading(hint),[hint?.slot,hint?.pos,hint?.modifies,node.key])
 const source=!entire&&(node.key==='complement'||node.key.startsWith('noun'))
 const toggle=key=>setFolded(old=>{
   const next=new Set(old)
   if(next.has(key))next.delete(key);else next.add(key)
   return next
 })
 useLayoutEffect(()=>{setFolded(new Set());setFocus(null)},[node,level,all])
 const Shell=modal?'dialog':'aside'
 useLayoutEffect(()=>{
   if(!modal)return
   const el=panel.current
   const old=document.body.style.overflow
   el.showModal()
   document.body.style.overflow='hidden'
   return ()=>{el.close();document.body.style.overflow=old}
 },[modal])
 useLayoutEffect(()=>{
   setAll(false)
   title.current.focus({preventScroll:true})
   scroll.current.scrollTop=0
 },[node])
 useEffect(()=>{scroll.current.scrollTop=0},[level])
 function onBackdrop(e){
  if(e.target!==panel.current)return
  const box=e.target.getBoundingClientRect()
  if(e.clientY<box.top||e.clientX<box.left||e.clientX>box.right)close()
 }
 return <Shell id={panelId} className={'th-panel '+(modal?'th-sheet':'th-side')} ref={panel} aria-labelledby={panelId+'-heading'}
    onCancel={e=>{e.preventDefault();close()}} onClick={modal?onBackdrop:undefined}>
    <div className="th-cap">
      <div className="th-notetitle"><b>HURDLE {two(id)}</b><span>UK TIGER의 관점</span></div>
      <button type="button" aria-label="예문 닫기" className="th-x" onClick={close}><Icon name="close" size={24}/></button>
      <h2 id={panelId+'-heading'} ref={title} tabIndex="-1">{th.title}</h2>
      {modal&&<Mini node={node} hint={hint}/>}
      <div className="th-levellist" role="group" aria-label="레벨별 예문">
        {levels.map(([k,emoji,kor,en])=><button type="button" key={k} aria-pressed={level===k} onClick={()=>setLevel(k)} title={en} aria-label={kor+' '+en}><span aria-hidden="true">{emoji}</span> {kor}</button>)}
      </div>
    </div>
    <div ref={scroll} className="th-read" key={node.key}>
      <p className="th-core">{th.core}</p>
      <details className="th-theory">
       <summary>이론 원문 <Icon name="down" size={16}/></summary>
       <p>{th.body}</p>
       <b>{levels.find(l=>l[0]===level)[3]}</b>
       <p>{th.summary[level]}</p>
      </details>
      {compare&&<div className="th-compare" role="group" aria-label="개념 비교">
       {compare.map(([key,label])=><button type="button" key={key} aria-pressed={key===node.key&&!entire}
          onClick={()=>{if(key===node.key)setAll(false);else choose(key)}}>
          {id===4&&concepts[key]?.form&&<Glyph form={concepts[key].form}/>}{label}
       </button>)}
      </div>}
      {url&&<a className="th-article" href={url} target="_blank" rel="noreferrer noopener">상세 노트 해설 <Icon name="out" size={17}/></a>}
      <div className="th-rowcap">
        <h3 aria-live="polite">{entire?'전체 예문':(compare?'예문':node.label)||(id===10?'정리':'예문')} <span>{rows.length}</span></h3>
        {chunks.length>0&&<button type="button" className="th-fold" aria-pressed={closed}
          onClick={()=>setFolded(closed?new Set():new Set(chunks))}>{closed?'문장 펼치기':'문장 접기'}</button>}
        <button type="button" onClick={()=>setShowKo(v=>!v)} aria-pressed={showKo}>{showKo?'해설 가리기':'해설 보기'}</button>
      </div>
      <ol className="th-rows">{rows.map(r=><Row row={r} key={r.id} showKo={showKo} takeaway={id===10} source={source} folded={folded} toggle={toggle} activate={setFocus}/>)}</ol>
      {node.label&&<button type="button" className="th-more" onClick={()=>{setAll(a=>!a);scroll.current.querySelector(".th-compare, .th-rowcap")?.scrollIntoView({block:"nearest"})}}>
        {entire?'← '+node.label:'H'+two(id)+' 전체 예문'} <Icon size={15} name={entire?'up':'down'}/>
      </button>}
    </div>
    <nav className="th-prevnext" aria-label="허들 이동">
      <button type="button" disabled={id===1} onClick={()=>choose(String(id-1))}><Icon name="left" size={18}/> 이전</button>
      <span>{two(id)} / 10</span>
      <button type="button" disabled={id===10} onClick={()=>choose(String(id+1))}>다음 <Icon name="right" size={18}/></button>
    </nav>
 </Shell>
}
