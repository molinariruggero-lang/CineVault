export interface WingetMatch{id:string;name:string;version:string;}
/** Parse the tabular search output only after its dashed separator, independently of localized headers. */
export function parseWingetSearch(raw:string):WingetMatch[]{
 if(!raw.trim())return [];
 if(raw.length>512*1024)throw Error("Risposta WinGet troppo grande.");
 const clean=raw.replace(/\x1b\[[0-?]*[ -/]*[@-~]/g,"").replace(/\r/g,"\n");
 const lines=clean.split("\n");const at=lines.findIndex(l=>/^\s*-{5,}\s*$/.test(l));
 if(at<0)throw Error("Formato risultati WinGet non riconosciuto.");
 const map=new Map<string,WingetMatch>();
 for(const line of lines.slice(at+1)){
  const cols=line.trim().split(/\s{2,}|\t+/).filter(Boolean);
  if(cols.length<3)continue;
  const [name,id,version]=cols;
  if(!name||!id||!version||! /^[A-Za-z0-9][A-Za-z0-9._+-]{0,159}$/.test(id)||!id.includes("."))continue;
  map.set(id.toLowerCase(),{id,name:name.slice(0,200),version:version.slice(0,80)});if(map.size>=80)break;
 }
 return [...map.values()];
}
