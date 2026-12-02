import {describe,it,expect} from "vitest";
import {mergeMissing,restoreSection} from "./collectionRestore";
import {GAME_STORE,exportGames} from "../torrents/pcGamesModel";
import type {LocalGame} from "../torrents/pcGamesModel";
const game=(id:string,rating:number):LocalGame=>({id,title:"Game "+id,genre:"Altro",year:2020,status:"posseduto",rating,notes:"Local"});
describe("collection restore",()=>{
 it("preserves existing values and appends only missing IDs",()=>{expect(mergeMissing([game("a",5)],[game("a",1),game("b",2)],g=>g.id,10)).toMatchObject({added:1,kept:1,rows:[game("a",5),game("b",2)]});});
 it("previews without writing and merges on confirmation",()=>{const data=new Map([[GAME_STORE,JSON.stringify([game("a",5)])]]);const store={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v);}};const section={file:"DrLode-giochi.json",content:exportGames([game("b",2)])};expect(restoreSection(store,section)).toEqual({added:1,kept:1});expect(JSON.parse(data.get(GAME_STORE)??"[]")).toHaveLength(1);restoreSection(store,section,true);expect(JSON.parse(data.get(GAME_STORE)??"[]")).toHaveLength(2);});
 it("refuses ambiguous existing rows and limit overflow",()=>{expect(()=>mergeMissing([game("a",5)],[game("b",2)],g=>g.id,1)).toThrow();const store={getItem:()=>"[{}]",setItem:()=>{throw Error("unexpected write");}};expect(()=>restoreSection(store,{file:"DrLode-giochi.json",content:exportGames([game("b",2)])},true)).toThrow("ambigui");});
});
