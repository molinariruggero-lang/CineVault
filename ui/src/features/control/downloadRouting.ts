import {invoke} from "@tauri-apps/api/core";
import {createRoutingLease} from "./routingLease";
export const ROUTE_CATEGORIES=["Film","Serie TV","Giochi","Programmi"] as const;
export type DownloadCategory=typeof ROUTE_CATEGORIES[number];
const routing=createRoutingLease();
export function enableDownloadRouting(base:string){routing.configure(base);}
export function disableDownloadRouting(){routing.configure(null);}
export function routingEnabled(){return routing.enabled();}
async function existingHashes(lease:ReturnType<typeof routing.capture>):Promise<Set<string>>{
 lease.assertCurrent();
 const raw:unknown=JSON.parse(await invoke<string>("qbit_snapshot",{address:lease.address}));
 lease.assertCurrent();
 if(!raw||typeof raw!=="object"||!("rows" in raw)||!("total" in raw)||!Array.isArray(raw.rows)||typeof raw.total!=="number"||raw.rows.length!==raw.total)throw Error("Elenco trasferimenti incompleto; invio sospeso per evitare duplicati.");
 const hashes=new Set<string>();
 for(const row of raw.rows){if(!row||typeof row.id!=="string"||!/^([a-f0-9]{40}|[a-f0-9]{64})$/i.test(row.id))throw Error("Elenco trasferimenti non valido.");hashes.add(row.id.toLowerCase());}
 return hashes;
}
async function sendWithLease(lease:ReturnType<typeof routing.capture>,category:DownloadCategory,magnet:string|null):Promise<boolean>{
 lease.assertCurrent();
 if(!magnet)throw Error("Destinazioni automatiche disponibili per magnet; usa il client per scegliere la cartella del file .torrent.");
 await invoke("qbit_add_routed",{address:lease.address,category,magnet});return true;
}
export function captureDownloadRouting(){
 const lease=routing.capture();
 return {existingHashes:()=>existingHashes(lease),send:(category:DownloadCategory,magnet:string|null)=>sendWithLease(lease,category,magnet)};
}
export async function routedExistingHashes(){return existingHashes(routing.capture());}
export async function routeDownload(category:DownloadCategory,magnet:string|null):Promise<boolean>{
 if(!routing.enabled())return false;
 return sendWithLease(routing.capture(),category,magnet);
}
