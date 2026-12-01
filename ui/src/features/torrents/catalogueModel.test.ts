import { describe,it,expect } from "vitest";
import { parseCatalogue,catalogueGenres,filterCatalogue } from "./catalogueModel";
describe("catalogue",()=>{
  it("normalises Italian aliases and merges duplicates",()=>{const r=parseCatalogue([{titolo:"È un film",anno:2020,genere:"Action"},{title:"E un film",year:2020,genres:["Drama"]}]);expect(r).toHaveLength(1);expect(r[0]?.genres).toEqual(["Action","Drama"]);});
  it("keeps films and shows separate",()=>{expect(parseCatalogue([{title:"X",year:2020},{title:"X",year:2020,kind:"show"}])).toHaveLength(2);});
  it("rejects unsafe poster URLs",()=>{expect(parseCatalogue([{title:"X",poster:"javascript:alert(1)"}])[0]?.poster).toBe("");});
  it("lists every represented genre",()=>{expect(catalogueGenres(parseCatalogue([{title:"X",genre:"Action"},{title:"Y",genre:"Horror"}]))).toEqual(["Azione","Horror"]);});
  it("combines independent filters without title",()=>{expect(filterCatalogue(parseCatalogue([{title:"A",year:2020,genre:"Horror"},{title:"B",year:2021,genre:"Horror"}]),"","2020","Horror","movie")).toHaveLength(1);});
  it("rejects invalid input",()=>{expect(()=>parseCatalogue({})).toThrow();});
});
