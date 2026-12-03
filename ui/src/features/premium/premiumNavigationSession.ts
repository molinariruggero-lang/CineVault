import type {ServiceKey,Provider,PremiumItem,Monetization} from "./premiumModel";
import type {MediaType,BrowseSort,ReleaseWindow} from "../torrents/tmdbCatalogueModel";
export interface PremiumSession {
 watchMode:boolean;watchQuery:string;watchSort:"added"|"title"|"year";watchKind:"all"|"movie"|"tv";watchYear:string;watchLimit:number;
 onlyMine:boolean;selected:ServiceKey|null;kind:"movie"|"tv"|"all";genre:string;anime:boolean;query:string;year:string;score:number;sort:BrowseSort;windowFilter:ReleaseWindow;monetization:Monetization;
 providers:Partial<Record<MediaType,Provider[]>>;items:PremiumItem[];batchSize:number;autoPage:boolean;displayLimit:number;quickFilter:string;posterOnly:boolean;cardSize:string;pages:number;page:number;error:string;status:string;checked:number|null;limits:Partial<Record<MediaType,number>>;
}
export function emptyPremiumSession():PremiumSession{return {watchMode:false,watchQuery:"",watchSort:"added",watchKind:"all",watchYear:"",watchLimit:60,onlyMine:false,selected:null,kind:"movie",genre:"",anime:false,query:"",year:"",score:0,sort:"popular",windowFilter:"",monetization:"flatrate",providers:{},items:[],batchSize:1,autoPage:false,displayLimit:100,quickFilter:"",posterOnly:false,cardSize:"normal",pages:1,page:0,error:"",status:"",checked:null,limits:{}};}
let session=emptyPremiumSession();
let scroll={catalogue:0,watch:0};
export const PREMIUM_SESSION_TTL=10*60*1000;
export function premiumEvidenceFresh(checked:number|null,now=Date.now()){
 return checked!==null&&Number.isFinite(checked)&&Number.isFinite(now)&&now>=checked&&now-checked<PREMIUM_SESSION_TTL;
}
// A paginated result retains the age of its oldest batch, not the newest page.
export function premiumEvidenceStart(previous:number|null,started:number,append:boolean){
 return append&&premiumEvidenceFresh(previous,started)?previous!:started;
}
export function getPremiumSession(now=Date.now(),native=true):PremiumSession{
 if(native&&premiumEvidenceFresh(session.checked,now))return session;
 // Keep navigation and filters, never restore stale evidence or browser credential-bound results.
 return {...session,providers:{},items:[],pages:1,page:0,error:"",status:"",checked:null,limits:{}};
}
export function savePremiumSession(next:PremiumSession){session=next;}
export function getPremiumScroll(watch:boolean){return watch?scroll.watch:scroll.catalogue;}
export function savePremiumScroll(watch:boolean,value:number){if(watch)scroll.watch=Math.max(0,value);else scroll.catalogue=Math.max(0,value);}
export function clearPremiumSession(){session=emptyPremiumSession();scroll={catalogue:0,watch:0};}
