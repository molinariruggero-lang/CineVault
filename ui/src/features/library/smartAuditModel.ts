import type {AudioStatus} from "./audioAuditModel";
export type AuditReason="offline"|"read-error"|"metadata-unknown";
export const AUDIT_REASON_LABEL:Record<AuditReason,string>={offline:"File non online", "read-error":"Lettura non riuscita", "metadata-unknown":"Tracce non determinate"};
export type AuditRow={id:string;title:string;year:number;status:AudioStatus;resolution:string|null;hdr:string|null;copies:number;reason?:AuditReason;languages?:string[]};
export type AuditFilter="all"|AudioStatus|"duplicates"|"quality-unknown"|"hdr"|"4k"|AuditReason;
export function is4k(resolution:string|null):boolean{return /^(2160p|4k|uhd)$/i.test(resolution?.trim()??"");}
export function normalizeSearch(value:string){return value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("it-IT").trim();}
export function matchesAudit(row:AuditRow,filter:AuditFilter,search:string):boolean{
 const terms=normalizeSearch(search).split(/\s+/).filter(Boolean);
 const haystack=normalizeSearch(row.title+" "+(row.year||""));
 if(!terms.every(term=>haystack.includes(term)))return false;
 switch(filter){case "all":return true;case "duplicates":return row.copies>1;case "quality-unknown":return !row.resolution;case "hdr":return !!row.hdr;case "4k":return is4k(row.resolution);case "offline":case "read-error":case "metadata-unknown":return row.status==="unknown"&&row.reason===filter;default:return row.status===filter;}
}
export function auditCounts(rows:readonly AuditRow[]):Record<AuditFilter,number>{
 const counts:Record<AuditFilter,number>={all:0,italian:0,missing:0,unknown:0,duplicates:0,"quality-unknown":0,hdr:0,"4k":0,offline:0,"read-error":0,"metadata-unknown":0};
 for(const row of rows){counts.all++;counts[row.status]++;if(row.status==="unknown"&&row.reason)counts[row.reason]++;if(row.copies>1)counts.duplicates++;if(!row.resolution)counts["quality-unknown"]++;if(row.hdr)counts.hdr++;if(is4k(row.resolution))counts["4k"]++;}
 return counts;
}
export function auditPage<T>(rows:readonly T[],page:number,size=100){
 const safeSize=Number.isFinite(size)?Math.max(1,Math.floor(size)):100;
 const pages=Math.max(1,Math.ceil(rows.length/safeSize));
 const index=Math.max(0,Math.min(pages-1,Number.isFinite(page)?Math.floor(page):0));
 return {index,pages,items:rows.slice(index*safeSize,(index+1)*safeSize)};
}

export type AuditSort="title"|"year"|"copies";
export function sortAudit(rows:readonly AuditRow[],sort:AuditSort){
 return [...rows].sort((a,b)=>(sort==="year"?b.year-a.year:sort==="copies"?b.copies-a.copies:0)||a.title.localeCompare(b.title,"it")||a.id.localeCompare(b.id));
}
export function auditCoverage(checked:number,total:number){
 if(!Number.isFinite(total)||total<=0||!Number.isFinite(checked)||checked<0)return null;
 return Math.min(100,Math.round(checked/total*100));
}

/** A partial audit is never labelled exhaustive, even if a changing catalogue reports a smaller total. */
export function auditCompletion(checked:number,total:number,stopped:boolean){
 return !stopped&&Number.isSafeInteger(total)&&total>=0&&Number.isSafeInteger(checked)&&checked===total;
}
