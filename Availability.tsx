import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, Globe, Plus, Shield, X } from "lucide-react";
import { bookingKey } from "./booking-data";
import { defaultRules, formatRange, loadAvailability, sameHours, validHours, weekDays, type AvailabilityData, type Hours, type UnavailableBlock } from "./availability-data";
import AvailabilityCalendar from "./AvailabilityCalendar";
import { CopyHoursPopover, TimeEditor, UnsavedAvailabilityDialog } from "./AvailabilityControls";
import "./availability.css";

type Destination="intro"|"calls";
type Edit={day:number;index:number;value:Hours;isNew:boolean};
type Dialog=""|"calendar"|"leave"|"tab"|"preview";
const zones=["Asia/Kolkata (IST)","UTC","America/New_York","Europe/London"];
function prettyBlock(block:UnavailableBlock){const a=new Date(`${block.start}T12:00:00Z`).toLocaleDateString("en-US",{month:"short",day:"numeric",timeZone:"UTC"});const b=new Date(`${block.end}T12:00:00Z`).toLocaleDateString("en-US",{day:"numeric",timeZone:"UTC"});return `${a}–${b}`;}

export default function Availability({exit,toast,identity="demo@example.com"}:{exit:(destination?:Destination)=>void;toast:(text:string)=>void;identity?:string}){
  const [baseline,setBaseline]=useState<AvailabilityData>(()=>loadAvailability(identity));
  const [data,setData]=useState<AvailabilityData>(()=>loadAvailability(identity));
  const [edit,setEdit]=useState<Edit|null>(null);
  const [copySource,setCopySource]=useState<number|null>(null);
  const [targets,setTargets]=useState<number[]>([]);
  const [dialog,setDialog]=useState<Dialog>("");
  const [tab,setTab]=useState<"Availability"|"Pricing">("Availability");
  const [busy,setBusy]=useState(false);
  const busyRef=useRef(false);
  const pendingDestination=useRef<Destination>("calls");
  const focusReturn=useRef<HTMLElement|null>(null);
  const dirty=JSON.stringify(data)!==JSON.stringify(baseline);
  const showTabs=dialog==="leave"||dialog==="tab"||tab==="Pricing";
  const closeDialog=useCallback(()=>{setDialog("");requestAnimationFrame(()=>focusReturn.current?.focus());},[]);
  function openDialog(next:Dialog){focusReturn.current=document.activeElement as HTMLElement;setDialog(next);}
  function leave(destination:Destination="calls"){pendingDestination.current=destination;if(dirty)openDialog("leave");else exit(destination);}
  useEffect(()=>{const listener=(event:Event)=>leave((event as CustomEvent<Destination>).detail||"calls");window.addEventListener("leaveHours",listener);return()=>window.removeEventListener("leaveHours",listener);});
  function updateHours(day:number,row:Hours[]){setData(current=>({...current,hours:current.hours.map((hours,index)=>index===day?row:hours)}));}
  function save(destination?:Destination|"Pricing"){
    if(busyRef.current||!dirty)return;
    if(!validHours(data.hours)){toast("Check for overlapping or invalid hours");return;}
    busyRef.current=true;setBusy(true);const snapshot=structuredClone(data);
    window.setTimeout(()=>{localStorage.setItem(bookingKey(identity,"hours"),JSON.stringify(snapshot));setBaseline(snapshot);setBusy(false);busyRef.current=false;closeDialog();toast("Availability saved · Your booked calls stay as they are");if(destination==="Pricing")setTab("Pricing");else if(destination)exit(destination);},500);
  }
  function beginEdit(day:number,index:number,isNew:boolean){focusReturn.current=document.activeElement as HTMLElement;const row=data.hours[day];const start=isNew?Math.max(38,(row.at(-1)?.[1]||36)+2):row[index][0];setEdit({day,index,value:isNew?[Math.min(start,46),Math.min(start+4,48)]:[...row[index]],isNew});}
  function confirmEdit(value:Hours){if(!edit)return;const row=data.hours[edit.day];const next=(edit.isNew?[...row,value]:row.map((range,index)=>index===edit.index?value:range)).sort((a,b)=>a[0]-b[0]);if(!validHours([next])){toast("Check for overlapping or invalid hours");return;}updateHours(edit.day,next);setEdit(null);requestAnimationFrame(()=>focusReturn.current?.focus());}
  function openCopy(day:number){focusReturn.current=document.activeElement as HTMLElement;const matching=(index:number)=>sameHours(data.hours[index],data.hours[day]);const initial=day===0?[1,2,3,4].filter(index=>!matching(index)):day===1&&[0,2,3,4].every(matching)?[5].filter(index=>!matching(index)):[0,1,2,3,4].filter(index=>index!==day&&!matching(index));setTargets(initial);setCopySource(day);}
  function closeCopy(){setCopySource(null);requestAnimationFrame(()=>focusReturn.current?.focus());}
  function copyHours(){if(copySource===null||!targets.length)return;setData(current=>({...current,hours:current.hours.map((row,index)=>targets.includes(index)?current.hours[copySource].map(range=>[...range] as Hours):row)}));closeCopy();}
  function discard(){setData(structuredClone(baseline));setEdit(null);const next=dialog;closeDialog();if(next==="tab")setTab("Pricing");else exit(pendingDestination.current);}
  function switchTab(){if(dirty)openDialog("tab");else setTab("Pricing");}
  function addBlock(block:UnavailableBlock){if(data.blocks.some(item=>block.start<=item.end&&block.end>=item.start))return;setData(current=>({...current,blocks:[...current.blocks,block]}));closeDialog();}
  return <div className={`availability-page${showTabs?" tabbed":""}`}>
    <button className="availability-back plain" onClick={()=>leave("calls")}><ArrowLeft /> Bookings</button>
    <header className="availability-header"><div><h1>Availability</h1><p>Set when people can book you, and what your calls cost.</p></div><div className="availability-header-actions"><label className="availability-zone"><Globe /><select aria-label="Timezone" value={data.zone} onChange={event=>setData({...data,zone:event.target.value})}>{zones.map(zone=><option key={zone}>{zone}</option>)}</select></label><button className={`availability-save${busy?" saving":""}`} disabled={!dirty||busy} onClick={()=>save()}>{busy?"Saving…":"Save availability"}</button></div></header>
    {showTabs?<div className="availability-tabs" role="tablist" aria-label="Availability and pricing"><button role="tab" aria-selected={tab==="Availability"} onClick={()=>setTab("Availability")}>Availability</button><button role="tab" aria-selected={tab==="Pricing"} onClick={switchTab}>Pricing</button></div>:<button className="availability-pricing-link plain" onClick={switchTab}>Pricing</button>}
    {tab==="Pricing"?<section className="availability-pricing-summary"><h2>Pricing</h2><p>Current example rates: ₹1,500 for a 30-minute video call and ₹800 for a 15-minute voice call.</p><button onClick={()=>setTab("Availability")}>Back to Availability</button></section>:<div className="availability-grid">
      <section className="availability-weekly"><header><h2>Weekly hours</h2><p>Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while it’s on.</p></header><div className="availability-days">{weekDays.map((day,index)=>{const row=data.hours[index];return <div className="availability-day day" key={day}><label className="availability-day-label"><input type="checkbox" checked={row.length>0} onChange={()=>updateHours(index,row.length?[]:[[20,36]])}/><span>{day}</span></label><div className="availability-day-slots">{row.length===0&&<span className="availability-unavailable">Unavailable</span>}{row.map((range,slot)=>edit?.day===index&&edit.index===slot?<TimeEditor key={`${day}-${slot}`} day={day} value={edit.value} occupied={row.filter((_,item)=>item!==slot)} confirm={confirmEdit} cancel={()=>{setEdit(null);requestAnimationFrame(()=>focusReturn.current?.focus());}}/>:<button key={`${day}-${slot}`} className="availability-range" onClick={()=>beginEdit(index,slot,false)}>{formatRange(range)}</button>)}{edit?.day===index&&edit.isNew&&<TimeEditor key={`${day}-new`} day={day} value={edit.value} occupied={row} confirm={confirmEdit} cancel={()=>{setEdit(null);requestAnimationFrame(()=>focusReturn.current?.focus());}}/>}{row.length>0&&!(edit?.day===index&&edit.isNew)&&<button className="availability-add-hours" aria-label={`Add ${day}`} onClick={()=>beginEdit(index,row.length,true)}><Plus /></button>}{row.length>0&&edit?.day===index&&!edit.isNew&&<button className="availability-remove-hours" aria-label={`Remove ${day} hours`} onClick={()=>{updateHours(index,row.filter((_,item)=>item!==edit.index));setEdit(null);}}><X /></button>}</div>{row.length>0&&<button className="availability-copy plain" onClick={()=>openCopy(index)}>Copy</button>}</div>;})}</div><div className="availability-approval"><Shield /><small>Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.</small></div>{copySource!==null&&<CopyHoursPopover source={weekDays[copySource]} sourceIndex={copySource} hours={data.hours} selected={targets} setSelected={setTargets} close={closeCopy} copy={copyHours}/>}</section>
      <div className="availability-right"><section className="availability-card unavailable-card"><h2>Unavailable days</h2><p>No one can book you on these days. If your AI agent is on, it still takes brand calls.</p>{data.blocks.map((block,index)=><div className="availability-block" key={`${block.start}-${block.end}`}><div className="availability-block-date"><strong>{prettyBlock(block)}</strong><small>All day</small></div><div className="availability-block-note">{block.note||"Unavailable"}<small>{block.start.slice(0,4)}</small></div><button className="plain" aria-label={`Remove unavailable days ${index+1}`} onClick={()=>setData(current=>({...current,blocks:current.blocks.filter((_,item)=>item!==index)}))}><X /></button></div>)}<button className="availability-add-block" onClick={()=>openDialog("calendar")}>Add unavailable days</button></section><section className="availability-card rules-card"><h2>Booking rules</h2><p>Recommended settings — most creators keep these.</p>{["Break between calls","Notice before a booking","Book up to"].map((label,index)=><label key={label} className="availability-rule"><span>{label}</span><select value={data.rules[index]} onChange={event=>setData(current=>({...current,rules:current.rules.map((value,item)=>item===index?event.target.value:value) as AvailabilityData["rules"]}))}>{[["15 min","5 min","30 min"],["24 hours","2 hours","48 hours"],["30 days ahead","7 days ahead","60 days ahead"]][index].map(value=><option key={value}>{value}</option>)}</select></label>)}<button className="availability-reset plain" onClick={()=>setData(current=>({...current,rules:[...defaultRules]}))}>Reset to recommended</button></section><section className="availability-card barter-card"><h2>Barter collaborations</h2><p>Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.</p><strong>● Available to you — under 10,000 Instagram followers</strong><p>AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.</p></section></div>
    </div>}
    <div className="availability-floating-link"><Globe /><div><small>Your booking page</small><strong>creator.link/aisha</strong></div><button onClick={async()=>{try{await navigator.clipboard.writeText("https://creator.link/aisha");toast("Link copied");}catch{toast("Copy creator.link/aisha");}}}>Copy</button><button className="dark" onClick={()=>openDialog("preview")}><ArrowUpRight /> Open</button></div>
    {dialog==="calendar"&&<AvailabilityCalendar blocks={data.blocks} close={closeDialog} add={addBlock}/>}
    {(dialog==="leave"||dialog==="tab")&&<UnsavedAvailabilityDialog kind={dialog} busy={busy} discard={discard} save={()=>save(dialog==="tab"?"Pricing":pendingDestination.current)} stay={closeDialog}/>}
    {dialog==="preview"&&<div className="availability-modal-scrim"><div className="availability-preview" role="dialog" aria-modal="true" aria-label="Booking page preview"><h2>Booking page preview</h2>{weekDays.map((day,index)=><p key={day}>{day}: {data.hours[index].map(formatRange).join(", ")||"Unavailable"}</p>)}<button onClick={closeDialog}>Close preview</button></div></div>}
  </div>;
}
