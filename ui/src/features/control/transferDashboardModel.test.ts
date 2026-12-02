import {describe,it,expect} from "vitest";
import {transferGroup,visibleTransfers,selectedVisibleTransfers,toggleTransfer,transferCounts} from "./transferDashboardModel";
import type {QbitRow} from "./qbitModel";
const row=(id:string,state:string,progress:number,speed:number):QbitRow=>({id,name:id,category:"Film",progress,size:100,speed,upload:null,eta:null,state});
const rows=[row("a","downloading",.2,20),row("b","pausedDL",.5,0),row("c","uploading",1,0),row("d","missingFiles",.1,0)];
describe("transfer dashboard",()=>{
 it("classifies transfer states conservatively",()=>{expect(transferCounts(rows)).toEqual({active:1,paused:1,complete:1,problem:1});expect(transferGroup(row("e","stoppedUP",1,0))).toBe("paused");});
 it("filters and sorts locally",()=>{expect(visibleTransfers(rows,"Film","","paused","name").map(r=>r.id)).toEqual(["b"]);expect(visibleTransfers(rows,"","","all","progress").map(r=>r.id)).toEqual(["c","b","a","d"]);});
 it("never sends hidden or stale selected transfers",()=>{expect(selectedVisibleTransfers(rows.slice(0,1),["a","b","unknown"])).toEqual(["a"]);expect(toggleTransfer(["a"],"a")).toEqual([]);});
 it("limits multi selection to native command maximum",()=>{const ids=Array.from({length:100},(_,i)=>String(i));expect(toggleTransfer(ids,"new")).toHaveLength(100);expect(selectedVisibleTransfers(ids.map(id=>row(id,"downloading",0,0)),ids)).toHaveLength(100);});
});
