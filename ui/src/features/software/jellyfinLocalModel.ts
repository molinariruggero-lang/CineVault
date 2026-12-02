import {jellyfinAddress} from "./jellyfinModel";
export interface ResumeTitle{id:string;name:string;series:string|null;positionTicks:number|null;runtimeTicks:number|null;}
export interface LocalSnapshot{user:string;libraries:{id:string;name:string;type:string|null}[];resume:ResumeTitle[];resumeWarning:string|null;}
function object(value:unknown):Record<string,unknown>{return value!==null&&typeof value==="object"?value as Record<string,unknown>:{};}
function text(value:unknown):string|null{return typeof value==="string"&&value.trim()?value.trim().slice(0,300):null;}
function id(value:unknown):value is string{return typeof value==="string"&&/^[a-f0-9-]{32,36}$/i.test(value);}
function ticks(value:unknown):number|null{return typeof value==="number"&&Number.isFinite(value)&&value>=0?value:null;}
export function readLocalSnapshot(raw:unknown):LocalSnapshot{
 const r=object(raw),user=text(r.user);
 if(!user||!Array.isArray(r.libraries)||!Array.isArray(r.resume))throw Error("Stato Jellyfin non valido.");
 const libraries:LocalSnapshot["libraries"]=[],resume:ResumeTitle[]=[];
 const seen=new Set<string>();
 for(const value of r.libraries.slice(0,500)){const x=object(value),name=text(x.name);if(!id(x.id)||!name||seen.has(x.id))continue;seen.add(x.id);libraries.push({id:x.id,name,type:text(x.type)});}
 seen.clear();
 for(const value of r.resume.slice(0,30)){const x=object(value),name=text(x.name);if(!id(x.id)||!name||seen.has(x.id))continue;seen.add(x.id);resume.push({id:x.id,name,series:text(x.series),positionTicks:ticks(x.positionTicks),runtimeTicks:ticks(x.runtimeTicks)});}
 return {user,libraries,resume,resumeWarning:text(r.resumeWarning)};
}
export function playbackProgress(position:number|null,duration:number|null):number|null{
 if(position===null||duration===null||!Number.isFinite(position)||!Number.isFinite(duration)||duration<=0||position<0)return null;
 return Math.min(100,Math.round(position/duration*100));
}
export function jellyfinDetailLink(base:string,item:string){if(!id(item))throw Error("Titolo non valido.");return jellyfinAddress(base)+"/web/index.html#!/details?id="+encodeURIComponent(item);}
export function filterResume(rows:readonly ResumeTitle[],query:string){const fold=(s:string)=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();const q=fold(query);return rows.filter(r=>fold([r.name,r.series??""].join(" ")).includes(q));}
export function canPoll(visible:boolean,connected:boolean,busy:boolean){return visible&&connected&&!busy;}
