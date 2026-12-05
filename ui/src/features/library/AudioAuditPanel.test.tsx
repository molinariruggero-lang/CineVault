import {cleanup,fireEvent,render,screen,waitFor} from "@testing-library/react";
import {afterEach,beforeEach,describe,expect,it,vi} from "vitest";
import {AudioAuditPanel} from "./AudioAuditPanel";
const mocks=vi.hoisted(()=>({window:vi.fn(),movie:vi.fn(),reload:vi.fn(),navigate:vi.fn(),invalidate:vi.fn()}));
vi.mock("@tauri-apps/api/core",()=>({isTauri:()=>true}));
vi.mock("@tanstack/react-router",()=>({useNavigate:()=>mocks.navigate}));
vi.mock("./libraryBackend",()=>({currentLibraryBackend:()=>({window:mocks.window})}));
vi.mock("../detail/detailBackend",()=>({currentDetailBackend:()=>({movie:mocks.movie})}));
vi.mock("../mediainfo/mediaInfoBackend",()=>({currentMediaInfoBackend:()=>({reload:mocks.reload})}));
vi.mock("../../queryClient",()=>({queryClient:{invalidateQueries:mocks.invalidate}}));
const cards=[{id:"1",title:"Film inglese"},{id:"2",title:"Film italiano"},{id:"3",title:"Film ignoto"},{id:"4",title:"Film offline"},{id:"5",title:"Film francese"}].map(c=>({...c,year:2020,resolution:"1080p",hdr:null,copies_total:1}));
function detail(language:string,availability="online"){return {availability,videos:[{analysed:true,streams:[{kind:"audio",language,flags:[]}]}]};}
beforeEach(()=>{
 vi.resetAllMocks();mocks.window.mockResolvedValue({items:cards,total:cards.length});
 mocks.movie.mockImplementation(async(id:string)=>id==="1"?detail("English"):id==="2"?detail("Italian"):id==="3"?detail("und"):id==="4"?detail("ita","offline"):detail("French"));
 mocks.reload.mockResolvedValue({status:"done",message:"Rilettura conclusa"});
});
afterEach(cleanup);
async function start(onSelectInLibrary?:(ids:readonly string[])=>number){
 render(<AudioAuditPanel onSelectInLibrary={onSelectInLibrary}/>);
 fireEvent.click(screen.getByRole("button",{name:"Analisi intelligente videoteca"}));
 fireEvent.click(screen.getByRole("button",{name:"Controlla videoteca"}));
 await screen.findByText("Controllo terminato: 5 film.");
}
describe("rendered audio audit",()=>{
 it("selects only confirmed foreign-language titles and transfers selection to the library",async()=>{
  const transfer=vi.fn((ids:readonly string[])=>ids.length);
  await start(transfer);
  expect(screen.getByRole("checkbox",{name:"Seleziona Film inglese"})).toBeTruthy();
  expect(screen.getByRole("checkbox",{name:"Seleziona Film francese"})).toBeTruthy();
  expect(screen.queryByRole("checkbox",{name:"Seleziona Film ignoto"})).toBeNull();
  expect(screen.queryByRole("checkbox",{name:"Seleziona Film offline"})).toBeNull();
  fireEvent.click(screen.getByRole("button",{name:"Seleziona tutti senza italiano"}));
  expect(screen.getByText("2 selezionati")).toBeTruthy();
  fireEvent.click(screen.getByRole("button",{name:"Seleziona nella videoteca"}));
  expect(transfer).toHaveBeenCalledWith(["1","5"]);
 });
 it("re-reads selected files and updates classification after the scan",async()=>{
  await start();
  fireEvent.click(screen.getByRole("checkbox",{name:"Seleziona Film inglese"}));
  mocks.movie.mockImplementation(async()=>detail("ita"));
  fireEvent.click(screen.getByRole("button",{name:"Rileggi tracce dai file selezionati"}));
  await screen.findByText("Rilettura conclusa");
  expect(mocks.reload).toHaveBeenCalledWith(["1"]);
  expect(screen.queryByRole("checkbox",{name:"Seleziona Film inglese"})).toBeNull();
  expect(screen.getByRole("checkbox",{name:"Seleziona Film francese"})).toBeTruthy();
 });
 it("does not re-read offline titles or report a skipped action as completed",async()=>{
  await start();
  fireEvent.click(screen.getByRole("button",{name:"Lingua da verificare (2)"}));
  fireEvent.click(screen.getByRole("button",{name:"Seleziona tutti i risultati filtrati"}));
  mocks.reload.mockResolvedValueOnce({status:"skipped",message:"Nessuna rilettura eseguita"});
  fireEvent.click(screen.getByRole("button",{name:"Rileggi tracce dai file selezionati"}));
  await screen.findByText("Nessuna rilettura eseguita");
  expect(mocks.reload).toHaveBeenCalledWith(["3"]);
  expect(screen.getByText("2 selezionati")).toBeTruthy();
  await waitFor(()=>expect(mocks.movie).toHaveBeenCalledTimes(5));
 });
});
