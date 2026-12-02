import {describe,it,expect} from "vitest";
import {gameSourceBookmark,readGameSourceBookmarks} from "./gameSourceBookmarks";
describe("manual game source bookmarks",()=>{
 it("normalizes HTTPS project URLs",()=>expect(gameSourceBookmark(" Progetto ","https://example.org/download")).toEqual({name:"Progetto",url:"https://example.org/download"}));
 it("rejects unsafe schemes, secrets, private hosts, download files and templates",()=>{
  for(const url of ["javascript:alert(1)","http://example.org","https://user:pass@example.org","https://example.org/?key=secret","https://127.0.0.1","https://example.org/game.torrent","https://example.org/%7Bquery%7D"])expect(gameSourceBookmark("x",url)).toBeNull();
 });
 it("deduplicates equivalent bookmarks",()=>expect(readGameSourceBookmarks([{name:"a",url:"https://example.org"},{name:"b",url:"https://example.org/"}])).toEqual([{name:"b",url:"https://example.org/"}]));
 it("does not silently overwrite malformed stored sources",()=>expect(()=>readGameSourceBookmarks([{name:"bad",url:"not-url"}])).toThrow());
});
