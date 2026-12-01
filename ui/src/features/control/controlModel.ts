import type {LibraryCard,FacetValue} from "../library/libraryBackend";
import {italianGenres} from "../library/libraryOverviewModel";
export const fold=(s:string)=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
export function localCandidateNames(title:string,original:string){return [...new Map([title,original].filter(s=>fold(s)).map(s=>[fold(s),s])).values()];}
export function localCandidateMatch(card:Pick<LibraryCard,"title"|"original_title"|"year">,item:{title:string;originalTitle:string;year:string}){const names=localCandidateNames(item.title,item.originalTitle).map(fold);return (!item.year||!card.year||String(card.year)===item.year)&&[card.title,card.original_title].some(s=>names.includes(fold(s)));}
export function countRows(raw:readonly FacetValue[],genre=false){return raw.filter(x=>Number.isSafeInteger(x.count)&&x.count>=0).map(x=>({value:x.value,label:genre?(italianGenres([x.label])[0]??x.label):x.label,count:x.count})).sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label,"it"));}
export function bytesLabel(n:number|null|undefined){if(n==null||!Number.isFinite(n)||n<0)return "Non disponibile";const units=["B","KiB","MiB","GiB","TiB","PiB"];let i=0,v=n;while(v>=1024&&i<units.length-1){v/=1024;i++;}return v.toLocaleString("it-IT",{maximumFractionDigits:2})+" "+units[i];}
export function csvCell(v:string|number){const s=String(v);return '"'+(/^[\s]*[=+\-@\t\r]/.test(s)?"'":"")+s.replace(/"/g,'""')+'"';}
export function facetCsv(rows:readonly {section:string;type:string;label:string;count:number}[]){return "\uFEFF"+["Sezione,Tipo,Valore,Conteggio",...rows.map(r=>[r.section,r.type,r.label,r.count].map(csvCell).join(","))].join("\r\n");}
