import {describe,it,expect} from "vitest";
import {decodeQbitSnapshot,transferPercent,transferEta} from "./qbitModel";
import {validateTorrentsSearch,torrentsLink} from "../torrents/torrentsSearch";
describe("PC searches and live transfers",()=>{
 it("preserves software mode separately from games",()=>{expect(validateTorrentsSearch({mode:"software",q:"VLC",title:"movie:5"})).toEqual({mode:"software",q:"VLC"});expect(torrentsLink({mode:"software",q:"VLC"})).toBe("/torrents?mode=software&q=VLC");});
 it("normalizes measured transfer progress",()=>{expect(transferPercent(0.75)).toBe(75);expect(transferPercent(1.7)).toBe(100);expect(transferEta(8640000)).toBe("ETA sconosciuto");});
 it("rejects malformed rows and deduplicates transfer ids",()=>{const row={id:"a".repeat(40),name:"Test",progress:0.2};const out=decodeQbitSnapshot({rows:[row,row,{id:"invalid"}],total:2,down:2000});expect(out.rows).toHaveLength(1);expect(out.down).toBe(2000);expect(out.rows[0]?.speed).toBeNull();});
});
