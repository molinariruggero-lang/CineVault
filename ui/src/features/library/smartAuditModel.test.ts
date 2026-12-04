import {describe,it,expect} from "vitest";
import {auditCounts,auditPage,matchesAudit,is4k,sortAudit,auditCoverage,auditCompletion} from "./smartAuditModel";
import type {AuditRow} from "./smartAuditModel";
const rows:AuditRow[]=[{id:"1",title:"Città di Dio",year:2002,status:"missing",resolution:"2160p",hdr:"HDR10",copies:2},{id:"2",title:"Altro",year:2020,status:"unknown",resolution:null,hdr:null,copies:0},{id:"3",title:"Cinema",year:2010,status:"italian",resolution:"1080p",hdr:null,copies:1}];
describe("smart library audit",()=>{
 it("counts independent quality and language categories",()=>expect(auditCounts(rows)).toEqual({all:3,italian:1,missing:1,unknown:1,duplicates:1,"quality-unknown":1,hdr:1,"4k":1,offline:0,"read-error":0,"metadata-unknown":0}));
 it("combines accent-insensitive search with a category",()=>{expect(matchesAudit(rows[0]!,"duplicates","citta")).toBe(true);expect(matchesAudit(rows[0]!,"italian","citta")).toBe(false);expect(matchesAudit(rows[0]!,"4k","2002")).toBe(true);});
 it("never treats unknown resolution as 4k",()=>{expect(is4k(null)).toBe(false);expect(is4k("1080p")).toBe(false);expect(is4k("4K")).toBe(true);});
 it("sorts without mutating original audit and distinguishes unknown coverage",()=>{expect(sortAudit(rows,"year").map(r=>r.id)).toEqual(["2","3","1"]);expect(sortAudit(rows,"copies").map(r=>r.id)).toEqual(["1","3","2"]);expect(rows.map(r=>r.id)).toEqual(["1","2","3"]);expect(auditCoverage(1,3)).toBe(33);expect(auditCoverage(5,3)).toBe(100);expect(auditCoverage(0,0)).toBeNull();});
 it("clamps pages after changing results",()=>{expect(auditPage(rows,99,2)).toEqual({index:1,pages:2,items:[rows[2]]});expect(auditPage([],3)).toEqual({index:0,pages:1,items:[]});});
});

it("distinguishes offline, failed and unknown metadata without classifying them as missing Italian",()=>{
 const offline:AuditRow={...rows[1]!,reason:"offline"},failed:AuditRow={...rows[1]!,id:"4",reason:"read-error"},unknown:AuditRow={...rows[1]!,id:"5",reason:"metadata-unknown"};
 const result=[rows[0]!,offline,failed,unknown];
 expect(auditCounts(result)).toMatchObject({missing:1,unknown:3,offline:1,"read-error":1,"metadata-unknown":1});
 expect(matchesAudit(offline,"missing","")).toBe(false);expect(matchesAudit(failed,"read-error","")).toBe(true);
 expect(matchesAudit(rows[0]!,"all","dio 2002 citta")).toBe(true);
});
it("reports full coverage only for a complete catalogue pass",()=>{
 expect(auditCompletion(5,5,false)).toBe(true);expect(auditCompletion(5,6,false)).toBe(false);expect(auditCompletion(6,5,false)).toBe(false);expect(auditCompletion(5,5,true)).toBe(false);
});
