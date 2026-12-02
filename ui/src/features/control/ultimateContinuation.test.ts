import {describe,it,expect} from "vitest";
import {recommendLocal} from "./recommendationModel";
import type {TasteRow} from "./recommendationModel";
import type {LibraryCard} from "../library/libraryBackend";
import {collectionBackup,readCollectionBackup} from "./collectionsBackup";
import {reconcileWingetInventory} from "../software/programsModel";
const row=(id:string,genres:string[],vote:number|null,watched=false):TasteRow=>({card:{id,title:id,watched,unmatched:false} as LibraryCard,genres,user_rating:vote,rating:7});
describe("3.0 continuation",()=>{
 it("ranks unseen titles by positively rated genres",()=>expect(recommendLocal([row("rated",["Horror"],10,true)],[row("A",["Horror"],null),row("B",["Commedia"],null),row("C",["Horror"],null,true)]).map(x=>x.row.card.id)).toEqual(["A"]));
 it("does not invent recommendations without ratings",()=>expect(recommendLocal([], [row("A",["Horror"],null)])).toEqual([]));
 it("exports and revalidates only the four supported collections",()=>expect(readCollectionBackup(collectionBackup({getItem:()=>null}))).toHaveLength(4));
 it("refuses unknown backup sections",()=>{const b=collectionBackup({getItem:()=>null});b.sections[0]!.file="../password";expect(()=>readCollectionBackup(b)).toThrow();});
 it("preserves ratings and notes while reconciling fresh versions",()=>{const old={id:"winget:vlc",name:"VLC",category:"Multimedia",installedVersion:"1",rating:5,notes:"Keep"};expect(reconcileWingetInventory([old],[{...old,installedVersion:"2",rating:null,notes:""}])).toEqual({rows:[{...old,installedVersion:"2"}],updated:1,added:0});});
});
