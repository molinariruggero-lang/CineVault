export const ACTIVITY_KEY="cinevault.it.activity.v1";
export interface ActivityEntry {id:string;type:"transfer"|"playback";name:string;status:"sent"|"failed"|"opened";at:number;}
export function readActivity(raw:unknown):ActivityEntry[]{
 if(!Array.isArray(raw))return [];
 return raw.filter((r):r is ActivityEntry=>!!r&&typeof r==="object"&&typeof r.id==="string"&&typeof r.name==="string"&&Number.isFinite(r.at)&&r.at>0&&((r.type==="transfer"&&(r.status==="sent"||r.status==="failed"))||(r.type==="playback"&&r.status==="opened"))).slice(0,250).map(r=>({id:r.id.slice(0,100),type:r.type,name:r.name.slice(0,300),status:r.status,at:r.at}));
}
export function activitySnapshot(storage:Pick<Storage,"getItem">){return readActivity(JSON.parse(storage.getItem(ACTIVITY_KEY)??"[]"));}
export function recordActivity(type:ActivityEntry["type"],name:string,status:ActivityEntry["status"]){
 try{const entry={id:crypto.randomUUID(),type,name:name.slice(0,300),status,at:Date.now()};const old=activitySnapshot(localStorage);localStorage.setItem(ACTIVITY_KEY,JSON.stringify(readActivity([entry,...old])));window.dispatchEvent(new Event("drlode-activity"));}catch{/* History is optional; do not interrupt a successful handoff. */}
}
