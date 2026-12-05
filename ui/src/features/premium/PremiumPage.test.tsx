import {act,fireEvent,render,screen,waitFor} from "@testing-library/react";
import {afterEach,beforeEach,describe,expect,it,vi} from "vitest";
import {PremiumPage} from "./PremiumPage";
import {clearPremiumSession,PREMIUM_SESSION_TTL} from "./premiumNavigationSession";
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
afterEach(()=>{vi.useRealTimers();vi.restoreAllMocks();clearPremiumSession();});
describe("rendered Italian provider catalogue",()=>{
 it("shows distinct cards even if discovery returns the same candidates for every service",async()=>{
  render(<PremiumPage/>);
  fireEvent.click(screen.getByRole("button",{name:"Netflix"}));
  await screen.findByText("Fixture Netflix");expect(screen.getByText("Fixture condiviso")).toBeTruthy();expect(screen.queryByText("Fixture Prime")).toBeNull();
  fireEvent.click(screen.getByRole("button",{name:"Amazon Prime Video"}));
  await screen.findByText("Fixture Prime");expect(screen.queryByText("Fixture Netflix")).toBeNull();expect(screen.getByText("Fixture condiviso")).toBeTruthy();
  fireEvent.click(screen.getByRole("button",{name:"Disney+"}));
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
  fireEvent.click(screen.getByRole("button",{name:"Netflix"}));
  await waitFor(()=>expect(release).toBeDefined());
  fireEvent.click(screen.getByRole("button",{name:"Disney+"}));
  await screen.findByText("Fixture Disney");
  await act(async()=>{release?.(reply({endpoint:"discover/movie",params:[]}));});
  expect(screen.queryByText("Fixture Netflix")).toBeNull();expect(screen.getByText("Fixture Disney")).toBeTruthy();
 });

 it("reconciles title search against Italian subscription offers, never generic hits",async()=>{
  render(<PremiumPage/>);
  fireEvent.click(screen.getByRole("button",{name:"Amazon Prime Video"}));
  await screen.findByText("Fixture Prime");
  fireEvent.change(screen.getByLabelText("Titolo"),{target:{value:"Fixture"}});
  expect(screen.queryByText("Fixture Prime")).toBeNull();
  fireEvent.click(screen.getByRole("button",{name:"Cerca"}));
  await screen.findByText("Fixture Prime");
  expect(screen.queryByText("Fixture Netflix")).toBeNull();
  expect(screen.queryByText("Fixture Disney")).toBeNull();
  expect(screen.getByText("Fixture condiviso")).toBeTruthy();
  const requests=invoke.mock.calls.map(c=>c[1] as Request).filter(r=>r.endpoint==="search/movie");
  expect(requests.map(r=>Object.fromEntries(r.params).query)).toEqual(["Fixture"]);
  fireEvent.change(screen.getByLabelText("Offerta"),{target:{value:"rent"}});
  await screen.findByText("Nessun titolo confermato in questa pagina. Prova la successiva o modifica i filtri.");
  expect(screen.queryByText("Fixture Prime")).toBeNull();
 });
 it("rechecks overlapping results on the next page, deduplicates and removes withdrawn offers",async()=>{
  let page=1;
  invoke.mockImplementation(async (_command:string,r:Request)=>{
   if(r.endpoint==="discover/movie"){
    page=Number(Object.fromEntries(r.params).page);
    return JSON.stringify({page,total_pages:2,total_results:4,results:page===1?rows.slice(0,1).concat(rows.slice(3)):rows.slice(0,1).concat(rows.slice(2))});
   }
   if(page===2&&r.endpoint==="movie/4/watch/providers")return JSON.stringify({id:4,results:{IT:{flatrate:[]}}});
   return reply(r);
  });
  render(<PremiumPage/>);
  fireEvent.click(screen.getByRole("button",{name:"Netflix"}));
  await screen.findByText("Fixture condiviso");
  fireEvent.click(screen.getByRole("button",{name:"Carica altri titoli"}));
  await waitFor(()=>expect(screen.queryByText("Fixture condiviso")).toBeNull());
  expect(screen.getAllByText("Fixture Netflix")).toHaveLength(1);
  expect(screen.queryByText("Fixture Disney")).toBeNull();
  expect(screen.queryByRole("button",{name:"Carica altri titoli"})).toBeNull();
  const pages=invoke.mock.calls.map(c=>c[1] as Request).filter(r=>r.endpoint==="discover/movie");
  expect(pages.map(r=>Object.fromEntries(r.params).page)).toEqual(["1","2"]);
 });
 it("restores fresh navigation but clears expired visible evidence on focus",async()=>{
  const now=Date.now();const clock=vi.spyOn(Date,"now").mockReturnValue(now);
  const first=render(<PremiumPage/>);
  fireEvent.click(screen.getByRole("button",{name:"Netflix"}));
  await screen.findByText("Fixture Netflix");
  const calls=invoke.mock.calls.length;first.unmount();
  render(<PremiumPage/>);
  expect(screen.getByText("Fixture Netflix")).toBeTruthy();
  expect(invoke.mock.calls.length).toBe(calls);
  clock.mockReturnValue(now+PREMIUM_SESSION_TTL);
  await act(async()=>{window.dispatchEvent(new Event("focus"));});
  expect(screen.queryByText("Fixture Netflix")).toBeNull();
  expect(screen.getByText("Verifica disponibilità scaduta. Aggiorna il catalogo per ottenere offerte attuali.")).toBeTruthy();
 });
 it("releases a hung native request at timeout and ignores its late response after retry",async()=>{
  let release:((value:string)=>void)|undefined;
  invoke.mockImplementation(async (_command:string,r:Request)=>{
   if(r.endpoint==="discover/movie"&&!release)return new Promise<string>(resolve=>{release=resolve;});
   return reply(r);
  });
  vi.useFakeTimers({toFake:["setTimeout","clearTimeout"]});
  render(<PremiumPage/>);
  await act(async()=>{fireEvent.click(screen.getByRole("button",{name:"Netflix"}));});
  expect(release).toBeDefined();
  await act(async()=>{await vi.advanceTimersByTimeAsync(180000);});
  expect(screen.getByRole("alert").textContent).toContain("Tempo di attesa esaurito");
  await act(async()=>{fireEvent.click(screen.getByRole("button",{name:"Disney+"}));});
  expect(screen.getByText("Fixture Disney")).toBeTruthy();
  await act(async()=>{release?.(reply({endpoint:"discover/movie",params:[]}));});
  expect(screen.queryByText("Fixture Netflix")).toBeNull();
  expect(screen.getByText("Fixture Disney")).toBeTruthy();
 });

 it("excludes foreign and unverifiable offers and clears old cards on refresh failure",async()=>{
  render(<PremiumPage/>);
  fireEvent.click(screen.getByRole("button",{name:"Netflix"}));
  await screen.findByText("Fixture Netflix");
  invoke.mockImplementation(async (_command:string,r:Request)=>{
   if(r.endpoint==="movie/1/watch/providers")return JSON.stringify({id:1,results:{US:{flatrate:[providers[0]]}}});
   if(r.endpoint==="movie/4/watch/providers")throw Error("fixture unavailable");
   return reply(r);
  });
  fireEvent.click(screen.getByRole("button",{name:"Esplora catalogo"}));
  await screen.findByText("Nessun titolo confermato in questa pagina. Prova la successiva o modifica i filtri.");
  expect(screen.queryByText("Fixture Netflix")).toBeNull();
  expect(screen.queryByText("Fixture condiviso")).toBeNull();
  expect(screen.getByText(/1 verifiche non riuscite/)).toBeTruthy();
 });
});

it("keeps films and series with the same numeric ID isolated and uses per-kind provider IDs",async()=>{
 const tvProviders=[{provider_id:81,provider_name:"Netflix"},{provider_id:191,provider_name:"Amazon Prime Video"}];
 invoke.mockImplementation(async (_command:string,r:Request)=>{
  if(r.endpoint==="watch/providers/tv")return JSON.stringify({results:tvProviders});
  if(r.endpoint==="discover/tv")return JSON.stringify({page:1,total_pages:1,total_results:1,results:[{id:1,name:"Serie fixture Prime",original_name:"Serie fixture Prime",first_air_date:"2020-01-01",genre_ids:[],vote_average:7,original_language:"it"}]});
  if(r.endpoint==="tv/1/watch/providers")return JSON.stringify({id:1,results:{IT:{flatrate:[tvProviders[1]]}}});
  return reply(r);
 });
 render(<PremiumPage/>);
 fireEvent.change(screen.getByLabelText("Tipo"),{target:{value:"all"}});
 fireEvent.click(screen.getByRole("button",{name:"Netflix"}));
 await screen.findByText("Fixture Netflix");
 expect(screen.queryByText("Serie fixture Prime")).toBeNull();
 fireEvent.click(screen.getByRole("button",{name:"Amazon Prime Video"}));
 await screen.findByText("Serie fixture Prime");
 expect(screen.queryByText("Fixture Netflix")).toBeNull();
 const calls=invoke.mock.calls.map(c=>c[1] as Request).filter(r=>r.endpoint==="discover/tv");
 expect(calls.map(r=>Object.fromEntries(r.params).with_watch_providers)).toEqual(["81","191"]);
});
