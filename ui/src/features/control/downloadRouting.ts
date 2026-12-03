import {invoke} from "@tauri-apps/api/core";
export const ROUTE_CATEGORIES=["Film","Serie TV","Giochi","Programmi"] as const;
export type DownloadCategory=typeof ROUTE_CATEGORIES[number];
let address:string|null=null;
export function enableDownloadRouting(base:string){address=base;}
export function disableDownloadRouting(){address=null;}
export function routingEnabled(){return address!==null;}
export async function routedExistingHashes():Promise<Set<string>>{
 if(!address)throw Error("Configura prima le destinazioni qBittorrent.");
 const raw:unknown=JSON.parse(await invoke<string>("qbit_snapshot",{address}));
 if(!raw||typeof raw!=="object"||!("rows" in raw)||!("total" in raw)||!Array.isArray(raw.rows)||typeof raw.total!=="number"||raw.rows.length!==raw.total)throw Error("Elenco trasferimenti incompleto; invio sospeso per evitare duplicati.");
 const hashes=new Set<string>();
 for(const row of raw.rows){if(!row||typeof row.id!=="string"||!/^([a-f0-9]{40}|[a-f0-9]{64})$/i.test(row.id))throw Error("Elenco trasferimenti non valido.");hashes.add(row.id.toLowerCase());}
 return hashes;
}
export async function routeDownload(category:DownloadCategory,magnet:string|null):Promise<boolean>{
 if(!address)return false;
 if(!magnet)throw Error("Destinazioni automatiche disponibili per magnet; usa il client per scegliere la cartella del file .torrent.");
 await invoke("qbit_add_routed",{address,category,magnet});return true;
}
