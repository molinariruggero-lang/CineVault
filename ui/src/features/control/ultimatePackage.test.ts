import {describe,it,expect} from "vitest";
import {filterPremiumCards} from "../premium/premiumModel";
import type {PremiumItem} from "../premium/premiumModel";
import {jellyfinAuth,readJellyfinUser,readJellyfinLibraries} from "../software/jellyfinModel";
import {readSteamManifest,mergeSteamGames} from "../torrents/steamManifest";
const item:PremiumItem={kind:"movie",item:{id:42,title:"L'avventura",originalTitle:"Adventure",originalLanguage:"en",year:"2020",overview:"",poster:"",genres:[],score:null}};
const id="0123456789abcdef0123456789abcdef";
describe("Ultimate package",()=>{
 it("filters downloaded metadata by original title and year",()=>expect(filterPremiumCards([item],"adventure 2020",false)).toEqual([item]));
 it("can hide missing posters",()=>expect(filterPremiumCards([item],"",true)).toEqual([]));
 it("does not send credentials to remote cleartext HTTP",()=>expect(()=>jellyfinAuth("http://192.168.1.1:8096","abcdef123456")).toThrow());
 it("accepts local HTTP and uses the authorization header",()=>expect(jellyfinAuth("http://localhost:8096","abcdef123456").headers.Authorization).toBe('MediaBrowser Token="abcdef123456"'));
 it("rejects malformed or header-injection tokens",()=>expect(()=>jellyfinAuth("https://example.org",'abcdef123456"')).toThrow());
 it("validates current user and sorts deduplicated libraries",()=>{
  expect(readJellyfinUser({Id:id})).toBe(id);
  expect(readJellyfinLibraries({Items:[{Id:id,Name:"Film"},{Id:id,Name:"Cinema"}]})).toEqual([{id,name:"Cinema",type:""}]);
 });
 it("rejects malformed library responses",()=>expect(()=>readJellyfinLibraries({})).toThrow());
 it("imports Steam manifest metadata without accessing executables",()=>{
  const game=readSteamManifest('"AppState"\n{\n "appid" "123"\n "name" "Game"\n "StateFlags" "4"\n}');
  expect(game).toMatchObject({id:"steam:123",title:"Game",status:"installato"});
  expect(mergeSteamGames([{...game,rating:5}],[game])[0]?.rating).toBe(5);
 });
 it("rejects invalid manifest",()=>expect(()=>readSteamManifest("arbitrary text")).toThrow());
});
