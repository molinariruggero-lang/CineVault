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

import {advancedChips,advancedFacets,EMPTY_ADVANCED} from "./advancedLibraryFilters";
describe("advanced library filters",()=>{it("uses the native year and audio fields",()=>{expect(advancedChips({...EMPTY_ADVANCED,year:"2020",audio:"ita"})).toEqual([{field:"year",negated:false,values:[],min:2020,max:2020},{field:"audio_language",negated:false,values:["ita"],min:null,max:null}]);});it("ignores invalid year",()=>expect(advancedChips({...EMPTY_ADVANCED,year:"99"})).toEqual([]));it("supports ANY and ALL with distinct stored genre values",()=>{expect(advancedFacets({...EMPTY_ADVANCED,genres:["Horror","Horror","Drama"],mode:"all"})[0]).toMatchObject({id:"genre",mode:"all",values:["Horror","Drama"]});expect(advancedFacets(EMPTY_ADVANCED)).toEqual([]);});});
