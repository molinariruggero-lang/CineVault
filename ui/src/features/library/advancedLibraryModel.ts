import {italianGenres} from "./libraryOverviewModel";
import type {LibraryChip,LibraryFacet} from "./libraryBackend";
export interface AdvancedLibraryFilters {genres:string[];mode:"any"|"all";year:string;yearTo?:string;audio:string;resolution?:string;codec?:string;hdr?:string;}
export const EMPTY_ADVANCED:AdvancedLibraryFilters={genres:[],mode:"any",year:"",audio:""};
export function advancedChips(f:AdvancedLibraryFilters):LibraryChip[]{
 const result:LibraryChip[]=[];
 const validYear=(value:string)=>/^\d{4}$/.test(value)&&Number(value)>=1870&&Number(value)<=2100;
 const years=[f.year,f.yearTo??""].filter(validYear).map(Number);
 if(years.length)result.push({field:"year",negated:false,values:[],min:Math.min(...years),max:Math.max(...years)});
 for(const field of ["resolution","codec","hdr"] as const){const value=f[field]?.trim();if(value&&value.length<=100)result.push({field,negated:false,values:[value],min:null,max:null});}
 if(f.audio.trim())result.push({field:"audio_language",negated:false,values:[f.audio],min:null,max:null});
 return result;
}
export function advancedFacets(f:AdvancedLibraryFilters):LibraryFacet[]{
 const values=[...new Set(f.genres.filter(x=>x.trim()))].slice(0,40);
 return values.length?[{id:"genre",negated:false,mode:f.mode,op:"eq",values,number:null,number2:null}]:[];
}

/** Sort by displayed Italian label, retaining raw facet values used in native queries. */
export function sortAdvancedOptions<T extends {value:string;label:string}>(options:readonly T[],genre=false):T[]{
 const collator=new Intl.Collator("it",{sensitivity:"base",numeric:true});
 const label=(item:T)=>genre?(italianGenres([item.label])[0]??item.label):item.label;
 return [...options].sort((a,b)=>collator.compare(label(a),label(b))||collator.compare(a.value,b.value));
}
