export interface QbitRow{id:string;name:string;category:string;progress:number;size:number|null;speed:number|null;upload:number|null;eta:number|null;state:string;}
export interface QbitSnapshot{rows:QbitRow[];total:number;down:number|null;up:number|null;}
const n=(x:unknown)=>typeof x==="number"&&Number.isFinite(x)&&x>=0?x:null;
const text=(x:unknown,max=300)=>typeof x==="string"?x.slice(0,max):"";
export function transferPercent(n:number){return Math.round(Math.max(0,Math.min(1,Number.isFinite(n)?n:0))*100);}
export function transferEta(x:number|null){if(x===null||x>=8640000)return "ETA sconosciuto";if(x===0)return "Terminato";return Math.floor(x/3600)+" h "+Math.floor(x%3600/60)+" min";}
export function decodeQbitSnapshot(raw:unknown):QbitSnapshot{
 if(!raw||typeof raw!=="object"||!("rows" in raw)||!Array.isArray(raw.rows)||raw.rows.length>2000)throw Error("Risposta qBittorrent non valida.");
 const r=raw as Record<string,unknown>,map=new Map<string,QbitRow>();
 for(const v of raw.rows){if(!v||typeof v!=="object"||typeof v.id!=="string"||!/^([a-f0-9]{40}|[a-f0-9]{64})$/i.test(v.id))continue;map.set(v.id,{id:v.id,name:text(v.name),category:text(v.category,80),progress:n(v.progress)??0,size:n(v.size),speed:n(v.speed),upload:n(v.upload),eta:n(v.eta),state:text(v.state,80)});}
 return {rows:[...map.values()],total:n(r.total)??map.size,down:n(r.down),up:n(r.up)};
}
