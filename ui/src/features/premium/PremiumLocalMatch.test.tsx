import {render,screen,fireEvent,cleanup} from "@testing-library/react";
import {afterEach,beforeEach,describe,expect,it,vi} from "vitest";
import {PremiumLocalMatch} from "./PremiumLocalMatch";
const mocks=vi.hoisted(()=>({ids:vi.fn(),movie:vi.fn(),show:vi.fn(),navigate:vi.fn()}));
vi.mock("@tauri-apps/api/core",()=>({isTauri:()=>true}));
vi.mock("@tanstack/react-router",()=>({useNavigate:()=>mocks.navigate}));
vi.mock("../../bindings",()=>({commands:{premiumLibraryIds:mocks.ids}}));
vi.mock("../library/libraryBackend",()=>({currentLibraryBackend:()=>({window:vi.fn()})}));
vi.mock("../detail/detailBackend",()=>({currentDetailBackend:()=>({movie:mocks.movie})}));
vi.mock("../tv/tvBackend",()=>({currentTvBackend:()=>({show:mocks.show})}));
vi.mock("../control/controlModel",()=>({localCandidateNames:vi.fn(),localCandidateMatch:vi.fn()}));
const item={kind:"movie" as const,id:42,title:"Titolo streaming",originalTitle:"Original",year:"2020"};
beforeEach(()=>{vi.clearAllMocks();vi.stubGlobal("IntersectionObserver",undefined);mocks.ids.mockResolvedValue({status:"ok",data:["local-1"]});mocks.movie.mockResolvedValue({title:"Titolo locale diverso",year:2020,ids:[{provider:"tmdb",value:"42"}],availability:"online"});});
afterEach(()=>{cleanup();vi.unstubAllGlobals();});
describe("automatic library ownership on premium cards",()=>{
 it("finds a renamed local movie without a click and opens its local detail",async()=>{
  render(<PremiumLocalMatch item={item}/>);
  await screen.findByText(/Già nella tua videoteca/);
  expect(mocks.ids).toHaveBeenCalledWith("movie",42);
  fireEvent.click(screen.getByRole("button",{name:/Apri in videoteca/}));
  expect(mocks.navigate).toHaveBeenCalledWith({to:"/movies/$movieId",params:{movieId:"local-1"}});
 });
 it("shows a disconnected disk separately",async()=>{
  mocks.movie.mockResolvedValueOnce({title:"Film",year:2020,ids:[{provider:"tmdb",value:"42"}],availability:"offline"});
  render(<PremiumLocalMatch item={item}/>);
  await screen.findByText(/In videoteca · disco scollegato/);
  expect(screen.queryByText(/Già nella tua videoteca/)).toBeNull();
 });
 it("does not claim ownership for a conflicting identity",async()=>{
  mocks.movie.mockResolvedValueOnce({title:"Film",year:2020,ids:[{provider:"tmdb",value:"99"}],availability:"online"});
  render(<PremiumLocalMatch item={item}/>);
  await screen.findByText(/Nessun ID TMDB corrispondente/);
  expect(screen.queryByText(/Già nella tua videoteca/)).toBeNull();
 });
});
