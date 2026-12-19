import { storedBooking } from "./booking-data";

export type Hours = [number, number];
export type UnavailableBlock = { start: string; end: string; note: string };
export type AvailabilityData = { hours: Hours[][]; rules: [string, string, string]; blocks: UnavailableBlock[]; zone: string };
export const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const defaultRules: AvailabilityData["rules"] = ["15 min", "24 hours", "30 days ahead"];
export const defaultAvailability: AvailabilityData = {
  hours: [[[20,26],[30,36]],[[20,26],[28,36]],[[20,36]],[[22,26],[28,36]],[[20,32]],[[22,28]],[]],
  rules: defaultRules,
  blocks: [{ start:"2026-10-15", end:"2026-10-18", note:"Travelling" }],
  zone:"Asia/Kolkata (IST)",
};
export function formatTime(slot: number) {
  return `${Math.floor(slot/2)%12||12}:${slot%2?"30":"00"} ${slot>=24?"PM":"AM"}`;
}
export function formatRange([start,end]: Hours) { return `${formatTime(start)} – ${formatTime(end)}`; }
export function sameHours(a: Hours[],b: Hours[]) { return JSON.stringify(a)===JSON.stringify(b); }
export function validHours(rows: Hours[][]) { return rows.every(row => [...row].sort((a,b)=>a[0]-b[0]).every(([start,end],i,sorted)=>Number.isInteger(start)&&Number.isInteger(end)&&start>=0&&end<=48&&start<end&&(i===0||start>=sorted[i-1][1]))); }
export function loadAvailability(identity: string): AvailabilityData {
  try {
    const raw=JSON.parse(storedBooking(identity,"hours")||"null");
    if (!raw || !Array.isArray(raw.hours) || raw.hours.length!==7) return structuredClone(defaultAvailability);
    const hours=raw.hours.map((row: unknown) => Array.isArray(row) ? row.filter((range):range is Hours=>Array.isArray(range)&&range.length===2&&Number.isInteger(range[0])&&Number.isInteger(range[1])).map((range:Hours)=>[range[0],range[1]] as Hours) : []);
    if (!validHours(hours)) return structuredClone(defaultAvailability);
    const blocks:UnavailableBlock[]=Array.isArray(raw.blocks)?raw.blocks.map((block:unknown)=>{
      if (block&&typeof block==="object"&&"start" in block&&"end" in block&&typeof block.start==="string"&&typeof block.end==="string"&&/^\d{4}-\d\d-\d\d$/.test(block.start)&&/^\d{4}-\d\d-\d\d$/.test(block.end)&&block.start<=block.end) return {start:block.start,end:block.end,note:"note" in block&&typeof block.note==="string"?block.note:""};
      return typeof block==="string"&&block.startsWith("Oct 15")?{start:"2026-10-15",end:"2026-10-18",note:"Travelling"}:null;
    }).filter((value:UnavailableBlock|null):value is UnavailableBlock=>Boolean(value)):structuredClone(defaultAvailability.blocks);
    return { hours, blocks, rules:Array.isArray(raw.rules)&&raw.rules.length===3&&raw.rules.every((value:unknown)=>typeof value==="string")?raw.rules as AvailabilityData["rules"]:[...defaultRules], zone:typeof raw.zone==="string"?raw.zone:defaultAvailability.zone };
  } catch { return structuredClone(defaultAvailability); }
}
