import fs from 'node:fs';
const lines=fs.readFileSync('DESIGN.md','utf8').split(/\r?\n/);
const audit=fs.readFileSync('DESIGN_AUDIT.md','utf8');
const list=lines.flatMap(line=>{const m=line.match(/^- \[ \] (.+) 1:(\d+) (\d+) × (\d+)/);if(!m)return [];const section=audit.split(`### [1:${m[2]}]`)[1];const status=section?.match(/\*\*(Present|Partial|Missing|Broken) ·/)[1];return [{id:`1:${m[2]}`,name:m[1],width:+m[3],height:+m[4],status,scenario:null}]});
fs.writeFileSync('tests/visual/frames.json',JSON.stringify(list,null,2)+'\n');
console.log(list.length);
