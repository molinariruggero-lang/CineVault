export interface GameSourceBookmark {name:string;url:string;}
export const GAME_SOURCE_STORE="cinevault.it.game-source-bookmarks.v1";
/** Manual external publisher pages only; no search template, tracker, credentials or automatic fetch. */
export function gameSourceBookmark(name:unknown,raw:unknown):GameSourceBookmark|null{
 if(typeof name!=="string"||typeof raw!=="string"||!name.trim()||name.trim().length>80||raw.length>2048)return null;
 try{
  const url=new URL(raw.trim());
  if(url.protocol!=="https:"||!url.hostname||url.username||url.password||url.search||url.hash||url.port)return null;
  if(url.hostname==="localhost"||!url.hostname.includes(".")||/\.(local|internal|localhost)$/i.test(url.hostname)||/^\d+\.\d+\.\d+\.\d+$/.test(url.hostname)||url.hostname.includes(":"))return null;
  if(/\.(torrent|exe|msi|zip|rar|7z)$/i.test(url.pathname)||/[{}]/.test(decodeURIComponent(url.pathname)))return null;
  return {name:name.trim(),url:url.href};
 }catch{return null;}
}
export function readGameSourceBookmarks(raw:unknown):GameSourceBookmark[]{
 if(!Array.isArray(raw)||raw.length>100)throw Error("Elenco fonti non valido.");
 const map=new Map<string,GameSourceBookmark>();
 for(const v of raw){
  if(!v||typeof v!=="object")throw Error("Fonte non valida.");
  const row=gameSourceBookmark(v.name,v.url);
  if(!row)throw Error("Fonte non valida.");
  map.set(row.url,row);
 }
 return [...map.values()];
}
