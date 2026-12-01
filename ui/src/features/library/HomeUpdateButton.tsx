import { Download, RefreshCw } from "lucide-react";
import { Button } from "../../components/Button";
import { t } from "../../i18n/catalog";
import { currentUpdatesBackend } from "../updates/updatesBackend";
import { useUpdateStore } from "../updates/updateStore";
import { useAppVersion } from "../updates/useAppVersion";
export function HomeUpdateButton(){
  const phase=useUpdateStore(s=>s.phase);
  const checking=useUpdateStore(s=>s.checking);
  const offer=useUpdateStore(s=>s.offer);
  const result=useUpdateStore(s=>s.checkResult);
  const version=useAppVersion();
  const busy=["downloading","installing","waiting","jobs","started"].includes(phase);
  if(!currentUpdatesBackend().available)return null;
  const available=offer!==null&&(phase==="available"||phase==="reviewing");
  return <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 px-6 pb-2">
    {version&&<span className="text-text-muted">Dr.Lode Videoteca {version}</span>}
    <Button size="sm" icon={RefreshCw} disabled={checking||busy} onClick={()=>void useUpdateStore.getState().checkNow()}>{checking?t("settingsPage.updates.checking"):t("library.home.checkUpdates")}</Button>
    {available&&<Button size="sm" variant="primary" icon={Download} disabled={checking} onClick={()=>useUpdateStore.getState().review()}>{t("library.home.reviewUpdate",{version:offer.version})}</Button>}
    {result&&<span className="text-text-2" role="status">{result.message}</span>}
  </div>;
}
