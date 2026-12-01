import {useMemo,useState} from "react";
import {Button} from "../../components/Button";
import {useNavigate} from "@tanstack/react-router";
import {TorrentsViewSwitch} from "./TorrentsViewSwitch";
import {CataloguePoster} from "./CataloguePoster";
import {catalogueKey,parseCatalogue} from "./catalogueModel";
import type {CatalogueEntry} from "./catalogueModel";
import {defaultGenres} from "./tmdbCatalogueModel";
import {GenreBadges} from "../library/GenreBadges";
import {italianGenres} from "../library/libraryOverviewModel";
const STORE="cinevault.it.catalogue.v1";
function load(){try{return {entries:parseCatalogue(JSON.parse(localStorage.getItem(STORE)??"[]")),error:""};}catch{return {entries:[] as CatalogueEntry[],error:"Impossibile leggere il catalogo locale."};}}
export function GenreMoviesPage(){
  const navigate=useNavigate();
  const [data,setData]=useState(load);
  const [genre,setGenre]=useState("");
  const [year,setYear]=useState("");
  const [limit,setLimit]=useState(60);
  const [selected,setSelected]=useState<string|null>(null);
  const [sort,setSort]=useState("recent");
  const films=useMemo(()=>data.entries.filter(e=>e.kind==="movie"),[data]);
  const categories=useMemo(()=>[...new Set([...italianGenres(defaultGenres("movie").map(g=>g.name)),...films.flatMap(e=>italianGenres(e.genres))])].sort((a,b)=>a.localeCompare(b,"it")),[films]);
  const counts=useMemo(()=>{const map=new Map<string,number>();for(const f of films)for(const g of italianGenres(f.genres))map.set(g,(map.get(g)??0)+1);return map;},[films]);
  const years=useMemo(()=>[...new Set(films.flatMap(f=>f.year===null?[]:[f.year]))].sort((a,b)=>b-a),[films]);
  const filtered=useMemo(()=>films.filter(f=>(!genre||italianGenres(f.genres).includes(genre))&&(!year||String(f.year)===year)).sort((a,b)=>sort==="az"?a.title.localeCompare(b.title,"it"):sort==="rating"?(b.score??0)-(a.score??0)||a.title.localeCompare(b.title,"it"):(b.year??0)-(a.year??0)||a.title.localeCompare(b.title,"it")),[films,genre,year,sort]);
  return <section className="flex h-full min-h-0 flex-col gap-3 p-4" aria-label="Film per genere">
    <TorrentsViewSwitch value="genres"/><h1 className="text-[20px] font-semibold">Film per genere</h1>
    <p className="text-text-muted">Sfoglia i metadati dei film importati nel catalogo locale. Non è richiesta una chiave TMDB. La presenza di un titolo non dimostra che un video sia disponibile. Nessun collegamento a CB01 è attivo.</p>
    <div className="flex flex-wrap items-center gap-2"><Button size="sm" onClick={()=>void navigate({to:"/torrents/catalogue"})}>Importa catalogo / esplora TMDB</Button><Button size="sm" onClick={()=>{setData(load());setLimit(60);setSelected(null);}}>Aggiorna elenco</Button><span>{films.length} film nel catalogo locale</span></div>
    {data.error&&<p role="alert">{data.error}</p>}
    <div className="flex flex-wrap gap-1" role="group" aria-label="Generi"><Button size="sm" variant={genre===""?"primary":"default"} onClick={()=>{setGenre("");setLimit(60);setSelected(null);}}>Tutti ({films.length})</Button>{categories.map(g=><Button key={g} size="sm" variant={genre===g?"primary":"default"} onClick={()=>{setGenre(g);setLimit(60);setSelected(null);}}>{g} ({counts.get(g)??0})</Button>)}</div>
    <div className="flex gap-3"><label>Anno <select value={year} onChange={e=>{setYear(e.target.value);setLimit(60);setSelected(null);}}><option value="">Tutti</option>{years.map(y=><option key={y}>{y}</option>)}</select></label><label>Ordina <select value={sort} onChange={e=>{setSort(e.target.value);setLimit(60);}}><option value="recent">Più recenti</option><option value="az">Titolo A–Z</option><option value="rating">Voto TMDB</option></select></label><span role="status">{filtered.length} film</span></div>
    <div className="min-h-0 flex-1 overflow-y-auto"><div className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-3">
    {filtered.slice(0,limit).map(f=><article key={catalogueKey(f)} className="flex flex-col gap-2 rounded-lg border border-line-section p-2"><CataloguePoster url={f.poster.startsWith("https://image.tmdb.org/")?f.poster:""} title={f.title}/><strong>{f.title}</strong><span>{f.year??"Anno sconosciuto"}</span><GenreBadges genres={f.genres}/><Button size="sm" onClick={()=>setSelected(selected===catalogueKey(f)?null:catalogueKey(f))}>{selected===catalogueKey(f)?"Chiudi trama":"Mostra trama"}</Button>{selected===catalogueKey(f)&&<p className="text-text-2">{f.overview||"Trama non disponibile."}</p>}</article>)}
    </div>{!filtered.length&&<p className="py-4">{films.length?"Nessun film con questi filtri.":"Importa metadati di film nel catalogo locale per iniziare."}</p>}{filtered.length>limit&&<Button onClick={()=>setLimit(n=>n+60)}>Carica altri</Button>}</div>
  </section>;
}
