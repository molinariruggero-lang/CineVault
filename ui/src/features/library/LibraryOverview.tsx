import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { CachedImage } from "../images/CachedImage";
import { invoke,isTauri } from "@tauri-apps/api/core";
import { Button } from "../../components/Button";
import { t } from "../../i18n/catalog";
import { currentDetailBackend } from "../detail/detailBackend";
import { currentTvBackend } from "../tv/tvBackend";
import type { TitleType } from "./libraryStore";
import { overviewTmdbId,readItalianOverview,italianGenres } from "./libraryOverviewModel";
import {openEmbedded} from "../playback/embeddedPlayerStore";
import {audioStatus,AUDIO_LABEL} from "./audioAuditModel";
import { GenreBadges } from "./GenreBadges";
import { BookOpen, X } from "lucide-react";

export function LibraryOverview({id,type,onOpen,onHide}:{id:string;type:TitleType;onOpen:()=>void;onHide:()=>void}) {
  const local=useQuery({queryKey:type==="movies"?["library-overview-local","movie",id]:["library-overview-local","tv",id],queryFn:async()=>type==="movies"?await currentDetailBackend().movie(id):await currentTvBackend().show(id),staleTime:30000,retry:false});
  const tmdbId=overviewTmdbId(local.data?.ids??[]);
  const kind=type==="movies"?"movie":"tv";
  const italian=useQuery({queryKey:["library-italian-overview",kind,tmdbId],enabled:isTauri()&&tmdbId!==null,queryFn:async()=>{if(tmdbId===null)return "";const raw=await invoke<string>("catalogue_tmdb_metadata",{endpoint:kind+"/"+tmdbId,params:[["language","it-IT"]]});return readItalianOverview(JSON.parse(raw),kind,tmdbId);},staleTime:15*60*1000,retry:false});
  const verified=italian.data?.trim()??"";
  const saved=local.data?.plot?.trim()??"";
  const genres=italianGenres(local.data?.genres??[]);
  const [height,setHeight]=useState(48);
  const detail=local.data;
  const audio=type==="movies"&&detail&&"videos" in detail?audioStatus(detail.videos):null;
  const directors=detail?.credits.filter(c=>c.kind==="director").map(c=>c.name)??[];
  const actors=detail?.credits.filter(c=>c.kind==="actor").slice(0,5).map(c=>c.name)??[];
  return <section aria-label={t("library.preview.label")} className="mx-6 mb-3 mt-2 shrink-0 min-h-0 overflow-y-auto rounded-xl border border-line-section bg-surface-card p-4 shadow-lg select-text" style={{maxHeight:height+"%"}} aria-busy={local.isPending||italian.isFetching}>
    <div className="flex flex-wrap items-center justify-between gap-2"><strong className="text-[19px] font-semibold text-text">{local.data?.title||t("library.preview.label")}{local.data?.year? " ("+local.data.year+")":""}</strong><div className="flex gap-2">{type==="movies"&&isTauri()&&detail&&<Button size="sm" onClick={()=>openEmbedded(id,detail.title)}>Player integrato</Button>}<Button size="sm" onClick={onOpen}>{t("library.preview.open")}</Button><Button size="sm" icon={X} variant="ghost" onClick={onHide}>{t("library.preview.hide")}</Button></div></div>
    {local.isPending?<p role="status">{t("library.preview.loading")}</p>:local.isError?<div role="alert">{t("library.preview.error")} <Button size="sm" onClick={()=>void local.refetch()}>{t("library.preview.retry")}</Button></div>:<>
      <div className="flex items-center gap-3 my-3"><label className="flex gap-2 items-center">Altezza trama <input type="range" min={25} max={70} value={height} onChange={e=>setHeight(Number(e.target.value))}/></label></div>
      <div className="flex gap-4 mb-3">{detail?.poster&&<CachedImage imageKey={detail.poster.key} size="grid" alt="" thumbhash={detail.poster.thumbhash} ambient={detail.poster.ambient} className="w-[82px] aspect-[2/3] shrink-0 rounded-lg"/>}<div className="flex flex-col gap-2 min-w-0"><GenreBadges genres={genres}/>{audio!==null&&<span className={audio==="missing"?"text-danger":audio==="italian"?"text-ok":"text-text-muted"}>{AUDIO_LABEL[audio]}</span>}{!!detail?.runtime_minutes&&<span>Durata: {detail.runtime_minutes} min</span>}{directors.length>0&&<span>Regia: {directors.join(", ")}</span>}{actors.length>0&&<span>Cast: {actors.join(", ")}</span>}{detail?.user_rating!=null&&<span>Voto personale: {(detail.user_rating/2).toLocaleString("it-IT")} / 5</span>}</div></div>
      {italian.isFetching&&<p role="status" className="text-text-muted">{t("library.preview.checking")}</p>}
      <div className="rounded-lg border border-line-section bg-surface-card p-4"><div className="flex items-center gap-2"><BookOpen size={16}/><strong className="text-[14px]">{t("library.home.synopsis")}</strong><span className="text-text-muted ml-auto text-[11px]">{verified?t("library.preview.italian"):saved?t("library.preview.saved"):t("library.preview.noPlot")}</span></div>
      {(verified||saved)&&<p className="mt-3 whitespace-pre-wrap break-words text-[14px] leading-[1.7] text-text">{verified||saved}</p>}</div>
      {italian.isError&&<Button size="sm" variant="ghost" onClick={()=>void italian.refetch()}>{t("library.preview.retry")} TMDB</Button>}
    </>}
  </section>;
}
