import {describe,it,expect,vi} from "vitest";
import {resolvePremiumSynopsis} from "./premiumSynopsis";
const item={kind:"movie" as const,id:42,title:"Titolo",originalTitle:"Original",year:"2020"};
const signal=()=>new AbortController().signal;
describe("Premium synopsis",()=>{
 it("uses the available synopsis without network requests",async()=>{
  const request=vi.fn();
  expect(await resolvePremiumSynopsis({...item,overview:" Una trama "},request,signal())).toBe("Una trama");
  expect(request).not.toHaveBeenCalled();
 });
 it("fetches missing synopsis from the Italian detail endpoint",async()=>{
  const request=vi.fn(async()=>({id:42,title:"Titolo",overview:"Trama completa"}));
  expect(await resolvePremiumSynopsis(item,request,signal())).toBe("Trama completa");
  const url=request.mock.calls.length;expect(url).toBe(1);
 });
 it("rejects mismatched title IDs",async()=>{
  await expect(resolvePremiumSynopsis(item,async()=>({id:99,title:"Altro",overview:"Wrong"}),signal())).rejects.toThrow();
 });
 it("keeps unavailable synopsis empty rather than inventing it",async()=>{
  expect(await resolvePremiumSynopsis(item,async()=>({id:42,title:"Titolo"}),signal())).toBe("");
 });
 it("does not fetch an aborted request",async()=>{
  const controller=new AbortController();controller.abort();const request=vi.fn();
  await expect(resolvePremiumSynopsis(item,request,controller.signal)).rejects.toThrow();
  expect(request).not.toHaveBeenCalled();
 });
});
