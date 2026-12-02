export const JELLYFIN_ADDRESS="cinevault.it.jellyfin.address.v1";
export function jellyfinAddress(raw:string):string {
 const u=new URL(raw.trim());
 if(!["https:","http:"].includes(u.protocol)||!u.hostname||u.username||u.password||u.search||u.hash)throw Error("Inserisci l'indirizzo del server senza credenziali, query o frammenti.");
 if(u.pathname.includes("/web/")||u.pathname.endsWith("/web"))throw Error("Inserisci l'indirizzo base del server, senza /web.");
 return u.origin+u.pathname.replace(/\/+$/,"");
}
export function jellyfinUrls(raw:string){const base=jellyfinAddress(raw);return {base,web:base+"/web/index.html",publicInfo:base+"/System/Info/Public"};}
export function readPublicInfo(raw:unknown){if(!raw||typeof raw!=="object")throw Error("Risposta Jellyfin non valida.");const r=raw as Record<string,unknown>;if(typeof r.ServerName!=="string"||typeof r.Version!=="string"||r.ProductName!=="Jellyfin Server")throw Error("Il server non è stato identificato come Jellyfin.");return {name:r.ServerName.slice(0,200),version:r.Version.slice(0,80),setup:r.StartupWizardCompleted===true};}

export function jellyfinHttpError(status:number):string {
 if(status===401||status===403)return "Accesso negato: verifica la configurazione del server.";
 if(status===404)return "Endpoint Jellyfin non trovato: controlla il percorso base.";
 if(status>=500)return "Errore del server Jellyfin (HTTP "+status+").";
 return "Risposta HTTP "+status+".";
}
