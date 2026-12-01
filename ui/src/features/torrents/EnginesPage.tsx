import { TorrentSourcesSection } from "../settings/TorrentSourcesSection";
import { TorrentsViewSwitch } from "./TorrentsViewSwitch";
import { useSourceStatuses } from "./useSourceStatuses";
import { Button } from "../../components/Button";
import { summarizeEngines,engineStatusText } from "./engineSummary";
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
export function EnginesPage() {
  const navigate=useNavigate();
  const sources=useSourceStatuses();
  const summary=sources.data===null?null:summarizeEngines(sources.data);
  const [message,setMessage]=useState("");
  async function copyStatus() {if(sources.data===null)return;try{await navigator.clipboard.writeText(engineStatusText(sources.data,sources.refreshedAt));setMessage("Diagnostica copiata senza chiavi API o indirizzi.");}catch{setMessage("Copia non riuscita.");}}
  return <section className="flex h-full min-h-0 flex-col gap-3 p-4" aria-label="Motori di ricerca">
    <div className="flex flex-wrap items-center gap-3"><TorrentsViewSwitch value="engines"/><h1 className="text-text">Motori di ricerca</h1><Button size="sm" onClick={()=>void navigate({to:"/torrents/public-sources"})}>Fonti ufficiali</Button></div>
    <p className="text-text-muted">Gestisci i motori già supportati e il tuo servizio Torznab compatibile. Le fonti non vengono attivate automaticamente.</p>
    <div className="flex flex-wrap items-center gap-3"><span role="status">{summary===null?"Stato fonti non ancora disponibile":summary.total+" fonti rilevate · "+summary.enabled+" attive · "+summary.working+" verificate funzionanti · "+summary.disabled+" disattivate · "+summary.issues+" da verificare"}</span><Button size="sm" disabled={sources.fetching} onClick={()=>void sources.refetch()}>Aggiorna stato</Button><Button size="sm" disabled={sources.data===null} onClick={()=>void copyStatus()}>Copia diagnostica</Button></div>
    {sources.refreshedAt!==null&&<span className="text-text-muted">Ultima lettura: {new Date(sources.refreshedAt).toLocaleTimeString("it-IT")}</span>}
    {sources.error&&<p role="alert">{sources.error}</p>}
    {message&&<p role="status">{message}</p>}
    <div className="min-h-0 flex-1 overflow-auto"><TorrentSourcesSection/></div>
  </section>;
}
