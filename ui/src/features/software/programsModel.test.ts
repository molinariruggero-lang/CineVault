import {describe,it,expect} from "vitest";
import {PROGRAMS,searchPrograms,parseSavedPrograms,programBackup,readProgramBackup} from "./programsModel";
describe("PC programs",()=>{
 it("filters publisher, text and category",()=>{expect(searchPrograms("mozilla","Internet").map(x=>x.id)).toEqual(["firefox"]);expect(searchPrograms("blender","Ufficio")).toHaveLength(0);});
 it("uses secure official project page links",()=>expect(PROGRAMS.every(p=>new URL(p.url).protocol==="https:")).toBe(true));
 it("validates malformed entries and ratings",()=>expect(parseSavedPrograms([null,{id:"1",name:"A",rating:99}])[0]?.rating).toBeNull());
 it("roundtrips collection backup without executable data",()=>{const rows=parseSavedPrograms([{id:"1",name:"A",rating:5,installedVersion:"2.0",notes:"Test",command:"evil"}]);expect(readProgramBackup(JSON.parse(programBackup(rows)))).toEqual(rows);expect(rows[0]).not.toHaveProperty("command");});
 it("rejects foreign backup format",()=>expect(()=>readProgramBackup({schema:"other",version:1,items:[]})).toThrow());
});

import {jellyfinAddress,jellyfinUrls,readPublicInfo} from "./jellyfinModel";
describe("Jellyfin connection",()=>{it("preserves reverse proxy base paths",()=>expect(jellyfinUrls("https://media.example/jellyfin/").publicInfo).toBe("https://media.example/jellyfin/System/Info/Public"));it("rejects embedded credentials and query secrets",()=>{expect(()=>jellyfinAddress("https://user:pass@media.example")).toThrow();expect(()=>jellyfinAddress("https://media.example?api_key=x")).toThrow();expect(()=>jellyfinAddress("file:///tmp/a")).toThrow();});it("requires a Jellyfin public response",()=>{expect(readPublicInfo({ProductName:"Jellyfin Server",ServerName:"Local",Version:"12.0.0",StartupWizardCompleted:true})).toEqual({name:"Local",version:"12.0.0",setup:true});expect(()=>readPublicInfo({ServerName:"Other",Version:"1"})).toThrow();});});

import {jellyfinHttpError} from "./jellyfinModel";
describe("Jellyfin diagnostics",()=>{it("distinguishes access, path and server errors",()=>{expect(jellyfinHttpError(403)).toContain("Accesso negato");expect(jellyfinHttpError(404)).toContain("percorso base");expect(jellyfinHttpError(503)).toContain("503");});});

import {readWingetExport,mergeProgramRows,filterSavedPrograms} from "./programsModel";
describe("WinGet inventory import",()=>{
 const sample={Sources:[{Packages:[{PackageIdentifier:"VideoLAN.VLC",Version:"3.0.21"},{PackageIdentifier:"videolan.vlc",Version:"3.0.21"}]}]};
 it("deduplicates case-insensitive package IDs and preserves version",()=>{const rows=readWingetExport(sample);expect(rows).toHaveLength(1);expect(rows[0]).toMatchObject({id:"winget:videolan.vlc",installedVersion:"3.0.21"});});
 it("rejects malformed or command-like identifiers",()=>{expect(()=>readWingetExport({Sources:[{Packages:[{PackageIdentifier:"a;cmd"}]}]})).toThrow();expect(()=>readWingetExport({})).toThrow();});
 it("keeps personal ratings during import and filters them",()=>{const rows=readWingetExport(sample).map(p=>({...p,rating:5}));expect(mergeProgramRows(rows,readWingetExport(sample))).toEqual(rows);expect(filterSavedPrograms(rows,"vlc","","5","rating")).toEqual(rows);expect(filterSavedPrograms(rows,"","","none","az")).toEqual([]);});
});
