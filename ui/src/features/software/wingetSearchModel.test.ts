import {describe,it,expect} from "vitest";
import {parseWingetSearch} from "./wingetSearchModel";
describe("WinGet catalogue search",()=>{
 it("decodes localized column labels and deduplicates package IDs",()=>expect(parseWingetSearch("Nome   ID   Versione\r\n------------------------\r\nVLC media player   VideoLAN.VLC   3.0.22\r\nVLC media player   videolan.vlc   3.0.22\n")).toEqual([{id:"videolan.vlc",name:"VLC media player",version:"3.0.22"}]));
 it("keeps spaces in names and treats an empty successful result as empty",()=>{expect(parseWingetSearch("")).toEqual([]);expect(parseWingetSearch("Name   Id   Version\n----------\nVisual Studio Code   Microsoft.VisualStudioCode   1.99")).toEqual([{id:"Microsoft.VisualStudioCode",name:"Visual Studio Code",version:"1.99"}]);});
 it("rejects unrecognized output rather than inventing results",()=>expect(()=>parseWingetSearch("source unavailable")).toThrow());
});
