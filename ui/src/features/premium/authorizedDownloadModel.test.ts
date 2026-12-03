import {describe,it,expect,vi} from "vitest";
import {planAuthorized,sendAuthorized,resourceHash} from "./authorizedDownloadModel";
import type {ReviewedResource} from "./authorizedDownloadModel";
const film={kind:"movie" as const,id:1,title:"Fixture",year:"2020"};
const series={...film,kind:"tv" as const};
const hash="a".repeat(40);
const r:ReviewedResource={...film,name:"Fixture",rights:"CC0-1.0",evidence:"https://example.invalid/fixture",magnet:"magnet:?xt=urn:btih:"+hash};
describe("authorized batch, synthetic fixtures only",()=>{
 it("requires exact kind, ID, year and reviewed evidence",()=>{
  expect(planAuthorized([film,series],[r]).rows.map(x=>x.category)).toEqual(["Film"]);
  expect(planAuthorized([{...film,year:"2021"}],[r]).rows).toEqual([]);
  expect(planAuthorized([film],[{...r,evidence:"http://example.invalid"}]).rows).toEqual([]);
  expect(planAuthorized([film],[]).missing).toEqual([film]);
  expect(resourceHash(r.magnet+"&xt=urn:btih:"+hash)).toBeNull();
 });
 it("deduplicates across title identities",()=>{
  const plan=planAuthorized([film,series],[r,{...r,kind:"tv"}],true);
  expect(plan.rows).toHaveLength(1);expect(plan.duplicates).toEqual([series]);
  expect(planAuthorized([series],[{...r,kind:"tv"}]).rows[0]?.category).toBe("Serie TV");
 });
 it("does not retry an ambiguous failed transfer within the same batch",async()=>{
  const rows=planAuthorized([film],[r]).rows;const send=vi.fn(async()=>{throw Error("Timeout");});
  const result=await sendAuthorized([...rows,...rows],new Set(),send,()=>false);
  expect(result.map(x=>x.state)).toEqual(["failed","duplicate"]);expect(send).toHaveBeenCalledTimes(1);
 });
 it("rejects a changed magnet after preview",async()=>{
  const rows=planAuthorized([film],[r]).rows;const send=vi.fn(async()=>true);
  const result=await sendAuthorized(rows.map(row=>({...row,resource:{...row.resource,magnet:"magnet:?xt=urn:btih:"+"b".repeat(40)}})),new Set(),send,()=>false);
  expect(result[0]?.state).toBe("failed");expect(send).not.toHaveBeenCalled();
 });
 it("skips existing, reports errors and cancels without network",async()=>{
  const rows=planAuthorized([film],[r]).rows,send=vi.fn(async()=>true);
  expect((await sendAuthorized(rows,new Set([hash]),send,()=>false))[0]?.state).toBe("duplicate");
  expect(send).not.toHaveBeenCalled();
  expect((await sendAuthorized(rows,new Set(),send,()=>true))[0]?.state).toBe("cancelled");
  expect(send).not.toHaveBeenCalled();
  expect((await sendAuthorized(rows,new Set(),async()=>false,()=>false))[0]?.state).toBe("failed");
  expect((await sendAuthorized(rows,new Set(),send,()=>false))[0]?.state).toBe("sent");
 });
});
