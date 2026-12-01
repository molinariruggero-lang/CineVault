import { useQuery } from "@tanstack/react-query";
import { invoke,isTauri } from "@tauri-apps/api/core";
import { Button } from "../../components/Button";
import { t } from "../../i18n/catalog";
import { currentDetailBackend } from "../detail/detailBackend";
import { currentTvBackend } from "../tv/tvBackend";
import type { TitleType } from "./libraryStore";
import { overviewTmdbId,readItalianOverview,italianGenres } from "./libraryOverviewModel";

export function LibraryOverview({id,type,onOpen,onHide}:{id:string;type:TitleType;onOpen:()=>void;onHide:()=>void}) {
  const local=useQuery({queryKey:type==="movies"?["library-overview-local","movie",id]:["library-overview-local","tv",id],queryFn:async()=>type==="movies"?await currentDetailBackend().movie(id):await currentTvBackend().show(id),staleTime:30000,retry:false});
  const tmdbId=overviewTmdbId(local.data?.ids??[]);
  const kind=type==="movies"?"movie":"tv";
  const italian=useQuery({queryKey:["library-italian-overview",kind,tmdbId],enabled:isTauri()&&tmdbId!==null,queryFn:async()=>{if(tmdbId===null)return "";const raw=await invoke<string>("catalogue_tmdb_metadata",{endpoint:kind+"/"+tmdbId,params:[["language","it-IT"]]});return readItalianOverview(JSON.parse(raw),kind,tmdbId);},staleTime:15*60*1000,retry:false});
  const verified=italian.data?.trim()??"";
  const saved=local.data?.plot?.trim()??"";
  const genres=italianGenres(local.data?.genres??[]);
  return <section aria-label={t("library.preview.label")} className="shrink-0 max-h-[42%] min-h-0 overflow-y-auto border-t border-line-section px-6 py-3 bg-surface-card select-text" aria-busy={local.isPending||italian.isFetching}>
    <div className="flex flex-wrap items-center justify-between gap-2"><strong className="text-(length:--fs-14) text-text">{local.data?.title||t("library.preview.label")}{local.data?.year? " ("+local.data.year+")":""}</strong><div className="flex gap-2"><Button size="sm" onClick={onOpen}>{t("library.preview.open")}</Button><Button size="sm" variant="ghost" onClick={onHide}>{t("library.preview.hide")}</Button></div></div>
    {local.isPending?<p role="status">{t("library.preview.loading")}</p>:local.isError?<div role="alert">{t("library.preview.error")} <Button size="sm" onClick={()=>void local.refetch()}>{t("library.preview.retry")}</Button></div>:<>
      <div className="flex flex-wrap gap-1 my-2">{genres.length?genres.map(g=><span key={g} className="rounded border border-line-section px-2 py-0.5 text-text">{g}</span>):<span className="text-text-muted">{t("library.genre.unknown")}</span>}</div>
      {italian.isFetching&&<p role="status" className="text-text-muted">{t("library.preview.checking")}</p>}
      <p className="text-text-muted mt-2">{verified?t("library.preview.italian"):saved?t("library.preview.saved"):t("library.preview.noPlot")}</p>
      {(verified||saved)&&<p className="mt-1 whitespace-pre-wrap break-words leading-relaxed text-text">{verified||saved}</p>}
      {italian.isError&&<Button size="sm" variant="ghost" onClick={()=>void italian.refetch()}>{t("library.preview.retry")} TMDB</Button>}
    </>}
  </section>;
}
