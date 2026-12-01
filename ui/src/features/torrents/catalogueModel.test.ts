import { describe,it,expect } from "vitest";
import { parseCatalogue,catalogueGenres,filterCatalogue,exportCatalogue } from "./catalogueModel";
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
