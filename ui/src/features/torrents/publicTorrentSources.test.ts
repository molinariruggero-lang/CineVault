import {describe,it,expect} from "vitest";
import {publicFilmSearch,validatePublicSourcesSearch,searchPublicSources} from "./publicTorrentSources";
describe("Public source handoff",()=>{
 it("preserves the localized title, original title and year without a download URL",()=>{
  expect(publicFilmSearch({title:"Il film",originalTitle:"The Film",year:"2020"})).toEqual({q:"Il film",original:"The Film",year:"2020",category:"Film aperti"});
 });
 it("rejects malformed search fields and ignores injected URL fields",()=>{
  expect(validatePublicSourcesSearch({q:["film"],category:"unknown",year:"2020&url=bad",url:"https://example.com"})).toEqual({});
 });
 it("does not claim availability for an unmatched film",()=>{
  expect(searchPublicSources("Unknown title 123","Film aperti",false)).toEqual([]);
 });
 it("restricts game sources to the game category",()=>{
  expect(searchPublicSources("","Giochi",false).every(x=>x.category==="Giochi")).toBe(true);
 });
});
