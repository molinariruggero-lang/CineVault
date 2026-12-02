import { Download, RefreshCw } from "lucide-react";
import { Button } from "../../components/Button";
import { t } from "../../i18n/catalog";
import { currentUpdatesBackend } from "../updates/updatesBackend";
import { useUpdateStore } from "../updates/updateStore";
import { useAppVersion } from "../updates/useAppVersion";

export function HomeUpdateButton() {
  const { phase, checking, offer, checkResult, progress, error, jobsMessage, reason } =
    useUpdateStore();
  const version = useAppVersion();
  const busy = ["downloading", "installing", "waiting", "jobs", "started"].includes(phase);
  if (!currentUpdatesBackend().available) return null;
  const available = offer !== null && (phase === "available" || phase === "reviewing");
  const offeredVersion = offer?.version ?? "";
  const percent = progress && Number.isFinite(progress.total) && Number.isFinite(progress.downloaded) && progress.total > 0
    ? Math.max(0, Math.min(100, Math.floor((progress.downloaded / progress.total) * 100)))
    : 0;
  let status = error ?? checkResult?.message ?? "";
  if (phase === "downloading") status = t("settingsPage.updates.downloading", { version: offeredVersion, percent });
  if (phase === "installing") status = t("updates.installing.title", { version: offeredVersion });
  if (phase === "waiting") status = t("updates.waiting.title", { version: offeredVersion });
  if (phase === "jobs") status = `${jobsMessage ?? t("updates.jobs.title")} ${t("updates.jobs.body")}`;
  if (phase === "started") status = reason ?? t("updates.started.body");
  return (
    <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 px-6 pb-2">
      {version && <span className="text-text-muted">Dr.Lode Videoteca {version}</span>}
      <Button size="sm" icon={RefreshCw} disabled={checking || busy} onClick={() => void useUpdateStore.getState().checkNow()}>
        {checking ? t("settingsPage.updates.checking") : t("library.home.checkUpdates")}
      </Button>
      {available && <Button size="sm" variant="primary" icon={Download} disabled={checking} onClick={() => void useUpdateStore.getState().install()}>
        {t("library.home.reviewUpdate", { version: offer.version })}
      </Button>}
      {phase === "downloading" && progress && <progress aria-label="Avanzamento aggiornamento" max={100} value={percent} />}
      {phase === "downloading" && <Button size="sm" onClick={() => void useUpdateStore.getState().cancelDownload()}>{t("updates.cancel")}</Button>}
      {phase === "jobs" && <>
        <Button size="sm" variant="primary" onClick={() => useUpdateStore.getState().waitForJobs()}>{t("updates.jobs.wait")}</Button>
        <Button size="sm" onClick={() => void useUpdateStore.getState().install(true)}>{t("updates.jobs.stop")}</Button>
        <Button size="sm" variant="ghost" onClick={() => useUpdateStore.getState().later()}>{t("updates.notNow")}</Button>
      </>}
      {phase === "waiting" && <Button size="sm" onClick={() => useUpdateStore.getState().stopWaiting()}>{t("updates.cancel")}</Button>}
      {status && <span className="text-text-2" role="status" aria-live="polite">{status}</span>}
    </div>
  );
}
