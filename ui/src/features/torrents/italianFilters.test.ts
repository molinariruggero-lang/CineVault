import { describe, expect, it } from "vitest";
import { hasGenre, italianHint, preferItalian } from "./italianFilters";
describe("Italian preview", () => {
  it("recognises explicit Italian tags", () => { expect(italianHint("Example.ITA.1080p")).toBe(true); expect(italianHint("Example.Italian")).toBe(true); });
  it("does not mistake substrings or MULTI for Italian", () => { expect(italianHint("Capital.MULTI")).toBe(false); expect(italianHint("ItalianoTest")).toBe(false); });
  it("preserves order in each language group", () => { const rows = [{name:"A"},{name:"B.ITA"},{name:"C.ITA"},{name:"D"}]; expect(preferItalian(rows).map(r=>r.name)).toEqual(["B.ITA","C.ITA","A","D"]); });
  it("matches English and Italian genre names", () => { expect(hasGenre(["Action"],"Azione")).toBe(true); expect(hasGenre(["Azione"],"Azione")).toBe(true); expect(hasGenre(["Comedy"],"Azione")).toBe(false); });
  it("matches combined TV genres", () => { expect(hasGenre(["Sci-Fi & Fantasy"],"Fantascienza")).toBe(true); expect(hasGenre(["Action & Adventure"],"Avventura")).toBe(true); });
  it("allows all genres when unselected", () => { expect(hasGenre([],"")).toBe(true); });
});

import {searchPublicSources,academicRecord,searchAcademic,PUBLIC_SOURCES} from "./publicTorrentSources";
describe("Public source directory",()=>{
 it("finds official software projects by multiple words",()=>expect(searchPublicSources("linux canonical","Sistemi operativi",true).map(p=>p.id)).toEqual(["ubuntu"]));
 it("does not label open movie catalogues as confirmed torrent feeds",()=>{expect(searchPublicSources("sintel","Film aperti",true)).toEqual([]);expect(searchPublicSources("sintel","Film aperti",false).map(p=>p.id)).toEqual(["blender"]);});
 it("uses only HTTPS project links",()=>expect(PUBLIC_SOURCES.every(p=>new URL(p.url).protocol==="https:")).toBe(true));
 it("validates Academic Torrents details URLs and rejects other hosts",()=>{const id="a".repeat(40);expect(academicRecord("Dataset","Science","https://academictorrents.com/details/"+id)?.id).toBe(id);expect(academicRecord("Dataset","","https://other.invalid/details/"+id)).toBeNull();expect(academicRecord("Dataset","","https://academictorrents.com/details/"+id+"?secret=1")).toBeNull();});
 it("searches imported metadata case insensitively",()=>{const r=academicRecord("Échantillon","Science","https://academictorrents.com/details/"+"a".repeat(40))!;expect(searchAcademic([r],"echantillon science")).toEqual([r]);});
});
