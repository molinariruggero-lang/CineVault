import { useQuery } from "@tanstack/react-query";
import { invoke,isTauri } from "@tauri-apps/api/core";
import { Button } from "../../components/Button";
import { t } from "../../i18n/catalog";
import { currentDetailBackend } from "../detail/detailBackend";
import { currentTvBackend } from "../tv/tvBackend";
import type { TitleType } from "./libraryStore";
import { overviewTmdbId,readItalianOverview,italianGenres } from "./libraryOverviewModel";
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
  return <section aria-label={t("library.preview.label")} className="mx-6 mb-3 mt-2 shrink-0 max-h-[48%] min-h-0 overflow-y-auto rounded-xl border border-line-section bg-surface-card p-4 shadow-lg select-text" aria-busy={local.isPending||italian.isFetching}>
    <div className="flex flex-wrap items-center justify-between gap-2"><strong className="text-[19px] font-semibold text-text">{local.data?.title||t("library.preview.label")}{local.data?.year? " ("+local.data.year+")":""}</strong><div className="flex gap-2"><Button size="sm" onClick={onOpen}>{t("library.preview.open")}</Button><Button size="sm" icon={X} variant="ghost" onClick={onHide}>{t("library.preview.hide")}</Button></div></div>
    {local.isPending?<p role="status">{t("library.preview.loading")}</p>:local.isError?<div role="alert">{t("library.preview.error")} <Button size="sm" onClick={()=>void local.refetch()}>{t("library.preview.retry")}</Button></div>:<>
      <div className="my-3"><GenreBadges genres={genres}/></div>
      {italian.isFetching&&<p role="status" className="text-text-muted">{t("library.preview.checking")}</p>}
      <div className="rounded-lg border border-line-section bg-surface-card p-4"><div className="flex items-center gap-2"><BookOpen size={16}/><strong className="text-[14px]">{t("library.home.synopsis")}</strong><span className="text-text-muted ml-auto text-[11px]">{verified?t("library.preview.italian"):saved?t("library.preview.saved"):t("library.preview.noPlot")}</span></div>
      {(verified||saved)&&<p className="mt-3 whitespace-pre-wrap break-words text-[14px] leading-[1.7] text-text">{verified||saved}</p>}</div>
      {italian.isError&&<Button size="sm" variant="ghost" onClick={()=>void italian.refetch()}>{t("library.preview.retry")} TMDB</Button>}
    </>}
  </section>;
}
