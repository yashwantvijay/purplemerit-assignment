import { useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import type { UnavailableBlock } from "./availability-data";

const bookings=[{date:"2026-10-21",name:"Ananya Rao",detail:"Wed, Oct 21 · 6:00 PM · Voice"},{date:"2026-10-22",name:"Mamaearth",detail:"Thu, Oct 22 · 2:00 PM · Video"}];
const iso=(year:number,month:number,day:number)=>`${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
const pretty=(value:string)=>new Date(`${value}T12:00:00Z`).toLocaleDateString("en-US",{month:"short",day:"numeric",timeZone:"UTC"});
const countDays=(start:string,end:string)=>Math.round((Date.parse(end)-Date.parse(start))/86400000)+1;

export default function AvailabilityCalendar({blocks,close,add}:{blocks:UnavailableBlock[];close:()=>void;add:(block:UnavailableBlock)=>void}){
  const [month,setMonth]=useState({year:2026,month:9});
  const [start,setStart]=useState("");
  const [end,setEnd]=useState("");
  const [note,setNote]=useState("");
  const dialog=useRef<HTMLDivElement>(null);
  const first=useRef<HTMLButtonElement>(null);
  const existing=(date:string)=>blocks.some(block=>date>=block.start&&date<=block.end);
  const conflict=bookings.filter(call=>start&&end&&call.date>=start&&call.date<=end);
  const overlaps=Boolean(start&&end&&blocks.some(block=>start<=block.end&&end>=block.start));
  useEffect(()=>{const previous=document.body.style.overflow;document.body.style.overflow="hidden";first.current?.focus();const onKey=(event:KeyboardEvent)=>{if(event.key==="Escape")close();if(event.key==="Tab"){const items=[...(dialog.current?.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled])')||[])];if(event.shiftKey&&document.activeElement===items[0]){event.preventDefault();items.at(-1)?.focus();}else if(!event.shiftKey&&document.activeElement===items.at(-1)){event.preventDefault();items[0]?.focus();}}};document.addEventListener("keydown",onKey);return()=>{document.body.style.overflow=previous;document.removeEventListener("keydown",onKey);};},[close]);
  const daysInMonth=new Date(Date.UTC(month.year,month.month+1,0)).getUTCDate();
  const offset=(new Date(Date.UTC(month.year,month.month,1)).getUTCDay()+6)%7;
  const cells=Array.from({length:Math.ceil((offset+daysInMonth)/7)*7},(_,index)=>index-offset+1);
  function move(delta:number){const date=new Date(Date.UTC(month.year,month.month+delta,1));setMonth({year:date.getUTCFullYear(),month:date.getUTCMonth()});}
  function select(date:string){if(!start||end||date<start){setStart(date);setEnd("");}else setEnd(date);}
  function submit(){if(!start||!end||overlaps)return;add({start,end,note:note.trim()});}
  return <div className="availability-modal-scrim" onMouseDown={event=>{if(event.target===event.currentTarget)close();}}><div ref={dialog} className="availability-calendar-modal" role="dialog" aria-modal="true" aria-label="Add unavailable days"><header><div><h2>Add unavailable days</h2><p>Pick the days you’re not available. No one can book you on these days.</p></div><button ref={first} className="plain" aria-label="Close unavailable days" onClick={close}><X /></button></header><div className="availability-calendar"><div className="availability-calendar-heading"><button aria-label="Previous month" onClick={()=>move(-1)}><ChevronLeft /></button><strong>{new Date(Date.UTC(month.year,month.month,1)).toLocaleDateString("en-US",{month:"long",year:"numeric",timeZone:"UTC"})}</strong><button aria-label="Next month" onClick={()=>move(1)}><ChevronRight /></button></div><div className="availability-calendar-weekdays">{["Mo","Tu","We","Th","Fr","Sa","Su"].map(day=><span key={day}>{day}</span>)}</div><div className="availability-calendar-grid">{cells.map((day,index)=>{if(day<1||day>daysInMonth)return <span key={index}/>;const date=iso(month.year,month.month,day);const blocked=existing(date);const selected=Boolean(start&&date>=start&&date<=(end||start));const endpoint=date===start||date===end;return <button key={date} aria-label={`${new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric",timeZone:"UTC"})}${blocked?", unavailable":""}`} className={`${blocked?"already ":""}${selected?"selected ":""}${endpoint?"endpoint":""}`} disabled={blocked} onClick={()=>select(date)}>{day}</button>;})}</div></div><div className="availability-calendar-summary"><CalendarDays /><span>{start?(end?`${pretty(start)}–${pretty(end)} · ${countDays(start,end)} ${countDays(start,end)===1?"day":"days"} selected`:`Start: ${pretty(start)} · Choose an end date`):"Select a start and end date"}</span></div><label className="availability-calendar-note">Note <span>(optional)</span><input value={note} onChange={event=>setNote(event.target.value)} placeholder="e.g. Goa shoot" /></label>{conflict.length>0&&<section className="availability-calendar-conflicts"><strong>{conflict.length} booked {conflict.length===1?"call falls":"calls fall"} on these days</strong>{conflict.map(call=><div key={call.name}><b>{call.name}</b><span>{call.detail}</span></div>)}<small>These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to pick another time.</small></section>}{overlaps&&<p className="availability-calendar-error">These dates overlap existing unavailable days.</p>}<footer><button onClick={close}>Cancel</button><button className="dark" disabled={!start||!end||overlaps} onClick={submit}>Add unavailable days</button></footer></div></div>;
}
