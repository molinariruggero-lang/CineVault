import type {LibraryChip,LibraryFacet} from "./libraryBackend";
export interface AdvancedLibraryFilters {genres:string[];mode:"any"|"all";year:string;audio:string;resolution?:string;codec?:string;hdr?:string;}
export const EMPTY_ADVANCED:AdvancedLibraryFilters={genres:[],mode:"any",year:"",audio:""};
export function advancedChips(f:AdvancedLibraryFilters):LibraryChip[]{
 const result:LibraryChip[]=[];
 if(/^\d{4}$/.test(f.year)&&Number(f.year)>=1870&&Number(f.year)<=2100)result.push({field:"year",negated:false,values:[],min:Number(f.year),max:Number(f.year)});
 for(const field of ["resolution","codec","hdr"] as const){const value=f[field]?.trim();if(value&&value.length<=100)result.push({field,negated:false,values:[value],min:null,max:null});}
 if(f.audio.trim())result.push({field:"audio_language",negated:false,values:[f.audio],min:null,max:null});
 return result;
}
export function advancedFacets(f:AdvancedLibraryFilters):LibraryFacet[]{
 const values=[...new Set(f.genres.filter(x=>x.trim()))].slice(0,40);
 return values.length?[{id:"genre",negated:false,mode:f.mode,op:"eq",values,number:null,number2:null}]:[];
}
