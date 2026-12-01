import { useEffect, useRef, useState } from "react";
import { Button } from "../../components/Button";
import { decodeAvailability, providersUrl } from "./catalogueDetailsModel";
import type { ItalianAvailability, OfferType } from "./catalogueDetailsModel";
import type { MediaType } from "./tmdbCatalogueModel";
const labels:Record<OfferType,string>={flatrate:"Abbonamento",rent:"Noleggio",buy:"Acquisto",free:"Gratis",ads:"Gratis con pubblicità"};
export function CatalogueAvailability({kind,id,request}:{kind:MediaType;id:number;request:(url:URL,signal:AbortSignal)=>Promise<unknown>}) {
  const [data,setData]=useState<ItalianAvailability|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [checked,setChecked]=useState<number|null>(null);
  const active=useRef<AbortController|null>(null);
  useEffect(()=>()=>{active.current?.abort();active.current=null;},[]);
  async function load(){
    active.current?.abort();const controller=new AbortController();active.current=controller;setBusy(true);setError("");setData(null);setChecked(null);
    const timeout=window.setTimeout(()=>controller.abort(),30000);
    try{const raw=await request(providersUrl(kind,id),controller.signal);if(active.current===controller&&!controller.signal.aborted){setData(decodeAvailability(raw,id,kind));setChecked(Date.now());}}
    catch(e){if(active.current===controller)setError(typeof e==="string"?e:e instanceof Error?e.message:"Errore disponibilità.");}
    finally{window.clearTimeout(timeout);if(active.current===controller){if(controller.signal.aborted)setError("Tempo di attesa esaurito.");setBusy(false);active.current=null;}}
  }
  return <section className="flex flex-col gap-2 rounded border border-line-section p-2" aria-label="Disponibilità in Italia">
    <strong>Dove guardarlo · Italia</strong>
    <Button size="sm" disabled={busy} onClick={()=>void load()}>{busy?"Controllo…":checked===null?"Verifica disponibilità":"Aggiorna disponibilità"}</Button>
    {error&&<p role="alert">{error}</p>}
    {checked!==null&&<span className="text-text-muted">Ultimo controllo: {new Date(checked).toLocaleString("it-IT")}</span>}
    {data&&(!data.hasRegion?<p>Nessun dato regionale restituito. Non significa che il titolo non sia disponibile.</p>:<>
      {Object.values(data.offers).every(rows=>rows.length===0)&&<p>Nessuna offerta riportata dalla fonte per l’Italia.</p>}
      {(Object.keys(labels) as OfferType[]).map(key=>data.offers[key].length>0&&<div key={key}><strong>{labels[key]}</strong><ul className="flex flex-wrap gap-2">{data.offers[key].map(p=><li key={p.id} className="flex items-center gap-1">{p.logo&&<img src={p.logo} alt="" className="w-7 rounded" loading="lazy" referrerPolicy="no-referrer"/>}{p.name}</li>)}</ul></div>)}
      {data.link&&<a href={data.link} target="_blank" rel="noopener noreferrer" className="underline">Consulta la disponibilità su TMDB</a>}
    </>)}
    <p className="text-text-muted">Dati di disponibilità: JustWatch tramite TMDB. Verifica condizioni e disponibilità sul servizio; non è un collegamento diretto al video.</p>
  </section>;
}
