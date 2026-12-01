import { describe,it,expect } from "vitest";
import { parseCatalogue,catalogueGenres,filterCatalogue,exportCatalogue,catalogueKey,catalogueStats,filterExtras,updateCatalogueEntry } from "./catalogueModel";
describe("catalogue",()=>{
  it("normalises Italian aliases and merges duplicates",()=>{const r=parseCatalogue([{titolo:"È un film",anno:2020,genere:"Action"},{title:"E un film",year:2020,genres:["Drama"]}]);expect(r).toHaveLength(1);expect(r[0]?.genres).toEqual(["Action","Drama"]);});
  it("keeps films and shows separate",()=>{expect(parseCatalogue([{title:"X",year:2020},{title:"X",year:2020,kind:"show"}])).toHaveLength(2);});
  it("rejects unsafe poster URLs",()=>{expect(parseCatalogue([{title:"X",poster:"javascript:alert(1)"}])[0]?.poster).toBe("");});
  it("lists every represented genre",()=>{expect(catalogueGenres(parseCatalogue([{title:"X",genre:"Action"},{title:"Y",genre:"Horror"}]))).toEqual(["Azione","Horror"]);});
  it("combines independent filters without title",()=>{expect(filterCatalogue(parseCatalogue([{title:"A",year:2020,genre:"Horror"},{title:"B",year:2021,genre:"Horror"}]),"","2020","Horror","movie")).toHaveLength(1);});
  it("rejects invalid input",()=>{expect(()=>parseCatalogue({})).toThrow();});
});

import { decodeGenres, decodePage, discoveryUrl } from "./tmdbCatalogueModel";
describe("TMDB discovery",()=>{
  it("uses only the official API and Italian metadata",()=>{const u=discoveryUrl({kind:"movie",year:"2026",genre:"27",sort:"popular",page:3});expect(u.origin).toBe("https://api.themoviedb.org");expect(u.searchParams.get("language")).toBe("it-IT");expect(u.searchParams.get("primary_release_year")).toBe("2026");expect(u.searchParams.get("with_genres")).toBe("27");expect(u.searchParams.get("page")).toBe("3");});
  it("uses TV year date bounds and caps pagination",()=>{const u=discoveryUrl({kind:"tv",year:"2025",genre:"",sort:"popular",page:900});expect(u.searchParams.get("first_air_date.gte")).toBe("2025-01-01");expect(u.searchParams.get("first_air_date.lte")).toBe("2025-12-31");expect(u.searchParams.get("page")).toBe("500");});
  it("filters malformed data, adult items and duplicates",()=>{const x=decodePage({total_pages:900,results:[{id:1,title:"A",release_date:"2025-01-02",poster_path:"/a.jpg"},{id:1,title:"A"},{id:2,title:"B",adult:true},{id:0,title:"C"}]},"movie");expect(x.items).toHaveLength(1);expect(x.pages).toBe(500);});
  it("does not accept arbitrary poster URLs",()=>{expect(decodePage({results:[{id:1,name:"Serie",poster_path:"https://other.invalid/img.jpg"}]},"tv").items[0]?.poster).toBe("");});
  it("decodes genres alphabetically",()=>{expect(decodeGenres({genres:[{id:1,name:"Western"},{id:2,name:"Azione"}]}).map(g=>g.name)).toEqual(["Azione","Western"]);});
});

describe("catalogue persistence and discovery",()=>{
  it("exports a readable roundtrip without losing metadata ids",()=>{const entries=parseCatalogue([{title:"Film",year:2024,tmdbId:123,genres:["Azione"]}]);expect(parseCatalogue(JSON.parse(exportCatalogue(entries)))).toEqual(entries);});
  it("deduplicates TMDB aliases without merging different media types",()=>{expect(parseCatalogue([{title:"Titolo",tmdbId:42},{title:"Original title",tmdbId:42},{title:"Serie",kind:"show",tmdbId:42}])).toHaveLength(2);});
  it("searches a title with official search endpoint, not incompatible discovery filters",()=>{const u=discoveryUrl({kind:"movie",query:"Film",year:"2020",genre:"27",sort:"rated",page:1});expect(u.pathname).toBe("/3/search/movie");expect(u.searchParams.get("query")).toBe("Film");expect(u.searchParams.get("primary_release_year")).toBe("2020");expect(u.searchParams.has("with_genres")).toBe(false);});
  it("uses first air date year for TV search",()=>{const u=discoveryUrl({kind:"tv",query:"Serie",year:"2025",genre:"",sort:"popular",page:1});expect(u.searchParams.get("first_air_date_year")).toBe("2025");});
});

import {defaultGenres,mergeGenres} from "./tmdbCatalogueModel";
describe("catalogue genres",()=>{
  it("provides movie and television genres immediately",()=>{expect(defaultGenres("movie")).toHaveLength(19);expect(defaultGenres("tv")).toHaveLength(16);expect(defaultGenres("movie").find(g=>g.id===27)?.name).toBe("Horror");});
  it("merges official names without dropping categories or duplicating ids",()=>{const result=mergeGenres(defaultGenres("movie"),[{id:28,name:"Azione ufficiale"},{id:999,name:"Extra"}]);expect(result).toHaveLength(20);expect(result.find(g=>g.id===28)?.name).toBe("Azione ufficiale");});
});

describe("1.7.5 catalogue filters and personal metadata",()=>{
  it("normalizes punctuation and matches original titles",()=>{const rows=parseCatalogue([{title:"Il film",originalTitle:"The-Film"}]);expect(filterCatalogue(rows,"film the","","","")).toHaveLength(1);});
  it("validates scores and rating ranges",()=>{const rows=parseCatalogue([{title:"A",score:99,personalRating:2.5},{title:"B",score:7.5,personalRating:5}]);expect(rows[0]?.score).toBeUndefined();expect(rows[0]?.personalRating).toBeUndefined();expect(rows[1]?.personalRating).toBe(5);});
  it("keeps local annotations on reimport",()=>{const rows=parseCatalogue([{title:"A",tmdbId:1,watched:true,personalRating:4},{title:"A",tmdbId:1,watched:false,score:8}]);expect(rows[0]?.watched).toBe(true);expect(rows[0]?.personalRating).toBe(4);expect(rows[0]?.score).toBe(8);});
  it("supports intersecting source, watched and rating filters",()=>{const rows=parseCatalogue([{title:"A",source:"TMDB",watched:true,personalRating:4,score:8},{title:"B",source:"Other",score:9}]);expect(filterExtras(rows,{source:"TMDB",watched:"yes",rated:true,minScore:7})).toHaveLength(1);});
  it("counts catalogue statistics",()=>{const rows=parseCatalogue([{title:"A",watched:true,personalRating:4},{title:"B",kind:"show"}]);expect(catalogueStats(rows)).toEqual({total:2,movies:1,shows:1,watched:1,rated:1,missingPoster:2});});
  it("edits a single title and clears rating",()=>{const rows=parseCatalogue([{title:"A",personalRating:4},{title:"B",personalRating:5}]);const next=updateCatalogueEntry(rows,catalogueKey(rows[0]!),{personalRating:undefined,watched:true});expect(next[0]?.personalRating).toBeUndefined();expect(next[0]?.watched).toBe(true);expect(next[1]?.personalRating).toBe(5);});
  it("adds supported discovery filters only in discovery mode",()=>{const f={kind:"movie" as const,year:"",genre:"",sort:"rated" as const,page:1,originalLanguage:"it",minScore:7,minVotes:50};const u=discoveryUrl(f);expect(u.searchParams.get("with_original_language")).toBe("it");expect(u.searchParams.get("vote_average.gte")).toBe("7");expect(u.searchParams.get("vote_count.gte")).toBe("100");expect(discoveryUrl({...f,query:"A"}).searchParams.has("with_original_language")).toBe(false);});
  it("decodes original title and language",()=>{const a=decodePage({results:[{id:1,title:"A",original_title:"B",original_language:"it"}]},"movie").items[0];expect(a?.originalTitle).toBe("B");expect(a?.originalLanguage).toBe("it");});
});

import {summarizeEngines,engineStatusText} from "./engineSummary";
describe("engine diagnostics",()=>{
  const rows=[{id:"1",name:"A",kind:"built-in",on:true,health:"working",checkedAt:null},{id:"2",name:"B",kind:"torznab",on:true,health:"error",checkedAt:null},{id:"3",name:"C",kind:"indexer",on:false,health:"off",checkedAt:null}];
  it("counts verified and disabled sources separately",()=>{expect(summarizeEngines(rows)).toEqual({total:3,enabled:2,working:1,disabled:1,issues:1});});
  it("exports only allowed health fields",()=>{const r=JSON.parse(engineStatusText([{...rows[0]!,id:"secret-id",apiKey:"secret"} as typeof rows[number]],null));expect(r.sources[0]).not.toHaveProperty("id");expect(r.sources[0]).not.toHaveProperty("apiKey");});
});

import {genreIds,genreParameters} from "./tmdbCatalogueModel";
describe("multi-genre discovery",()=>{
 const filters={kind:"movie" as const,year:"2026",genre:"",sort:"popular" as const,page:1};
 it("combines all chosen genres",()=>expect(discoveryUrl({...filters,genres:[28,27],genreMode:"all"}).searchParams.get("with_genres")).toBe("27,28"));
 it("matches any chosen genre",()=>expect(discoveryUrl({...filters,genres:[28,27],genreMode:"any"}).searchParams.get("with_genres")).toBe("27|28"));
 it("excludes unwanted genres",()=>expect(discoveryUrl({...filters,excludedGenres:[35]}).searchParams.get("without_genres")).toBe("35"));
 it("rejects invalid and duplicate identifiers",()=>expect(genreIds([27,27,-1,0,1.5,NaN,28])).toEqual([27,28]));
 it("prevents conflicting inclusion and exclusion",()=>expect(genreParameters([27],[27,35])).toEqual({include:"27",exclude:"35"}));
 it("preserves old single-genre inputs",()=>expect(discoveryUrl({...filters,genre:"27"}).searchParams.get("with_genres")).toBe("27"));
 it("does not send unsupported search endpoint parameters",()=>expect(discoveryUrl({...filters,query:"Film",genres:[27],excludedGenres:[35]}).searchParams.has("without_genres")).toBe(false));
 it("omits empty genre parameters",()=>expect(discoveryUrl(filters).searchParams.has("with_genres")).toBe(false));
});

import {appendBrowseItems,readBrowsePreferences,genreSummary} from "./tmdbCatalogueModel";
describe("browse preferences and pagination",()=>{
 it("restores only known preference fields",()=>{const p=readBrowsePreferences({kind:"tv",sort:"rated",genre:"10759",api_key:"secret"});expect(p.kind).toBe("tv");expect(p.genre).toBe("10759");expect(p).not.toHaveProperty("api_key");});
 it("removes invalid genre ids and conflicts",()=>{const p=readBrowsePreferences({genre:"27",extraGenres:[27,28,999,-1],excludedGenres:[28,35]});expect(p.extraGenres).toEqual([27,28]);expect(p.excludedGenres).toEqual([35]);});
 it("defaults malformed preferences",()=>{expect(readBrowsePreferences({kind:"bad",year:"9999",minScore:20,columns:"invalid"})).toEqual(readBrowsePreferences(null));});
 it("deduplicates appended pages",()=>{const a=decodePage({results:[{id:1,title:"A"}]},"movie").items;const b=decodePage({results:[{id:1,title:"A aggiornato"},{id:2,title:"B"}]},"movie").items;expect(appendBrowseItems(a,b).map(e=>e.title)).toEqual(["A aggiornato","B"]);});
 it("distinguishes provider totals from page results",()=>{expect(decodePage({results:[],total_results:125,total_pages:7},"movie").total).toBe(125);expect(decodePage({results:[]},"movie").total).toBeNull();});
 it("summarizes included and excluded genres",()=>{expect(genreSummary(defaultGenres("movie"),[27,28],[35],"all")).toBe("Horror + Azione · Esclusi: Commedia");});
});

import {decodeDetail,decodeSeason,detailUrl,seasonUrl,validDate,localDate,isFutureDate,episodeCode,imageUrl} from "./catalogueDetailsModel";
describe("catalogue detail and TV metadata",()=>{
  it("uses fixed official endpoints and allowed appended fields",()=>{expect(detailUrl("movie",42).pathname).toBe("/3/movie/42");expect(detailUrl("tv",42).searchParams.get("append_to_response")).toBe("credits,content_ratings");expect(seasonUrl(42,0).pathname).toBe("/3/tv/42/season/0");expect(()=>seasonUrl(42,-1)).toThrow();});
  it("rejects a mismatched or adult title",()=>{expect(()=>decodeDetail({id:2,title:"A"},"movie",1)).toThrow();expect(()=>decodeDetail({id:1,title:"A",adult:true},"movie",1)).toThrow();});
  it("extracts movie metadata, directors and Italian certification",()=>{const d=decodeDetail({id:1,title:"A",original_title:"B",runtime:120,credits:{crew:[{name:"Regista",job:"Director"},{name:"Altro",job:"Writer"}],cast:[{name:"Attore",character:"Ruolo"}]},production_countries:[{name:"Italy"}],release_dates:{results:[{iso_3166_1:"US",release_dates:[{certification:"R"}]},{iso_3166_1:"IT",release_dates:[{certification:"14"}]}]},belongs_to_collection:{name:"Saga"}},"movie",1);expect(d.directors).toEqual(["Regista"]);expect(d.cast[0]?.character).toBe("Ruolo");expect(d.certification).toBe("14");expect(d.runtime).toBe(120);expect(d.collection).toBe("Saga");});
  it("keeps unavailable values missing",()=>{const d=decodeDetail({id:1,title:"A"},"movie",1);expect(d.runtime).toBeNull();expect(d.certification).toBe("");expect(d.directors).toEqual([]);});
  it("separates specials, creators and season counts",()=>{const d=decodeDetail({id:1,name:"Serie",status:"Ended",created_by:[{name:"Autore"}],number_of_seasons:2,number_of_episodes:10,seasons:[{season_number:2},{season_number:0},{season_number:1}]},"tv",1);expect(d.seasons.map(s=>s.number)).toEqual([0,1,2]);expect(d.seasons[0]?.name).toBe("Speciali");expect(d.creators).toEqual(["Autore"]);expect(d.episodeCount).toBe(10);});
  it("validates and deduplicates season episodes",()=>{const rows=decodeSeason({season_number:0,episodes:[{season_number:0,episode_number:2,name:"B"},{season_number:0,episode_number:1,name:"A"},{season_number:0,episode_number:1,name:"A2"},{season_number:1,episode_number:3}]},0);expect(rows.map(e=>e.number)).toEqual([1,2]);expect(episodeCode(rows[0]!)).toBe("S00E01");expect(()=>decodeSeason({season_number:1,episodes:[]},0)).toThrow();});
  it("handles dates without timezone shifts or invalid calendar values",()=>{expect(validDate("2024-02-29")).toBe("2024-02-29");expect(validDate("2025-02-29")).toBe("");expect(localDate("2026-01-01")).toBe("01/01/2026");expect(isFutureDate("2026-12-02","2026-12-01")).toBe(true);});
  it("restricts artwork to official TMDB image paths",()=>{expect(imageUrl("https://other.invalid/img.jpg")).toBe("");expect(imageUrl("/abc.jpg","w185")).toBe("https://image.tmdb.org/t/p/w185/abc.jpg");});
});

import {releaseWindowDates} from "./tmdbCatalogueModel";
describe("release date windows",()=>{
 it("counts seven calendar days crossing a year",()=>expect(releaseWindowDates("7","2026-01-03")).toEqual({from:"2025-12-28",to:"2026-01-03"}));
 it("counts thirty days crossing a leap February",()=>expect(releaseWindowDates("30","2024-03-01")).toEqual({from:"2024-02-01",to:"2024-03-01"}));
 it("excludes today from upcoming titles",()=>expect(releaseWindowDates("upcoming","2026-12-01")).toEqual({from:"2026-12-02",to:"2027-03-01"}));
 it("uses date bounds and removes conflicting year",()=>{const u=discoveryUrl({kind:"movie",year:"2020",genre:"",sort:"recent",page:1,releaseWindow:"7"});expect(u.searchParams.has("primary_release_year")).toBe(false);expect(u.searchParams.get("primary_release_date.gte")).toBeTruthy();expect(u.searchParams.get("primary_release_date.lte")).toBeTruthy();});
 it("uses first air dates for TV and omits discovery filters on text search",()=>{const f={kind:"tv" as const,year:"",genre:"",sort:"popular" as const,page:1,releaseWindow:"upcoming" as const};expect(discoveryUrl(f).searchParams.get("sort_by")).toBe("first_air_date.asc");expect(discoveryUrl({...f,query:"A"}).searchParams.has("first_air_date.gte")).toBe(false);});
});

import {italianReleases,decodeAvailability,providersUrl,titlePage} from "./catalogueDetailsModel";
describe("Italian release dates and availability",()=>{
 it("extracts Italian dates and distinguishes release types",()=>{const r=italianReleases({results:[{iso_3166_1:"US",release_dates:[{type:3,release_date:"2026-01-01T00:00:00Z"}]},{iso_3166_1:"IT",release_dates:[{type:4,release_date:"2026-03-01T00:00:00Z"},{type:3,release_date:"2026-02-01T00:00:00Z"},{type:1,release_date:"2026-01-30T00:00:00Z"},{type:3,release_date:"2026-02-01T00:00:00Z"},{type:3,release_date:"2026-02-30T00:00:00Z"}]}]});expect(r.map(x=>[x.type,x.date])).toEqual([[1,"2026-01-30"],[3,"2026-02-01"],[4,"2026-03-01"]]);});
 it("uses only official metadata endpoints",()=>{expect(providersUrl("tv",42).pathname).toBe("/3/tv/42/watch/providers");expect(titlePage("movie",42)).toBe("https://www.themoviedb.org/movie/42?language=it-IT");expect(()=>providersUrl("movie",0)).toThrow();});
 it("separates offers and deduplicates within each category",()=>{const p={provider_id:2,provider_name:"Test",logo_path:"/abc.jpg"};const d=decodeAvailability({id:42,results:{IT:{flatrate:[p,p],rent:[p],free:[{provider_id:3,provider_name:"Free"}],link:"https://www.themoviedb.org/movie/42/watch?locale=IT"}}},42,"movie");expect(d.hasRegion).toBe(true);expect(d.offers.flatrate).toHaveLength(1);expect(d.offers.rent).toHaveLength(1);expect(d.offers.free).toHaveLength(1);expect(d.link).toContain("/movie/42/watch");});
 it("distinguishes missing regional data from empty offers",()=>{expect(decodeAvailability({id:42,results:{US:{}}},42,"movie").hasRegion).toBe(false);expect(decodeAvailability({id:42,results:{IT:{}}},42,"movie").hasRegion).toBe(true);});
 it("does not preserve stale offers after provider disappearance",()=>{const a=decodeAvailability({id:42,results:{IT:{buy:[{provider_id:1,provider_name:"A"}]}}},42,"movie");const b=decodeAvailability({id:42,results:{IT:{buy:[]}}},42,"movie");expect(a.offers.buy).toHaveLength(1);expect(b.offers.buy).toHaveLength(0);});
 it("rejects foreign links, wrong title IDs and malformed responses",()=>{expect(decodeAvailability({id:42,results:{IT:{link:"https://example.invalid/movie/42/watch"}}},42,"movie").link).toBe("");expect(decodeAvailability({id:42,results:{IT:{link:"https://www.themoviedb.org/movie/99/watch"}}},42,"movie").link).toBe("");expect(()=>decodeAvailability({id:1,results:{}},42,"movie")).toThrow();expect(()=>decodeAvailability({id:42},42,"movie")).toThrow();});
});

import {parseCatalogueCsv} from "./catalogueCsv";
describe("CSV catalogue",()=>{it("handles semicolon separated Italian headers",()=>expect(parseCatalogueCsv("titolo;anno;generi\nFilm;2020;Horror|Thriller")[0]).toMatchObject({title:"Film",year:2020,genres:["Horror","Thriller"]}));it("handles quoted commas and multiline plots",()=>expect(parseCatalogueCsv('title,overview,tmdbid\n"A, B","prima\nseconda",42')[0]).toMatchObject({title:"A, B",overview:"prima\nseconda",tmdbId:42}));it("rejects malformed or missing titles",()=>{expect(()=>parseCatalogueCsv('title\n"broken')).toThrow();expect(()=>parseCatalogueCsv("year\n2020")).toThrow();});});

import {decodeProviders,serviceProviders,premiumDiscover,matchingOffers,mergePremium,readSubscriptions,providerListUrl} from "../premium/premiumModel";
describe("Premium regional catalogue",()=>{
 it("selects named Italian services without guessing provider IDs",()=>{const p=decodeProviders({results:[{provider_id:8,provider_name:"Netflix"},{provider_id:99,provider_name:"Netflix Amazon Channel"},{provider_id:119,provider_name:"Amazon Prime Video"}]});expect(serviceProviders(p,["netflix","prime"]).map(x=>x.id)).toEqual([8,119]);});
 it("builds Italy-only provider discovery",()=>{const u=premiumDiscover({kind:"movie",page:1,year:"",genre:"",sort:"popular"},[8,119,8],"flatrate");expect(u.searchParams.get("watch_region")).toBe("IT");expect(u.searchParams.get("with_watch_providers")).toBe("8|119");expect(u.searchParams.get("with_watch_monetization_types")).toBe("flatrate");expect(providerListUrl("tv").searchParams.get("watch_region")).toBe("IT");});
 it("does not turn unsupported platforms into unrestricted browsing",()=>expect(()=>premiumDiscover({kind:"tv",page:1,year:"",genre:"",sort:"popular"},[],"")).toThrow());
 it("matches offers only for the specified title and Italy",()=>{expect(matchingOffers({id:42,results:{IT:{flatrate:[{provider_id:8,provider_name:"Netflix"}],rent:[{provider_id:8,provider_name:"Netflix"}]},US:{flatrate:[{provider_id:119,provider_name:"Prime"}]}}},[8,119],"flatrate",42)).toEqual(["Netflix"]);expect(()=>matchingOffers({id:43,results:{}},[8],"",42)).toThrow();});
 it("deduplicates film and TV separately and validates subscriptions",()=>{const item={id:1,title:"T",year:"",overview:"",poster:"",genres:[],score:null,originalTitle:"",originalLanguage:""};expect(mergePremium([{kind:"movie",item}],[{kind:"movie",item},{kind:"tv",item}])).toHaveLength(2);expect(readSubscriptions(["netflix","bad","netflix"])).toEqual(["netflix"]);});
});

import {addWatchTitle,parseWatchlist,watchKey} from "../premium/premiumWatchlist";
describe("Premium watchlist",()=>{const item={kind:"movie" as const,item:{id:42,title:"Titolo",year:"2020",overview:"",poster:"https://image.tmdb.org/t/p/w342/a.jpg",genres:[],score:null,originalTitle:"Original",originalLanguage:"it"}};it("deduplicates film and TV separately",()=>{const first=addWatchTitle([],item);expect(addWatchTitle(first,item)).toHaveLength(1);expect(addWatchTitle(first,{...item,kind:"tv"}).map(watchKey)).toEqual(["movie|42","tv|42"]);});it("rejects foreign poster URLs and invalid IDs",()=>{expect(parseWatchlist([{kind:"movie",id:2,title:"A",poster:"https://evil.invalid/a.jpg"},{kind:"tv",id:-1,title:"B"}])).toMatchObject([{id:2,poster:""}]);});it("refuses malformed watchlists",()=>expect(()=>parseWatchlist({items:[]})).toThrow());});
