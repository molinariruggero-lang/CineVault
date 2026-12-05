import {describe,it,expect} from "vitest";
import {jellyfinItemsPath,readJellyfinPage,readJellyfinTitles,jellyfinPageResult,jellyfinBrowseCurrent,filterLoadedJellyfinTitles,jellyfinExplorerScope,expireJellyfinRequest} from "./jellyfinModel";
const user="a".repeat(32),parent="b".repeat(32);
const item=(id:string)=>({Id:id,Name:"Fixture",Type:"Movie",ProductionYear:2020});
describe("Jellyfin library browsing",()=>{
 it("preserves the legacy decoder shape while exposing raw page length separately",()=>{
  const raw={Items:[item(user),item(user),{Id:"invalid"}],TotalRecordCount:3};
  const page=readJellyfinPage(raw);
  expect(page.received).toBe(3);
  expect(readJellyfinTitles(raw)).toEqual({rows:page.rows,total:3});
 });
 it("encodes full library search and sort without changing scope",()=>{
  const p=new URL(jellyfinItemsPath(user,parent,100,{query:"Città & mare",kind:"Series",sort:"recent"}),"https://example.invalid").searchParams;
  expect(p.get("parentId")).toBe(parent);expect(p.get("userId")).toBe(user);expect(p.get("searchTerm")).toBe("Città & mare");expect(p.get("includeItemTypes")).toBe("Series");expect(p.get("sortBy")).toBe("DateCreated");expect(p.get("startIndex")).toBe("100");
 });
 it("rejects invalid scope and excessive search",()=>{
  expect(()=>jellyfinItemsPath(user,"../bad")).toThrow();
  expect(()=>jellyfinItemsPath(user,parent,0,{query:"x".repeat(201),kind:"all",sort:"name"})).toThrow();
 });
 it("advances using server entries rather than accepted unique rows",()=>{
  const first=jellyfinPageResult([],readJellyfinPage({Items:[item(user),item(user),{Id:"invalid"}],TotalRecordCount:5}),0);
  expect(first.rows).toHaveLength(1);expect(first.offset).toBe(3);expect(first.more).toBe(true);
  const next=jellyfinPageResult(first.rows,readJellyfinPage({Items:[item(user),item(parent)],TotalRecordCount:5}),first.offset);
  expect(next.rows).toHaveLength(2);expect(next.offset).toBe(5);expect(next.more).toBe(false);
 });
 it("rejects stale, aborted or no-longer-authorized library responses",()=>{
  const request={};expect(jellyfinBrowseCurrent(request,request,false,parent,[{id:parent}])).toBe(true);
  expect(jellyfinBrowseCurrent({},request,false,parent,[{id:parent}])).toBe(false);
  expect(jellyfinBrowseCurrent(request,request,true,parent,[{id:parent}])).toBe(false);
  expect(jellyfinBrowseCurrent(request,request,false,parent,[{id:user}])).toBe(false);
 });
 it("stops on empty pages and does not invent an unknown total",()=>{
  const p=jellyfinPageResult([],readJellyfinPage({Items:[],TotalRecordCount:100}),0);
  expect(p.more).toBe(false);
  const q=jellyfinPageResult([],readJellyfinPage({Items:[item(user)]}),0);
  expect(q.total).toBeNull();expect(q.more).toBe(false);
 });
});

it("filters loaded Jellyfin titles by accent-insensitive words and year without mutating rows",()=>{
 const rows=readJellyfinPage({Items:[{...item(user),Name:"Città di mare"},{...item(parent),Name:"Montagna",ProductionYear:2021}]}).rows;
 expect(filterLoadedJellyfinTitles(rows,"citta 2020").map(r=>r.id)).toEqual([user]);
 expect(filterLoadedJellyfinTitles(rows,"mare 2021")).toEqual([]);
 expect(filterLoadedJellyfinTitles(rows," ")).toEqual(rows);
 expect(rows).toHaveLength(2);
});

it("separates server and device scopes, including web/native transitions",()=>{
 const a="http://localhost:8096",b="http://localhost:8097";
 expect(jellyfinExplorerScope(a,undefined)).not.toBe(jellyfinExplorerScope(a,user));
 expect(jellyfinExplorerScope(a,user)).not.toBe(jellyfinExplorerScope(b,user));
 expect(jellyfinExplorerScope(a,user)).not.toBe(jellyfinExplorerScope(a,parent));
 expect(jellyfinExplorerScope(a,user)).toBe(jellyfinExplorerScope(a,user));
});
it("stops pagination at the consultation bound",()=>{
 const p=jellyfinPageResult([],readJellyfinPage({Items:[item(user)],TotalRecordCount:120000}),99999);
 expect(p.offset).toBe(100000);expect(p.more).toBe(false);
});

it("releases a timed-out native request and never expires a replacement",()=>{
 let aborted=0;const old={abort:()=>{aborted++;}},next={abort:()=>{aborted++;}};
 const active:{current:typeof old|null}={current:old};
 expect(expireJellyfinRequest(active,old)).toBe(true);expect(active.current).toBeNull();expect(aborted).toBe(1);
 active.current=next;expect(expireJellyfinRequest(active,old)).toBe(false);expect(active.current).toBe(next);expect(aborted).toBe(1);
 expect(jellyfinBrowseCurrent(active.current,old,true,parent,[{id:parent}])).toBe(false);
});
