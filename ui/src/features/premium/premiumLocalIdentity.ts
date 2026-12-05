export type LocalIdentity="confirmed"|"possible"|"conflict";
export function localIdentity(expected:number,actual:number|null):LocalIdentity{
 if(actual===null)return "possible";
 return actual===expected?"confirmed":"conflict";
}
export function orderLocalMatches<T extends {identity:LocalIdentity;title:string}>(rows:readonly T[]){
 return rows.filter(r=>r.identity!=="conflict").sort((a,b)=>Number(b.identity==="confirmed")-Number(a.identity==="confirmed")||a.title.localeCompare(b.title,"it"));
}

export function localAvailabilityLabel(value:unknown,kind:"movie"|"tv"){
 switch(value){
 case "online":return kind==="movie"?"File online secondo archivio":"Cartella serie online secondo archivio";
 case "offline":return "Supporto offline";
 case "missing":return "File o cartella mancante";
 case "invalid":return "Percorso non valido";
 default:return "Disponibilità locale non verificata";
 }
}

/** Bounded catalogue scan: cursor follows actual server rows, never filtered matches. */
export async function scanLocalCandidates<T extends {id:string}>(names:readonly string[],read:(name:string,offset:number,limit:number)=>Promise<{items:readonly T[];total:number}>,matches:(row:T)=>boolean,cancelled:()=>boolean){
 const found=new Map<string,T>();let partial=false;
 for(const name of names){
  let offset=0;
  for(let page=0;page<3;page++){
   if(cancelled())return {rows:[],partial:true,cancelled:true};
   const result=await read(name,offset,30);
   if(cancelled())return {rows:[],partial:true,cancelled:true};
   if(!Number.isSafeInteger(result.total)||result.total<0||result.items.length>30)throw Error("Risposta archivio non valida.");
   for(const row of result.items)if(matches(row))found.set(row.id,row);
   offset+=result.items.length;
   if(offset>=result.total)break;
   if(!result.items.length||page===2){partial=true;break;}
  }
 }
 return {rows:[...found.values()],partial,cancelled:false};
}

/** Conflicting external IDs must not be downgraded to a possible match. */
export function localIdentityFromIds(expected:number,ids:readonly {provider:string;value:string}[]):LocalIdentity{
 const values=ids.filter(x=>x.provider.trim().toLowerCase()==="tmdb").map(x=>x.value.trim());
 if(!values.length)return "possible";
 if(values.some(v=>! /^[1-9]\d{0,9}$/.test(v)||Number(v)>2147483647))return "conflict";
 return values.every(v=>Number(v)===expected)?"confirmed":"conflict";
}
export function localMatchScope(item:{kind:string;id:number;title:string;originalTitle?:string|null;year?:string|number|null}){return JSON.stringify([item.kind,item.id,item.title,item.originalTitle,item.year]);}

/** Prefer a verified available copy, without treating uncertain matches as owned. */
export function localPresence(rows:readonly {identity:LocalIdentity;availability?:string}[]){
 const confirmed=rows.filter(r=>r.identity==="confirmed");
 if(confirmed.some(r=>r.availability==="online"))return "online";
 if(confirmed.some(r=>r.availability==="offline"))return "offline";
 if(confirmed.length)return "unknown";
 return rows.some(r=>r.identity==="possible")?"possible":"none";
}

// All visible cards share one small queue, preventing a burst of native database reads.
const waiters:(()=>void)[]=[];
let activeLookups=0;
export async function withLocalLookupSlot<T>(work:()=>Promise<T>):Promise<T>{
 if(activeLookups>=4)await new Promise<void>(resolve=>waiters.push(resolve));
 else activeLookups++;
 try{return await work();}
 finally{const next=waiters.shift();if(next)next();else activeLookups--;}
}
