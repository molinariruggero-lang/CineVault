import {describe,it,expect} from "vitest";
import {overviewTmdbId,readItalianOverview,italianGenres,genreTone} from "./libraryOverviewModel";
import { t } from "../../i18n/catalog";
describe("Italian library overview",()=>{
 it("selects only a valid TMDB id",()=>{expect(overviewTmdbId([{provider:"imdb",value:"tt12"},{provider:"tmdb",value:"42"}])).toBe(42);expect(overviewTmdbId([{provider:"tmdb",value:"../../account"}])).toBeNull();});
 it("rejects mismatched metadata and handles missing synopsis",()=>{expect(readItalianOverview({id:42,title:"Film",overview:" Una trama. "},"movie",42)).toBe("Una trama.");expect(readItalianOverview({id:99,title:"Film",overview:"Wrong"},"movie",42)).toBe("");expect(readItalianOverview({id:42,name:"Serie",overview:null},"tv",42)).toBe("");});
 it("translates known genres, preserves unknown metadata and removes duplicates",()=>{expect(italianGenres(["Drama","Drammatico","Horror","Comedy"," ","Custom"])).toEqual(["Drammatico","Horror","Commedia","Custom"]);});
 it("translates visible library labels",()=>{expect(t("library.type.movies")).toBe("Film");expect(t("library.drive.chip",{value:"Tutte"})).toBe("Unità: Tutte");expect(t("library.sortBy.titleAsc")).toBe("Titolo A–Z");expect(t("library.problems.chip",{count:0})).toBe("Problemi 0");});
});

describe("genre colours",()=>{it("maps horror red and drama yellow in both languages",()=>{expect(genreTone("Horror")).toBe("red");expect(genreTone("Drama")).toBe("yellow");expect(genreTone("Drammatico")).toBe("yellow");});it("uses neutral styling for unknown genres",()=>expect(genreTone("Custom")).toBe("neutral"));});

it("handles unexpected genre names without inherited properties",()=>{expect(italianGenres(["constructor","toString"])).toEqual(["constructor","toString"]);expect(genreTone("constructor")).toBe("neutral");});

import {advancedChips,advancedFacets,EMPTY_ADVANCED,sortAdvancedOptions} from "./advancedLibraryModel";
describe("advanced library filters",()=>{it("uses the native year and audio fields",()=>{expect(advancedChips({...EMPTY_ADVANCED,year:"2020",audio:"ita"})).toEqual([{field:"year",negated:false,values:[],min:2020,max:2020},{field:"audio_language",negated:false,values:["ita"],min:null,max:null}]);});it("ignores invalid year",()=>expect(advancedChips({...EMPTY_ADVANCED,year:"99"})).toEqual([]));it("supports ANY and ALL with distinct stored genre values",()=>{expect(advancedFacets({...EMPTY_ADVANCED,genres:["Horror","Horror","Drama"],mode:"all"})[0]).toMatchObject({id:"genre",mode:"all",values:["Horror","Drama"]});expect(advancedFacets(EMPTY_ADVANCED)).toEqual([]);});});

import {localCandidateNames,localCandidateMatch,countRows,bytesLabel,facetCsv} from "../control/controlModel";
describe("Control center",()=>{it("matches localized or original titles but rejects conflicting year",()=>{const p={title:"L'Àlba",originalTitle:"Dawn",year:"2020"};expect(localCandidateMatch({title:"Dawn",original_title:"",year:2020},p)).toBe(true);expect(localCandidateMatch({title:"Dawn",original_title:"",year:2010},p)).toBe(false);expect(localCandidateNames("Été","Ete")).toHaveLength(1);});it("sorts genre counts and ignores invalid values",()=>expect(countRows([{value:"a",label:"Drama",count:2},{value:"b",label:"Horror",count:8},{value:"c",label:"Invalid",count:-1}],true).map(x=>x.label)).toEqual(["Horror","Drammatico"]));it("keeps unavailable space distinct from zero",()=>{expect(bytesLabel(null)).toBe("Non disponibile");expect(bytesLabel(0)).toBe("0 B");expect(bytesLabel(1024)).toBe("1 KiB");});it("neutralizes spreadsheet formulas in CSV",()=>expect(facetCsv([{section:"Genere",type:"movies",label:"=1+1",count:2}])).toContain('"\'=1+1"'));});

it("adds native resolution, codec and HDR chips without changing existing defaults",()=>{expect(advancedChips({...EMPTY_ADVANCED,resolution:"2160p",codec:"hevc",hdr:"dv"}).map(c=>[c.field,c.values])).toEqual([["resolution",["2160p"]],["codec",["hevc"]],["hdr",["dv"]]]);expect(advancedChips({...EMPTY_ADVANCED,resolution:" ".repeat(2)})).toEqual([]);});

it("supports an inclusive year range, including reversed endpoints",()=>{
 expect(advancedChips({...EMPTY_ADVANCED,year:"2024",yearTo:"1999"})[0]).toMatchObject({field:"year",min:1999,max:2024});
 expect(advancedChips({...EMPTY_ADVANCED,year:"2020",yearTo:"invalid"})[0]).toMatchObject({min:2020,max:2020});
});
it("sorts displayed genre labels in Italian without rewriting database values",()=>{
 const items=[{value:"Drama",label:"Drama"},{value:"Comedy",label:"Comedy"},{value:"Action",label:"Action"}];
 expect(sortAdvancedOptions(items,true).map(x=>x.value)).toEqual(["Action","Comedy","Drama"]);
 expect(items.map(x=>x.value)).toEqual(["Drama","Comedy","Action"]);
});

it("rejects ambiguous or malformed TMDB identities instead of picking an arbitrary match",()=>{
 for(const ids of [[{provider:"tmdb",value:"42"},{provider:"TMDB",value:"99"}],[{provider:"tmdb",value:"42"},{provider:"tmdb",value:"invalid"}]]){expect(overviewTmdbId(ids)).toBeNull();expect(overviewTmdbId([...ids].reverse())).toBeNull();}
 expect(overviewTmdbId([{provider:"TMDB",value:"42"},{provider:"tmdb",value:"42"}])).toBe(42);
});
