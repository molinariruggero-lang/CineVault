import {discoveryUrl,decodePage} from "../torrents/tmdbCatalogueModel";
import type {BrowseFilters,MediaType,BrowseItem} from "../torrents/tmdbCatalogueModel";
export const SERVICES=[
 {key:"netflix",name:"Netflix",aliases:["Netflix","Netflix Standard with Ads","Netflix basic with Ads"],color:"#b20710"},
 {key:"prime",name:"Amazon Prime Video",aliases:["Amazon Prime Video","Amazon Prime Video with Ads","Prime Video","Amazon Prime Video Free with Ads"],color:"#00729d"},
 {key:"disney",name:"Disney+",aliases:["Disney Plus","Disney+"],color:"#18377d"},
 {key:"max",name:"HBO Max",aliases:["HBO Max","Max"],color:"#4934b8"},
 {key:"apple",name:"Apple TV",aliases:["Apple TV","Apple TV Plus","Apple TV+"],color:"#282828"},
 {key:"paramount",name:"Paramount+",aliases:["Paramount Plus","Paramount+","Paramount Plus Basic with Ads","Paramount Plus Premium"],color:"#004dcb"},
 {key:"now",name:"NOW",aliases:["NOW","Now TV"],color:"#007654"},
 {key:"infinity",name:"Infinity+",aliases:["Infinity+","Infinity Plus","Infinity"],color:"#912381"},
 {key:"crunchyroll",name:"Crunchyroll",aliases:["Crunchyroll"],color:"#b94c00"},
 {key:"mubi",name:"MUBI",aliases:["MUBI"],color:"#263b6e"},
 {key:"rakuten",name:"Rakuten TV",aliases:["Rakuten TV"],color:"#b01030"},
 {key:"chili",name:"CHILI",aliases:["CHILI"],color:"#a64915"},
 {key:"tim",name:"TIMVISION",aliases:["TIMvision","TIMVISION"],color:"#2049a1"},
 {key:"discovery",name:"discovery+",aliases:["Discovery Plus","discovery+"],color:"#334d9e"},
 {key:"cg",name:"CG TV Streaming",aliases:["CG TV Streaming","CG TV"],color:"#4a4a4a"},
 {key:"iwonder",name:"IWONDERFULL",aliases:["IWONDERFULL","IWonderfull"],color:"#63358a"}
] as const;
export type ServiceKey=typeof SERVICES[number]["key"];
export interface Provider {id:number;name:string;logo:string;}
const norm=(s:string)=>s.toLowerCase().replace(/[\s+_-]/g,"");
export function decodeProviders(raw:unknown):Provider[]{
 if(!raw||typeof raw!=="object"||!("results" in raw)||!Array.isArray(raw.results))throw Error("Elenco piattaforme TMDB non valido.");
 const map=new Map<number,Provider>();const conflicts=new Set<number>();
 for(const v of raw.results){if(!v||typeof v!=="object")continue;const r=v as Record<string,unknown>;if(typeof r.provider_id!=="number"||!Number.isSafeInteger(r.provider_id)||r.provider_id<=0||typeof r.provider_name!=="string")continue;
 const logo=typeof r.logo_path==="string"&&/^\/[A-Za-z0-9_-]+\.(png|jpg|webp)$/i.test(r.logo_path)?"https://image.tmdb.org/t/p/w92"+r.logo_path:"";const old=map.get(r.provider_id);if(old&&norm(old.name)!==norm(r.provider_name))conflicts.add(r.provider_id);map.set(r.provider_id,{id:r.provider_id,name:r.provider_name,logo});}
 return [...map.values()].filter(p=>!conflicts.has(p.id));
}
export function serviceProviders(providers:readonly Provider[],selected:readonly ServiceKey[]):Provider[]{
 const names=new Set<string>(SERVICES.filter(s=>selected.includes(s.key)).flatMap(s=>s.aliases.map(norm)));
 const identities=new Map<number,Set<string>>();for(const p of providers){const set=identities.get(p.id)??new Set<string>();set.add(norm(p.name));identities.set(p.id,set);}
 return providers.filter(p=>identities.get(p.id)?.size===1&&names.has(norm(p.name)));
}
export type Monetization=""|"flatrate"|"rent"|"buy"|"free"|"ads";
export function premiumDiscover(f:BrowseFilters,ids:readonly number[],monetization:Monetization):URL{
 if(f.query?.trim())throw Error("La ricerca per titolo richiede verifica della disponibilità.");
 const valid=[...new Set(ids.filter(id=>Number.isSafeInteger(id)&&id>0))];
 if(!valid.length)throw Error("Nessuna piattaforma selezionata è coperta da TMDB.");
 const u=discoveryUrl(f);u.searchParams.set("watch_region","IT");u.searchParams.set("with_watch_providers",valid.join("|"));
 u.searchParams.set("with_watch_monetization_types",monetization||"flatrate|rent|buy|free|ads");
 return u;
}
export function providerListUrl(kind:MediaType){return new URL("https://api.themoviedb.org/3/watch/providers/"+kind+"?language=it-IT&watch_region=IT");}
export interface PremiumItem {kind:MediaType;item:BrowseItem;providers?:string[];verifiedOffers?:VerifiedOffer[];allVerifiedOffers?:VerifiedOffer[];}
export function premiumKey(p:PremiumItem){return p.kind+"|"+p.item.id;}
export function mergePremium(previous:readonly PremiumItem[],next:readonly PremiumItem[]){const map=new Map(previous.map(p=>[premiumKey(p),p]));for(const p of next){const key=premiumKey(p),old=map.get(key);map.set(key,{...p,...(old?.providers||p.providers?{providers:[...new Set([...(old?.providers??[]),...(p.providers??[])])]}:{})});}return [...map.values()];}
export function decodePremiumPage(raw:unknown,kind:MediaType){const d=decodePage(raw,kind);return {...d,items:d.items.map(item=>({kind,item}))};}
export function verifiedOffers(raw:unknown,ids:readonly number[],mode:Monetization,expectedId:number):VerifiedOffer[]{
 if(!raw||typeof raw!=="object")throw Error("Risposta disponibilità non valida.");
 const r=raw as Record<string,unknown>;if(r.id!==expectedId||!r.results||typeof r.results!=="object")throw Error("Disponibilità non verificabile.");
 const region=(r.results as Record<string,unknown>).IT;if(!region||typeof region!=="object")return [];
 const found=new Map<string,VerifiedOffer>(),names=new Map<number,string>(),conflicts=new Set<number>();
 for(const k of OFFER_TYPES){const list=(region as Record<string,unknown>)[k];if(!Array.isArray(list))continue;for(const p of list){if(p&&typeof p==="object"&&ids.includes(p.provider_id)&&typeof p.provider_name==="string"&&p.provider_name.trim()){const name=norm(p.provider_name),previous=names.get(p.provider_id);if(previous!==undefined&&previous!==name)conflicts.add(p.provider_id);names.set(p.provider_id,name);if(!mode||k===mode)found.set(p.provider_id+"|"+k,{id:p.provider_id,name:p.provider_name,type:k});}}}
 return [...found.values()].filter(o=>!conflicts.has(o.id));
}
export const SUBSCRIPTIONS="cinevault.it.premium.subscriptions.v1";
export function readSubscriptions(raw:unknown):ServiceKey[]{return Array.isArray(raw)?SERVICES.filter(s=>raw.includes(s.key)).map(s=>s.key):[];}

/** Bounded batches: title searches also verify individual provider offers, so keep them smaller. */
export function premiumBatchEnd(start:number,size:number,searching:boolean):number {
 const first=Math.max(1,Math.min(500,Math.trunc(start)||1));
 const count=Math.max(1,Math.min(searching?1:10,Math.trunc(size)||1));
 return Math.min(500,first+count-1);
}

/** Filter only already fetched metadata, not the entire streaming provider catalogue. */
export function filterPremiumCards(items:readonly PremiumItem[],query:string,posterOnly:boolean):PremiumItem[]{
 const fold=(s:string)=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();
 const words=fold(query).split(/\s+/).filter(Boolean);
 return items.filter(p=>(!posterOnly||!!p.item.poster)&&words.every(w=>fold([p.item.title,p.item.originalTitle,p.item.year,...(p.providers??[])].join(" ")).includes(w)));
}

export const OFFER_TYPES=["flatrate","rent","buy","free","ads"] as const;
export type VerifiedOffer={id:number;name:string;type:typeof OFFER_TYPES[number]};
export const OFFER_LABELS:Record<VerifiedOffer["type"],string>={flatrate:"Abbonamento",rent:"Noleggio",buy:"Acquisto",free:"Gratis",ads:"Con pubblicità"};
export function matchingOffers(raw:unknown,ids:readonly number[],mode:Monetization,expectedId:number):string[]{return [...new Set(verifiedOffers(raw,ids,mode,expectedId).map(p=>p.name))];}
export function defaultOfferForService(key:ServiceKey|null):Monetization{return key==="rakuten"||key==="chili"||key===null?"":"flatrate";}
export function verifyPremiumItem(p:PremiumItem,raw:unknown,ids:readonly number[],mode:Monetization):PremiumItem|null{
 const offers=verifiedOffers(raw,ids,mode,p.item.id);
 return offers.length?{...p,verifiedOffers:offers,providers:[...new Set(offers.map(o=>o.name))]}:null;
}

/** A second display-time guard: a stale or unverified result never enters a selected service view. */
export function confirmedCatalogue(items:readonly PremiumItem[],providers:Partial<Record<MediaType,Provider[]>>,keys:readonly ServiceKey[],mode:Monetization):PremiumItem[]{
 const movie=new Map(serviceProviders(providers.movie??[],keys).map(p=>[p.id,norm(p.name)])),tv=new Map(serviceProviders(providers.tv??[],keys).map(p=>[p.id,norm(p.name)]));
 return items.flatMap(p=>{const ids=p.kind==="movie"?movie:tv;const offers=(p.verifiedOffers??[]).filter(o=>ids.get(o.id)===norm(o.name)&&(!mode||o.type===mode));return offers.length?[{...p,verifiedOffers:offers,providers:[...new Set(offers.map(o=>o.name))]}]:[];});
}

/** Verify both provider ID and exact service identity. Keep full Italian offer evidence for overlap diagnostics. */
export function verifyCatalogueService(p:PremiumItem,raw:unknown,providers:readonly Provider[],keys:readonly ServiceKey[],mode:Monetization):PremiumItem|null{
 const recognized=serviceProviders(providers,SERVICES.map(s=>s.key));
 const names=new Map(recognized.map(r=>[r.id,norm(r.name)]));
 const all=verifiedOffers(raw,recognized.map(r=>r.id),"",p.item.id).filter(o=>names.get(o.id)===norm(o.name));
 const selected=new Set(serviceProviders(recognized,keys).map(r=>r.id));
 const offers=all.filter(o=>selected.has(o.id)&&(!mode||o.type===mode));
 return offers.length?{...p,verifiedOffers:offers,allVerifiedOffers:all,providers:[...new Set(offers.map(o=>o.name))]}:null;
}
export function otherCatalogueServices(p:PremiumItem,providers:readonly Provider[],selected:ServiceKey,mode:Monetization):ServiceKey[]{
 const all=p.allVerifiedOffers??[];
 return SERVICES.filter(s=>s.key!==selected&&serviceProviders(providers,[s.key]).some(r=>all.some(o=>o.id===r.id&&norm(o.name)===norm(r.name)&&(!mode||o.type===mode)))).map(s=>s.key);
}
export function catalogueOverlap(items:readonly PremiumItem[],providers:Partial<Record<MediaType,Provider[]>>,selected:ServiceKey|null,mode:Monetization,exclusive:boolean){
 if(!selected)return items.slice();
 return items.filter(p=>!exclusive||(p.allVerifiedOffers!==undefined&&otherCatalogueServices(p,providers[p.kind]??[],selected,mode).length===0));
}
