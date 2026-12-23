import {useState,useEffect} from 'react'
import {seed,PROJECTS,TODAY} from './data'
const COLOR={vacant:'border-2 border-dashed border-line',booked:'bg-amber-500 text-black',sold:'bg-emerald-700 text-white',rented:'bg-blue-700 text-white'}
const BN={vacant:'খালি',booked:'বুকড',sold:'বিক্রিত',rented:'ভাড়া',pending:'অপেক্ষমাণ',approved:'অনুমোদিত',rejected:'বাতিল'}
const PERMS={view:['View project','প্রকল্প দেখা'],status:['Update unit status','ইউনিটের অবস্থা বদল'],expense:['Submit expense','খরচ জমা'],pay:['Record payment','পেমেন্ট গ্রহণ']}
const NEXT={vacant:['booked','rented','sold'],booked:['sold','vacant'],rented:['vacant'],sold:[]}
function Count({v,fmt}){
 const [n,setN]=useState(0)
 useEffect(()=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return setN(v);let raf,t0;const from=n,step=t=>{t0??=t;const k=Math.min(1,(t-t0)/700);setN(from+(v-from)*(1-(1-k)**3));if(k<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step);return()=>cancelAnimationFrame(raf)},[v])
 return fmt(n)
}
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0)

export default function App(){
 const [db,setDb]=useState(seed),[bn,setBn]=useState(false),[role,setRole]=useState('owner'),[tab,setTab]=useState('overview')
 const [pid,setPid]=useState(0),[uid,setUid]=useState(null),[receipt,setReceipt]=useState(null),[msg,setMsg]=useState(''),[sent,setSent]=useState({})
 const t=(e,b)=>bn?b:e
 const num=n=>Math.round(n).toLocaleString(bn?'bn-BD':'en-IN'), tk=n=>(n<0?'−':'')+'৳'+num(Math.abs(n))
 const pname=i=>t(PROJECTS[i].en,PROJECTS[i].bn), st=s=>bn?BN[s]:s[0].toUpperCase()+s.slice(1)
 const toast=m=>{setMsg(m);setTimeout(()=>setMsg(''),2800)}
 const demo=()=>toast(t('Demo: this feature is not built yet.','ডেমো: এই ফিচারটি এখনো তৈরি হয়নি।'))
 const stats=i=>{
  const us=db.units.filter(u=>u.pid===i), h=us.flatMap(u=>u.history)
  const paid=sum(h.filter(x=>x.paid),x=>x.amt), non=sum(us,u=>u.dep.non), held=sum(us,u=>u.dep.ref+u.dep.adj)
  const expense=sum(db.expenses.filter(e=>e.pid===i&&e.status==='approved'),e=>e.amt)
  return{income:paid+non,expense,profit:paid+non-expense,cash:paid+non+held-expense,dues:sum(h.filter(x=>!x.paid&&x.due<=TODAY),x=>x.amt),held}
 }
 const LABELS={income:t('Income','আয়'),expense:t('Expense','খরচ'),cash:t('Cash in hand','নগদ'),profit:t('Profit','লাভ'),dues:t('Dues','বকেয়া'),held:t('Deposits held','জমা আমানত')}
 const lines=db.units.flatMap(u=>u.history.map(x=>({...x,u})))
 const roleOf=n=>db.roles.find(r=>r.name===n)
 const me=role==='pm'?roleOf('Project Manager'):role==='acc'?roleOf('Accountant'):null
 const can=p=>!me||me.perms.includes(p), mine=me?me.projects:[0,1,2]
 const cur=mine.includes(pid)?pid:mine[0]
 const patchUnit=(id,f)=>setDb(d=>({...d,units:d.units.map(u=>u.id===id?{...u,...f(u)}:u)}))
 const decide=(id,status)=>{const e=db.expenses.find(x=>x.id===id);log_((status==='approved'?t('Approved ','অনুমোদন '):t('Rejected ','বাতিল '))+e.title+' '+tk(e.amt));setDb(d=>({...d,expenses:d.expenses.map(e=>e.id===id?{...e,status}:e)}))}

 const Tabs=({items,value,set})=><div className="flex gap-2 overflow-x-auto pb-1">{items.map(([k,l])=><button key={k} data-role={k} onClick={()=>set(k)} className={'whitespace-nowrap '+(value===k?'btn':'ghost')}>{l}</button>)}</div>
 const Stats=({s})=><div className="grid grid-cols-2 gap-3 md:grid-cols-3">{Object.keys(LABELS).map(k=><div key={k} className="box stat"><div className="text-sm text-mute">{LABELS[k]}</div><div className={'text-lg font-bold md:text-2xl '+(s[k]<0||k==='dues'?'text-red-600':'')}><Count v={s[k]} fmt={tk}/></div></div>)}</div>
 const building=()=><div className="box">
  <h2 className="font-bold">{pname(cur)}</h2><p className="mb-3 text-sm text-mute">{PROJECTS[cur].area}</p>
  <div className="mx-auto max-w-xl border-x-4 border-t-8 border-b-8 border-ink/70 p-2">{[6,5,4,3,2,1].map(f=><div key={f} className="mb-1 grid grid-cols-4 gap-1">{db.units.filter(u=>u.pid===cur&&u.floor===f).map(u=><button key={u.id} onClick={()=>setUid(u.id)} className={'unit h-14 cursor-pointer rounded-md text-sm '+COLOR[u.status]}><b>{u.no}</b><br/>{st(u.status)}</button>)}</div>)}</div>
  <div className="mt-3 flex flex-wrap gap-3 text-sm">{Object.keys(COLOR).map(s=><span key={s} className="flex items-center gap-1"><i className={'h-3 w-3 '+COLOR[s]}/>{st(s)}: {num(db.units.filter(u=>u.pid===cur&&u.status===s).length)}</span>)}</div></div>
 const expenses=(list,approve)=><div className="box"><h2 className="font-bold">{t('Expenses','খরচ')}</h2>{[...list].sort((a,b)=>(b.status==='pending')-(a.status==='pending')).map(e=><div key={e.id} className="row"><div><b>{e.title}</b><div className="text-sm text-mute">{pname(e.pid)}, {e.date}</div></div><div className="flex items-center gap-2"><b>{tk(e.amt)}</b>{approve&&e.status==='pending'?<><button className="btn" data-approve={e.id} onClick={()=>decide(e.id,'approved')}>{t('Approve','অনুমোদন')}</button><button className="ghost" onClick={()=>decide(e.id,'rejected')}>{t('Reject','বাতিল')}</button></>:<span className="text-sm text-mute">{st(e.status)}</span>}</div></div>)}</div>

 const owner=()=>{
  const all=[0,1,2].map(stats), total=Object.fromEntries(Object.keys(LABELS).map(k=>[k,sum(all,s=>s[k])])), max=Math.max(1,...all.flatMap(s=>[s.income,s.expense]))
  const pending=db.expenses.filter(e=>e.status==='pending').length
  return <>
    {tab==='overview'&&<>{needs()}{Stats({s:total})}
   <div className="flex h-10 text-sm font-bold text-white">{[[total.profit,'#1f7a5a',LABELS.profit],[total.held,'#7a4bb3',LABELS.held]].map(([v,c,l])=><div key={l} className="grow1 flex items-center overflow-hidden whitespace-nowrap px-2" style={{flexGrow:Math.max(v,1),flexBasis:0,background:c}}>{l} {tk(v)}</div>)}</div>
   <p className="text-sm text-mute">{t('Cash = profit + refundable and adjustable deposits. Those deposits are not profit.','নগদ = লাভ + ফেরতযোগ্য ও সমন্বয়যোগ্য আমানত। এই আমানত লাভ নয়।')}</p>
   <div className="box"><h2 className="mb-2 font-bold">{t('Earnings by project','প্রকল্পভিত্তিক আয়')}</h2>{PROJECTS.map((p,i)=><button key={i} onClick={()=>{setPid(i);setTab('project')}} className="mb-3 block w-full cursor-pointer text-left"><b>{pname(i)}</b>{[['income','bg-brand'],['expense','bg-amber-500'],['profit','bg-blue-700']].map(([k,c])=><div key={k} className="flex items-center gap-2 text-xs"><span className="w-12">{LABELS[k]}</span><div className="flex-1"><div className={'bar h-3 rounded-full '+(all[i][k]<0?'bg-red-600':c)} style={{width:Math.min(100,Math.abs(all[i][k])/max*100)+'%'}}/></div><span className="w-24 text-right">{tk(all[i][k])}</span></div>)}</button>)}</div>{chart()}{feed()}</>}
  {tab==='project'&&<>{Tabs({value:cur,set:setPid,items:PROJECTS.map((p,i)=>[i,pname(i)])})}{Stats({s:all[cur]})}{building()}</>}
  {tab==='dues'&&<div className="box"><h2 className="font-bold">{t('Due list','বকেয়া তালিকা')}</h2>{lines.filter(x=>!x.paid&&x.due<=TODAY).map(x=><div key={x.id} className="row"><button className="cursor-pointer text-left" onClick={()=>setUid(x.u.id)}><b>{x.u.cust}</b><div className="text-sm text-mute">{pname(x.u.pid)} {x.u.no}, {x.label} · <b className="text-red-600">{num(Math.round((new Date(TODAY)-new Date(x.due))/864e5))} {t('days late','দিন দেরি')}</b></div></button><div className="flex items-center gap-2"><b className="text-red-600">{tk(x.amt)}</b><button className="btn" disabled={sent[x.id]} onClick={()=>setRemind(x)}>{sent[x.id]?t('Sent ✓','পাঠানো ✓'):t('Send reminder','রিমাইন্ডার পাঠান')}</button></div></div>)}</div>}
  {tab==='exp'&&expenses(db.expenses,true)}
  {tab==='staff'&&staff()}
  </>
 }
 const [draft,setDraft]=useState({name:'',perms:['view'],projects:[]})
 const flip=(k,v)=>setDraft(d=>({...d,[k]:d[k].includes(v)?d[k].filter(x=>x!==v):[...d[k],v]}))
 const saveRole=()=>{
  const name=draft.name.trim()
  if(!name||!draft.projects.length)return toast(t('Enter a role name and pick a project.','রোলের নাম ও প্রকল্প দিন।'))
  setDb(d=>({...d,roles:[...d.roles.filter(r=>r.name!==name),{...draft,name}]}));setDraft({name:'',perms:['view'],projects:[]});toast(t('Role saved','রোল সেভ হয়েছে'))
 }
 // plain function, not a component, so typing keeps focus
 const staff=()=><><div className="box"><h2 className="font-bold">{t('Staff','স্টাফ')}</h2>{db.staff.map((s,i)=><div key={s.name} className="row"><span>{s.name}</span><select aria-label="Role" className="field !w-48" value={s.role} onChange={e=>setDb(d=>({...d,staff:d.staff.map((x,j)=>j===i?{...x,role:e.target.value}:x)}))}><option value="">{t('No role','রোল নেই')}</option>{db.roles.map(r=><option key={r.name}>{r.name}</option>)}</select></div>)}<button className="ghost mt-2" onClick={demo}>{t('Invite staff','স্টাফ আমন্ত্রণ')}</button></div>
  <div className="box"><h2 className="font-bold">{t('Roles (tap to edit)','রোল (এডিট করতে চাপুন)')}</h2><div className="my-2 flex flex-wrap gap-2">{db.roles.map(r=><button key={r.name} className="ghost" onClick={()=>setDraft(r)}>{r.name}</button>)}</div>
  <input className="field" placeholder={t('New role name','নতুন রোলের নাম')} value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/>
  <div className="my-3 grid gap-3 sm:grid-cols-2"><fieldset><legend className="font-medium">{t('Permissions','অনুমতি')}</legend>{Object.entries(PERMS).map(([k,v])=><label key={k} className="block"><input type="checkbox" checked={draft.perms.includes(k)} onChange={()=>flip('perms',k)}/> {t(...v)}</label>)}</fieldset><fieldset><legend className="font-medium">{t('Assigned projects','নির্ধারিত প্রকল্প')}</legend>{[0,1,2].map(i=><label key={i} className="block"><input type="checkbox" checked={draft.projects.includes(i)} onChange={()=>flip('projects',i)}/> {pname(i)}</label>)}</fieldset></div>
  <button className="btn" onClick={saveRole}>{t('Save role','রোল সেভ করুন')}</button></div></>

 const [exp,setExp]=useState({title:'',amt:''})
 const submit=()=>{
  const amt=Number(exp.amt)
  if(!exp.title.trim()||!(amt>0))return toast(t('Enter a description and amount.','বিবরণ ও টাকার পরিমাণ দিন।'))
  const status=amt>200000?'pending':'approved'
  log_(t('Submitted expense: ','খরচ জমা: ')+exp.title+' '+tk(amt)+(status==='pending'?t(' (needs approval)',' (অনুমোদন লাগবে)'):''))
  setDb(d=>({...d,expenses:[{id:'E'+Date.now(),pid:cur,title:exp.title.trim(),amt,status,date:TODAY},...d.expenses]}));setExp({title:'',amt:''})
  toast(status==='pending'?t('Sent to owner for approval','মালিকের অনুমোদনের জন্য পাঠানো হলো'):t('Expense recorded','খরচ যুক্ত হলো'))
 }
 const manager=()=><>{Tabs({value:cur,set:setPid,items:mine.map(i=>[i,pname(i)])})}{tab!=='exp'&&building()}
  {tab==='exp'&&can('expense')&&<div className="box grid gap-2 sm:grid-cols-[2fr_1fr_auto]"><input className="field" placeholder={t('Expense description','খরচের বিবরণ')} value={exp.title} onChange={e=>setExp({...exp,title:e.target.value})}/><input className="field" type="number" placeholder={t('Amount (BDT)','টাকা')} value={exp.amt} onChange={e=>setExp({...exp,amt:e.target.value})}/><button className="btn" data-tour="submit" onClick={submit}>{t('Submit expense','খরচ জমা দিন')}</button><p className="text-sm text-mute sm:col-span-3">{t('Above ৳2,00,000 needs owner approval.','৳২,০০,০০০-এর বেশি হলে মালিকের অনুমোদন লাগবে।')}</p></div>}
  {tab==='exp'&&expenses(db.expenses.filter(e=>e.pid===cur))}</>

 const [method,setMethod]=useState({})
 const receive=x=>{
  const m=method[x.id]||'Cash', paid={no:'MR-'+(2000+lines.filter(l=>l.paid).length),date:TODAY,method:m}
  if(m==='Advance'&&x.u.dep.adj<x.amt)return toast(t('Not enough adjustable advance.','সমন্বয়যোগ্য অগ্রিম যথেষ্ট নয়।'))
  patchUnit(x.u.id,u=>({history:u.history.map(h=>h.id===x.id?{...h,paid}:h),dep:m==='Advance'?{...u.dep,adj:u.dep.adj-x.amt}:u.dep}))
  log_(t('Received ','গ্রহণ ')+tk(x.amt)+' '+x.u.cust+' ('+m+')')
  setReceipt({uid:x.u.id,lid:x.id})
 }
 const accountant=()=>{const list=lines.filter(x=>mine.includes(x.u.pid));return <>
  <div className="box"><h2 className="font-bold">{t('Record payment','পেমেন্ট গ্রহণ')}</h2>{list.filter(x=>!x.paid).sort((a,b)=>a.due.localeCompare(b.due)).map(x=><div key={x.id} className="row"><div><b>{x.u.cust}</b><div className="text-sm text-mute">{pname(x.u.pid)} {x.u.no}, {x.label}, {x.due}</div></div><div className="flex items-center gap-2"><b>{tk(x.amt)}</b><select aria-label="Method" className="field !w-28" value={method[x.id]||'Cash'} onChange={e=>setMethod({...method,[x.id]:e.target.value})}>{['Cash','bKash','Bank','Cheque',...(x.u.dep.adj?['Advance']:[])].map(m=><option key={m}>{m}</option>)}</select><button className="btn" data-pay={x.id} disabled={!can('pay')} onClick={()=>receive(x)}>{t('Receive','গ্রহণ')}</button></div></div>)}</div>
  <div className="box"><h2 className="font-bold">{t('Recent receipts','সাম্প্রতিক রসিদ')}</h2>{list.filter(x=>x.paid).sort((a,b)=>b.paid.date.localeCompare(a.paid.date)).slice(0,8).map(x=><div key={x.id} className="row"><span>{x.paid.no}, {x.u.cust}, {tk(x.amt)}</span><button className="ghost" onClick={()=>setReceipt({uid:x.u.id,lid:x.id})}>{t('View / print','দেখুন / প্রিন্ট')}</button></div>)}</div></>}

 const [name,setName]=useState('')
 const move=(u,s)=>{
  if(s==='vacant'&&(u.dep.ref+u.dep.adj>0||u.history.some(h=>!h.paid&&h.due<=TODAY)))return toast(t('Settle dues and deposit first.','আগে বকেয়া ও আমানত নিষ্পত্তি করুন।'))
  if(u.status==='vacant'){
   if(!name.trim())return toast(t('Enter the customer name.','গ্রাহকের নাম দিন।'))
   patchUnit(u.id,()=>({status:s,since:TODAY,cust:name.trim(),history:[{id:'N'+Date.now(),label:s==='rented'?'Rent 2026-12':'Booking money',amt:s==='rented'?u.rent:300000,due:TODAY,paid:null}]}));setName('')
  }else patchUnit(u.id,()=>s==='vacant'?{status:s,cust:'',phone:'',history:[],dep:{ref:0,adj:0,non:u.dep.non},}:{status:s})
  log_(pname(u.pid)+' '+u.no+': '+st(s))
  toast(t('Status updated','অবস্থা আপডেট হয়েছে'))
 }
 const unit=db.units.find(u=>u.id===uid)
 const modal=(body,close)=><div className={(step!==null?'pb-40 ':'')+"fixed inset-0 z-20 flex items-end justify-center bg-slate-950/70 p-2 backdrop-blur-sm sm:items-center"}><div className="box pop max-h-[88%] w-full max-w-lg overflow-y-auto">{body}<button className="ghost mt-3 w-full" onClick={close}>{t('Close','বন্ধ করুন')}</button></div></div>
 const rUnit=receipt&&db.units.find(u=>u.id===receipt.uid), r=rUnit?.history.find(h=>h.id===receipt.lid)

 const [tm,setTm]=useState(6),[play,setPlay]=useState(false),[logs,setLog]=useState([]),[theme,setTheme]=useState('dark'),[q,setQ]=useState(''),[remind,setRemind]=useState(null),[lens,setLens]=useState(''),[step,setStep]=useState(null),[spot,setSpot]=useState(null)
 useEffect(()=>{document.documentElement.dataset.theme=theme},[theme])
 useEffect(()=>{if(!play)return;const id=setInterval(()=>setTm(v=>Math.min(6,v+1)),1000);return()=>clearInterval(id)},[play])
 useEffect(()=>{if(play&&tm>=6)setPlay(false)},[tm,play])
 const log_=(m,r=role)=>setLog(l=>[{m,role:r},...l].slice(0,8))
 const isDue=u=>u.history.some(h=>!h.paid&&h.due<=TODAY)
 const skyline=()=>{const all3=[0,1,2].map(stats),ms=['06','07','08','09','10','11','12'],cut='2026-'+ms[tm],vs=u=>tm===6?u.status:(u.since&&u.since.slice(0,7)<=cut?u.status:'vacant'),ml=new Date(2026,+ms[tm]-1).toLocaleString(bn?'bn-BD':'en',{month:'short',year:'numeric'}),coll=sum(lines.filter(x=>x.paid&&mine.includes(x.u.pid)&&x.paid.date.slice(0,7)<=cut),x=>x.amt),big0=role==='owner'?[t('Net profit across all projects','সব প্রজেক্টের নিট লাভ'),sum(all3,x=>x.profit),tk]:[t('Units occupied','ব্যবহৃত ইউনিট'),db.units.filter(u=>mine.includes(u.pid)&&u.status!=='vacant').length,num],big=tm<6?(role==='owner'?[t('Collected till ','আদায় ')+ml,coll,tk]:[t('Units occupied','ব্যবহৃত ইউনিট'),db.units.filter(u=>mine.includes(u.pid)&&vs(u)!=='vacant').length,num]):big0;return <section className="sky"><div className="px-4 pt-5 sm:px-6"><div className="text-sm opacity-80">{big[0]}</div><div className="serif text-4xl font-bold sm:text-6xl"><Count key={role} v={big[1]} fmt={big[2]}/></div></div>
  <div className="flex items-end justify-center gap-2 px-2 pt-6 sm:gap-8">{mine.map(i=><div key={i} className={'tower t'+i}>
   <div className="roof"/><div className="facade">{db.units.filter(u=>u.pid===i).map(u=><button key={u.id} data-u={u.id} aria-label={u.no+' '+st(u.status)} title={u.no+' '+st(u.status)+' '+u.cust} onClick={()=>{setPid(i);setUid(u.id)}} className={['win',vs(u),tm===6&&isDue(u)&&'due',lens&&!(lens==='due'?isDue(u):vs(u)===lens)&&'dim',q&&!(u.no+' '+u.cust).toLowerCase().includes(q.toLowerCase())&&'dim',spot===u.id&&'spot'].filter(Boolean).join(' ')}/>)}</div>
   <button className="name" onClick={()=>{setPid(i);if(role==='owner')setTab('project')}}>{pname(i)}</button></div>)}</div>
  <div className="flex flex-wrap items-center justify-center gap-2 p-3"><input aria-label="Search" className="field !w-44 !border-white/30 !bg-black/40 !text-white" placeholder={t('Search unit or name','ইউনিট বা নাম খুঁজুন')} value={q} onChange={e=>setQ(e.target.value)}/>{['sold','rented','booked','vacant','due'].map(k=><button key={k} aria-pressed={lens===k} onClick={()=>setLens(lens===k?'':k)} className="chip"><i className={'win '+k}/>{k==='due'?t('Has dues','বকেয়া আছে'):st(k)} <b>{num(db.units.filter(u=>mine.includes(u.pid)&&(k==='due'?isDue(u):u.status===k)).length)}</b></button>)}</div>
 <div className="px-4 pb-4"><div className="mb-1 text-xs opacity-80">{t('Time machine: watch your company light up','টাইম মেশিন: কোম্পানি কীভাবে জ্বলে উঠল দেখুন')}</div><div className="flex items-center gap-3"><button className="btn" aria-label="Play" onClick={()=>{if(play)setPlay(false);else{if(tm>=6)setTm(0);setPlay(true)}}}>{play?'⏸':'▶'}</button><input type="range" aria-label="Timeline" min="0" max="6" value={tm} onChange={e=>{setPlay(false);setTm(+e.target.value)}} className="flex-1 accent-amber-300"/><b className="w-24 text-right text-sm">{tm===6?t('Today','আজ'):ml}</b></div></div>
 </section>}
 const PC=['#ffd47a','#72d6f5','#ff8a5c'], RL={owner:t('Owner','মালিক'),pm:t('Manager','ম্যানেজার'),acc:t('Accountant','হিসাবরক্ষক')}
 const chart=()=>{const ms=['06','07','08','09','10','11','12'],by=ms.map(m=>[0,1,2].map(i=>sum(lines.filter(x=>x.paid&&x.u.pid===i&&x.paid.date.slice(0,7)==='2026-'+m),x=>x.amt))),mx=Math.max(1,...by.map(a=>sum(a,v=>v)))
  return <div className="box"><h2 className="mb-2 font-bold">{t('Collections by month','মাসভিত্তিক আদায়')}</h2><div className="flex h-40 items-end gap-2">{by.map((a,k)=><div key={k} className="flex h-full flex-1 flex-col justify-end text-center"><div className="flex flex-col-reverse transition-all duration-700" style={{height:sum(a,v=>v)/mx*88+'%'}}>{a.map((v,i)=><div key={i} style={{flexGrow:v,flexBasis:0,background:PC[i]}}/>)}</div><span className="text-xs text-mute">{new Date(2026,+ms[k]-1).toLocaleString(bn?'bn-BD':'en',{month:'short'})}</span></div>)}</div>
  <div className="mt-2 flex flex-wrap gap-3 text-xs">{[0,1,2].map(i=><span key={i}><i className="mr-1 inline-block h-2 w-2" style={{background:PC[i]}}/>{pname(i)}</span>)}</div></div>}
 const feed=()=><div className="box"><h2 className="font-bold">{t('Live activity','লাইভ অ্যাক্টিভিটি')}</h2>{logs.length?logs.map((e,i)=><div key={i} className="row text-sm"><span><b className="mr-2 text-mute">{RL[e.role]}</b>{e.m}</span></div>):<p className="text-sm text-mute">{t('Nothing yet. Make a change as Manager or Accountant and it shows up here.','এখনো কিছু নেই। ম্যানেজার বা হিসাবরক্ষক হিসেবে কিছু করুন, এখানে দেখা যাবে।')}</p>}</div>
 const ICON={home:'M3 11l9-8 9 8M5 10v10h14V10',build:'M5 21V4h9v17M14 9h5v12M8 8h3M8 12h3M8 16h3',alert:'M12 3l10 18H2zM12 10v5M12 18v.5',wallet:'M3 7h18v13H3zM3 7l3-4h12l3 4M16 13h3',users:'M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-4 3-6 6-6s6 2 6 6M17 5a3 3 0 010 6M21 20c0-3-1.5-5-4-5.5',chart:'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-8',receipt:'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6'}
 const pendN=db.expenses.filter(e=>e.status==='pending').length, dueN=lines.filter(x=>!x.paid&&x.due<=TODAY).length
 const NAV={owner:[['overview','home',t('Home','হোম')],['project','build',t('Projects','প্রকল্প')],['dues','alert',t('Dues','বকেয়া'),dueN],['exp','wallet',t('Expenses','খরচ'),pendN],['staff','users',t('Team','টিম')],['reports','chart',t('Reports','রিপোর্ট')]],pm:[['units','build',t('Units','ইউনিট')],['exp','wallet',t('Expenses','খরচ')]],acc:[['collect','receipt',t('Collect','আদায়')],['reports','chart',t('Reports','রিপোর্ট')]]}[role]
 const act=NAV.some(n=>n[0]===tab)?tab:NAV[0][0]
 const nav=()=><nav className="nav" aria-label="Main">{NAV.map(([k,ic,l,b])=><button key={k} data-nav={k} aria-current={act===k?'page':undefined} onClick={()=>k==='reports'?demo():setTab(k)}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={ICON[ic]}/></svg>{l}{b>0&&<i className="badge">{num(b)}</i>}</button>)}</nav>
 const needs=()=>{const pend=db.expenses.filter(e=>e.status==='pending'),dl=lines.filter(x=>!x.paid&&x.due<=TODAY);return <div className="grid grid-cols-2 gap-3">
  <button className="tile" style={{'--c':'#ff8a5c'}} onClick={()=>setTab('exp')}><div className="text-sm text-mute">{t('Needs your approval','আপনার অনুমোদন লাগবে')}</div><div className="serif text-3xl font-bold">{num(pend.length)}</div><div className="text-sm">{tk(sum(pend,e=>e.amt))} →</div></button>
  <button className="tile" style={{'--c':'#ff2d2d'}} onClick={()=>setTab('dues')}><div className="text-sm text-mute">{t('Customers overdue','বকেয়া গ্রাহক')}</div><div className="serif text-3xl font-bold">{num(dl.length)}</div><div className="text-sm">{tk(sum(dl,x=>x.amt))} →</div></button></div>}
 const TOUR=seed().units.find(u=>u.pid===0&&u.status==='vacant').id
 const [auto,setAuto]=useState(true),[pos,setPos]=useState({x:200,y:500}),[ring,setRing]=useState(null),[click,setClick]=useState(false)
 const STEPS=[
  [t('Meet your company. Every window is a flat. Red dots mean money is due.','আপনার কোম্পানি। প্রতিটি জানালা একটি ফ্ল্যাট। লাল বিন্দু মানে বকেয়া।'),'.sky',()=>{}],
  [t('Press play on the Time Machine. Watch your company light up, month by month.','টাইম মেশিন চালু করুন। মাসে মাসে কোম্পানি কীভাবে জ্বলে উঠল দেখুন।'),'[aria-label=Timeline]',()=>{setTm(0);setPlay(true)},4000],
  [t('Now the Project Manager logs in.','এবার প্রজেক্ট ম্যানেজার লগইন করলেন।'),'[data-role=pm]',()=>{setRole('pm');setTab('units');setPid(0)}],
  [t('He books a vacant flat. Watch the dark window light up.','তিনি একটি খালি ফ্ল্যাট বুক করলেন। অন্ধকার জানালা জ্বলে উঠল।'),`[data-u="${TOUR}"]`,()=>{setSpot(TOUR);log_('Kamal Hossain booked a flat','pm');patchUnit(TOUR,()=>({status:'booked',since:TODAY,cust:'Kamal Hossain',history:[{id:'TOUR',label:'Booking money',amt:300000,due:TODAY,paid:null}]}))}],
  [t('Next he opens Expenses to buy tiles.','এবার টাইলস কিনতে খরচ ট্যাব খুললেন।'),'[data-nav=exp]',()=>{setTab('exp');setExp({title:'Tiles purchase',amt:'550000'})}],
  [t('৳5,50,000 is above the limit, so it goes to the owner.','৳৫,৫০,০০০ সীমার বেশি, তাই মালিকের কাছে গেল।'),'[data-tour=submit]',()=>{log_('Submitted expense: Tiles purchase ৳5,50,000 (needs approval)','pm');setExp({title:'',amt:''});setDb(d=>({...d,expenses:[{id:'TE',pid:0,title:'Tiles purchase',amt:550000,status:'pending',date:TODAY},...d.expenses]}))}],
  [t('The Accountant takes over.','এবার হিসাবরক্ষকের পালা।'),'[data-role=acc]',()=>{setRole('acc');setTab('collect')}],
  [t('He receives the booking money. The receipt is ready instantly.','তিনি বুকিং মানি নিলেন। রসিদ সাথে সাথে তৈরি।'),'[data-pay="TOUR"]',()=>{log_('Received ৳3,00,000 Kamal Hossain (bKash)','acc');patchUnit(TOUR,u=>({history:u.history.map(h=>({...h,paid:{no:'MR-3001',date:TODAY,method:'bKash'}}))}));setReceipt({uid:TOUR,lid:'TOUR'})}],
  [t('Back to the Owner.','আবার মালিকের দৃষ্টিতে।'),'[data-role=owner]',()=>{setReceipt(null);setRole('owner');setTab('exp')}],
  [t('One tap approves the expense.','এক ট্যাপেই খরচ অনুমোদন।'),'[data-approve="TE"]',()=>{log_('Approved Tiles purchase ৳5,50,000','owner');setDb(d=>({...d,expenses:d.expenses.map(e=>e.id==='TE'?{...e,status:'approved'}:e)}))}],
  [t('Profit, cash and the activity feed all updated live. Three roles, one system.','লাভ, নগদ ও অ্যাক্টিভিটি সব লাইভ বদলে গেছে। তিন রোল, একটি সিস্টেম।'),'[data-nav=overview]',()=>setTab('overview')]]
 const go=n=>{if(n>=STEPS.length){setStep(null);setSpot(null);setRing(null);return}if(n===0){setDb(seed());setLog([]);setRole('owner');setTab('overview');setSpot(null);setExp({title:'',amt:''});setReceipt(null);setTm(6);setPlay(false)}setStep(n);setUid(null);setLens('');setQ('')}
 useEffect(()=>{if(step===null)return;const S=STEPS[step],ids=[],later=(f,ms)=>ids.push(setTimeout(f,ms));setRing(null);
  later(()=>{const el=document.querySelector(S[1]);if(el)el.scrollIntoView({block:'center',behavior:'smooth'})
   later(()=>{if(!el)return;const r=el.getBoundingClientRect();setPos({x:r.left+r.width/2,y:r.top+r.height/2});setRing({l:r.left,t:r.top,w:r.width,h:r.height})},el?650:0)
   later(()=>{setClick(true);S[2]()},el?1750:300);later(()=>setClick(false),el?2150:700)
   if(auto&&step<STEPS.length-1)later(()=>go(step+1),(el?4400:3600)+(S[3]||0))},150)
  return()=>ids.forEach(clearTimeout)},[step,auto])

 return <div className="md:pl-44">{nav()}<div className="mx-auto max-w-4xl space-y-4 p-3 pb-40">
  <header className="space-y-3">
   <div className="flex items-center justify-between gap-2"><div><h1 className="text-2xl font-bold leading-none">{t('Nibash','নিবাস')}</h1><p className="text-xs text-mute">{t('Property, lit up','প্রতিটি জানালায় আলো')}</p></div><div className="flex gap-2"><button className="btn hot" onClick={()=>go(0)}>▶ {t('Demo tour','ডেমো ট্যুর')}</button><button className="ghost" aria-label="Theme" onClick={()=>setTheme(theme==="dark"?"light":"dark")}>{theme==="dark"?"☀":"☾"}</button><button className="ghost" onClick={()=>setBn(!bn)}>{bn?'En':'বাং'}</button></div></div>
   {Tabs({value:role,set:k=>{setRole(k);setUid(null);setTab(k==='owner'?'overview':k==='pm'?'units':'collect')},items:[['owner',t('Owner','মালিক')],['pm',t('Project Manager','প্রজেক্ট ম্যানেজার')],['acc',t('Accountant','হিসাবরক্ষক')]]})}
  </header>
  {(role==='owner'&&act==='overview')||(role==='pm'&&act==='units')?skyline():<h2 className="text-2xl font-bold">{NAV.find(n=>n[0]===act)[2]}</h2>}<div id="work"/>
  {me&&(!mine?.length||!can('view'))?<p className="box">{t('No project access. The owner can change this in Staff & roles.','কোনো প্রকল্পের অনুমতি নেই। মালিক রোল থেকে বদলাতে পারবেন।')}</p>:role==='owner'?owner():role==='pm'?manager():accountant()}
  <footer className="flex justify-between text-sm text-mute"><span>{t('Demo with sample data','নমুনা তথ্যসহ ডেমো')}</span><button className="ghost" onClick={()=>{setDb(seed());setSent({});toast(t('Data reset','ডেটা রিসেট হলো'))}}>{t('Reset demo','ডেমো রিসেট')}</button></footer>
  {unit&&modal(<><h2 className="text-lg font-bold">{pname(unit.pid)} {unit.no}: {st(unit.status)}</h2>
   <p>{unit.cust?`${unit.cust} ${unit.phone}`:t('No customer yet','এখনো কোনো গ্রাহক নেই')}</p><p className="text-sm text-mute">{t('Price','দাম')} {tk(unit.price)}, {t('monthly rent','মাসিক ভাড়া')} {tk(unit.rent)}</p>
   {unit.history.length>0&&(()=>{const tot=sum(unit.history,h=>h.amt),pd=sum(unit.history.filter(h=>h.paid),h=>h.amt);return <div className="my-3"><div className="flex justify-between text-sm"><span>{t('Paid','পরিশোধিত')} {tk(pd)}</span><b>{num(pd/tot*100)}%</b></div><div className="h-2 bg-line"><div className="h-2 bg-brand transition-all duration-700" style={{width:pd/tot*100+'%'}}/></div></div>})()}
   <div className="my-2">{[[t('Refundable deposit','ফেরতযোগ্য আমানত'),unit.dep.ref],[t('Adjustable advance','সমন্বয়যোগ্য অগ্রিম'),unit.dep.adj],[t('Non-refundable salami','অফেরতযোগ্য সালামি'),unit.dep.non]].map(([l,v])=><div key={l} className="row"><span>{l}</span><b>{tk(v)}</b></div>)}</div>
   {role!=='pm'&&unit.dep.ref+unit.dep.adj>0&&<button className="btn my-2 w-full" onClick={()=>{const v=unit.dep.ref+unit.dep.adj;patchUnit(unit.id,u=>({dep:{...u.dep,ref:0,adj:0}}));log_(t('Refunded deposits ','আমানত ফেরত ')+tk(v)+' '+unit.cust);toast(t('Deposits refunded. Cash falls, profit does not change.','আমানত ফেরত হলো। নগদ কমল, লাভ বদলায়নি।'))}}>{t('Refund deposits','আমানত ফেরত দিন')} {tk(unit.dep.ref+unit.dep.adj)}</button>}
   <h3 className="font-bold">{t('Payment history','পেমেন্ট ইতিহাস')}</h3>{unit.history.map(h=><div key={h.id} className="row text-sm"><span>{h.label}, {h.due}</span><span>{tk(h.amt)} {h.paid?<button className="ghost" onClick={()=>setReceipt({uid:unit.id,lid:h.id})}>{t('Receipt','রসিদ')}</button>:<em className="text-red-600">{h.due<=TODAY?t('Due','বকেয়া'):t('Upcoming','আসন্ন')}</em>}</span></div>)}
   {role==='pm'&&can('status')&&NEXT[unit.status].length>0&&<div className="mt-3 space-y-2">{unit.status==='vacant'&&<input className="field" placeholder={t('Customer name','গ্রাহকের নাম')} value={name} onChange={e=>setName(e.target.value)}/>}<div className="flex flex-wrap gap-2">{NEXT[unit.status].map(s=><button key={s} className="btn" onClick={()=>move(unit,s)}>{t('Mark','করুন')} {st(s)}</button>)}</div></div>}
  </>,()=>setUid(null))}
  {r&&modal(<><div id="receipt" className="border-2 border-double border-slate-700 bg-white p-4 text-slate-900"><h2 className="text-center text-lg font-bold">{t('Money receipt','মানি রিসিট')}</h2><p className="mb-2 text-center text-sm">{pname(rUnit.pid)}, {PROJECTS[rUnit.pid].area}</p>
    {[[t('Receipt no','রসিদ নং'),r.paid.no],[t('Date','তারিখ'),r.paid.date],[t('Received from','প্রদানকারী'),rUnit.cust],[t('Unit','ইউনিট'),rUnit.no],[t('For','বাবদ'),r.label],[t('Method','মাধ্যম'),r.paid.method],[t('Amount','টাকা'),tk(r.amt)]].map(([a,b])=><div key={a} className="flex justify-between border-b border-slate-200 py-1"><span>{a}</span><b>{b}</b></div>)}<p className="mt-10 ml-auto w-40 border-t border-slate-700 text-center text-sm">{t('Authorised signature','অনুমোদিত স্বাক্ষর')}</p></div>
   <button className="btn mt-3 w-full" onClick={()=>window.self===window.top?window.print():toast(t('Demo: printing works in the local copy.','ডেমো: লোকাল কপিতে প্রিন্ট করা যাবে।'))}>{t('Print receipt','রসিদ প্রিন্ট')}</button></>,()=>setReceipt(null))}
  {remind&&modal(<><h2 className="text-lg font-bold">{t('Reminder preview','রিমাইন্ডার প্রিভিউ')}</h2><p className="my-3 border border-line p-3 text-sm">{bn?`প্রিয় ${remind.u.cust}, ${pname(remind.u.pid)} (${remind.u.no}) এর ${remind.label} বাবদ ${tk(remind.amt)} বকেয়া আছে। অনুগ্রহ করে দ্রুত পরিশোধ করুন। ধন্যবাদ।`:`Dear ${remind.u.cust}, ${tk(remind.amt)} for ${remind.label} (${pname(remind.u.pid)} ${remind.u.no}) is overdue. Please pay soon. Thank you.`}</p><button className="btn w-full" onClick={()=>{setSent({...sent,[remind.id]:1});log_(t('Reminder sent to ','রিমাইন্ডার গেল ')+remind.u.cust);setRemind(null);toast(t('Demo: no real SMS was sent.','ডেমো: আসল SMS যায়নি।'))}}>{t('Send (demo)','পাঠান (ডেমো)')}</button></>,()=>setRemind(null))}
  {step!==null&&<><div className="tour"><div className="mb-2 flex gap-1">{STEPS.map((_,i)=><i key={i} className={'dot'+(i<=step?' on':'')}/>)}</div><p key={step} className="cap">{STEPS[step][0]}</p><div className="mt-2 flex items-center justify-between"><span className="text-xs text-mute">{num(step+1)}/{num(STEPS.length)}</span><div className="flex gap-2"><button className="ghost" onClick={()=>setAuto(!auto)}>{auto?'⏸ '+t('Pause','থামান'):'▶ '+t('Auto','অটো')}</button><button className="ghost" onClick={()=>{setStep(null);setSpot(null);setRing(null)}}>{t('Exit','বন্ধ')}</button><button className="btn hot" onClick={()=>go(step+1)}>{step===STEPS.length-1?t('Finish','শেষ'):t('Next','পরের ধাপ')}</button></div></div></div>
   {ring&&<div className="ring-t" style={{left:ring.l-6,top:ring.t-6,width:ring.w+12,height:ring.h+12}}/>}
   <div className={'cursor'+(click?' click':'')} style={{transform:`translate(${pos.x}px,${pos.y}px)`}}><svg width="26" height="26" viewBox="0 0 24 24"><path d="M4 2l16 9-7 2-3 7z" fill="#fff" stroke="#111" strokeWidth="1.5" strokeLinejoin="round"/></svg></div></>}
  {msg&&<div role="status" className="fixed bottom-20 md:bottom-4 left-1/2 z-30 w-max max-w-[92%] -translate-x-1/2 rounded-md bg-slate-900 px-4 py-2 text-white">{msg}</div>}
 </div></div>
}
