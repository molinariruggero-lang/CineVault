import { useEffect, useRef, useState } from "react";
import { Button } from "../../components/Button";
import { CataloguePoster } from "./CataloguePoster";
import { CatalogueAvailability } from "./CatalogueAvailability";
import { decodeDetail, decodeSeason, detailUrl, episodeCode, isFutureDate, localDate, seasonUrl, titlePage } from "./catalogueDetailsModel";
import type { TitleDetail, EpisodeInfo } from "./catalogueDetailsModel";
import type { BrowseItem, MediaType } from "./tmdbCatalogueModel";
type Request=(url:URL,signal:AbortSignal)=>Promise<unknown>;
const unavailable="Non disponibile";
const releaseNames:Record<number,string>={1:"Anteprima",2:"Cinema (limitata)",3:"Cinema",4:"Digitale",5:"Supporto fisico",6:"TV"};
const num=(n:number|null)=>n===null?unavailable:String(n);
const errorMessage=(e:unknown)=>typeof e==="string"?e:e instanceof Error?e.message:"Errore metadati.";
const statusNames:Record<string,string>={"Returning Series":"In corso","Ended":"Conclusa","Canceled":"Cancellata","In Production":"In produzione","Planned":"Annunciata","Released":"Uscito","Post Production":"Post-produzione","Rumored":"Non confermato","Pilot":"Pilota"};
function Episode({episode}:{episode:EpisodeInfo}) {return <article className="flex flex-col gap-1 rounded border border-line-section p-2"><strong>{episodeCode(episode)} · {episode.name||"Titolo non disponibile"}</strong>{episode.still&&<img src={episode.still} alt="" loading="lazy" referrerPolicy="no-referrer" className="max-w-40 rounded"/>}<span>{localDate(episode.date)}{isFutureDate(episode.date)?" · In programma":""} · {episode.runtime===null?"Durata non disponibile":episode.runtime+" min"}</span>{episode.overview&&<details><summary>Trama (spoiler)</summary><p>{episode.overview}</p></details>}</article>}
export function CatalogueTitleDetail({item,kind,request,onClose}:{item:BrowseItem;kind:MediaType;request:Request;onClose:()=>void}) {
  const [detail,setDetail]=useState<TitleDetail|null>(null);
  const [busy,setBusy]=useState(true);
  const [error,setError]=useState("");
  const [episodes,setEpisodes]=useState<EpisodeInfo[]>([]);
  const [season,setSeason]=useState<number|null>(null);
  const [seasonBusy,setSeasonBusy]=useState(false);
  const [seasonError,setSeasonError]=useState("");
  const [revision,setRevision]=useState(0);
  const seasonRequest=useRef<AbortController|null>(null);
  const requestRef=useRef(request);requestRef.current=request;
  useEffect(()=>{
    const controller=new AbortController();let live=true;setBusy(true);setError("");setDetail(null);
    const timeout=window.setTimeout(()=>controller.abort(),30000);
    void requestRef.current(detailUrl(kind,item.id),controller.signal).then(raw=>{if(live&&!controller.signal.aborted)setDetail(decodeDetail(raw,kind,item.id));}).catch(e=>{if(live)setError(errorMessage(e));}).finally(()=>{window.clearTimeout(timeout);if(live){setBusy(false);if(controller.signal.aborted)setError("Tempo di attesa esaurito.");}});
    return ()=>{live=false;controller.abort();window.clearTimeout(timeout);seasonRequest.current?.abort();seasonRequest.current=null;};
  },[kind,item.id,revision]);
  async function loadSeason(number:number){
    seasonRequest.current?.abort();const controller=new AbortController();seasonRequest.current=controller;setSeason(number);setSeasonBusy(true);setSeasonError("");setEpisodes([]);
    const timeout=window.setTimeout(()=>controller.abort(),30000);
    try{const raw=await requestRef.current(seasonUrl(item.id,number),controller.signal);if(seasonRequest.current===controller&&!controller.signal.aborted)setEpisodes(decodeSeason(raw,number));}
    catch(e){if(seasonRequest.current===controller)setSeasonError(errorMessage(e));}
    finally{window.clearTimeout(timeout);if(seasonRequest.current===controller){if(controller.signal.aborted)setSeasonError("Tempo di attesa esaurito.");setSeasonBusy(false);seasonRequest.current=null;}}
  }
  return <section aria-label={"Scheda "+item.title} className="flex flex-col gap-3 rounded border border-line-section bg-surface-card p-3" aria-busy={busy}>
    <div className="flex flex-wrap items-center justify-between gap-2"><strong>Scheda · {item.title}</strong><Button size="sm" onClick={onClose}>Chiudi scheda</Button></div>
    {busy&&<p role="status">Caricamento scheda…</p>}{error&&<div role="alert">{error} <Button size="sm" onClick={()=>setRevision(n=>n+1)}>Riprova</Button></div>}
    {detail&&<><div className="flex flex-wrap gap-3"><div className="w-32"><CataloguePoster url={detail.poster||item.poster} title={detail.title}/></div><div className="flex min-w-0 flex-1 flex-col gap-1">
    <strong>{detail.title}</strong><span>Originale: {detail.originalTitle||unavailable}</span><span>{kind==="movie"?"Uscita primaria":"Prima trasmissione"}: {localDate(detail.firstDate)}</span>
    <span>Paesi: {detail.countries.join(", ")||unavailable}</span><span>Classificazione Italia: {detail.certification||unavailable}</span>
    {kind==="movie"?<><span>Durata: {detail.runtime===null?unavailable:detail.runtime+" min"}</span><span>Regia: {detail.directors.join(", ")||unavailable}</span><span>Collezione: {detail.collection||unavailable}</span></>:<><span>Stato: {statusNames[detail.status]??(detail.status||unavailable)}</span><span>Tipo: {detail.seriesType==="Miniseries"?"Miniserie":detail.seriesType||unavailable}</span><span>Creatori: {detail.creators.join(", ")||unavailable}</span><span>Stagioni: {num(detail.seasonCount)} · Episodi: {num(detail.episodeCount)}</span><span>Ultima trasmissione: {localDate(detail.lastDate)}</span></>}
    <details><summary>Trama</summary><p>{detail.overview||unavailable}</p></details></div></div>
    <details><summary>Cast principale ({detail.cast.length})</summary>{detail.cast.length?<ul>{detail.cast.map((person,i)=><li key={i}>{person.name}{person.character?" — "+person.character:""}</li>)}</ul>:<p>{unavailable}</p>}</details>
    {kind==="tv"&&<><div><strong>Prossima puntata</strong>{detail.nextEpisode?<Episode episode={detail.nextEpisode}/>:<p>Nessuna informazione di programmazione.</p>}<strong>Ultima puntata</strong>{detail.lastEpisode?<Episode episode={detail.lastEpisode}/>:<p>{unavailable}</p>}</div>
    <strong>Stagioni</strong>{detail.seasons.length===0&&<p>Nessuna stagione restituita da TMDB.</p>}
    <div className="flex flex-col gap-2">{detail.seasons.map(s=><article className="flex items-start gap-2 rounded border border-line-section p-2" key={s.number}>{s.poster&&<img src={s.poster} alt="" loading="lazy" referrerPolicy="no-referrer" className="w-14 rounded"/>}<div className="flex flex-col gap-1"><strong>{s.number===0?"Speciali":s.name}</strong><span>{localDate(s.date)} · {num(s.count)} episodi</span>{s.overview&&<details><summary>Trama stagione</summary><p>{s.overview}</p></details>}<Button size="sm" disabled={seasonBusy&&season===s.number} onClick={()=>void loadSeason(s.number)}>Mostra episodi</Button></div></article>)}</div>
    {season!==null&&<div aria-busy={seasonBusy}><strong>{season===0?"Speciali":"Stagione "+season}</strong>{seasonBusy&&<p role="status">Caricamento episodi…</p>}{seasonError&&<p role="alert">{seasonError}</p>}{!seasonBusy&&!seasonError&&!episodes.length&&<p>Nessun episodio restituito.</p>}{episodes.map(ep=><Episode key={ep.number} episode={ep}/>)}</div>}</>}
    {kind==="movie"&&<details><summary>Uscite italiane ({detail.releases.length})</summary>{detail.releases.length?<ul>{detail.releases.map((r,i)=><li key={i}>{releaseNames[r.type]} · {localDate(r.date)}{r.certification?" · "+r.certification:""}</li>)}</ul>:<p>Date italiane non disponibili.</p>}</details>}
    <a className="underline" href={titlePage(kind,item.id)} target="_blank" rel="noopener noreferrer">Scheda ufficiale TMDB</a>
    <CatalogueAvailability kind={kind} id={item.id} request={request}/>
    <p className="text-text-muted">Fonte metadati: TMDB. La scheda non attesta la disponibilità del video.</p></>}
  </section>;
}
