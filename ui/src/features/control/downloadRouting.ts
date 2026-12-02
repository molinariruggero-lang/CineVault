import {invoke} from "@tauri-apps/api/core";
export const ROUTE_CATEGORIES=["Film","Serie TV","Giochi","Programmi"] as const;
export type DownloadCategory=typeof ROUTE_CATEGORIES[number];
let address:string|null=null;
export function enableDownloadRouting(base:string){address=base;}
export function disableDownloadRouting(){address=null;}
export function routingEnabled(){return address!==null;}
export async function routeDownload(category:DownloadCategory,magnet:string|null):Promise<boolean>{
 if(!address)return false;
 if(!magnet)throw Error("Destinazioni automatiche disponibili per magnet; usa il client per scegliere la cartella del file .torrent.");
 await invoke("qbit_add_routed",{address,category,magnet});return true;
}
