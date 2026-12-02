import {describe,it,expect} from "vitest";
import {OFFICIAL_GAMES,findOfficialGames,validateLocalGames,filterLocalGames,readTorrentFileRecord,readTorrentRecords,matchesGame} from "./pcGamesModel";
describe("PC games catalogue",()=>{
 it("returns only two publisher torrent pages by default",()=>expect(findOfficialGames("","","torrent").map(g=>g.id)).toEqual(["0ad","xonotic"]));
 it("searches title and genre without accents",()=>expect(findOfficialGames("strategia","Strategia","").length).toBeGreaterThan(0));
 it("separates launcher and direct distribution",()=>{expect(findOfficialGames("","","launcher").map(g=>g.id)).toEqual(["unvanquished"]);expect(findOfficialGames("","","direct").length).toBe(7);});
 it("uses only HTTPS project links",()=>expect(OFFICIAL_GAMES.every(g=>new URL(g.url).protocol==="https:")).toBe(true));
 it("normalizes title punctuation",()=>expect(matchesGame("L’avventura","avventura")).toBe(true));
 it("validates local fields and discards malformed records",()=>{expect(validateLocalGames([null,{id:"a",title:"Test",year:2,rating:9,status:"bad"}])).toEqual([{id:"a",title:"Test",genre:"Altro",year:null,rating:null,status:"posseduto",notes:""}]);});
 it("filters and sorts local games",()=>{const a=validateLocalGames([{id:"1",title:"A",genre:"GDR",year:2020,rating:2},{id:"2",title:"B",genre:"GDR",year:2020,rating:5}]);expect(filterLocalGames(a,"","GDR","","2020","rating").map(g=>g.id)).toEqual(["2","1"]);});
 it("rejects non torrent file names and oversized registrations",()=>{expect(()=>readTorrentFileRecord("a.exe",100)).toThrow();expect(()=>readTorrentFileRecord("a.torrent",17*1024*1024)).toThrow();});
 it("deduplicates file metadata records",()=>{const r=readTorrentFileRecord("a.torrent",100);expect(readTorrentRecords([r,r]).length).toBe(1);});
});

import {exportGames,readGamesBackup} from "./pcGamesModel";
describe("Game backups",()=>{it("roundtrips collection",()=>{const rows=validateLocalGames([{id:"1",title:"Test",rating:4}]);expect(readGamesBackup(JSON.parse(exportGames(rows)))).toEqual(rows);});it("rejects unrelated backup formats",()=>expect(()=>readGamesBackup({schema:"other",version:1,items:[]})).toThrow());});

it("finds all ten games and supports the new racing and simulation genres",()=>{expect(findOfficialGames("","","")).toHaveLength(10);expect(findOfficialGames("","Corse","").map(g=>g.id)).toEqual(["supertuxkart"]);expect(findOfficialGames("Simulazione","","").map(g=>g.id)).toContain("openttd");});
