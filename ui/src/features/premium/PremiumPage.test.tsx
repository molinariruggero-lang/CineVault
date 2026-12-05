import {act,fireEvent,render,screen,waitFor} from "@testing-library/react";
import {afterEach,beforeEach,describe,expect,it,vi} from "vitest";
import {PremiumPage} from "./PremiumPage";
import {clearPremiumSession} from "./premiumNavigationSession";
const {invoke}=vi.hoisted(()=>({invoke:vi.fn()}));
vi.mock("@tauri-apps/api/core",()=>({invoke,isTauri:()=>true}));
vi.mock("@tanstack/react-router",()=>({useNavigate:()=>vi.fn()}));
vi.mock("./PremiumTransferBasket",()=>({PremiumTransferBasket:()=>null}));
vi.mock("./PremiumTitleActions",()=>({PremiumTitleActions:()=>null}));
vi.mock("./PremiumTorrentChooser",()=>({PremiumTorrentChooser:()=>null}));
vi.mock("./PremiumLocalMatch",()=>({PremiumLocalMatch:()=>null}));
vi.mock("./PremiumAuthorizedDownloads",()=>({PremiumAuthorizedDownloads:()=>null}));
vi.mock("../torrents/CatalogueTitleDetail",()=>({CatalogueTitleDetail:()=>null}));
vi.mock("../torrents/CataloguePoster",()=>({CataloguePoster:()=>null}));
const providers=[{provider_id:8,provider_name:"Netflix"},{provider_id:119,provider_name:"Amazon Prime Video"},{provider_id:337,provider_name:"Disney Plus"}];
const rows=[{id:1,title:"Fixture Netflix"},{id:2,title:"Fixture Prime"},{id:3,title:"Fixture Disney"},{id:4,title:"Fixture condiviso"}].map(r=>({...r,original_title:r.title,release_date:"2020-01-01",genre_ids:[],vote_average:7,original_language:"it"}));
const offers:Record<number,number[]>={1:[8],2:[119],3:[337],4:[8,119]};
type Request={endpoint:string;params:string[][]};
function reply({endpoint}:Request){
 if(endpoint==="watch/providers/movie")return JSON.stringify({results:providers});
 if(endpoint==="discover/movie"||endpoint==="search/movie")return JSON.stringify({page:1,total_pages:1,total_results:4,results:rows});
 const id=Number(endpoint.split("/")[1]);
 return JSON.stringify({id,results:{IT:{flatrate:providers.filter(p=>offers[id]?.includes(p.provider_id))}}});
}
beforeEach(()=>{clearPremiumSession();localStorage.clear();invoke.mockReset();invoke.mockImplementation(async (_command:string,r:Request)=>reply(r));});
afterEach(()=>{clearPremiumSession();});
describe("rendered Italian provider catalogue",()=>{
 it("shows distinct cards even if discovery returns the same candidates for every service",async()=>{
  render(<PremiumPage/>);
  fireEvent.click(screen.getByRole("button",{name:"Netflix",exact:true}));
  await screen.findByText("Fixture Netflix");expect(screen.getByText("Fixture condiviso")).toBeTruthy();expect(screen.queryByText("Fixture Prime")).toBeNull();
  fireEvent.click(screen.getByRole("button",{name:"Amazon Prime Video",exact:true}));
  await screen.findByText("Fixture Prime");expect(screen.queryByText("Fixture Netflix")).toBeNull();expect(screen.getByText("Fixture condiviso")).toBeTruthy();
  fireEvent.click(screen.getByRole("button",{name:"Disney+",exact:true}));
  await screen.findByText("Fixture Disney");expect(screen.queryByText("Fixture condiviso")).toBeNull();
  const discoveries=invoke.mock.calls.map(c=>c[1] as Request).filter(r=>r.endpoint==="discover/movie");
  expect(discoveries.map(r=>Object.fromEntries(r.params).with_watch_providers)).toEqual(["8","119","337"]);
  expect(discoveries.every(r=>Object.fromEntries(r.params).watch_region==="IT")).toBe(true);
 });
 it("ignores a delayed response from the previous platform",async()=>{
  let release:((value:string)=>void)|undefined;
  invoke.mockImplementation(async (_command:string,r:Request)=>{
   if(r.endpoint==="discover/movie"&&Object.fromEntries(r.params).with_watch_providers==="8")return new Promise<string>(resolve=>{release=resolve;});
   return reply(r);
  });
  render(<PremiumPage/>);
  fireEvent.click(screen.getByRole("button",{name:"Netflix",exact:true}));
  await waitFor(()=>expect(release).toBeDefined());
  fireEvent.click(screen.getByRole("button",{name:"Disney+",exact:true}));
  await screen.findByText("Fixture Disney");
  await act(async()=>{release?.(reply({endpoint:"discover/movie",params:[]}));});
  expect(screen.queryByText("Fixture Netflix")).toBeNull();expect(screen.getByText("Fixture Disney")).toBeTruthy();
 });
});
