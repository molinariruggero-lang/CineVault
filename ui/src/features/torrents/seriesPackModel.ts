import type {TorrentRelease} from "./torrentBackend";
export function seriesPacks(rows:readonly TorrentRelease[]){
 return rows.filter(r=>r.matching&&(r.pack==="complete"||r.pack==="season"||r.pack==="seasons")).sort((a,b)=>Number(b.pack==="complete")-Number(a.pack==="complete")||(b.seeders??0)-(a.seeders??0));
}
export function packLabel(r:TorrentRelease){
 if(r.pack==="complete")return "Serie completa dichiarata";
 if(r.pack==="seasons")return "Più stagioni dichiarate";
 return "Stagione dichiarata";
}
