import {describe,it,expect,vi} from "vitest";
import {planAuthorized,sendAuthorized,resourceHash,summarizeAuthorized,MAX_AUTHORIZED_BATCH} from "./authorizedDownloadModel";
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
 it("revalidates evidence and destination immediately before sending",async()=>{
  const row=planAuthorized([film],[r]).rows[0]!;
  const send=vi.fn(async()=>true);
  expect(planAuthorized([film],[{...r,evidence:"https://user:pass@example.invalid"}]).rows).toHaveLength(0);
  const a=await sendAuthorized([{...row,category:"Serie TV"},{...row,resource:{...row.resource,year:"2021"}}],new Set(),send,()=>false);
  expect(a.map(x=>x.state)).toEqual(["failed","failed"]);expect(send).not.toHaveBeenCalled();
 });
 it("reports progress and counts across accepted and cancelled entries",async()=>{
  const rows=planAuthorized([film,series],[r,{...r,kind:"tv",magnet:"magnet:?xt=urn:btih:"+"b".repeat(40)}]).rows;
  let cancel=false;const progress=vi.fn();const send=vi.fn(async()=>{cancel=true;return true;});
  const result=await sendAuthorized(rows,new Set(),send,()=>cancel,progress);
  expect(progress.mock.calls).toEqual([[1,2],[2,2]]);expect(summarizeAuthorized(result)).toEqual({sent:1,duplicate:0,failed:0,cancelled:1});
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

it("distinguishes capacity exclusions from duplicate resources, including partially included titles",()=>{
 const registry=Array.from({length:MAX_AUTHORIZED_BATCH+1},(_,i)=>({...r,magnet:"magnet:?xt=urn:btih:"+i.toString(16).padStart(40,"0")}));
 const plan=planAuthorized([film],registry,true);
 expect(plan.rows).toHaveLength(MAX_AUTHORIZED_BATCH);expect(plan.limited).toEqual([film]);expect(plan.duplicates).toEqual([]);
 const next={...series,id:2};
 const other={...r,kind:next.kind,id:next.id,magnet:"magnet:?xt=urn:btih:"+"f".repeat(40)};
 const second=planAuthorized([film,next],[...registry.slice(0,MAX_AUTHORIZED_BATCH),other],true);
 expect(second.limited).toEqual([next]);expect(second.duplicates).toEqual([]);
});
