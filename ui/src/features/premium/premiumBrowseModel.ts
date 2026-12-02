import {defaultGenres,mergeGenres} from "../torrents/tmdbCatalogueModel";
import type {MediaType,ReleaseWindow} from "../torrents/tmdbCatalogueModel";
import type {PremiumItem,ServiceKey,Monetization} from "./premiumModel";
export function premiumGenres(kind:MediaType|"all"){
 return kind==="all"?mergeGenres(defaultGenres("movie"),defaultGenres("tv")):defaultGenres(kind);
}
export function eligiblePremiumKinds(kind:MediaType|"all",genre:string,anime:boolean):MediaType[]{
 const kinds:MediaType[]=kind==="all"?["movie","tv"]:[kind];
 const id=anime?16:Number(genre);
 return !genre&&!anime?kinds:kinds.filter(k=>defaultGenres(k).some(g=>g.id===id));
}
export function effectivePremiumYear(year:string,window:ReleaseWindow,query:string){return window&&!query.trim()?"":year;}
export function premiumCandidateMatches(p:PremiumItem,genre:string,anime:boolean,score:number,year:string){
 return (!genre||p.item.genres.includes(Number(genre)))&&(!anime||(p.item.genres.includes(16)&&p.item.originalLanguage==="ja"))&&(!score||(p.item.score??0)>=score)&&(!year||p.item.year===year);
}
export function samePremiumSelection(current:ServiceKey|null,currentMode:Monetization,next:ServiceKey|null,nextMode:Monetization){return current===next&&currentMode===nextMode;}
